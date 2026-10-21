import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildCampaignPrompt, generateContent } from "@/lib/ai";

const request = {
  topic: "Spring launch promotion", contentType: "Promotional post", objective: "Increase signups",
  targetAudience: "Local founders", tone: "Warm and direct", callToAction: "Register today",
  platforms: ["INSTAGRAM", "LINKEDIN"], mode: "LIVE",
};
const validGeminiResponse = {
  candidates: [{ content: { parts: [{ text: JSON.stringify({
    headline: "Spring launch", hook: "Build something new", mainMessage: "Join our spring launch.",
    callToAction: "Register today", hashtags: ["#Launch"], imagePrompt: "A spring event",
    suggestedPostingTime: "Friday morning", platformVariants: [
      { platform: "INSTAGRAM", hook: "Build something new", caption: "Join our spring launch. Register today", hashtags: ["#Launch"], characterCount: 40, callToAction: "Register today" },
      { platform: "LINKEDIN", hook: "Build something new", caption: "Join our spring launch. Register today", hashtags: ["#Launch"], characterCount: 40, callToAction: "Register today" },
    ],
  }) }] } }],
};

describe("text provider resilience", () => {
  const originalEnv = process.env;
  beforeEach(() => {
    process.env = { ...originalEnv, AI_TEXT_PROVIDER: "gemini", AI_TEXT_MODEL: "gemini-3.8-flash", AI_TEXT_API_KEY: "test-key" };
  });
  afterEach(() => { process.env = originalEnv; vi.restoreAllMocks(); });

  it("retries a temporary Gemini 503 and returns the structured campaign", async () => {
    const fetchSpy = vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: { message: "Temporary overload", status: "UNAVAILABLE" } }), { status: 503, headers: { "Retry-After": "0" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify(validGeminiResponse), { status: 200 }));
    const result = await generateContent(request);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(result.platformVariants.map((variant) => variant.platform)).toEqual(["INSTAGRAM", "LINKEDIN"]);
    expect(result.callToAction).toBe("Register today");
    expect(fetchSpy.mock.calls[0][0]).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent");
  });

  it("does not retry exhausted quota errors", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: "Quota exceeded for this project", status: "RESOURCE_EXHAUSTED" } }), { status: 429 })
    );
    await expect(generateContent(request)).rejects.toMatchObject({
      name: "AIProviderError", status: 429, code: "QUOTA_EXHAUSTED", retryable: false, attempts: 1,
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("stops after three total attempts for a persistent retryable 5xx", async () => {
    const overloaded = () => new Response(JSON.stringify({ error: { message: "Service unavailable", status: "UNAVAILABLE" } }), { status: 503, headers: { "Retry-After": "0" } });
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(overloaded()).mockResolvedValueOnce(overloaded()).mockResolvedValueOnce(overloaded());
    await expect(generateContent(request)).rejects.toMatchObject({ status: 503, code: "PROVIDER_UNAVAILABLE", retryable: true, attempts: 3 });
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it("includes campaign goal, voice, audience, CTA, content type and selected platforms in the provider prompt", () => {
    const prompt = buildCampaignPrompt(request);
    expect(prompt).toContain("Spring launch promotion");
    expect(prompt).toContain("Promotional post");
    expect(prompt).toContain("Warm and direct");
    expect(prompt).toContain("Local founders");
    expect(prompt).toContain("Increase signups");
    expect(prompt).toContain("Register today");
    expect(prompt).toContain('"platform": "INSTAGRAM"');
    expect(prompt).toContain('"platform": "LINKEDIN"');
  });
});
