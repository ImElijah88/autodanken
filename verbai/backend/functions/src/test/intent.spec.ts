import { describe, expect, it } from "vitest";

import { parseIntent } from "../intent";

describe("parseIntent", () => {
  it("parses price commands", () => {
    const parsed = parseIntent("price Huntsman Knife Fade");
    expect(parsed.type).toBe("price");
    if (parsed.type === "price") {
      expect(parsed.itemName).toBe("Huntsman Knife Fade");
    }
  });

  it("parses watch commands with optional alert flag", () => {
    const parsed = parseIntent("watch AWP | Asiimov 155.5 off");
    expect(parsed.type).toBe("watch");
    if (parsed.type === "watch") {
      expect(parsed.itemName).toBe("AWP | Asiimov");
      expect(parsed.targetPrice).toBeCloseTo(155.5);
      expect(parsed.alertOn).toBe(false);
    }
  });

  it("parses unwatch commands", () => {
    const parsed = parseIntent("unwatch Huntsman Knife Fade");
    expect(parsed.type).toBe("unwatch");
  });

  it("parses list watch commands", () => {
    const parsed = parseIntent("list watch");
    expect(parsed.type).toBe("list_watch");
  });

  it("flags malformed input as unknown", () => {
    const parsed = parseIntent("watch something without price");
    expect(parsed.type).toBe("unknown");
  });
});
