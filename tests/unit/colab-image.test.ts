import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateImage } from "@/lib/ai";

describe("Colab Stable Diffusion image provider", () => {
  const originalEnv = process.env;
  beforeEach(() => { process.env = { ...originalEnv }; });
  afterEach(() => { process.env = originalEnv; vi.restoreAllMocks(); });

  it("sends bounded generation requests with server bearer auth and returns image bytes", async () => {
    process.env.AI_IMAGE_PROVIDER = "colab";
    process.env.COLAB_IMAGE_API_URL = "https://session.trycloudflare.com/";
    process.env.COLAB_IMAGE_API_TOKEN = "session-secret";
    const pngBase64 = "iVBORw0KGgo=";
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({ images: [{ mime_type: "image/png", data: pngBase64 }] }),
    } as Response);

    const result = await generateImage({ prompt: "Poster for the event", negativePrompt: "blur", numInferenceSteps: 22, seed: 9, visualStyle: "Editorial Magazine", aspectRatio: "4:5", mode: "LIVE" });
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("https://session.trycloudflare.com/generate");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer session-secret" });
    expect(JSON.parse(String(init?.body))).toMatchObject({ width: 448, height: 560, num_inference_steps: 22, negative_prompt: "blur", seed: 9 });
    expect(result.provider).toContain("Google Colab GPU");
    expect(result.imageBuffer?.toString("base64")).toBe(pngBase64);
  });

  it("fails clearly when the Colab session is not configured", async () => {
    process.env.AI_IMAGE_PROVIDER = "colab";
    delete process.env.COLAB_IMAGE_API_URL;
    delete process.env.COLAB_IMAGE_API_TOKEN;
    await expect(generateImage({ prompt: "test", visualStyle: "Photorealistic", aspectRatio: "1:1", mode: "LIVE" })).rejects.toThrow(/Start the Colab notebook/);
  });
});
