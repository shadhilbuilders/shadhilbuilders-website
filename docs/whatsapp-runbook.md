# WhatsApp Delivery Runbook

Operational reference for the WhatsApp Cloud API integration that powers
enquiry notifications. Read this when "logs say sent but the customer
never received the message" is reported, or before changing the
`WHATSAPP_*` env vars, the template category, or the sender phone.

Last incident: 2026-09-01 - customer complained "message not received";
root cause was a MARKETING template being silently dropped by Meta on a
test-mode sender. The API returned `accepted` with a `wamid`, the Sheet
logged `sent`, and the customer's phone got nothing.

## The one-paragraph truth

HTTP 200 + `message_status: "accepted"` from the WhatsApp Cloud API means
**Meta queued the message**, not that it was delivered to the recipient's
phone. The full delivery ladder is
`accepted -> sent -> delivered -> read`; the last two are only visible via
the webhook callback. **No webhook in the app = the app can only ever know
"accepted", never "delivered".** Any cell that says `sent` is an
acceptance record, not a delivery receipt.

The success-page copy on the enquiry form is therefore an honest claim
only when there is webhook evidence of `delivered`. While the integration
is in test mode (the default today), or whenever the webhook has not
updated a row past `sent`, the copy must not promise delivery. This is
the false-UX risk.

## State machine for one send

```
                +---------------------+
                |  app sends request  |
                +----------+----------+
                           |
                  POST /v26.0/{phone_id}/messages
                           |
                +----------v----------+
                |  HTTP 200 received  |         +----------------------------+
                |  parse JSON body    +-------->|  message_status="accepted" |
                +----------+----------+         +-------------+--------------+
                           |                                  |
                message_status="failed"                      v
                           |                       +-----------------------+
                           |                       |  deliveryCell=sent    |
                           v                       |  + wamid              |
                +--------------------+             +-----------+-----------+
                |  deliveryCell=     |                         |
                |  failed (code NNN) |                         v
                +--------------------+             +-----------------------+
                                                  |  Meta routes message  |
                                                  |  to recipient's phone |
                                                  +-----------+-----------+
                                                              |
                                       +----------------------+----------------------+
                                       |                                             |
                              silently dropped                              reaches the phone
                              (test-mode rules,                              |
                               recipient not on                            +----v-------+
                               allowlist, etc.)                             |  delivered |
                                                                            +----+-------+
                                                                                 |
                                                                         +-------v-------+
                                                                         |      read     |
                                                                         +---------------+
```

`accepted` is the only state the app can confirm from the API response.
Anything beyond that comes from the webhook, which is **not** guaranteed
to arrive on every send (Meta's docs say best-effort, especially in test
mode).

## Acceptance is not delivery: the silent-drop matrix

The failure that surprised us in 2026-09-01 has a specific pattern:
**the API returns `accepted` and the Sheet logs `sent`, but the customer's
phone never receives anything, and no webhook `failed` callback ever
fires.** That is the signature of a Meta routing-layer silent drop. The
four known causes, ordered by frequency:

### 1. Test sender + MARKETING template (the 2026-09-01 incident)

Test numbers (`+1 555-...` or any sender with `display_phone_number`
starting `+1 555`, and any sender where
`whatsapp_business_account_id` is `None` on the phone-node probe) **will
not deliver MARKETING-category templates**, period. Meta accepts the API
call, then drops the message at the routing layer because marketing
requires a real business-tier sender with verified business + messaging
tier.

How to confirm:

```bash
python3 - <<'PY'
import os, json, urllib.request
token = os.environ["WHATSAPP_ACCESS_TOKEN"]
phone_id = os.environ["WHATSAPP_PHONE_NUMBER_ID"]
req = urllib.request.Request(
    f"https://graph.facebook.com/v26.0/{phone_id}",
    headers={"Authorization": f"Bearer {token}"},
)
info = json.loads(urllib.request.urlopen(req).read())
print(f"display_phone_number      : {info.get('display_phone_number')}")
print(f"verified_name             : {info.get('verified_name')}")
print(f"code_verification_status  : {info.get('code_verification_status')}")
print(f"whatsapp_business_account : {info.get('whatsapp_business_account_id')}")
PY
```

If `display_phone_number` starts with `+1 555`, or
`whatsapp_business_account_id` is `None`, you are on a test sender. Any
MARKETING template sends from it will be silently dropped.

How to fix:

- **Quick fix (stay in test mode):** in Meta WhatsApp Manager, edit
  `customer_enquiry_confirmation`, change category from MARKETING to
  UTILITY, rewrite the body to be purely transactional (no promotional
  language, no "amazing offer" / "limited time" / "dream home" phrases),
  resubmit for approval. After approval the same send path works.
