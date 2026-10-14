import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace } from "@/lib/auth/session";

export async function GET(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const platform = searchParams.get("platform");

    const where: any = {
      OR: [
        { isSystem: true },
        ...(workspace ? [{ workspaceId: workspace.id }] : []),
      ],
    };

    if (category && category !== "ALL") {
      where.category = category;
    }

    if (platform && platform !== "ALL") {
      where.targetPlatform = { in: ["ALL", platform] };
    }

    const templates = await prisma.contentTemplate.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ templates });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, category, targetPlatform, captionTemplate, sampleHashtags, imagePrompt } = body;

    if (!title || !captionTemplate) {
      return NextResponse.json(
        { error: "Title and caption template are required" },
        { status: 400 }
      );
    }

    const template = await prisma.contentTemplate.create({
      data: {
        workspaceId: workspace.id,
        title,
        description: description || "",
        category: category || "Promotion",
        targetPlatform: targetPlatform || "ALL",
        captionTemplate,
        sampleHashtags: sampleHashtags || "",
        imagePrompt: imagePrompt || null,
        isSystem: false,
      },
    });

    return NextResponse.json({ success: true, template });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to create template" },
      { status: 500 }
    );
  }
}
