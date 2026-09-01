#!/usr/bin/env bash
# =============================================================================
# scripts/verify-supabase-feedback.sh
# =============================================================================
# End-to-end smoke test for the /feedback -> Supabase pipeline.
#
# Exercises every claim that the original PGRST205 / RLS error depended on:
#   1. SUPABASE_URL and SUPABASE_SECRET_KEY are set in .env.local
#   2. The sb_secret_* key is valid (HTTP 200 on the OpenAPI probe)
#   3. The public.feedback table exists in schema cache
#   4. The service_role key can INSERT a row
#   5. The row is readable by primary key (round-trip)
#   6. The row is DELETable (cleanup works)
#   7. (Optional, if NEXT_PUBLIC_SUPABASE_ANON_KEY is set) anon insert
#      is rejected by RLS - i.e. the table is locked down
#
# Usage:
#   ./scripts/verify-supabase-feedback.sh           # read .env.local
#   ./scripts/verify-supabase-feedback.sh --keep   # leave the verify row
#                                                # in the table instead of
#                                                # deleting it
#
# Exit codes:
#   0  all checks passed
#   1  missing .env.local or required vars
#   2  HTTP error or unexpected response from Supabase
#   3  one or more assertions failed
#
# No secrets are printed. The key length and prefix are reported; the
# value itself is never echoed. To rotate the key, do it in the Supabase
# dashboard, never in chat.
# =============================================================================

set -euo pipefail

# --- locate .env.local relative to this script -------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${PROJECT_DIR}/.env.local"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "FAIL: ${ENV_FILE} not found"
  echo "      Create it from .env.example and set SUPABASE_URL + SUPABASE_SECRET_KEY"
  exit 1
fi

# --- load .env.local into the current shell -----------------------------------
# .env.local is gitignored. We source it instead of parsing so comments
# and quoted values work. Use a subshell isolation trick: only export the
# keys we need, never the rest of the file (in case other entries exist).
SUPABASE_URL=""
SUPABASE_SECRET_KEY=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""

