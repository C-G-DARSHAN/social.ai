import React from "react";
import Link from "next/link";
import { Sparkles, Code2, Cpu, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          Final Year Major Project
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
          About Social.ai
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          An engineering-first social media management, content generation, and automation platform engineered for modern businesses.
        </p>
      </div>

      <div className="p-8 rounded-2xl border border-border bg-card space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Project Vision & Motivation</h2>
        <p className="text-muted-foreground leading-relaxed">
          Small businesses, cafes, local retailers, and agencies frequently struggle with fragmented social media pipelines. A business owner must draft captions in one tool, design graphics in another, copy content into a scheduler, and review analytics on disparate dashboards.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          <strong>Social.ai</strong> unifies the entire workflow into one cohesive, autonomous workspace. Inspired by GravityWrite and modern marketing suites, the platform enables creators to define their brand guidelines once, generate structured platform-tailored copy, design visuals, schedule across channels via a persistent background worker, and audit execution metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border border-border bg-card space-y-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-foreground">AI Orchestration</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Multi-provider architecture supporting Google Gemini, OpenAI, and high-fidelity fallback simulation engines.
          </p>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card space-y-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-foreground">Modern Full-Stack</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Built with Next.js 14 App Router, TypeScript, Prisma ORM, Tailwind CSS, and Recharts.
          </p>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card space-y-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-foreground">Workspace Isolation</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Multi-tenant security isolation, role-based member permissions, and encrypted token credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