- **Production fix (recommended for any real customer traffic):** register
  `+91 9025012311` as a real WhatsApp sender via WhatsApp Manager ->
  Account settings -> Phone numbers -> Add. OTP-verify the number.
  Complete Business Verification (PAN, GST, address proof). Get the
  new `phone_number_id` from Meta. Update `WHATSAPP_PHONE_NUMBER_ID` in
  `.env.local` and Vercel. Redeploy. The template stays MARKETING.

### 2. Test sender + recipient not on allowlist

Test senders deliver only to the dashboard allowlist (max 5 numbers,
WhatsApp Manager -> Account settings -> Recipient phone numbers). If the
recipient is not on the allowlist, Meta returns `accepted` and then drops.
`contacts[].wa_id` in the API response will still echo the input number
back - that is not a delivery confirmation, just a number-format echo.

How to confirm: check Meta WhatsApp Manager -> Account settings ->
Recipient phone numbers. The recipient must be listed.

How to fix: add the number to the allowlist (test-mode only), or move to
a production sender (see §1 production fix).

### 3. Brochure URL not publicly reachable

The customer template carries a DOCUMENT header with
`WHATSAPP_BROCHURE_URL`. Meta's servers fetch the PDF at send time. If
the URL is unreachable (404, auth-walled, private IP, expired CDN URL),
the message can be silently dropped at the routing layer even when the
recipient is on the allowlist.

How to confirm:

```bash
curl -I -L "$WHATSAPP_BROCHURE_URL"
# expect: HTTP/2 200, Content-Type: application/pdf, public
```

How to fix: ensure the URL is on a public CDN with HTTPS, no auth, and
returns `Content-Type: application/pdf`. If the file is hosted on
`shadhilbuilders.in` (as today), make sure the path resolves and there
is no robots.txt or Cloudflare rule blocking the Meta fetch user agent.

### 4. Token expired or rotated to a different identity

System-user tokens expire after 60 days; app tokens after shorter
intervals. A token whose identity was rotated to a different app or
WABA will send from a context where the recipient is not on the
allowlist, producing the same silent-drop signature.

How to confirm:

```bash
python3 - <<'PY'
import os, json, urllib.request
token = os.environ["WHATSAPP_ACCESS_TOKEN"]
req = urllib.request.Request(
    "https://graph.facebook.com/v26.0/me",
    headers={"Authorization": f"Bearer {token}"},
)
print(json.loads(urllib.request.urlopen(req).read()))
PY
```

Compare the returned `id` and `name` with the values recorded in the
"Meta Objects Seen" section of the WhatsApp state file. If they have
changed, the token identity rotated.

How to fix: regenerate the token in Business Settings -> Users -> System
users, paste the new value into `.env.local` and Vercel, redeploy.

## The app-side copy bug that makes this worse

`app/actions/lead.ts` line 109 currently reads:

```
"We've also sent a confirmation to your WhatsApp."
```

This string is shown to the customer whenever the API returns
`message_status: "accepted"` (which the Sheet column calls `sent`). It
makes a delivery claim that the app cannot verify, because:

- The API `accepted` response does not prove delivery
- The webhook callback is the only source of `delivered` evidence, and
  the webhook may not fire in test mode at all
- In test mode with a MARKETING template, the message is silently dropped
  and the customer is told the opposite of what happened

**The safe rule:** show the "We've also sent a WhatsApp" copy only when
the Delivery cell has been updated to `delivered` by the webhook for
this row, not when the API accepted. Until that webhook-driven state
exists, default to the generic "Our sales representative will contact you
shortly" copy.

When implementing that fix:

- Read the Delivery cell from the row that was just appended, not from
  the local `deliveryCellData` map. The local map reflects what the app
  tried; the sheet reflects what actually happened.
- The Delivery cell format is `<slot> <status> [<wamid>]`, with `slot`
  being one of `wa1`, `wa2`, `cust`. Match on `cust sent->delivered` or
  `cust sent->read`. Plain `cust sent` (no arrow) is acceptance only.
- Fall back to the generic copy on any parse failure, never to the
  WhatsApp-claim copy.

## Diagnostic workflow

When "logs say sent but customer didn't receive" is reported, run these
in order before assuming any specific cause:

