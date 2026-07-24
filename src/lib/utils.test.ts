import { describe, it, expect } from "vitest";
import { toLocalDateString, getPriorityStyle, formatDueDate } from "./utils";

describe("toLocalDateString", () => {
  it("formats a date using local year-month-day, not UTC", () => {
    // July 15, 2026, local midnight
    const date = new Date(2026, 6, 15); // month is 0-indexed: 6 = July
    expect(toLocalDateString(date)).toBe("2026-07-15");
  });

  it("pads single-digit months and days with a leading zero", () => {
    const date = new Date(2026, 0, 5); // Jan 5
    expect(toLocalDateString(date)).toBe("2026-01-05");
  });
});

describe("getPriorityStyle", () => {
  it("returns the correct class string for a known priority", () => {
    expect(getPriorityStyle("urgent")).toContain("text-destructive");
  });

  it("falls back to medium's style for an unrecognized priority", () => {
    expect(getPriorityStyle("not-a-real-priority")).toBe(
      getPriorityStyle("medium"),
    );
  });
});

describe("formatDueDate", () => {
  it("formats an ISO date string as 'Mon DD'", () => {
    expect(formatDueDate("2026-03-05")).toMatch(/Mar 5/);
  });
});
