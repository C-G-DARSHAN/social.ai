import { NextResponse } from "next/server";
import prisma from "@/lib/db/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { name, email, password, organizationName } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const workspaceName = organizationName || `${name}'s Workspace`;
    const slug = `${workspaceName.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now().toString().slice(-4)}`;

    // Create user and associated workspace
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: "USER",
        memberships: {
          create: {
            role: "OWNER",
            workspace: {
              create: {
                name: workspaceName,
                slug,
                businessProfile: {
                  create: {
                    businessName: workspaceName,
                    industry: "Other",
                    description: "Brand description to be updated in onboarding.",
                    targetAudience: "General audience",
                    location: "Global",
                    marketingObjectives: "Brand awareness, lead generation",
                  },
                },
                brandKit: {
                  create: {
                    brandTone: "Friendly and professional",
                    writingStyle: "Clear and modern",
                  },
                },
              },
            },
          },
        },
      },
      include: {
        memberships: {
          include: {
            workspace: true,
          },
        },
      },
    });

    const membership = user.memberships[0];
    const workspaceId = membership.workspaceId;

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      workspaceId,
      role: "OWNER",
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        workspaceId,
      },
      redirectTo: "/onboarding",
    });
  } catch (err: any) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create account" },
      { status: 500 }
    );
  }
}
