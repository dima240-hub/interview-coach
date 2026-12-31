import { describe, expect, it } from "vitest";
import { readText } from "./form-data";

describe("readText", () => {
  it("returns the field's text", () => {
    const formData = new FormData();
    formData.set("cv", "Five years of React.");

    expect(readText(formData, "cv")).toBe("Five years of React.");
  });

  it("returns an empty string when the field is missing", () => {
    expect(readText(new FormData(), "cv")).toBe("");
  });

  it("returns an empty string when the field is a file", () => {
    const formData = new FormData();
    formData.set("cv", new File(["cv"], "cv.pdf"));

    expect(readText(formData, "cv")).toBe("");
  });
});