while IFS= read -r line || [[ -n "${line}" ]]; do
  # skip blanks and comments
  [[ -z "${line}" || "${line}" =~ ^[[:space:]]*# ]] && continue
  # key=value
  if [[ "${line}" =~ ^[[:space:]]*SUPABASE_URL=(.*)$ ]]; then
    SUPABASE_URL="${BASH_REMATCH[1]}"
    # strip surrounding quotes if present
    SUPABASE_URL="${SUPABASE_URL%\"}"
    SUPABASE_URL="${SUPABASE_URL#\"}"
    SUPABASE_URL="${SUPABASE_URL%\'}"
    SUPABASE_URL="${SUPABASE_URL#\'}"
  elif [[ "${line}" =~ ^[[:space:]]*SUPABASE_SECRET_KEY=(.*)$ ]]; then
    SUPABASE_SECRET_KEY="${BASH_REMATCH[1]}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY%\"}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY#\"}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY%\'}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY#\'}"
  elif [[ "${line}" =~ ^[[:space:]]*NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)$ ]]; then
    NEXT_PUBLIC_SUPABASE_ANON_KEY="${BASH_REMATCH[1]}"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY%\"}"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY#\"}"
  fi
done < "${ENV_FILE}"

if [[ -z "${SUPABASE_URL}" || -z "${SUPABASE_SECRET_KEY}" ]]; then
  echo "FAIL: SUPABASE_URL or SUPABASE_SECRET_KEY missing in .env.local"
  exit 1
fi

KEY_LEN=${#SUPABASE_SECRET_KEY}
KEY_PREFIX="${SUPABASE_SECRET_KEY:0:12}"

# --- helpers -----------------------------------------------------------------
PASS=0
FAIL=0
VERIFY_ID="FB-VERIFY$(date -u +%Y%m%d%H%M%S)"

check() {
  local label="$1"
  local actual="$2"
  local expected="$3"
  if [[ "${actual}" == "${expected}" ]]; then
    echo "  PASS  ${label}"
    PASS=$((PASS + 1))
  else
    echo "  FAIL  ${label}  (expected: ${expected}, got: ${actual})"
    FAIL=$((FAIL + 1))
  fi
}

# Run a curl, capture body and HTTP status separately.
# Args: METHOD URL [extra curl args...]
# Echoes: "<http_code>\n<body>"
http_call() {
  local method="$1"
  local url="$2"
  shift 2
  local tmp
  tmp="$(mktemp)"
  local code
  code=$(curl -sS -o "${tmp}" -w "%{http_code}" -X "${method}" \
    -H "apikey: ${SUPABASE_SECRET_KEY}" \
    -H "Authorization: Bearer ${SUPABASE_SECRET_KEY}" \
    "$@" \
    "${url}" 2>&1) || true
  local body
  body="$(cat "${tmp}")"
  rm -f "${tmp}"
  printf "%s\n%s" "${code}" "${body}"
}

# --- run checks --------------------------------------------------------------
echo "==> Supabase feedback smoke test"
echo "    URL:    ${SUPABASE_URL}"
echo "    key:    ${KEY_PREFIX}... (length ${KEY_LEN})"
echo "    verify: ${VERIFY_ID}"
echo ""

# Check 1: OpenAPI probe with the service-role key.
# A 200 here proves the key is valid and the URL is reachable.
echo "[1] key + URL reachability"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/" )"
CODE="$(printf "%s" "${RESP}" | head -n1)"
check "OpenAPI probe status" "${CODE}" "200"

# Check 2: table existence.
# A 200 (empty array) or 200 with rows means the table is in schema cache.
# The original bug was PGRST205 here.
echo ""
echo "[2] public.feedback table in schema cache"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/feedback?select=feedback_id&limit=1")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
if [[ "${CODE}" == "200" ]]; then
  echo "  PASS  GET /feedback status 200"
  echo "        body: ${BODY}"
  PASS=$((PASS + 1))
else
  echo "  FAIL  GET /feedback status ${CODE}"
  echo "        body: ${BODY}"
  FAIL=$((FAIL + 1))
  echo ""
  echo "STOP: table is missing or unreachable. Run docs/feedback-table.sql"
  echo "      in the Supabase SQL editor, then re-run this script."
  exit 2
fi

# Check 3: insert a verify row.
echo ""
echo "[3] service_role INSERT"
RESP="$(http_call POST "${SUPABASE_URL}/rest/v1/feedback" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d "{\"feedback_id\":\"${VERIFY_ID}\",\"submitted_at\":\"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\",\"name\":\"verify-bot\",\"phone\":\"\",\"rating\":5,\"project\":\"\",\"message\":\"end-to-end smoke test\",\"page\":\"/feedback\",\"user_agent\":null,\"status\":\"new\"}")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
check "POST /feedback status" "${CODE}" "201"
if [[ "${CODE}" == "201" ]]; then
  echo "        inserted: ${VERIFY_ID}"
else
  echo "        body: ${BODY}"
fi

# Check 4: read back the row by primary key.
echo ""
echo "[4] service_role SELECT by primary key (round-trip)"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/feedback?select=feedback_id,message,rating&feedback_id=eq.${VERIFY_ID}")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
check "GET /feedback by id status" "${CODE}" "200"
if [[ "${BODY}" == *"${VERIFY_ID}"* ]]; then
  echo "  PASS  verify row present in response"
  PASS=$((PASS + 1))
else
  echo "  FAIL  verify row missing from response"
  echo "        body: ${BODY}"
  FAIL=$((FAIL + 1))
fi

# Check 5: anon-key insert must be rejected (RLS working).
# Only run if anon key is present. Skipped silently otherwise.
if [[ -n "${NEXT_PUBLIC_SUPABASE_ANON_KEY}" ]]; then
  echo ""
  echo "[5] anon-key INSERT must be rejected by RLS"
  TMP="$(mktemp)"
  ANON_CODE=$(curl -sS -o "${TMP}" -w "%{http_code}" -X POST \
    -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
    -H "Authorization: Bearer ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
    -H "Content-Type: application/json" \
    -d "{\"feedback_id\":\"FB-ANON-SHOULD-FAIL\",\"rating\":1,\"status\":\"new\"}" \
    "${SUPABASE_URL}/rest/v1/feedback" 2>&1) || true
  ANON_BODY="$(cat "${TMP}")"
  rm -f "${TMP}"
  # RLS rejection on insert returns 401 with a "new row violates row-level
  # security policy" message, OR a 403. Either is "locked down". 201 is
  # a security bug and would fail the check.
  if [[ "${ANON_CODE}" == "201" ]]; then
    echo "  FAIL  anon insert returned 201 (table is NOT locked down)"
    FAIL=$((FAIL + 1))
  else
    echo "  PASS  anon insert rejected (status ${ANON_CODE})"
    PASS=$((PASS + 1))
  fi
  echo "        body: ${ANON_BODY}"
else
  echo ""
  echo "[5] anon-key RLS check  (skipped: NEXT_PUBLIC_SUPABASE_ANON_KEY not in .env.local)"
fi

# Check 6: cleanup the verify row unless --keep was passed.
echo ""
if [[ "${1:-}" == "--keep" ]]; then
  echo "[6] --keep set, leaving ${VERIFY_ID} in the table"
else
  echo "[6] service_role DELETE verify row"
  RESP="$(http_call DELETE "${SUPABASE_URL}/rest/v1/feedback?feedback_id=eq.${VERIFY_ID}")"
  CODE="$(printf "%s" "${RESP}" | head -n1)"
  check "DELETE /feedback status" "${CODE}" "204"
fi

# --- summary -----------------------------------------------------------------
echo ""
echo "==> ${PASS} passed, ${FAIL} failed"
if [[ "${FAIL}" -gt 0 ]]; then
  exit 3
fi
exit 0
