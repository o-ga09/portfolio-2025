import { describe, expect, it } from "vitest";
import { getRecapMetadata, LATEST_RECAP_YEAR, RECAP_YEARS } from "./recap";

describe("recap", () => {
  it("uses the newest year as the latest recap", () => {
    expect(LATEST_RECAP_YEAR).toBe("2026");
    expect(RECAP_YEARS).toContain("2025");
  });

  it("builds metadata for an existing year", () => {
    const metadata = getRecapMetadata("2026");

    expect(metadata?.title).toContain("Recap 2026");
    expect(metadata?.alternates?.canonical).toBe("/recap/2026");
  });

  it("returns null for a year without a recap", () => {
    expect(getRecapMetadata("2024")).toBeNull();
    expect(getRecapMetadata("constructor")).toBeNull();
  });
});
