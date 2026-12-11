import { formatMoney, parseAmount, percentChange } from "./format";

describe("parseAmount", () => {
  it("reads euros with a dot or a comma", () => {
    expect(parseAmount("12.50")).toBe(1250);
    expect(parseAmount("12,5")).toBe(1250);
    expect(parseAmount(" 40 ")).toBe(4000);
  });

  it("refuses anything that isn't an amount", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("1.234")).toBeNull();
    expect(parseAmount("12e3")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
  });
});

describe("percentChange", () => {
  it("compares with the previous period", () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 100)).toBe(-50);
  });

  it("has nothing to compare with when the previous period was empty", () => {
    expect(percentChange(0, 0)).toBe(0);
    expect(percentChange(5, 0)).toBeNull();
  });
});

describe("formatMoney", () => {
  it("formats cents in the locale", () => {
    expect(formatMoney(123456, "eur", "en")).toBe("€1,234.56");
    expect(formatMoney(123456, "eur", "el")).toMatch(/1\.234,56\s€/);
  });
});
