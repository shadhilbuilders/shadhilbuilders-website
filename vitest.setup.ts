import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest doesn't auto-run RTL's cleanup between tests (that's a
// jest-specific auto-registration) - do it explicitly so each `render()`
// in a component test file starts from an empty DOM.
afterEach(() => {
  cleanup();
});
