import { NextResponse } from "next/server";
import { getCurrentWorkspace } from "@/lib/auth/session";
import { generateImage } from "@/lib/ai";
import prisma from "@/lib/db/prisma";
import { uploadFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      prompt,
      visualStyle = "Photorealistic",
      aspectRatio = "1:1",
      overlayText,
      negativePrompt,
      numInferenceSteps = 25,
      seed,
    } = body;

    if (!Number.isInteger(numInferenceSteps) || numInferenceSteps < 10 || numInferenceSteps > 40) {
      return NextResponse.json({ error: "Inference steps must be between 10 and 40.", code: "INVALID_SETTINGS" }, { status: 400 });
    }
    if (seed !== undefined && seed !== null && (!Number.isInteger(seed) || seed < 0 || seed > 2147483647)) {
      return NextResponse.json({ error: "Seed must be a positive 32-bit integer.", code: "INVALID_SETTINGS" }, { status: 400 });
    }

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "A valid prompt is required for image generation.", code: "INVALID_PROMPT" },
        { status: 400 }
      );
    }

    // Server-side authoritative mode derivation
    const wsData = await prisma.workspace.findUnique({
      where: { id: workspace.id },
      include: { businessProfile: true },
    });
    const isWorkspaceDemo = wsData?.demoMode ?? true;
    const mode = isWorkspaceDemo ? "DEMO" : (body.mode === "DEMO" ? "DEMO" : "LIVE");

    // Pre-flight check for live mode credentials
    if (mode === "LIVE") {
      const provider = (process.env.AI_IMAGE_PROVIDER || "").toLowerCase().trim();
      const apiKey = process.env.AI_IMAGE_API_KEY?.trim();
      if (!provider || provider === "demo" || (provider !== "colab" && !apiKey)) {
        return NextResponse.json(
          {
            error:
              "Live AI image generation requires AI_IMAGE_API_KEY and AI_IMAGE_PROVIDER (e.g. 'openai') configured in your environment.",
            code: "AI_IMAGE_KEY_MISSING",
          },
          { status: 400 }
        );
      }
    }

    const businessName = wsData?.businessProfile?.businessName || wsData?.name || workspace.name;
    const industry = wsData?.businessProfile?.industry || "cafe";

    const result = await generateImage({
      prompt: prompt.trim(),
      businessName,
      businessCategory: industry,
      industry,
      visualStyle,
      aspectRatio,
      overlayText,
      negativePrompt,
      numInferenceSteps,
      seed,
      mode,
    });

    // If imageBuffer was produced (Live generation), persist to storage
    let finalUrl = result.url;
    let storageKey: string | undefined = undefined;
    let sizeBytes = 250000;
    let mimeType = result.mimeType || "image/png";

    if (result.imageBuffer) {
      sizeBytes = result.imageBuffer.length;
      try {
        const ext = mimeType === "image/png" ? ".png" : ".jpg";
        const uploaded = await uploadFile(
          result.imageBuffer,
          `ai-gen-${Date.now()}${ext}`,
          mimeType
        );
        finalUrl = uploaded.url;
        storageKey = uploaded.storageKey;
        sizeBytes = uploaded.sizeBytes;
      } catch (uploadErr) {
        throw new Error(`Generated image could not be saved to local storage: ${uploadErr instanceof Error ? uploadErr.message : "storage error"}`);
      }
    } else if (!result.isDemo) {
      throw new Error("The image provider returned no image data; nothing was saved.");
    }

    // Persist to MediaAsset to ensure durability in user's library
    let mediaAsset;
    try {
      const ext = mimeType === "image/png" ? ".png" : ".jpg";
      mediaAsset = await prisma.mediaAsset.create({
        data: {
          workspaceId: workspace.id,
          filename: `ai-gen-${Date.now()}${ext}`,
          originalName: `ai-gen-${prompt.slice(0, 30).replace(/[^a-zA-Z0-9]/g, "-")}${ext}`,
          mimeType,
          sizeBytes,
          storageUrl: finalUrl,
          storageKey,
          tags: `${visualStyle}, AI Generated, ${aspectRatio}, ${mode}`,
          generationPrompt: prompt.trim(),
          negativePrompt: negativePrompt || null,
          generationSettings: JSON.stringify({ aspectRatio, numInferenceSteps, visualStyle }),
          modelName: result.provider,
          generatedAt: new Date(),
          seed: seed ?? null,
          isDemo: result.isDemo,
          width: aspectRatio === "16:9" ? 672 : aspectRatio === "9:16" ? 384 : aspectRatio === "4:5" ? 448 : 512,
          height: aspectRatio === "16:9" ? 384 : aspectRatio === "9:16" ? 672 : aspectRatio === "4:5" ? 560 : 512,
        },
      });
    } catch (mediaErr) {
      if (storageKey) {
        const { deleteFile } = await import("@/lib/storage");
        await deleteFile(storageKey, finalUrl);
      }
      throw new Error(`Generated image was stored but its media record could not be saved: ${mediaErr instanceof Error ? mediaErr.message : "database error"}`);
    }

    // Track usage
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      await prisma.usageRecord.upsert({
        where: {
          workspaceId_month: {
            workspaceId: workspace.id,
            month: currentMonth,
          },
        },
        create: {
          workspaceId: workspace.id,
          month: currentMonth,
          aiImageGenerations: 1,
        },
        update: {
          aiImageGenerations: { increment: 1 },
        },
      });
    } catch (usageErr) {
      console.warn("Failed to increment usage record:", usageErr);
    }

    return NextResponse.json({
      url: finalUrl,
      aspectRatio: result.aspectRatio,
      prompt: result.prompt,
      style: result.style,
      isDemo: result.isDemo,
      provider: result.provider,
      attribution: result.attribution,
      mode,
      mediaAssetId: mediaAsset?.id,
    });
  } catch (err: any) {
    console.error("AI image generation error:", err);
    return NextResponse.json(
      { error: err.message || "Image generation failed", code: "IMAGE_GENERATION_FAILED" },
      { status: 400 }
    );
  }
}
