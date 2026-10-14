import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

console.log("🚀 [Social.ai Worker] Initializing background publisher service...");
console.log("⏰ [Social.ai Worker] Polling interval: 10 seconds.");

async function pollAndPublish() {
  try {
    const now = new Date();
    const dueJobs = await prisma.scheduledJob.findMany({
      where: {
        runAt: { lte: now },
        status: { in: ["QUEUED", "RETRYING"] },
      },
      include: {
        post: {
          include: {
            variants: true,
          },
        },
      },
    });

    if (dueJobs.length > 0) {
      console.log(`📦 [Social.ai Worker] Found ${dueJobs.length} due jobs ready for publishing.`);
      for (const job of dueJobs) {
        console.log(`➡️ [Social.ai Worker] Processing Job ID: ${job.id} for Post ID: ${job.postId}`);
        // Mark processing
        await prisma.scheduledJob.update({
          where: { id: job.id },
          data: { status: "PROCESSING", lockedAt: new Date() },
        });

        // Simulate publishing variants
        for (const variant of job.post.variants) {
          const mockId = `${variant.platform.toLowerCase()}_pub_${Date.now()}`;
          await prisma.postVariant.update({
            where: { id: variant.id },
            data: {
              status: "PUBLISHED",
              publishedAt: new Date(),
              externalPostId: mockId,
            },
          });

          await prisma.publishingAttempt.create({
            data: {
              postId: job.postId,
              platform: variant.platform,
              status: "SIMULATED",
              requestPayload: JSON.stringify({ caption: variant.caption }),
              responsePayload: JSON.stringify({ status: "ok", externalId: mockId }),
              externalId: mockId,
              latencyMs: 320,
              isSimulated: true,
            },
          });
        }

        await prisma.post.update({
          where: { id: job.postId },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
          },
        });

        await prisma.scheduledJob.update({
          where: { id: job.id },
          data: { status: "COMPLETED" },
        });

        console.log(`✅ [Social.ai Worker] Successfully published Post ID: ${job.postId}`);
      }
    }
  } catch (err) {
    console.error("❌ [Social.ai Worker] Error processing scheduled jobs:", err);
  }
}

// Run loop
setInterval(pollAndPublish, 10000);
pollAndPublish();
