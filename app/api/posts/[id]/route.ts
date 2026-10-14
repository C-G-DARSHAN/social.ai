import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace } from "@/lib/auth/session";
import { cancelPostJob } from "@/lib/scheduling/queue";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findFirst({
      where: {
        id: params.id,
        workspaceId: workspace.id,
      },
      include: {
        variants: {
          include: { socialAccount: true },
        },
        media: {
          include: { mediaAsset: true },
          orderBy: { position: "asc" },
        },
        attempts: {
          orderBy: { createdAt: "desc" },
        },
        scheduledJobs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch post" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const { title, content, status } = data;

    const existing = await prisma.post.findFirst({
      where: { id: params.id, workspaceId: workspace.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const updated = await prisma.post.update({
      where: { id: params.id },
      data: {
        title: title !== undefined ? title : undefined,
        content: content !== undefined ? content : undefined,
        status: status !== undefined ? status : undefined,
      },
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findFirst({
      where: { id: params.id, workspaceId: workspace.id },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Cancel any queued jobs
    await cancelPostJob(params.id);

    // Delete post and cascades
    await prisma.post.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to delete post" },
      { status: 500 }
    );
  }
}
