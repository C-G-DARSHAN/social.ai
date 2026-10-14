import { NextResponse } from "next/server";
import { getCurrentWorkspace } from "@/lib/auth/session";
import { generateContent } from "@/lib/ai";
import prisma from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Pull workspace business profile & brand kit defaults if omitted
    const businessName = body.businessName || workspace.businessProfile?.businessName || workspace.name;
    const industry = body.industry || workspace.businessProfile?.industry || "General";
    const targetAudience = body.targetAudience || workspace.businessProfile?.targetAudience;
    const tone = body.tone || workspace.brandKit?.brandTone;

    const brandRules = {
      prohibitedPhrases: workspace.brandKit?.prohibitedPhrases || undefined,
      preferredHashtags: workspace.brandKit?.preferredHashtags || undefined,
      writingStyle: workspace.brandKit?.writingStyle || undefined,
    };

    const result = await generateContent({
      ...body,
      businessName,
      industry,
      targetAudience,
      tone,
      brandRules,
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
        aiTextGenerations: 1,
      },
      update: {
        aiTextGenerations: { increment: 1 },
      },
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("AI generation API error:", err);
    return NextResponse.json(
      { error: err.message || "AI generation failed" },
      { status: 500 }
    );
  }
}
