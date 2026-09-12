import { describe, it, expect } from "vitest";
import { getPricedProjects, pickPricedProject, type Project } from "@/lib/projects";

const priced: Project = {
  slug: "priced",
  name: "Priced Villa",
  location: "Chennai",
  stats: [],
  highlights: [],
  specifications: [],
  amenities: [],
  included: [],
  notIncluded: [],
  gallery: [],
  floorPlans: [],
  pricing: {
    pricePerSqft: 6499,
    sizeRangeSqft: { min: 1407, max: 3804 },
    floorPlanSizes: [1866],
  },
};

const unpriced: Project = {
  ...priced,
  slug: "unpriced",
  name: "Unpriced Villa",
  pricing: { label: "Launch Price", value: "Contact us" },
};

describe("getPricedProjects", () => {
  it("excludes projects without structured pricing", () => {
    expect(getPricedProjects([priced, unpriced])).toEqual([
      {
        slug: "priced",
        name: "Priced Villa",
        pricePerSqft: 6499,
        sizeRangeSqft: { min: 1407, max: 3804 },
        floorPlanSizes: [1866],
      },
    ]);
  });
});

describe("pickPricedProject", () => {
  const options = getPricedProjects([
    priced,
    { ...priced, slug: "second", name: "Second" },
  ]);

  it("returns the matching slug", () => {
    expect(pickPricedProject(options, "second")?.slug).toBe("second");
  });

  it("falls back to the first eligible project for a missing or unknown slug", () => {
    expect(pickPricedProject(options, null)?.slug).toBe("priced");
    expect(pickPricedProject(options, "missing")?.slug).toBe("priced");
  });

  it("returns undefined when there are no priced projects", () => {
    expect(pickPricedProject([], "priced")).toBeUndefined();
  });
});
