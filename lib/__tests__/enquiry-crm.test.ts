import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  buildCrmLeadPayload,
  mirrorEnquiryToCrm,
} from "@/lib/enquiry-crm";

const validEnquiry = {
  fullName: "Amit Kumar",
  phone: "9876543210",
  email: "amit@example.com",
  requirement: "3 BHK villa",
  message: "Interested in a site visit",
  contactMethod: "whatsapp" as const,
  source: "website",
};

async function mockFetchOnce(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    text: vi.fn().mockResolvedValueOnce(JSON.stringify(body)),
    json: vi.fn().mockResolvedValueOnce(body),
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("mirrorEnquiryToCrm", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.stubEnv("CRM_PUBLIC_URL", "https://api.shadhilbuilders.in");
    vi.stubEnv("CRM_PUBLIC_API_KEY", "leads-key");
  });

  it("POSTs to /api/public/leads with the api key and returns ok on success", async () => {
    const fetchMock = await mockFetchOnce(201, {
      ok: true,
      id: "cm-lead-1",
      state: "NEW",
    });
    const result = await mirrorEnquiryToCrm(validEnquiry);
    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.shadhilbuilders.in/api/public/leads");
    expect((init.headers as Record<string, string>)["x-api-key"]).toBe("leads-key");
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body.fullName).toBe("Amit Kumar");
    expect(body.phone).toBe("9876543210");
  });

  it("returns ok:false and does NOT fetch when CRM env is missing", async () => {
    vi.stubEnv("CRM_PUBLIC_URL", "");
    vi.stubEnv("CRM_PUBLIC_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await mirrorEnquiryToCrm(validEnquiry);
    expect(result.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns ok:false when the API reports an error (never throws)", async () => {
    await mockFetchOnce(400, { message: "phone already exists" });
    const result = await mirrorEnquiryToCrm(validEnquiry);
    expect(result.ok).toBe(false);
    expect((result as { error: string }).error).toContain("HTTP 400");
  });

  it("buildCrmLeadPayload maps the enquiry shape without source (CRM forces LANDING)", () => {
    const payload = buildCrmLeadPayload(validEnquiry);
    expect(payload.fullName).toBe("Amit Kumar");
    expect(payload.email).toBe("amit@example.com");
    expect(payload.requirement).toBe("3 BHK villa");
    expect(payload.source).toBeUndefined();
  });

  it("buildCrmLeadPayload carries orgSlug/projectSlug/ownerId targeting", () => {
    const payload = buildCrmLeadPayload({
      ...validEnquiry,
      orgSlug: "shadhil-builders",
      projectSlug: "shadhil-metro-heights",
      ownerId: "usr-1",
    });
    expect(payload.orgSlug).toBe("shadhil-builders");
    expect(payload.projectSlug).toBe("shadhil-metro-heights");
    expect(payload.ownerId).toBe("usr-1");
  });

  it("falls back to CRM_DEFAULT_ORG_SLUG / CRM_DEFAULT_PROJECT_SLUG when the visitor picked nothing", () => {
    vi.stubEnv("CRM_DEFAULT_ORG_SLUG", "shadhil-builders");
    vi.stubEnv("CRM_DEFAULT_PROJECT_SLUG", "shadhil-metro-heights");
    try {
      const payload = buildCrmLeadPayload(validEnquiry);
      expect(payload.orgSlug).toBe("shadhil-builders");
      expect(payload.projectSlug).toBe("shadhil-metro-heights");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("the visitor's choice beats the env default", () => {
    vi.stubEnv("CRM_DEFAULT_ORG_SLUG", "shadhil-builders");
    vi.stubEnv("CRM_DEFAULT_PROJECT_SLUG", "shadhil-metro-heights");
    try {
      const payload = buildCrmLeadPayload({
        ...validEnquiry,
        orgSlug: "other-org",
        projectSlug: "villas",
      });
      expect(payload.orgSlug).toBe("other-org");
      expect(payload.projectSlug).toBe("villas");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("a whitespace-only default counts as unset, and org still falls back to the company slug", () => {
    vi.stubEnv("CRM_DEFAULT_ORG_SLUG", "   ");
    vi.stubEnv("CRM_DEFAULT_PROJECT_SLUG", "   ");
    try {
      const payload = buildCrmLeadPayload(validEnquiry);
      // site.orgSlug is the last resort for the org, so a bad env value cannot
      // silently send "" and let the CRM pick whatever its public org is.
      expect(payload.orgSlug).toBe("shadhil-builders");
      // No project constant exists, so blank stays blank and the CRM applies
      // its own fallback project.
      expect(payload.projectSlug).toBe("");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("buildCrmLeadPayload carries the phone country and omits it when absent", () => {
    expect(buildCrmLeadPayload({ ...validEnquiry, phoneCountry: "AE" }).phoneCountry).toBe("AE");
    expect("phoneCountry" in buildCrmLeadPayload(validEnquiry)).toBe(false);
  });

  it("sends phoneCountry in the POST body", async () => {
    const fetchMock = await mockFetchOnce(201, { ok: true });
    await mirrorEnquiryToCrm({ ...validEnquiry, phone: "501234567", phoneCountry: "AE" });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body.phone).toBe("501234567");
    expect(body.phoneCountry).toBe("AE");
  });

  it("buildCrmLeadPayload omits targeting as empty string when absent", () => {
    vi.stubEnv("CRM_DEFAULT_ORG_SLUG", "");
    vi.stubEnv("CRM_DEFAULT_PROJECT_SLUG", "");
    try {
      const payload = buildCrmLeadPayload({ ...validEnquiry, orgSlug: "", projectSlug: "" });
      expect(payload.projectSlug).toBe("");
      expect(payload.ownerId).toBe("");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
