import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { publishToPlatform } from "@/lib/publishing";

describe("Instagram Live Publishing Adapter Tests", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should dispatch Instagram posts to graph.instagram.com when token starts with IG", async () => {
    const mockFetch = vi.fn()
      // 1. Container creation
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: "ig_container_12345" }),
      })
      // 2. Container publish
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: "ig_media_67890" }),
      });

    global.fetch = mockFetch;

    const result = await publishToPlatform({
      platform: "INSTAGRAM",
      caption: "Special single-origin espresso release!",
      mediaUrls: ["https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800"],
      mode: "LIVE",
      account: {
        id: "acc_ig_1",
        accountHandle: "coffee_cafe_004",
        isDemo: false,
        status: "CONNECTED",
        credential: {
          accessToken: "IGAAQBkD5YH8FBZAGI2...",
        },
      },
    });

    expect(result.success).toBe(true);
    expect(result.externalId).toBe("ig_media_67890");
    expect(result.platform).toBe("INSTAGRAM");
    expect(mockFetch).toHaveBeenCalledTimes(2);

    const [firstUrl] = mockFetch.mock.calls[0];
    expect(firstUrl).toContain("https://graph.instagram.com/v19.0/");
    expect(firstUrl).toContain("/media");

    const [secondUrl] = mockFetch.mock.calls[1];
    expect(secondUrl).toContain("https://graph.instagram.com/v19.0/");
    expect(secondUrl).toContain("/media_publish");
    expect(secondUrl).toContain("creation_id=ig_container_12345");
  });

  it("should return clean error message if Instagram container creation fails", async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: {
          message: "The image could not be downloaded from the provided URL.",
          type: "OAuthException",
          code: 36003,
        },
      }),
    });

    global.fetch = mockFetch;

    const result = await publishToPlatform({
      platform: "INSTAGRAM",
      caption: "Test caption",
      mediaUrls: ["https://example.com/invalid.jpg"],
      mode: "LIVE",
      account: {
        id: "acc_ig_1",
        accountHandle: "coffee_cafe_004",
        isDemo: false,
        status: "CONNECTED",
        credential: {
          accessToken: "IGAAQBkD5YH8FBZAGI2...",
        },
      },
    });

    expect(result.success).toBe(false);
    expect(result.errorMessage).toContain("The image could not be downloaded");
  });
});
