// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EmiCalculator } from "@/components/emi-calculator";

const baseProps = {
  projectName: "Shadhil Metro Heights",
  pricePerSqft: 6499,
  sizeRangeSqft: { min: 1407, max: 3804 },
  floorPlanSizes: [2704, 1866, 1758],
  enquireBase: "",
};

describe("EmiCalculator", () => {
  it("defaults the price to the middle floor plan, not the range midpoint", () => {
    render(<EmiCalculator {...baseProps} />);
    // middle of [2704, 1866, 1758] is 1866 -> 1866 * 6499 = 12,131,634
    const priceInput = screen.getByLabelText("Property price") as HTMLInputElement;
    expect(priceInput.value).toBe((1866 * 6499).toLocaleString("en-IN"));
  });

  it("falls back to the range midpoint when floorPlanSizes is empty", () => {
    render(<EmiCalculator {...baseProps} floorPlanSizes={[]} />);
    const priceInput = screen.getByLabelText("Property price") as HTMLInputElement;
    const midpointSize = (1407 + 3804) / 2;
    expect(priceInput.value).toBe(Math.trunc(midpointSize * 6499).toLocaleString("en-IN"));
  });

  it("updates the EMI figure when a slider changes", () => {
    render(<EmiCalculator {...baseProps} />);
    const before = screen.getByTestId("emi-monthly-figure").textContent;

    const tenureSlider = screen.getByLabelText("Loan tenure");
    fireEvent.change(tenureSlider, { target: { value: "5" } });

    const after = screen.getByTestId("emi-monthly-figure").textContent;
    expect(after).not.toBe(before);
  });

  it("updates the EMI figure on manual price edit", () => {
    render(<EmiCalculator {...baseProps} />);
    const before = screen.getByTestId("emi-monthly-figure").textContent;

    const priceInput = screen.getByLabelText("Property price");
    fireEvent.change(priceInput, { target: { value: "5000000" } });

    const after = screen.getByTestId("emi-monthly-figure").textContent;
    expect(after).not.toBe(before);
  });

  it("does not render NaN and keeps the last valid price on empty/non-numeric input", () => {
    render(<EmiCalculator {...baseProps} />);
    const priceInput = screen.getByLabelText("Property price") as HTMLInputElement;
    const validValue = priceInput.value;

    fireEvent.change(priceInput, { target: { value: "" } });
    // Text field reflects what was typed (empty), but no NaN anywhere on screen.
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();

    fireEvent.blur(priceInput);
    // On blur, snaps back to the last valid formatted price.
    expect(priceInput.value).toBe(validValue);
  });

  it("clamps principal and shows a note when price is far below the down payment", () => {
    render(<EmiCalculator {...baseProps} />);
    const priceInput = screen.getByLabelText("Property price");
    fireEvent.change(priceInput, { target: { value: "1" } });

    const downSlider = screen.getByLabelText("Down payment");
    fireEvent.change(downSlider, { target: { value: "90" } });

    expect(
      screen.getByText(/price is lower than the down payment/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it("renders the missing-pricing fallback when pricePerSqft/sizeRangeSqft are absent", () => {
    render(
      <EmiCalculator
        projectName="Unpriced Project"
        enquireBase="/projects/unpriced-project"
      />
    );
    expect(
      screen.getByText(/Pricing not yet available for Unpriced Project/i)
    ).toBeInTheDocument();
    const cta = screen.getByRole("link", { name: /enquire now/i });
    expect(cta).toHaveAttribute("href", "/projects/unpriced-project#enquire");
  });

  it("builds the CTA href with the current scenario as query params", () => {
    render(<EmiCalculator {...baseProps} />);
    const cta = screen.getByRole("link", { name: /enquire about this villa/i });
    const href = cta.getAttribute("href") ?? "";
    expect(href).toContain("emi_price=");
    expect(href).toContain("emi_down=");
    expect(href).toContain("emi_rate=");
    expect(href).toContain("emi_tenure=");
    expect(href).toContain("#enquire");
    expect(href.startsWith("?")).toBe(true); // enquireBase="" -> same-page query string
  });
});
