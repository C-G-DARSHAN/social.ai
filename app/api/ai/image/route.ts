import { NextResponse } from "next/server";
import { getCurrentWorkspace } from "@/lib/auth/session";
import { generateImage } from "@/lib/ai";
import prisma from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { prompt, visualStyle = "Photorealistic", aspectRatio = "1:1", overlayText } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const result = await generateImage({
      prompt,
      businessCategory: workspace.businessProfile?.industry || "cafe",
      visualStyle,
      aspectRatio,
      overlayText,
    });

    // Track usage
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

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("AI image generation error:", err);
    return NextResponse.json(
      { error: err.message || "Image generation failed" },
      { status: 500 }
    );
  }
}
