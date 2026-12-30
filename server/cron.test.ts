import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const schedule = vi.fn();

vi.mock("node-cron", () => ({
  default: {
    schedule,
  },
}));

vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe("startCronJobs", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    schedule.mockClear();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("does not schedule GBP post or weekly SEO audit reminder emails", async () => {
    const { startCronJobs } = await import("./cron");
    startCronJobs();

    const expressions = schedule.mock.calls.map((call) => call[0]);
    expect(expressions).toEqual(["0 0 * * 0"]);
    expect(expressions).not.toContain("0 16 * * 1");
    expect(expressions).not.toContain("0 9 * * 1,3,5");
  });

  it("keeps the GBP post library available for admin reuse", async () => {
    const { GBP_POSTS } = await import("./cron");
    expect(GBP_POSTS).toHaveLength(31);
    expect(GBP_POSTS[0]).toContain("Alder Heritage Homes");
  });
});
