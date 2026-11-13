// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// The server action talks to Sheets and the CRM; the form's job here is what it
// renders and what it puts in the FormData, not delivery.
vi.mock("@/app/actions/lead", () => ({
  submitLead: vi.fn(async () => ({ status: "idle" })),
}));

import { LeadForm, LEAD_FORM_ID } from "@/components/lead-form";

describe("LeadForm compact variant", () => {
  it("renders only the three required controls", () => {
    render(<LeadForm variant="compact" submitMode="external" />);
    expect(screen.getByLabelText(/Full Name/i)).toBeTruthy();
    expect(screen.getByLabelText(/Phone Number/i)).toBeTruthy();
    expect(screen.getByLabelText(/Requirement/i)).toBeTruthy();

    expect(screen.queryByLabelText(/WhatsApp Number/i)).toBeNull();
    expect(screen.queryByLabelText(/^Email$/i)).toBeNull();
    expect(screen.queryByLabelText(/Message/i)).toBeNull();
    expect(screen.queryByLabelText(/Preferred contact method/i)).toBeNull();
  });

  it("carries the external form id and renders no submit of its own", () => {
    const { container } = render(<LeadForm variant="compact" submitMode="external" />);
    const form = container.querySelector("form");
    expect(form?.id).toBe(LEAD_FORM_ID);
    expect(container.querySelector('button[type="submit"]')).toBeNull();
  });

  it("keeps the inline submit on the default full form", () => {
    const { container } = render(<LeadForm />);
    expect(container.querySelector("form")?.id).toBe("");
    expect(container.querySelector('button[type="submit"]')).not.toBeNull();
    expect(screen.getByLabelText(/WhatsApp Number/i)).toBeTruthy();
    expect(screen.getByLabelText(/Message/i)).toBeTruthy();
  });

  it("submits source=homepage-modal and the project slug", async () => {
    const { submitLead } = await import("@/app/actions/lead");
    const { container } = render(
      <LeadForm
        variant="compact"
        submitMode="external"
        source="homepage-modal"
        projectSlug="shadhil-metro-heights"
      />
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Test Lead" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Requirement/i), {
      target: { value: "site-visit" },
    });

    await act(async () => {
      fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    });

    expect(submitLead).toHaveBeenCalledTimes(1);
    const formData = (submitLead as unknown as { mock: { calls: [unknown, FormData][] } })
      .mock.calls[0][1];
    expect(formData.get("source")).toBe("homepage-modal");
    expect(formData.get("projectSlug")).toBe("shadhil-metro-heights");
  });
});
