import { NextResponse } from "next/server";
import { getCurrentWorkspace } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, action, tone } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    let refinedText = text;

    switch (action) {
      case "SHORTEN":
        // Crisp, punchy version
        refinedText = text
          .split("\n")
          .filter((line: string) => line.trim().length > 0)
          .slice(0, 2)
          .join(" ")
          .slice(0, 160) + " ✨";
        break;

      case "EXPAND":
        // Richer storytelling version
        refinedText = `${text}\n\nHere's why this matters:\n✨ Handcrafted consistency in every detail\n✨ Designed to solve your daily workflow hurdles\n✨ Backed by real community feedback\n\nDrop your thoughts below or share with a friend who needs to see this!`;
        break;

      case "CHANGE_TONE":
        const targetTone = tone || "Witty and energetic";
        refinedText = `[Tone: ${targetTone}]\n${text.replace(/(\. )/g, "! 🚀 ")}`;
        break;

      case "IMPROVE_HOOK":
        const hooks = [
          "Stop scrolling: this changes everything you thought about your daily routine.",
          "Most people get this completely wrong. Here's what actually works:",
          "If you only try one new thing this weekend, make it this:",
          "Behind the scenes secret: how we built our most requested feature yet.",
        ];
        const selectedHook = hooks[Math.floor(Math.random() * hooks.length)];
        refinedText = `${selectedHook}\n\n${text}`;
        break;

      case "GENERATE_HASHTAGS":
        const tags = ["#SocialGrowth", "#CommunityFirst", "#DailyInspo", "#SmallBusinessTips", "#TrendingNow"];
        refinedText = `${text}\n\n${tags.join(" ")}`;
        break;

      default:
        refinedText = text;
    }

    return NextResponse.json({ text: refinedText, action });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to refine text" },
      { status: 500 }
    );
  }
}
