/**
 * The root <form> id used when LeadForm renders with `submitMode="external"`,
 * so the enquiry dialog's pinned footer button can target it with
 * `form={LEAD_FORM_ID}`.
 *
 * It lives in its own module because the dialog lazy-loads LeadForm: importing
 * the constant from "@/components/lead-form" would pull react-hook-form, zod
 * and framer-motion into the initial bundle for the sake of one string.
 *
 * Fixed rather than per-instance: exactly one external-submit form mounts per
 * page, and a second one would be a bug.
 */
export const LEAD_FORM_ID = "enquiry-form";
