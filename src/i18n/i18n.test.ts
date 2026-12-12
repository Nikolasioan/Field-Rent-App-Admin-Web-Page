import { el } from "./el";
import { en } from "./en";
import { interpolate } from "./I18nProvider";

describe("translations", () => {
  it("Greek has every English key and nothing else", () => {
    expect(Object.keys(el).sort()).toEqual(Object.keys(en).sort());
  });

  it("Greek keeps the same placeholders", () => {
    const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(el[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it("no text is empty", () => {
    for (const value of [...Object.values(en), ...Object.values(el)]) expect(value.trim()).not.toBe("");
  });
});

describe("interpolate", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(interpolate("Page {page} of {pages}", { page: 2, pages: 5 })).toBe("Page 2 of 5");
    expect(interpolate("Hi {name}", {})).toBe("Hi {name}");
  });
});
