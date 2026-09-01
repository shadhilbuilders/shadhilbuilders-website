import { z } from "zod";

// Project slugs mirror `projects` in lib/projects.ts (single source of truth
// for what is acceptable; the UI derives display labels from that array).
export const FEEDBACK_PROJECTS = ["shadhil-metro-heights"] as const;

export const feedbackSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(100, "Name is too long")
    .optional()
    .or(z.literal("")),
  // Shape-validated here (digits, 10-13); normalized to E.164 by
  // normalizePhone in the server action so both tables share one format.
  phone: z
    .string()
    .regex(/^$|^\d{10,13}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  // Required. The form always sends a number (client default 0 = "none
  // picked"), which min(1) rejects with the friendly message. No .default()
  // here: Zod defaults are returned without validation, silently accepting
  // rating-less payloads.
  rating: z
    .number({ error: "Please choose a rating" })
    .int("Please choose a rating")
    .min(1, "Please choose a rating")
    .max(5, "Please choose a rating"),
  project: z.enum(FEEDBACK_PROJECTS).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .max(2000, "Message is too long")
    .optional()
    .or(z.literal("")),
  page: z.string().max(200).optional().or(z.literal("")),
  // Honeypot - must be empty for real users
  website: z.string().max(0, "Invalid submission").optional().or(z.literal("")),
});

export type FeedbackInput = z.input<typeof feedbackSchema>;
export type FeedbackData = z.output<typeof feedbackSchema>;