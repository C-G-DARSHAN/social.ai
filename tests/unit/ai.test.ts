import { describe, it, expect } from "vitest";
import { generateContent, generateImage } from "@/lib/ai";

describe("AI Content Generation Engine", () => {
  it("should generate structured social campaign output with platform variants", async () => {
    const result = await generateContent({
      businessName: "Brew Haven Cafe",
      industry: "Cafe & Hospitality",
      topic: "Artisanal Pour Over Specials",
      targetAudience: "College students and young professionals",
      tone: "Friendly and energetic",
      platforms: ["INSTAGRAM", "X", "LINKEDIN"],
      contentType: "Promotional post",
    });

    expect(result).toBeDefined();
    expect(result.headline).toContain("Brew Haven Cafe");
    expect(result.hook).toBeDefined();
    expect(result.mainMessage).toBeDefined();
    expect(result.callToAction).toBeDefined();
    expect(result.hashtags.length).toBeGreaterThan(0);
    expect(result.imagePrompt).toBeDefined();
    expect(result.platformVariants.length).toBe(3);

    const xVariant = result.platformVariants.find((v) => v.platform === "X");
    expect(xVariant).toBeDefined();
    expect(xVariant?.caption.length).toBeLessThanOrEqual(280);

    const igVariant = result.platformVariants.find((v) => v.platform === "INSTAGRAM");
    expect(igVariant).toBeDefined();
    expect(igVariant?.hashtags.length).toBeGreaterThan(0);
  });

  it("should generate on-brand demo visual assets with valid aspect ratio", async () => {
    const imageRes = await generateImage({
      prompt: "Morning latte with rosetta art",
      visualStyle: "Photorealistic",
      aspectRatio: "1:1",
      businessCategory: "cafe",
    });

    expect(imageRes).toBeDefined();
    expect(imageRes.url).toBeDefined();
    expect(imageRes.aspectRatio).toBe("1:1");
    expect(imageRes.isDemo).toBe(true);
  });
});
