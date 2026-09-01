#!/usr/bin/env bash
# =============================================================================
# scripts/verify-supabase-enquiries.sh
# =============================================================================
# End-to-end smoke test for the enquiry (lead) -> Supabase mirror pipeline.
#
# Exercises the contract that the lead->Supabase mirror depends on:
#   1. SUPABASE_URL and SUPABASE_SECRET_KEY are set in .env.local
#   2. The sb_secret_* key is valid (HTTP 200 on the OpenAPI probe)
#   3. The public.enquiries table exists in schema cache
#   4. The service_role key can INSERT a verify row
#   5. The row is readable by primary key (round-trip)
#   6. The row is DELETable (cleanup works)
#   7. (Optional, if NEXT_PUBLIC_SUPABASE_ANON_KEY is set) anon insert
#      is rejected by RLS - i.e. the table is locked down
#
# Usage:
#   ./scripts/verify-supabase-enquiries.sh          # read .env.local
#   ./scripts/verify-supabase-enquiries.sh --keep   # leave the verify row
#                                                  # in the table instead
#                                                  # of deleting it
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

# --- load .env.local keys we need, nothing else ------------------------------
SUPABASE_URL=""
SUPABASE_SECRET_KEY=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""

while IFS= read -r line || [[ -n "${line}" ]]; do
  [[ -z "${line}" || "${line}" =~ ^[[:space:]]*# ]] && continue
  if [[ "${line}" =~ ^[[:space:]]*SUPABASE_URL=(.*)$ ]]; then
    SUPABASE_URL="${BASH_REMATCH[1]}"
    SUPABASE_URL="${SUPABASE_URL%\"}"; SUPABASE_URL="${SUPABASE_URL#\"}"
    SUPABASE_URL="${SUPABASE_URL%\'}"; SUPABASE_URL="${SUPABASE_URL#\'}"
  elif [[ "${line}" =~ ^[[:space:]]*SUPABASE_SECRET_KEY=(.*)$ ]]; then
    SUPABASE_SECRET_KEY="${BASH_REMATCH[1]}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY%\"}"; SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY#\"}"
    SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY%\'}"; SUPABASE_SECRET_KEY="${SUPABASE_SECRET_KEY#\'}"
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
VERIFY_ID="ENQ-VERIFY$(date -u +%Y%m%d%H%M%S)"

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
echo "==> Supabase enquiries smoke test"
echo "    URL:    ${SUPABASE_URL}"
echo "    key:    ${KEY_PREFIX}... (length ${KEY_LEN})"
echo "    verify: ${VERIFY_ID}"
echo ""

echo "[1] key + URL reachability"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/" )"
CODE="$(printf "%s" "${RESP}" | head -n1)"
check "OpenAPI probe status" "${CODE}" "200"

echo ""
echo "[2] public.enquiries table in schema cache"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/enquiries?select=enquiry_id&limit=1")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
if [[ "${CODE}" == "200" ]]; then
  echo "  PASS  GET /enquiries status 200"
  echo "        body: ${BODY}"
  PASS=$((PASS + 1))
else
  echo "  FAIL  GET /enquiries status ${CODE}"
  echo "        body: ${BODY}"
  FAIL=$((FAIL + 1))
  echo ""
  echo "STOP: table is missing or unreachable. Run docs/enquiries-table.sql"
  echo "      in the Supabase SQL editor, then re-run this script."
  exit 2
fi

echo ""
echo "[3] service_role INSERT"
RESP="$(http_call POST "${SUPABASE_URL}/rest/v1/enquiries" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d "{\"enquiry_id\":\"${VERIFY_ID}\",\"submitted_at\":\"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\",\"full_name\":\"verify-bot\",\"phone\":\"919876543210\",\"whatsapp\":null,\"email\":null,\"requirement\":\"site-visit\",\"message\":\"end-to-end smoke test\",\"contact_method\":\"phone\",\"preferred_date\":null,\"preferred_time\":null,\"source\":\"smoke-test\",\"utm_source\":null,\"utm_medium\":null,\"utm_campaign\":null,\"utm_term\":null,\"utm_content\":null,\"status\":\"New\",\"sheet_row_number\":null}")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
check "POST /enquiries status" "${CODE}" "201"
if [[ "${CODE}" == "201" ]]; then
  echo "        inserted: ${VERIFY_ID}"
else
  echo "        body: ${BODY}"
fi

echo ""
echo "[4] service_role SELECT by primary key (round-trip)"
RESP="$(http_call GET "${SUPABASE_URL}/rest/v1/enquiries?select=enquiry_id,message,full_name,sheet_row_number&enquiry_id=eq.${VERIFY_ID}")"
CODE="$(printf "%s" "${RESP}" | head -n1)"
BODY="$(printf "%s" "${RESP}" | tail -n +2)"
check "GET /enquiries by id status" "${CODE}" "200"
if [[ "${BODY}" == *"${VERIFY_ID}"* && "${BODY}" == *"verify-bot"* ]]; then
  echo "  PASS  verify row present in response"
  PASS=$((PASS + 1))
else
  echo "  FAIL  verify row missing from response"
  echo "        body: ${BODY}"
  FAIL=$((FAIL + 1))
fi

if [[ -n "${NEXT_PUBLIC_SUPABASE_ANON_KEY}" ]]; then
  echo ""
  echo "[5] anon-key INSERT must be rejected by RLS"
  TMP="$(mktemp)"
  ANON_CODE=$(curl -sS -o "${TMP}" -w "%{http_code}" -X POST \
    -H "apikey: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
    -H "Authorization: Bearer ${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
    -H "Content-Type: application/json" \
    -d "{\"enquiry_id\":\"ENQ-ANON-SHOULD-FAIL\",\"full_name\":\"x\",\"phone\":\"1\",\"requirement\":\"x\",\"contact_method\":\"phone\",\"source\":\"x\",\"status\":\"New\"}" \
    "${SUPABASE_URL}/rest/v1/enquiries" 2>&1) || true
  ANON_BODY="$(cat "${TMP}")"
  rm -f "${TMP}"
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

echo ""
if [[ "${1:-}" == "--keep" ]]; then
  echo "[6] --keep set, leaving ${VERIFY_ID} in the table"
else
  echo "[6] service_role DELETE verify row"
  RESP="$(http_call DELETE "${SUPABASE_URL}/rest/v1/enquiries?enquiry_id=eq.${VERIFY_ID}")"
  CODE="$(printf "%s" "${RESP}" | head -n1)"
  check "DELETE /enquiries status" "${CODE}" "204"
fi

echo ""
echo "==> ${PASS} passed, ${FAIL} failed"
if [[ "${FAIL}" -gt 0 ]]; then
  exit 3
fi
exit 0
