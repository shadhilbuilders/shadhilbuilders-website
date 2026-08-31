import { describe, it, expect } from "vitest";
import { feedbackSchema, FEEDBACK_PROJECTS } from "@/lib/feedback-schema";

const valid = {
  rating: 5,
  page: "/feedback",
  project: "shadhil-metro-heights",
};

describe("feedbackSchema", () => {
  it("parses rating-only feedback", () => {
    const result = feedbackSchema.safeParse({ rating: 5 });
    expect(result.success).toBe(true);
  });

  it("rejects missing or zero rating", () => {
    expect(feedbackSchema.safeParse({}).success).toBe(false);
    expect(feedbackSchema.safeParse({ rating: 0 }).success).toBe(false);
  });

  it("rejects out-of-range rating", () => {
    expect(feedbackSchema.safeParse({ rating: 6 }).success).toBe(false);
    expect(feedbackSchema.safeParse({ rating: 3.5 }).success).toBe(false);
  });

  it("accepts full feedback with optional fields", () => {
    const result = feedbackSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rating).toBe(5);
      expect(result.data.page).toBe("/feedback");
      expect(result.data.project).toBe("shadhil-metro-heights");
    }
  });

  it("rejects unknown project slugs", () => {
    expect(
      feedbackSchema.safeParse({ rating: 4, project: "made-up-project" }).success
    ).toBe(false);
  });

  it("rejects phone with letters or wrong length", () => {
    expect(feedbackSchema.safeParse({ rating: 4, phone: "abcdefghij" }).success).toBe(false);
    expect(feedbackSchema.safeParse({ rating: 4, phone: "12345" }).success).toBe(false);
  });

  it("rejects messages over 2000 chars", () => {
    expect(
      feedbackSchema.safeParse({ rating: 4, message: "x".repeat(2001) }).success
    ).toBe(false);
  });

  it("honeypot must be empty", () => {
    expect(feedbackSchema.safeParse({ rating: 4, website: "spam.example" }).success).toBe(false);
  });

  it("name under 2 chars after trim is rejected", () => {
    expect(feedbackSchema.safeParse({ rating: 4, name: " " }).success).toBe(false);
  });

  it("FEEDBACK_PROJECTS comes from the schema's allowed set", () => {
    expect(FEEDBACK_PROJECTS).toContain("shadhil-metro-heights");
  });
});