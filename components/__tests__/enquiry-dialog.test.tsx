// @vitest-environment jsdom
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnquiryDialog, EnquiryOpenButton } from "@/components/enquiry-dialog";
import { COOKIE_CONSENT_RESOLVED, ENQUIRY_MODAL_OPEN } from "@/lib/ui-events";

// The dialog's job is the trigger policy and the panel chrome. The form itself
// has its own tests, and mocking it keeps this file about one thing.
vi.mock("@/components/lead-form", () => ({
  LEAD_FORM_ID: "enquiry-form",
  LeadForm: () => (
    <form id="enquiry-form">
      <input name="fullName" aria-label="Full Name" />
    </form>
  ),
}));

function viewport(scrollY: number) {
  Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
  Object.defineProperty(window, "scrollY", {
    value: scrollY,
    configurable: true,
    writable: true,
  });
}

function scrollPastThreshold() {
  viewport(700);
  window.dispatchEvent(new Event("scroll"));
}

function settleConsent() {
  window.localStorage.setItem("cookie-consent-v1", "accepted");
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_RESOLVED));
}

function runTimer() {
  act(() => {
    vi.advanceTimersByTime(8000);
  });
}

function dialogEl(container: HTMLElement) {
  return container.querySelector("dialog") as HTMLDialogElement;
}

/** jsdom in this setup exposes no Storage (opaque origin), so back it ourselves. */
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(key) ? (map.get(key) as string) : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
  } as Storage;
}

function installStorage() {
  Object.defineProperty(window, "localStorage", {
    value: memoryStorage(),
    configurable: true,
  });
  Object.defineProperty(window, "sessionStorage", {
    value: memoryStorage(),
    configurable: true,
  });
}

