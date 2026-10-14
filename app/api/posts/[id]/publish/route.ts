import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace, getCurrentUser } from "@/lib/auth/session";
import { publishToPlatform } from "@/lib/publishing";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    const workspace = await getCurrentWorkspace();
    if (!user || !workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findFirst({
      where: { id: params.id, workspaceId: workspace.id },
      include: {
        variants: true,
        media: { include: { mediaAsset: true } },
        workspace: { include: { socialAccounts: { include: { credential: true } } } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const mediaUrls = post.media.map((m) => m.mediaAsset.storageUrl);
    let allSucceeded = true;
    let anySimulated = false;

    for (const variant of post.variants) {
      const account = post.workspace.socialAccounts.find(
        (a) => a.platform.toUpperCase() === variant.platform.toUpperCase()
      ) || {
        id: "demo-account",
        accountHandle: `${workspace.slug}_${variant.platform.toLowerCase()}`,
        isDemo: true,
        status: "CONNECTED",
        credential: null,
      };

      const result = await publishToPlatform({
        platform: variant.platform,
        caption: variant.caption,
        hashtags: variant.hashtags || undefined,
        mediaUrls,
        account,
      });

      if (result.isSimulated) anySimulated = true;

      await prisma.publishingAttempt.create({
        data: {
          postId: post.id,
          platform: variant.platform,
          status: result.success
            ? result.isSimulated
              ? "SIMULATED"
              : "SUCCESS"
            : "FAILED",
          requestPayload: JSON.stringify({ caption: variant.caption, mediaUrls }),
          responsePayload: JSON.stringify(result.details || {}),
          externalId: result.externalId || null,
          errorMessage: result.errorMessage || null,
          latencyMs: result.latencyMs,
          isSimulated: result.isSimulated,
        },
      });

      if (result.success) {
        await prisma.postVariant.update({
          where: { id: variant.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            externalPostId: result.externalId,
          },
        });
      } else {
        allSucceeded = false;
        await prisma.postVariant.update({
          where: { id: variant.id },
          data: {
            status: "FAILED",
            errorMessage: result.errorMessage,
          },
        });
      }
    }

    const finalStatus = allSucceeded ? "PUBLISHED" : "FAILED";
    await prisma.post.update({
      where: { id: post.id },
      data: {
        status: finalStatus,
        publishedAt: allSucceeded ? new Date() : null,
      },
    });

    return NextResponse.json({
      success: allSucceeded,
      isSimulated: anySimulated,
      status: finalStatus,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Publishing operation failed" },
      { status: 500 }
    );
  }
}
