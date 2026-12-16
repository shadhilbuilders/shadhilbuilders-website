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
    expect(screen.getByLabelText(/^Country$/i)).toBeTruthy();
    expect(screen.getByLabelText(/Requirement/i)).toBeTruthy();

    expect(screen.queryByLabelText(/WhatsApp Number/i)).toBeNull();
    expect(screen.queryByLabelText(/^Email$/i)).toBeNull();
    expect(screen.queryByLabelText(/Message/i)).toBeNull();
    expect(screen.queryByLabelText(/Preferred contact method/i)).toBeNull();
  });

  it("defaults the country selector to India and labels options with dial codes", () => {
    render(<LeadForm variant="compact" submitMode="external" />);
    const select = screen.getByLabelText(/^Country$/i) as HTMLSelectElement;
    expect(select.value).toBe("IN");
    expect(screen.getByRole("option", { name: "India +91" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "United Arab Emirates +971" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Singapore +65" })).toBeTruthy();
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
  });

  it("drops message, contact method and preferred date from the full form", () => {
    render(<LeadForm />);
    expect(screen.queryByLabelText(/Message/i)).toBeNull();
    expect(screen.queryByLabelText(/Preferred contact method/i)).toBeNull();
    expect(screen.queryByLabelText(/Preferred date/i)).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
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
    // India is the default, so the untouched common path still names a country.
    expect(formData.get("phoneCountry")).toBe("IN");
  });
});

describe("LeadForm same-as-WhatsApp checkbox", () => {
  it("only exists on the full form, where the WhatsApp field does", () => {
    const { unmount } = render(<LeadForm variant="compact" submitMode="external" />);
    expect(screen.queryByLabelText(/same number as my WhatsApp/i)).toBeNull();
    unmount();

    render(<LeadForm />);
    expect(screen.getByLabelText(/same number as my WhatsApp/i)).toBeTruthy();
  });

  it("hides the WhatsApp field when checked and brings it back when unchecked", () => {
    render(<LeadForm />);
    expect(screen.getByLabelText(/WhatsApp Number/i)).toBeTruthy();

    fireEvent.click(screen.getByLabelText(/same number as my WhatsApp/i));
    expect(screen.queryByLabelText(/WhatsApp Number/i)).toBeNull();

    fireEvent.click(screen.getByLabelText(/same number as my WhatsApp/i));
    expect(screen.getByLabelText(/WhatsApp Number/i)).toBeTruthy();
  });

  it("submits the phone number as the WhatsApp number", async () => {
    const { submitLead } = await import("@/app/actions/lead");
    const callsBefore = (submitLead as unknown as { mock: { calls: unknown[] } }).mock.calls.length;

    const { container } = render(<LeadForm />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Same Number" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText(/Requirement/i), {
      target: { value: "site-visit" },
    });
    fireEvent.click(screen.getByLabelText(/same number as my WhatsApp/i));

    await act(async () => {
      fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    });

    const calls = (submitLead as unknown as { mock: { calls: [unknown, FormData][] } }).mock
      .calls;
    expect(calls.length).toBe(callsBefore + 1);
    const formData = calls[calls.length - 1][1];
    expect(formData.get("phone")).toBe("9876543210");
    expect(formData.get("whatsapp")).toBe("9876543210");
  });
});

describe("LeadForm success scroll", () => {
  it("scrolls the enclosing block (the Schedule a Site Visit card) into view", async () => {
    const { submitLead } = await import("@/app/actions/lead");
    (submitLead as unknown as { mockResolvedValueOnce: (v: unknown) => void }).mockResolvedValueOnce({
      status: "success",
      message: "Thank you, Arun! Your enquiry has been submitted successfully.",
      enquiryId: "ENQ-TEST-1",
    });

    const { container } = render(
      <div data-lead-form-anchor>
        <LeadForm />
      </div>
    );

    // jsdom has no layout, so the anchor's scrollIntoView is stubbed per element.
    const anchor = container.querySelector("[data-lead-form-anchor]") as HTMLElement;
    const scroll = vi.fn();
    anchor.scrollIntoView = scroll;

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Arun Kumar" } });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "9876543210" } });
    fireEvent.change(screen.getByLabelText(/Requirement/i), { target: { value: "site-visit" } });

    await act(async () => {
      fireEvent.submit(container.querySelector("form") as HTMLFormElement);
    });
    // the form exits before the success panel mounts
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1200));
    });

    expect(screen.getByRole("status")).toBeTruthy();
    expect(scroll).toHaveBeenCalledWith({ block: "start" });
  });
});
