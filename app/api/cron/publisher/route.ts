import { NextResponse } from "next/server";
import { processDueJobs } from "@/lib/scheduling/queue";

export async function GET() {
  try {
    const outcome = await processDueJobs();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...outcome,
    });
  } catch (err: any) {
    console.error("Cron publisher error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process due jobs" },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}
