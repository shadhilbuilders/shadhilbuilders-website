/**
 * Enquiry ID generator.
 *
 * Format: ENQ-YYYYMMDD-XXXXXX
 *   YYYYMMDD = current date (UTC)
 *   XXXXXX   = 6-char random alphanumeric (A-Z, 0-9)
 *
 * 36^6 = 2,176,782,336 combinations per day. Collision probability is
 * effectively zero even at high volume. No external state or counter
 * needed.
 */

const SUFFIX_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function randomSuffix(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SUFFIX_CHARS[Math.floor(Math.random() * SUFFIX_CHARS.length)];
  }
  return out;
}

function formatDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

function generateReferenceId(prefix: string, date: Date = new Date()): string {
  return `${prefix}-${formatDate(date)}-${randomSuffix(6)}`;
}

export { generateReferenceId };

export function generateEnquiryId(date: Date = new Date()): string {
  return generateReferenceId("ENQ", date);
}

export function generateFeedbackId(date: Date = new Date()): string {
  return generateReferenceId("FB", date);
}