1. **Read the Sheet row.**
   - Find the row by `Enquiry ID` or by phone number.
   - `WhatsApp` column: confirm it matches the number the customer
     actually wanted to receive on (typos and "I gave you my other
     number" are common).
   - `WhatsApp #1 Status` / `WhatsApp #2 Status` / `Customer WhatsApp
     Status`: which say `sent` vs `failed` vs `skipped`?
   - `Delivery` cell: parse the per-slot segment. If it says
     `cust sent wamid.XXX`, the API accepted; delivery is unverified.
     If it says `cust sent->delivered`, the webhook fired and the phone
     received. If it says `cust failed (code NNN)`, Meta returned a real
     failure code and the message did not route.

2. **Check the sender's mode.**

   ```bash
   # prints display_phone_number + whatsapp_business_account_id
   python3 - <<'PY'
   import os, json, urllib.request
   token = os.environ["WHATSAPP_ACCESS_TOKEN"]
   phone_id = os.environ["WHATSAPP_PHONE_NUMBER_ID"]
   req = urllib.request.Request(
       f"https://graph.facebook.com/v26.0/{phone_id}",
       headers={"Authorization": f"Bearer {token}"},
   )
   info = json.loads(urllib.request.urlopen(req).read())
   print(f"display_phone_number      : {info.get('display_phone_number')}")
   print(f"verified_name             : {info.get('verified_name')}")
   print(f"whatsapp_business_account : {info.get('whatsapp_business_account_id')}")
   PY
   ```

   - `display_phone_number` starts `+1 555` -> test sender
   - `whatsapp_business_account` is `None` -> test sender (independent
     signal; can also happen for an unlinked production sender)

3. **Confirm the template category matches the sender mode.**

   In Meta WhatsApp Manager -> Message templates, check the category of
   `internal_enquiry_notification` and `customer_enquiry_confirmation`.
   Today they are UTILITY and MARKETING respectively. A test sender
   will silently drop the MARKETING one.

4. **Send a live diagnostic to your own phone.**

   ```bash
   python3 - <<'PY'
   import os, json, urllib.request
   token = os.environ["WHATSAPP_ACCESS_TOKEN"]
   phone_id = os.environ["WHATSAPP_PHONE_NUMBER_ID"]
   payload = {
       "messaging_product": "whatsapp",
       "to": "919445450410",   # your test phone
       "type": "template",
       "template": {
           "name": os.environ["WHATSAPP_CUSTOMER_TEMPLATE_NAME"],
           "language": {"code": os.environ.get("WHATSAPP_TEMPLATE_LANGUAGE", "en")},
           "components": [
               {"type": "header", "parameters": [{
                   "type": "document",
                   "document": {
                       "link": os.environ["WHATSAPP_BROCHURE_URL"],
                       "filename": "Shadhil_Metro_Heights_Brochure.pdf",
                   },
               }]},
               {"type": "body", "parameters": [
                   {"type": "text", "text": "Diag"},
                   {"type": "text", "text": "DIAG-CUST-NOW"},
               ]},
           ],
       },
   }
   req = urllib.request.Request(
       f"https://graph.facebook.com/v26.0/{phone_id}/messages",
       data=json.dumps(payload).encode(),
       method="POST",
       headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
   )
   print(json.loads(urllib.request.urlopen(req).read()))
   PY
   ```

   Then check WhatsApp on `919445450410`. If the message with the
   brochure PDF arrives within ~10 seconds, the integration is working
   right now. If it does not arrive but the API returned `accepted`,
   you are in a silent-drop scenario: identify which of §1-§4 above
   applies and fix that.

5. **Check the Vercel env vars match `.env.local`.**

   This is the difference between "works locally, fails on prod". The
   `.env.local` and Vercel env must be byte-identical for token,
   phone_number_id, template names, brochure URL. After any update,
   redeploy. Stale env is silent: the app reads whatever Vercel has,
   and the user sees API acceptance on the live site that does not
   match what the same code does locally.

6. **Check the webhook is reachable from Meta.**

   Vercel -> Project -> Logs, filter for `POST /api/webhook/whatsapp`.
   Each Meta delivery/read/failed callback should produce a hit. If
   there are zero hits since a row was appended, the webhook URL is
   wrong, the verify token mismatched, or the WABA is not subscribed
   to the app's webhook product.

## Prevention checklist

Run through this before shipping any change that touches the WhatsApp
path:

- `.env.local` and Vercel env vars match exactly (token, phone_id,
  template names, brochure URL, template language)
- Template category is appropriate for the sender mode:
  - test sender -> UTILITY only
  - production sender -> either, after business verification
- Brochure URL is HTTPS, public, returns `application/pdf`
- Allowlist (in test mode) includes every number you intend to send to
- Webhook URL is set in WABA subscription and verify token matches
- `Delivery` cell format in the Sheet matches what
  `lib/delivery-status.ts` parses (wamid present after send, status
  transitions `sent -> sent->delivered -> sent->read`)
- Copy on the success page does not claim WhatsApp delivery unless
  webhook evidence exists for that row

## Related files

- `lib/whatsapp.ts` - send path; `sendTemplateMessage` returns
  `{ status, wamid }` and throws on `message_status: "failed"`
- `lib/enquiry-adapter.ts` - parallel send + status write-back to Sheet
- `app/actions/lead.ts` - success-page copy decision (line 105-110)
- `app/api/webhook/whatsapp/route.ts` - delivery status webhook
- `lib/delivery-status.ts` - Delivery cell parser/rewriter
- `docs/whatsapp-templates.md` - template specs