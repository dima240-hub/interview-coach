import { afterEach, describe, expect, it, vi } from "vitest";
import { isFocusFree } from "./focus";

const body = {};
const inside = {};
const outside = {};
// Vitest runs without a DOM, so only the parts isFocusFree reads are faked.
const section = { contains: (node: unknown) => node === inside } as unknown as HTMLElement;

describe("isFocusFree", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    { focus: "on the body", activeElement: body, section, expected: true },
    { focus: "inside the section", activeElement: inside, section, expected: true },
    { focus: "elsewhere on the page", activeElement: outside, section, expected: false },
    { focus: "on the body, with no section", activeElement: body, section: null, expected: true },
    { focus: "elsewhere, with no section", activeElement: outside, section: null, expected: false },
  ])("returns $expected when focus is $focus", ({ activeElement, section, expected }) => {
    vi.stubGlobal("document", { activeElement, body });

    expect(isFocusFree(section)).toBe(expected);
  });
});
