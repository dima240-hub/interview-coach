import { afterEach, describe, expect, it, vi } from "vitest";
import { getModel } from "./ai";

describe("getModel", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the AI_MODEL gateway ID when the config is valid", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "test-key");
    vi.stubEnv("AI_MODEL", "anthropic/claude-haiku-5-5");

    expect(getModel()).toBe("anthropic/claude-haiku-5-5");
  });

  it("throws when the API key is missing", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("AI_MODEL", "anthropic/claude-haiku-5-5");

    expect(() => getModel()).toThrow("AI_GATEWAY_API_KEY is missing.");
  });

  it("throws when AI_MODEL is not in provider/model form", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "test-key");
    vi.stubEnv("AI_MODEL", "claude-haiku");

    expect(() => getModel()).toThrow("AI_MODEL must be a gateway ID in provider/model form.");
  });
});
