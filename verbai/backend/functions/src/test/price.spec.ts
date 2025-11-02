import { describe, expect, it } from "vitest";

import { mockPriceProvider } from "../providers/MockPriceProvider";

describe("MockPriceProvider", () => {
  it("returns a price for known items", async () => {
    const result = await mockPriceProvider.getPrice("Huntsman Knife Fade");
    expect(result).not.toBeNull();
    expect(result?.item).toBe("Huntsman Knife Fade");
    expect(result?.price).toBeGreaterThan(0);
    expect(result?.currency).toBe("USD");
  });

  it("returns null for unknown items", async () => {
    const result = await mockPriceProvider.getPrice("Nonexistent Item");
    expect(result).toBeNull();
  });
});
