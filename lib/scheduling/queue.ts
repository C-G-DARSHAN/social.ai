import prisma from "@/lib/db/prisma";
import { publishToPlatform } from "@/lib/publishing";

const DAY_MAP: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

export async function calculateNextAvailableSlot(workspaceId: string): Promise<Date> {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
  });

  const preferredDays = (workspace?.preferredDays || "MON,TUE,WED,THU,FRI,SAT,SUN")
    .split(",")
    .map((d) => d.trim().toUpperCase());
  const preferredTimeSlots = (workspace?.preferredTimeSlots || "09:00,13:00,18:00,21:00")
    .split(",")
    .map((t) => t.trim());

  // Fetch upcoming scheduled posts to avoid colliding slots
  const upcomingPosts = await prisma.post.findMany({
    where: {
      workspaceId,
      status: "SCHEDULED",
      scheduledAt: { gte: new Date() },
    },
    select: { scheduledAt: true },
  });

  const bookedTimestamps = new Set(
    upcomingPosts
      .map((p) => p.scheduledAt?.getTime())
      .filter((t): t is number => typeof t === "number")
  );

  const now = new Date();
  // Search forward for the next 14 days
  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const candidateDate = new Date(now);
    candidateDate.setDate(now.getDate() + dayOffset);

    const dayName = Object.keys(DAY_MAP).find(
      (key) => DAY_MAP[key] === candidateDate.getDay()
    );

    if (dayName && preferredDays.includes(dayName)) {
      for (const slot of preferredTimeSlots) {
        const [hours, minutes] = slot.split(":").map(Number);
        const slotDate = new Date(candidateDate);
        slotDate.setHours(hours, minutes, 0, 0);

        // Slot must be at least 15 minutes in the future and not already booked
        if (slotDate.getTime() > now.getTime() + 15 * 60 * 1000) {
          if (!bookedTimestamps.has(slotDate.getTime())) {
            return slotDate;
          }
        }
      }
    }
  }

  // Fallback: 2 hours from now
  return new Date(Date.now() + 2 * 60 * 60 * 1000);
}

export async function schedulePostJob(postId: string, runAt: Date) {
  // Upsert scheduled job
  const existingJob = await prisma.scheduledJob.findFirst({
    where: { postId },
  });

  if (existingJob) {
    return await prisma.scheduledJob.update({
      where: { id: existingJob.id },
      data: {
        runAt,
        status: "QUEUED",
        attemptCount: 0,
        lastError: null,
      },
    });
  }

  return await prisma.scheduledJob.create({
    data: {
      postId,
      runAt,
      status: "QUEUED",
    },
  });
}

export async function cancelPostJob(postId: string) {
  return await prisma.scheduledJob.updateMany({
    where: { postId, status: { in: ["QUEUED", "RETRYING"] } },
    data: { status: "CANCELLED" },
  });
}

