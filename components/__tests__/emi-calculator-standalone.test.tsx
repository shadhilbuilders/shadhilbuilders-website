// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmiCalculatorStandalone } from "@/components/emi-calculator-standalone";
import type { PricedProject } from "@/lib/projects";

const replace = vi.fn();
let search = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => search,
  useRouter: () => ({ replace }),
}));

const options: PricedProject[] = [
  {
    slug: "shadhil-metro-heights",
    name: "Shadhil Metro Heights",
    pricePerSqft: 6499,
    sizeRangeSqft: { min: 1407, max: 3804 },
    floorPlanSizes: [2704, 1866, 1758],
  },
  {
    slug: "other-villas",
    name: "Other Villas",
    pricePerSqft: 5000,
    sizeRangeSqft: { min: 1000, max: 2000 },
    floorPlanSizes: [1000, 1500, 2000],
  },
];

describe("EmiCalculatorStandalone", () => {
  beforeEach(() => {
    search = new URLSearchParams();
    replace.mockReset();
  });

  it("falls back to the first priced project when no query is present", () => {
    render(<EmiCalculatorStandalone options={options} />);
    expect(screen.getByLabelText("Project")).toHaveValue("shadhil-metro-heights");
    const cta = screen.getByRole("link", { name: /enquire about this villa/i });
    expect(cta).toHaveAttribute("href", expect.stringContaining("/projects/shadhil-metro-heights?"));
  });

  it("honours ?project=slug deep links", () => {
    search = new URLSearchParams("project=other-villas");
    render(<EmiCalculatorStandalone options={options} />);
    expect(screen.getByLabelText("Project")).toHaveValue("other-villas");
    const priceInput = screen.getByLabelText("Property price") as HTMLInputElement;
    expect(priceInput.value).toBe((1500 * 5000).toLocaleString("en-IN"));
  });

  it("replaces the URL when the picker changes so the selection is shareable", () => {
    render(<EmiCalculatorStandalone options={options} />);
    fireEvent.change(screen.getByLabelText("Project"), { target: { value: "other-villas" } });
    expect(replace).toHaveBeenCalledWith("/emi-calculator?project=other-villas", { scroll: false });
  });

  it("shows an empty state when no project has structured pricing", () => {
    render(<EmiCalculatorStandalone options={[]} />);
    expect(screen.getByText(/pricing is not yet available/i)).toBeInTheDocument();
  });
});
