import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace } from "@/lib/auth/session";
import { uploadFile, deleteFile } from "@/lib/storage";

export async function GET(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "image" | "video" | "all"
    const search = searchParams.get("search");

    const where: any = {
      workspaceId: workspace.id,
    };

    if (type === "image") {
      where.mimeType = { startsWith: "image/" };
    } else if (type === "video") {
      where.mimeType = { startsWith: "video/" };
    }

    if (search) {
      where.OR = [
        { filename: { contains: search } },
        { originalName: { contains: search } },
        { tags: { contains: search } },
        { generationPrompt: { contains: search } },
      ];
    }

    const media = await prisma.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ media });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch media" },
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

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const tags = formData.get("tags") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploaded = await uploadFile(buffer, file.name, file.type);

    const asset = await prisma.mediaAsset.create({
      data: {
        workspaceId: workspace.id,
        filename: uploaded.filename,
        originalName: file.name,
        mimeType: file.type,
        sizeBytes: uploaded.sizeBytes,
        storageUrl: uploaded.url,
        storageKey: uploaded.storageKey,
        tags: tags || undefined,
      },
    });

    return NextResponse.json({ success: true, asset });
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err.message || "Upload failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await request.json();
    const asset = await prisma.mediaAsset.findFirst({
      where: { id, workspaceId: workspace.id },
    });

    if (!asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    await deleteFile(asset.storageKey || undefined, asset.storageUrl);
    await prisma.mediaAsset.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to delete media asset" },
      { status: 500 }
    );
  }
}
