import React from "react";
import Link from "next/link";
import {
  Wand2,
  Calendar,
  Image as ImageIcon,
  Clock,
  Share2,
  Palette,
  Layers,
  BarChart3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function FeaturesPage() {
  const featureList = [
    {
      icon: Wand2,
      color: "text-indigo-500 bg-indigo-500/10",
      title: "AI Content Studio",
      desc: "Structured content generation engine engineered for high social conversion.",
      bullets: [
        "12+ purpose-built formats (promotional, product launch, customer poll, behind the scenes)",
        "Automated hook generator with high-CTR attention grabbers",
        "Multi-platform output customized for Instagram, X, LinkedIn, and Facebook simultaneously",
        "One-click rewrite controls: Shorten, Expand, Change Tone, or Improve Hook",
      ],
    },
    {
      icon: ImageIcon,
      color: "text-violet-500 bg-violet-500/10",
      title: "Creative AI Image Canvas",
      desc: "Generate and format high-resolution promotional imagery on demand.",
      bullets: [
        "Multiple aspect ratios: 1:1 Square, 4:5 Portrait, 16:9 Landscape, 9:16 Story",
        "Commercial visual styles: Photorealistic, Minimal, Editorial, Product Photography, Illustration",
        "Integrated text-overlay and branding placement options",
        "Instant attachment to multi-platform composer drafts",
      ],
    },
    {
      icon: Calendar,
      color: "text-emerald-500 bg-emerald-500/10",
      title: "Interactive Content Calendar",
      desc: "Full visual planning matrix for your upcoming social pipeline.",
      bullets: [
        "Month, Week, Day, and Agenda list views",
        "Drag-and-drop rescheduling with optimistic UI and rollback protection",
        "Status badges: Draft, Scheduled, Publishing, Published, and Failed",
        "Timezone support ensuring posts publish accurately to local audience peak hours",
      ],
    },
    {
      icon: Clock,
      color: "text-amber-500 bg-amber-500/10",
      title: "Smart Queue & Background Worker",
      desc: "Persistent background publishing engine that never misses a time slot.",
      bullets: [
        "Automatic next-slot selection based on configured business posting times",
        "Atomic database locks preventing duplicate publishing",
        "Exponential backoff retries on transient network errors",
        "Approval gates to prevent unauthorized post delivery",
      ],
    },
    {
      icon: Share2,
      color: "text-pink-500 bg-pink-500/10",
      title: "Multi-Platform Publishing Adapters",
      desc: "Direct integration architecture with major social networks.",
      bullets: [
        "Strict platform limit validation (character limits, carousel rules, media formats)",
        "Independent variant tracking per platform (one failure doesn't affect others)",
        "Official OAuth authorization architecture with encrypted token storage",
        "Transparent Demo Connection mode with simulated delivery",
      ],
    },
    {
      icon: Palette,
      color: "text-purple-500 bg-purple-500/10",
      title: "Brand Voice & Persona Guidelines",
      desc: "Keep your messaging completely consistent across all content.",
      bullets: [
        "Save brand colors, logo, and primary tone of voice",
        "Audience personas injected directly into AI system prompts",
        "Prohibited words and preferred hashtag lists",
        "Interactive brand voice simulator to test tone accuracy",
      ],
    },
    {
      icon: Layers,
      color: "text-cyan-500 bg-cyan-500/10",
      title: "Pre-Built Content Templates",
      desc: "Battle-tested formulas for rapid social posting.",
      bullets: [
        "Categories: Promotions, Launches, Engagement, Behind-the-Scenes, Holidays",
        "One-click loading into AI Studio or Post Composer",
        "Save high-performing posts as reusable company templates",
        "Platform-specific formatting blueprints",
      ],
    },
    {
      icon: BarChart3,
      color: "text-rose-500 bg-rose-500/10",
      title: "Performance Analytics & Auditing",
      desc: "Data-driven clarity on impressions, reach, and publishing reliability.",
      bullets: [
        "Aggregated reach, likes, comments, shares, and engagement rates",
        "Recharts interactive time-series visualizations",
        "Publishing success rate and detailed attempt logs",
        "Clear demo labeling when testing without live API keys",
      ],
    },
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
          Comprehensive Feature Set
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every tool you need to replace fragmented subscriptions with one intelligent AI platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {featureList.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="p-8 rounded-2xl border border-border bg-card hover:border-primary/40 transition-all space-y-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{item.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              <ul className="space-y-2 pt-2 text-sm text-muted-foreground border-t border-border/50">
                {item.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-16 text-center">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg"
        >
          Explore the Full Platform Free
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