beforeEach(() => {
  // jsdom 25 implements neither method.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };

  installStorage();
  viewport(0);
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 0;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EnquiryDialog trigger policy", () => {
  it("renders closed and mounts no form", () => {
    const { container } = render(<EnquiryDialog projectSlug="shadhil-metro-heights" />);
    expect(dialogEl(container).open).toBe(false);
    expect(container.querySelector("#enquiry-form")).toBeNull();
  });

  it("does not open while consent is unresolved", () => {
    const { container } = render(<EnquiryDialog />);
    scrollPastThreshold();
    runTimer();
    expect(dialogEl(container).open).toBe(false);
  });

  it("does not open on the timer alone", () => {
    const { container } = render(<EnquiryDialog />);
    settleConsent();
    runTimer();
    expect(dialogEl(container).open).toBe(false);
  });

  it("does not open on scroll alone", () => {
    const { container } = render(<EnquiryDialog />);
    settleConsent();
    scrollPastThreshold();
    expect(dialogEl(container).open).toBe(false);
  });

  it("opens once consent, the delay and the scroll threshold are all satisfied", async () => {
    const { container } = render(<EnquiryDialog projectSlug="shadhil-metro-heights" />);
    act(() => {
      settleConsent();
      runTimer();
      scrollPastThreshold();
    });
    expect(dialogEl(container).open).toBe(true);
    // The form is a lazy chunk (react-hook-form + zod stay out of the initial
    // bundle), so it lands one microtask after the dialog opens. Flush that
    // promise instead of polling - the suite runs on fake timers.
    await act(async () => {});
    expect(container.querySelector("#enquiry-form")).not.toBeNull();
    expect(window.sessionStorage.getItem("enquiry-modal-v1")).toBe("1");
  });

  it("opens for a returning visitor whose consent is already stored", () => {
    window.localStorage.setItem("cookie-consent-v1", "accepted");
    const { container } = render(<EnquiryDialog />);
    runTimer();
    scrollPastThreshold();
    expect(dialogEl(container).open).toBe(true);
  });

  it("opens at most once per session", () => {
    const { container } = render(<EnquiryDialog />);
    settleConsent();
    runTimer();
    scrollPastThreshold();
    const dialog = dialogEl(container);
    expect(dialog.open).toBe(true);

    act(() => {
      dialog.close();
    });
    expect(dialog.open).toBe(false);

    scrollPastThreshold();
    runTimer();
    expect(dialog.open).toBe(false);
  });

  it("opens on the manual event even after a submission", () => {
    window.localStorage.setItem("enquiry-modal-submitted", "1");
    const { container } = render(<EnquiryDialog />);
    act(() => {
      window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_OPEN));
    });
    expect(dialogEl(container).open).toBe(true);
  });

  it("does not treat itself as another open dialog", () => {
    const { container } = render(<EnquiryDialog />);
    act(() => {
      window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_OPEN));
    });
    // The guard's selector must exclude this dialog; only a foreign dialog
    // should ever match it.
    expect(document.querySelector("dialog[open]:not(#enquiry-modal)")).toBeNull();
  });

  it("shows the project and price line when a slug is passed and omits it otherwise", () => {
    const withProject = render(<EnquiryDialog projectSlug="shadhil-metro-heights" />);
    expect(withProject.container.textContent).toContain("Shadhil Metro Heights");
    expect(withProject.container.textContent).toContain("₹6,499/sq. ft.");
    withProject.unmount();

    const withoutProject = render(<EnquiryDialog />);
    expect(withoutProject.container.textContent).not.toContain("Shadhil Metro Heights");
  });

  it("closes on the close button and reports it to the trigger", () => {
    const { container } = render(<EnquiryDialog />);
    act(() => {
      window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_OPEN));
    });
    const dialog = dialogEl(container);
    expect(dialog.open).toBe(true);

    fireEvent.click(container.querySelector('button[aria-label="Close"]') as Element);
    expect(dialog.open).toBe(false);
  });

  it("renders the pinned submit against the external form id", () => {
    const { container } = render(<EnquiryDialog />);
    act(() => {
      window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_OPEN));
    });
    const submit = container.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submit.getAttribute("form")).toBe("enquiry-form");
    expect(submit.textContent).toContain("Request a callback");
    expect(container.querySelector("#enquiry-dialog-note")?.textContent).toContain(
      "No spam"
    );
  });

  it("gives the close button a 44px hit area", () => {
    const { container } = render(<EnquiryDialog />);
    const close = container.querySelector('button[aria-label="Close"]') as HTMLElement;
    expect(close.className).toContain("size-11");
  });
});

describe("EnquiryOpenButton", () => {
  it("sits inside the sentence with no button padding", () => {
    const { container } = render(<EnquiryOpenButton />);
    const classes = (container.querySelector("button") as HTMLButtonElement).className.split(
      /\s+/
    );
    expect(classes).toContain("inline");
    expect(classes).toContain("p-0");
    expect(classes).not.toContain("px-5");
    expect(classes).not.toContain("py-2");
    expect(classes).not.toContain("h-10");
  });

  it("reads as a link: brand accent, always underlined", () => {
    const { container } = render(<EnquiryOpenButton />);
    const classes = (container.querySelector("button") as HTMLButtonElement).className.split(
      /\s+/
    );
    expect(classes).toContain("text-brand-secondary");
    expect(classes).toContain("underline");
    expect(classes).toContain("underline-offset-4");
  });

  it("marks itself as a dialog trigger", () => {
    const { container } = render(<EnquiryOpenButton />);
    const button = container.querySelector("button") as HTMLButtonElement;
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("dispatches the open event on click", () => {
    const seen = vi.fn();
    window.addEventListener(ENQUIRY_MODAL_OPEN, seen);
    const { container } = render(<EnquiryOpenButton />);
    fireEvent.click(container.querySelector("button") as Element);
    expect(seen).toHaveBeenCalledTimes(1);
    window.removeEventListener(ENQUIRY_MODAL_OPEN, seen);
  });
});
