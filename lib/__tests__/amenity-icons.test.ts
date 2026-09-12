import { describe, it, expect } from "vitest";
import { amenityIcon } from "@/lib/amenity-icons";
import {
  Baby,
  Building2,
  Camera,
  Dumbbell,
  ShieldCheck,
  Waves,
} from "lucide-react";

describe("amenityIcon", () => {
  it("maps security camera keywords", () => {
    expect(amenityIcon("Security Camera")).toBe(Camera);
  });

  it("maps club house", () => {
    expect(amenityIcon("Club House")).toBe(Building2);
  });

  it("maps pool", () => {
    expect(amenityIcon("Covered Swimming Pool")).toBe(Waves);
  });

  it("maps gym", () => {
    expect(amenityIcon("Outdoor Gym")).toBe(Dumbbell);
  });

  it("maps children area", () => {
    expect(amenityIcon("Children's Area")).toBe(Baby);
  });

  it("falls back to ShieldCheck", () => {
    expect(amenityIcon("Unknown Feature")).toBe(ShieldCheck);
  });
});
