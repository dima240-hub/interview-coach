import { describe, expect, it } from "vitest";
import { readText } from "./form-data";

describe("readText", () => {
  it("returns the field's text", () => {
    const formData = new FormData();
    formData.set("jobTitle", "Frontend Developer");

    expect(readText(formData, "jobTitle")).toBe("Frontend Developer");
  });

  it("returns an empty string when the field is missing", () => {
    expect(readText(new FormData(), "jobTitle")).toBe("");
  });

  it("returns an empty string when the field is a file", () => {
    const formData = new FormData();
    formData.set("cv", new File(["cv"], "cv.pdf"));

    expect(readText(formData, "cv")).toBe("");
  });
});
