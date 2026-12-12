import { describe, expect, it } from "vitest";

import { safeExternalUrl } from "./safeUrl";

describe("safeExternalUrl", () => {
  it("keeps http and https links", () => {
    expect(safeExternalUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(safeExternalUrl("http://example.com")).toBe("http://example.com/");
  });

  it("refuses anything that could run code or isn't a full address", () => {
    for (const value of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,hi", "/users", "example.com", "", null]) {
      expect(safeExternalUrl(value)).toBeNull();
    }
  });
});
