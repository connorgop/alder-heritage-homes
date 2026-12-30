import { describe, expect, it, beforeEach, vi } from "vitest";
import { authenticateAdmin } from "./_core/adminAuth";
import { allowLeadRequest, honeypotFilled, resetLeadGuardsForTests } from "./leadGuard";
import { deliverLead } from "./leadDelivery";

describe("admin auth", () => {
  it("fails closed when the admin secret is missing", () => {
    const previousToken = process.env.ADMIN_ACCESS_TOKEN;
    const previousApp = process.env.CURSOR_APP_ID;
    process.env.ADMIN_ACCESS_TOKEN = "";
    process.env.CURSOR_APP_ID = "app-test";
    const req = { headers: { authorization: "Bearer anything" } } as never;
    expect(authenticateAdmin(req)).toBeNull();
    process.env.ADMIN_ACCESS_TOKEN = previousToken;
    process.env.CURSOR_APP_ID = previousApp;
  });

  it("fails closed when the publish marker is missing", () => {
    const previousToken = process.env.ADMIN_ACCESS_TOKEN;
    const previousApp = process.env.CURSOR_APP_ID;
    process.env.ADMIN_ACCESS_TOKEN = "secret-token";
    process.env.CURSOR_APP_ID = "";
    const req = { headers: { authorization: "Bearer secret-token" } } as never;
    expect(authenticateAdmin(req)).toBeNull();
    process.env.ADMIN_ACCESS_TOKEN = previousToken;
    process.env.CURSOR_APP_ID = previousApp;
  });
});

describe("lead guard", () => {
  beforeEach(() => resetLeadGuardsForTests());

  it("rate limits repeated lead posts from one IP", () => {
    for (let i = 0; i < 5; i++) expect(allowLeadRequest("203.0.113.10")).toBe(true);
    expect(allowLeadRequest("203.0.113.10")).toBe(false);
  });

  it("treats a filled honeypot as a bot", () => {
    expect(honeypotFilled("https://spam.example")).toBe(true);
    expect(honeypotFilled("")).toBe(false);
  });
});

describe("ntfy ping", () => {
  it("sends no lead details to the public topic", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal("fetch", fetchMock);
    await deliverLead({
      firstName: "Pat",
      lastName: "Seller",
      phone: "5595550100",
      email: "pat@example.com",
      address: "123 Main Street",
      city: "Fresno",
      situation: "Inherited",
    }).catch(() => undefined);

    const ntfyCall = fetchMock.mock.calls.find((call) => String(call[0]).includes("ntfy.sh"));
    expect(ntfyCall).toBeTruthy();
    const body = String(ntfyCall?.[1]?.body ?? "");
    expect(body).toBe("New lead, check email");
    expect(body).not.toContain("Pat");
    expect(body).not.toContain("5595550100");
    expect(body).not.toContain("123 Main");
    vi.unstubAllGlobals();
  });
});
