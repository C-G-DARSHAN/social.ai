import { describe, it, expect } from "vitest";
import { validatePostForPlatform, PLATFORM_LIMITS } from "@/lib/publishing";

describe("Social Platform Validators", () => {
  it("should validate X (Twitter) character limit correctly", () => {
    const validTweet = "A".repeat(250);
    const resultValid = validatePostForPlatform("X", validTweet);
    expect(resultValid.isValid).toBe(true);
    expect(resultValid.characterCount).toBe(250);

    const warningTweet = "A".repeat(270);
    const resultWarning = validatePostForPlatform("X", warningTweet);
    expect(resultWarning.isValid).toBe(true);
    expect(resultWarning.warnings.length).toBeGreaterThan(0);

    const invalidTweet = "A".repeat(300);
    const resultInvalid = validatePostForPlatform("X", invalidTweet);
    expect(resultInvalid.isValid).toBe(false);
    expect(resultInvalid.errors[0]).toContain("Caption exceeds X maximum limit of 280 characters");
  });

  it("should enforce media requirement for Instagram", () => {
    const caption = "Enjoying a fresh cup of specialty pour over coffee in Bengaluru!";
    // Missing media
    const resultNoMedia = validatePostForPlatform("INSTAGRAM", caption, []);
    expect(resultNoMedia.isValid).toBe(false);
    expect(resultNoMedia.errors[0]).toContain("INSTAGRAM requires at least one image or video");

    // With media
    const resultWithMedia = validatePostForPlatform("INSTAGRAM", caption, ["https://example.com/photo.jpg"]);
    expect(resultWithMedia.isValid).toBe(true);
  });

  it("should enforce Pinterest media requirement and length limits", () => {
    const validPin = "Aesthetic cafe decor inspiration";
    const resultWithoutMedia = validatePostForPlatform("PINTEREST", validPin, []);
    expect(resultWithoutMedia.isValid).toBe(false);

    const resultWithMedia = validatePostForPlatform("PINTEREST", validPin, ["https://example.com/pin.jpg"]);
    expect(resultWithMedia.isValid).toBe(true);
  });

  it("should validate LinkedIn character bounds", () => {
    const shortPost = "Excited to share our brand journey!";
    const res = validatePostForPlatform("LINKEDIN", shortPost);
    expect(res.isValid).toBe(true);
    expect(res.maxCharacters).toBe(3000);
  });
});
