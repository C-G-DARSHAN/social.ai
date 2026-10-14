import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { getCurrentWorkspace } from "@/lib/auth/session";

export async function GET() {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accounts = await prisma.socialAccount.findMany({
      where: { workspaceId: workspace.id },
      include: {
        credential: {
          select: {
            scope: true,
            tokenExpiresAt: true,
          },
        },
      },
      orderBy: { platform: "asc" },
    });

    return NextResponse.json({ accounts });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch social accounts" },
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
    const { platform, handle, isDemo = true } = body;

    if (!platform || !handle) {
      return NextResponse.json(
        { error: "Platform and handle are required" },
        { status: 400 }
      );
    }

    const cleanHandle = handle.replace(/^@/, "").toLowerCase();
    const account = await prisma.socialAccount.upsert({
      where: {
        workspaceId_platform_accountHandle: {
          workspaceId: workspace.id,
          platform: platform.toUpperCase(),
          accountHandle: cleanHandle,
        },
      },
      create: {
        workspaceId: workspace.id,
        platform: platform.toUpperCase(),
        accountHandle: cleanHandle,
        accountName: `${workspace.name} (${platform})`,
        followerCount: isDemo ? 5420 : 0,
        status: "CONNECTED",
        isDemo,
        lastSyncedAt: new Date(),
      },
      update: {
        status: "CONNECTED",
        isDemo,
        lastSyncedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, account });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to connect account" },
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
    const account = await prisma.socialAccount.findFirst({
      where: { id, workspaceId: workspace.id },
    });

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    await prisma.socialAccount.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to disconnect account" },
      { status: 500 }
    );
  }
}
