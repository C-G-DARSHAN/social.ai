import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace } from "@/lib/auth/session";

export async function GET() {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const brandKit = await prisma.brandKit.findUnique({
      where: { workspaceId: workspace.id },
    });

    return NextResponse.json({
      brandKit,
      businessProfile: workspace.businessProfile,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch brand kit" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const {
      brandColors,
      brandTone,
      writingStyle,
      preferredHashtags,
      prohibitedPhrases,
      ctaStyle,
      audiencePersonas,
      businessDescription,
    } = data;

    const brandKit = await prisma.brandKit.upsert({
      where: { workspaceId: workspace.id },
      create: {
        workspaceId: workspace.id,
        brandColors: brandColors || "#6366F1,#10B981,#F59E0B,#EC4899",
        brandTone: brandTone || "Friendly and professional",
        writingStyle: writingStyle || "Engaging",
        preferredHashtags: preferredHashtags || "#SocialAI",
        prohibitedPhrases: prohibitedPhrases || "",
        ctaStyle: ctaStyle || "Direct",
        audiencePersonas: typeof audiencePersonas === "string" ? audiencePersonas : JSON.stringify(audiencePersonas || []),
      },
      update: {
        brandColors,
        brandTone,
        writingStyle,
        preferredHashtags,
        prohibitedPhrases,
        ctaStyle,
        audiencePersonas: typeof audiencePersonas === "string" ? audiencePersonas : JSON.stringify(audiencePersonas || []),
      },
    });

    if (businessDescription && workspace.businessProfile) {
      await prisma.businessProfile.update({
        where: { workspaceId: workspace.id },
        data: { description: businessDescription },
      });
    }

    return NextResponse.json({ success: true, brandKit });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update brand kit" },
      { status: 500 }
    );
  }
}
