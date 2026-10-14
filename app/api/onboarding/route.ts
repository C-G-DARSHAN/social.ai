import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentUser, getCurrentWorkspace } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const workspace = await getCurrentWorkspace();

    if (!user || !workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const {
      name,
      businessName,
      industry,
      website,
      description,
      targetAudience,
      location,
      timezone,
      marketingObjectives,
      brandColors,
      brandTone,
      writingStyle,
      preferredHashtags,
      wordsToAvoid,
      ctaStyle,
      preferredDays,
      preferredTimeSlots,
      demoAccountsToCreate,
    } = data;

    // 1. Update User name if provided
    if (name) {
      await prisma.user.update({
        where: { id: user.id },
        data: { name },
      });
    }

    // 2. Upsert Business Profile
    await prisma.businessProfile.upsert({
      where: { workspaceId: workspace.id },
      create: {
        workspaceId: workspace.id,
        businessName: businessName || workspace.name,
        industry: industry || "General",
        website: website || null,
        description: description || "",
        targetAudience: targetAudience || "",
        location: location || "Global",
        timezone: timezone || "Asia/Kolkata",
        marketingObjectives: Array.isArray(marketingObjectives)
          ? marketingObjectives.join(", ")
          : marketingObjectives || "",
      },
      update: {
        businessName: businessName || workspace.name,
        industry: industry || undefined,
        website: website || undefined,
        description: description || undefined,
        targetAudience: targetAudience || undefined,
        location: location || undefined,
        timezone: timezone || undefined,
        marketingObjectives: Array.isArray(marketingObjectives)
          ? marketingObjectives.join(", ")
          : marketingObjectives || undefined,
      },
    });

    // 3. Upsert Brand Kit
    await prisma.brandKit.upsert({
      where: { workspaceId: workspace.id },
      create: {
        workspaceId: workspace.id,
        brandColors: brandColors || "#6366F1,#10B981,#F59E0B,#EC4899",
        brandTone: brandTone || "Friendly, modern, and energetic",
        writingStyle: writingStyle || "Engaging and clear",
        preferredHashtags: preferredHashtags || "#SocialAI",
        prohibitedPhrases: wordsToAvoid || "",
        ctaStyle: ctaStyle || "Direct with clear action step",
      },
      update: {
        brandColors: brandColors || undefined,
        brandTone: brandTone || undefined,
        writingStyle: writingStyle || undefined,
        preferredHashtags: preferredHashtags || undefined,
        prohibitedPhrases: wordsToAvoid || undefined,
        ctaStyle: ctaStyle || undefined,
      },
    });

    // 4. Update Workspace posting preferences
    await prisma.workspace.update({
      where: { id: workspace.id },
      data: {
        name: businessName || workspace.name,
        preferredDays: preferredDays || undefined,
        preferredTimeSlots: preferredTimeSlots || undefined,
        timezone: timezone || undefined,
      },
    });

    // 5. If requested, initialize demo social accounts
    if (demoAccountsToCreate && Array.isArray(demoAccountsToCreate)) {
      for (const platform of demoAccountsToCreate) {
        const handle = `${(businessName || workspace.name).toLowerCase().replace(/[^a-z0-9]/g, "")}_${platform.toLowerCase()}`;
        await prisma.socialAccount.upsert({
          where: {
            workspaceId_platform_accountHandle: {
              workspaceId: workspace.id,
              platform: platform.toUpperCase(),
              accountHandle: handle,
            },
          },
          create: {
            workspaceId: workspace.id,
            platform: platform.toUpperCase(),
            accountHandle: handle,
            accountName: `${businessName || workspace.name} (${platform})`,
            followerCount: 1250,
            status: "CONNECTED",
            isDemo: true,
            lastSyncedAt: new Date(),
          },
          update: {
            status: "CONNECTED",
            isDemo: true,
          },
        });
      }
    }

    // 6. Record Activity
    await prisma.activityLog.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        action: "ONBOARDING_COMPLETED",
        objectType: "Workspace",
        objectId: workspace.id,
        description: `Completed onboarding profile for "${businessName || workspace.name}"`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Onboarding error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to save onboarding data" },
      { status: 500 }
    );
  }
}
