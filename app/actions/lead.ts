"use server";

import { leadSchema, getLeadAdapter } from "@/lib/lead";

export type LeadState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
};

export async function submitLead(
  _prev: LeadState,
  formData: FormData
): Promise<LeadState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    email: String(formData.get("email") ?? ""),
    requirement: String(formData.get("requirement") ?? ""),
    message: String(formData.get("message") ?? ""),
    contactMethod: (formData.get("contactMethod") as LeadInput["contactMethod"]) ?? "phone",
    preferredDate: String(formData.get("preferredDate") ?? ""),
    preferredTime: String(formData.get("preferredTime") ?? ""),
  };

  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as string;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", errors };
  }

  const adapter = getLeadAdapter();
  const result = await adapter.submit(parsed.data);

  if (!result.ok) {
    return { status: "error", message: result.error ?? "Something went wrong. Please try again." };
  }

  return { status: "success", message: "Thank you! We'll be in touch shortly." };
}

import type { LeadInput } from "@/lib/lead";
