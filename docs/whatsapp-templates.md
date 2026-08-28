# Shadhil Builders & Constructions - Meta WhatsApp Cloud API Message Templates

**Brand:** Shadhil Builders & Constructions · **Project:** Shadhil Metro Heights (Premium Luxury Villas)
**Tagline:** Crafting Luxury, Defining Living · **Location:** Mudichur, Tambaram, Chennai
**Phone:** +91 90922 56799 / +91 84899 76799 · **Email:** shadhilbuilders@gmail.com · **Web:** https://www.shadhilbuilders.in

These two templates are ready to submit in **Meta Business Manager → WhatsApp Manager → Message Templates**.
They are wired to the landing page's existing integration (`lib/whatsapp.ts`), so the placeholder order below **must** match the code exactly.

> **Env var values to set** (in `.env` / `.env.local`):
> - `WHATSAPP_INTERNAL_TEMPLATE_NAME=internal_enquiry_notification`
> - `WHATSAPP_CUSTOMER_TEMPLATE_NAME=customer_enquiry_confirmation`
> - `WHATSAPP_TEMPLATE_LANGUAGE=en`
> - `WHATSAPP_BROCHURE_URL=https://shadhilbuilders.in/Shadhil_Metro_Heights_Luxury_Villas.pdf`

---

## TEMPLATE 1 - `internal_enquiry_notification`

| Field | Value |
|---|---|
| **Template name** | `internal_enquiry_notification` |
| **Category** | `UTILITY` |
| **Language** | `en` |
| **Header** | Text - `New Enquiry Received` (no variables) |
| **Footer** | `Shadhil Builders & Constructions` (33 chars ≤ 60) |
| **Buttons** | None |

### Body text (4 placeholders)

```
🔔 New website enquiry on shadhilbuilders.in. Customer {{1}} submitted the enquiry form with phone number {{2}}. They are interested in: {{3}}. Please follow up promptly. Enquiry reference: {{4}}. Full details are in the Google Sheet.
```

**Body length:** ~210 chars (well under the 1024-char limit). Tone is factual and actionable - no promotional language, as required for a UTILITY template.

**Meta compliance checks:**
- No variable at the start of the body - body starts with "New enquiry received" (static text)
- No variable at the end of the body - body ends with "Full details are in the Google Sheet." (static text)
- 4 variables in ~210 chars - sufficient surrounding static text per variable (Meta's density rule)

### Placeholder mapping (order must match `sendWhatsAppEnquiry` in `lib/whatsapp.ts`)

| Placeholder | Variable name | Data source | Notes |
|---|---|---|---|
| `{{1}}` | `fullName` | Lead form `fullName` | Customer's full name |
| `{{2}}` | `phone` | Lead form `phone` (normalized E.164) | |
| `{{3}}` | `requirement` | Lead form `requirement` | `site-visit` / `pricing` / `brochure` / `other` |
| `{{4}}` | `enquiryId` | `generateEnquiryId()` | Format `ENQ-YYYYMMDD-XXXXXX` |

**Recipients:** `WHATSAPP_RECIPIENT_1` and `WHATSAPP_RECIPIENT_2` (internal team numbers, E.164).

> Full enquiry details (email, WhatsApp number, preferred contact method, preferred date/time, message) are recorded in the Google Sheet - the WhatsApp notification is a quick alert, not the full record.

---

## TEMPLATE 2 - `customer_enquiry_confirmation`

| Field | Value |
|---|---|
| **Template name** | `customer_enquiry_confirmation` |
| **Category** | `MARKETING` |
| **Language** | `en` |
| **Header** | **Document** - brochure PDF (served from `WHATSAPP_BROCHURE_URL`) |
| **Footer** | `Shadhil Builders & Constructions` (33 chars ≤ 60) |
| **Buttons** | None |

### Header - Document

The header is a **DOCUMENT** type that attaches the Shadhil Metro Heights brochure PDF. When submitting in Meta Business Manager, set the header format to `Document`.

The actual PDF file is sent at message-send time via the Cloud API - the template just declares the header format as document. The code in `sendCustomerConfirmation` reads `WHATSAPP_BROCHURE_URL` from env and passes it as the document link.

### Body text (2 placeholders)

```
🙏 Thank you for your enquiry with Shadhil Builders & Constructions. Dear {{1}}, we have received your request and our team will contact you within 24 hours. Your enquiry reference is {{2}}. 📎 Please find attached the Shadhil Metro Heights brochure for your reference. 🏡 We look forward to helping you find your dream home.
```

**Body length:** ~310 chars (well under the 1024-char limit). Warm, professional, reassuring - customer-facing. Mentions the attached brochure so the customer knows to look for it.

**Meta compliance checks:**
- No variable at the start of the body - body starts with "Thank you for your enquiry" (static text)
- No variable at the end of the body - body ends with "We look forward to helping you find your dream home." (static text)
- 2 variables in ~310 chars - plenty of surrounding static text (well within Meta's density rule)

### Placeholder mapping (order must match `sendCustomerConfirmation` in `lib/whatsapp.ts`)

| Placeholder | Variable name | Data source | Notes |
|---|---|---|---|
| `{{1}}` | `firstName` | `fullName` → first token (`fullName.trim().split(/\s+/)[0]`) | Customer's first name only |
| `{{2}}` | `enquiryId` | `generateEnquiryId()` | Same ID shown to the customer on the success screen |

**Recipient:** the customer's WhatsApp number (`whatsapp` field, normalized E.164). Only sent when the customer opted in (`whatsappOptIn`).

**Document header:** the brochure PDF at `WHATSAPP_BROCHURE_URL` is attached automatically. If the env var is not set, the message is sent without the document (body only).

---

## Submission checklist (Meta Business Manager)

- [ ] Template names are lowercase snake_case, ≤ 512 chars, no spaces - ✅ `internal_enquiry_notification`, `customer_enquiry_confirmation`
- [ ] Category set correctly: `UTILITY` (internal) / `MARKETING` (customer)
- [ ] Language `en`
- [ ] Body ≤ 1024 chars - ✅ both well under
- [ ] Footer ≤ 60 chars, text only, no variables - ✅
- [ ] Placeholder count matches the code exactly (4 internal / 2 customer)
- [ ] No variable at the start of the body - ✅ (both start with static text)
- [ ] No variable at the end of the body - ✅ (both end with static text)
- [ ] Sufficient static text between/around variables (Meta density rule) - ✅
- [ ] No promotional language in the UTILITY template - ✅
- [ ] Customer template header format set to **Document** in Meta Business Manager
- [ ] Set env vars to the exact template names above
- [ ] Set `WHATSAPP_BROCHURE_URL` to the public HTTPS URL of the brochure PDF