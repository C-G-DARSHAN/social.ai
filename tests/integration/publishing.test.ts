import { describe, it, expect } from "vitest";
import { publishToPlatform } from "@/lib/publishing";

describe("Publishing Adapter Integration", () => {
  it("should cleanly execute simulated demo publishing with external IDs and latency", async () => {
    const account = {
      id: "demo-account-1",
      accountHandle: "brewhavencafe",
      isDemo: true,
      status: "CONNECTED",
      credential: null,
    };

    const result = await publishToPlatform({
      platform: "INSTAGRAM",
      caption: "Fresh weekend cold brew pour!",
      mediaUrls: ["https://example.com/brew.jpg"],
      account,
    });

    expect(result.success).toBe(true);
    expect(result.isSimulated).toBe(true);
    expect(result.externalId).toBeDefined();
    expect(result.externalId).toContain("instagram_demo_");
    expect(result.latencyMs).toBeGreaterThan(0);
    expect(result.details?.note).toContain("Simulated publishing executed successfully in Demo Mode");
  });

  it("should fail validation before making network calls when media is missing on Instagram", async () => {
    const account = {
      id: "demo-account-2",
      accountHandle: "brewhavencafe",
      isDemo: true,
      status: "CONNECTED",
      credential: null,
    };

    const result = await publishToPlatform({
      platform: "INSTAGRAM",
      caption: "Caption without media",
      mediaUrls: [],
      account,
    });

    expect(result.success).toBe(false);
    expect(result.errorMessage).toContain("requires at least one image or video");
  });
});