export async function processDueJobs(): Promise<{
  processedCount: number;
  results: Array<{ postId: string; success: boolean; isSimulated: boolean }>;
}> {
  const now = new Date();

  // Find due jobs
  const dueJobs = await prisma.scheduledJob.findMany({
    where: {
      runAt: { lte: now },
      status: { in: ["QUEUED", "RETRYING"] },
    },
    include: {
      post: {
        include: {
          variants: true,
          media: {
            include: { mediaAsset: true },
          },
          workspace: {
            include: {
              socialAccounts: {
                include: { credential: true },
              },
            },
          },
        },
      },
    },
    take: 10,
  });

  const results: Array<{ postId: string; success: boolean; isSimulated: boolean }> = [];

  for (const job of dueJobs) {
    const post = job.post;
    if (!post || post.status === "CANCELLED") {
      await prisma.scheduledJob.update({
        where: { id: job.id },
        data: { status: "CANCELLED" },
      });
      continue;
    }

    // Check approval workflow
    if (post.requiresApproval && post.status === "PENDING_APPROVAL") {
      // Post is awaiting approval; keep job waiting
      continue;
    }

    // Lock job
    await prisma.scheduledJob.update({
      where: { id: job.id },
      data: { status: "PROCESSING", lockedAt: new Date() },
    });

    const mediaUrls = post.media.map((m) => m.mediaAsset.storageUrl);
    let allSucceeded = true;
    let anySimulated = false;
    let failureReason = "";

    // Process each variant
    for (const variant of post.variants) {
      const socialAccount = post.workspace.socialAccounts.find(
        (acc) => acc.platform.toUpperCase() === variant.platform.toUpperCase()
      );

      const targetAccount = socialAccount || {
        id: "demo-account",
        accountHandle: `${post.workspace.slug}_${variant.platform.toLowerCase()}`,
        isDemo: true,
        status: "CONNECTED",
        credential: null,
      };

      const pubResult = await publishToPlatform({
        platform: variant.platform,
        caption: variant.caption,
        hashtags: variant.hashtags || undefined,
        mediaUrls,
        account: targetAccount,
      });

      if (pubResult.isSimulated) {
        anySimulated = true;
      }

      // Record publishing attempt
      await prisma.publishingAttempt.create({
        data: {
          postId: post.id,
          platform: variant.platform,
          status: pubResult.success
            ? pubResult.isSimulated
              ? "SIMULATED"
              : "SUCCESS"
            : "FAILED",
          requestPayload: JSON.stringify({ caption: variant.caption, mediaUrls }),
          responsePayload: JSON.stringify(pubResult.details || {}),
          externalId: pubResult.externalId || null,
          errorMessage: pubResult.errorMessage || null,
          latencyMs: pubResult.latencyMs,
          isSimulated: pubResult.isSimulated,
        },
      });

      if (pubResult.success) {
        await prisma.postVariant.update({
          where: { id: variant.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            externalPostId: pubResult.externalId,
          },
        });
      } else {
        allSucceeded = false;
        failureReason = pubResult.errorMessage || "Publishing failed";
        await prisma.postVariant.update({
          where: { id: variant.id },
          data: {
            status: "FAILED",
            errorMessage: pubResult.errorMessage,
          },
        });
      }
    }

    if (allSucceeded) {
      // Mark Post as Published
      await prisma.post.update({
        where: { id: post.id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      });

      await prisma.scheduledJob.update({
        where: { id: job.id },
        data: { status: "COMPLETED" },
      });

      // Send in-app notification
      await prisma.notification.create({
        data: {
          workspaceId: post.workspaceId,
          userId: post.createdById,
          type: "PUBLISH_SUCCESS",
          title: anySimulated ? "Post Published (Demo Mode)" : "Post Published Live",
          message: `Your post "${post.title || post.content.slice(0, 30)}..." has been successfully delivered to ${post.targetPlatforms}.`,
          link: `/dashboard/posts/${post.id}`,
        },
      });

      // Record Activity Log
      await prisma.activityLog.create({
        data: {
          workspaceId: post.workspaceId,
          userId: post.createdById,
          action: "POST_PUBLISHED",
          objectType: "Post",
          objectId: post.id,
          description: `Post published across ${post.targetPlatforms} (${anySimulated ? "Simulated Demo" : "Live"})`,
        },
      });

      results.push({ postId: post.id, success: true, isSimulated: anySimulated });
    } else {
      // Handle failure & bounded retry
      const nextAttempt = job.attemptCount + 1;
      const canRetry = nextAttempt <= job.maxRetries;

      if (canRetry) {
        // Exponential backoff: 2^attempt * 3 minutes
        const backoffMinutes = Math.pow(2, nextAttempt) * 3;
        const retryRunAt = new Date(Date.now() + backoffMinutes * 60 * 1000);

        await prisma.scheduledJob.update({
          where: { id: job.id },
          data: {
            status: "RETRYING",
            attemptCount: nextAttempt,
            lastError: failureReason,
            runAt: retryRunAt,
          },
        });
      } else {
        await prisma.scheduledJob.update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            attemptCount: nextAttempt,
            lastError: failureReason,
          },
        });

        await prisma.post.update({
          where: { id: post.id },
          data: { status: "FAILED" },
        });

        await prisma.notification.create({
          data: {
            workspaceId: post.workspaceId,
            userId: post.createdById,
            type: "PUBLISH_FAILED",
            title: "Post Publishing Failed",
            message: `Publishing failed for "${post.title || post.content.slice(0, 30)}": ${failureReason}`,
            link: `/dashboard/posts/${post.id}`,
          },
        });
      }

      results.push({ postId: post.id, success: false, isSimulated: anySimulated });
    }
  }

  return {
    processedCount: dueJobs.length,
    results,
  };
}
