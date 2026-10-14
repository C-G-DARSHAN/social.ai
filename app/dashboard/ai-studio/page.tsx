"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wand2,
  Sparkles,
  Copy,
  Check,
  Send,
  Layers,
  ArrowRight,
  RefreshCw,
  Scissors,
  Maximize2,
  Smile,
  Zap,
  Image as ImageIcon,
  Share2,
  CheckCircle2,
  Sliders,
} from "lucide-react";

export default function AIStudioPage() {
  const router = useRouter();
  const [topic, setTopic] = useState("Weekend Cascara Nitro Cold Brew Launch");
  const [contentType, setContentType] = useState("Promotional post");
  const [objective, setObjective] = useState("Drive footfall and beverage awareness");
  const [targetAudience, setTargetAudience] = useState("College students and remote devs");
  const [tone, setTone] = useState("Friendly, modern, energetic");
  const [captionLength, setCaptionLength] = useState<"short" | "medium" | "long">("medium");
  const [callToAction, setCallToAction] = useState("Visit our Indiranagar cafe or tap link in bio");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    "INSTAGRAM",
    "LINKEDIN",
    "X",
  ]);

  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedDraft, setSavedDraft] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);
  const [selectedPlatformTab, setSelectedPlatformTab] = useState("INSTAGRAM");

  useEffect(() => {
    // Generate initial post automatically on mount for instant demonstration
    handleGenerate();
  }, []);

  const togglePlatform = (plat: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat]
    );
  };

  const handleGenerate = async () => {
    setLoading(true);
    setSavedDraft(false);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          contentType,
          objective,
          targetAudience,
          tone,
          captionLength,
          callToAction,
          platforms: selectedPlatforms.length ? selectedPlatforms : ["INSTAGRAM"],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedResult(data);
        if (data.platformVariants?.length) {
          setSelectedPlatformTab(data.platformVariants[0].platform);
        }
      }
    } catch (e) {
      console.error("AI generation failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleRefine = async (action: string) => {
    if (!generatedResult) return;
    setRefining(true);
    try {
      const activeVariant =
        generatedResult.platformVariants?.find(
          (v: any) => v.platform === selectedPlatformTab
        ) || generatedResult.platformVariants?.[0];

      const res = await fetch("/api/ai/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: activeVariant.caption,
          action,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedResult((prev: any) => ({
          ...prev,
          platformVariants: prev.platformVariants.map((v: any) =>
            v.platform === selectedPlatformTab ? { ...v, caption: data.text } : v
          ),
        }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefining(false);
    }
  };

  const handleCopy = () => {
    const activeVariant =
      generatedResult.platformVariants?.find(
        (v: any) => v.platform === selectedPlatformTab
      ) || generatedResult.platformVariants?.[0];

    if (activeVariant) {
      navigator.clipboard.writeText(
        `${activeVariant.caption}\n\n${activeVariant.hashtags?.join(" ") || ""}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveDraft = async () => {
    if (!generatedResult) return;
    setLoading(true);
    try {
      const activeVariant =
        generatedResult.platformVariants?.find(
          (v: any) => v.platform === selectedPlatformTab
        ) || generatedResult.platformVariants?.[0];

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: generatedResult.headline,
          content: activeVariant.caption,
          platforms: [selectedPlatformTab],
          action: "DRAFT",
          variants: generatedResult.platformVariants,
        }),
      });

      if (res.ok) {
        setSavedDraft(true);
        setTimeout(() => setSavedDraft(false), 3000);
      }
    } catch (e) {
      console.error("Draft save failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInComposer = () => {
    const activeVariant =
      generatedResult.platformVariants?.find(
        (v: any) => v.platform === selectedPlatformTab
      ) || generatedResult.platformVariants?.[0];

    localStorage.setItem(
      "social_ai_composer_prefill",
      JSON.stringify({
        title: generatedResult.headline,
        content: activeVariant.caption,
        platforms: selectedPlatforms,
        variants: generatedResult.platformVariants,
      })
    );
    router.push("/dashboard/posts/new");
  };

  const activeVariant =
    generatedResult?.platformVariants?.find(
      (v: any) => v.platform === selectedPlatformTab
    ) || generatedResult?.platformVariants?.[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            AI Content Studio
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
            Multi-Platform Campaign Generator
          </h1>
          <p className="text-xs text-muted-foreground">
            Generate high-converting headlines, hooks, structured captions, and platform variants in seconds
          </p>
        </div>

        {generatedResult && (
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-muted border border-border text-muted-foreground flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Provider: {generatedResult.provider} ({generatedResult.model})
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Input Configuration Form */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-border bg-card space-y-5">
          <div className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center justify-between">
            <span>Campaign Parameters</span>
            <Sliders className="w-4 h-4 text-primary" />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Campaign Topic or Promotion
              </label>
              <textarea
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. 20% Off Weekend Cold Brews at our Indiranagar Cafe"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Content Type
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>Promotional post</option>
                  <option>Product announcement</option>
                  <option>Engagement post</option>
                  <option>Behind-the-scenes post</option>
                  <option>Educational post</option>
                  <option>Customer testimonial draft</option>
                  <option>Event announcement</option>
                  <option>Festival greeting</option>
                  <option>Informational carousel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Brand Voice Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>Friendly, modern, energetic</option>
                  <option>Professional, authoritative</option>
                  <option>Witty, casual, humorous</option>
                  <option>Sensory, mouth-watering</option>
                  <option>Inspiring, community-focused</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Target Audience
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Call to Action (CTA)
              </label>
              <input
                type="text"
                value={callToAction}
                onChange={(e) => setCallToAction(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Target Platforms Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                Target Channels for Custom Variants
              </label>
              <div className="flex flex-wrap gap-2">
                {["INSTAGRAM", "LINKEDIN", "X", "FACEBOOK", "PINTEREST"].map((p) => {
                  const isChecked = selectedPlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                        isChecked
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/20 disabled:opacity-50"
            >
              <Wand2 className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Generating Campaign..." : "Generate AI Content"}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Structured Output & Refinement Workspace */}
        <div className="lg:col-span-7 space-y-4">
          {generatedResult ? (
            <div className="p-6 rounded-2xl border border-border bg-card space-y-5">
              {/* Strategic Insights Header */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">Headline Hook:</span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {generatedResult.suggestedPostingTime}
                  </span>
                </div>
                <p className="text-sm font-bold text-foreground">
                  {generatedResult.headline}
                </p>
                <p className="text-xs text-muted-foreground italic">
                  Image Prompt: &quot;{generatedResult.imagePrompt}&quot;
                </p>
              </div>

              {/* Platform Variant Switcher */}
              <div className="border-b border-border flex items-center justify-between overflow-x-auto pb-1">
                <div className="flex items-center gap-2">
                  {generatedResult.platformVariants?.map((v: any) => (
                    <button
                      key={v.platform}
                      onClick={() => setSelectedPlatformTab(v.platform)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        selectedPlatformTab === v.platform
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {v.platform}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                    title="Copy to clipboard"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              {/* Caption Text Box */}
              {activeVariant && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-muted/40 border border-border text-sm leading-relaxed whitespace-pre-wrap font-sans">
                    {activeVariant.caption}
                  </div>

                  {activeVariant.hashtags && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeVariant.hashtags.map((h: string, idx: number) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-medium"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Refinement Toolbar */}
              <div className="pt-3 border-t border-border space-y-2">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Quick AI Refinements
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleRefine("SHORTEN")}
                    disabled={refining}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted flex items-center gap-1.5"
                  >
                    <Scissors className="w-3.5 h-3.5 text-indigo-500" /> Shorten
                  </button>
                  <button
                    onClick={() => handleRefine("EXPAND")}
                    disabled={refining}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted flex items-center gap-1.5"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-violet-500" /> Expand
                  </button>
                  <button
                    onClick={() => handleRefine("IMPROVE_HOOK")}
                    disabled={refining}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Improve Hook
                  </button>
                  <button
                    onClick={() => handleRefine("CHANGE_TONE")}
                    disabled={refining}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted flex items-center gap-1.5"
                  >
                    <Smile className="w-3.5 h-3.5 text-pink-500" /> Change Tone
                  </button>
                </div>
              </div>

              {/* Action Buttons to Flow into Composer / Save */}
              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={handleSaveDraft}
                  disabled={loading}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5"
                >
                  {savedDraft ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Saved as Draft
                    </>
                  ) : (
                    "Save as Draft"
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/ai-studio/images?prompt=${encodeURIComponent(generatedResult.imagePrompt)}`}
                    className="px-4 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-500/20 flex items-center gap-1.5"
                  >
                    <ImageIcon className="w-4 h-4" /> Generate Image
                  </Link>

                  <button
                    onClick={handleOpenInComposer}
                    className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 flex items-center gap-1.5 shadow-md shadow-primary/20"
                  >
                    Open in Post Composer <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl border border-dashed border-border bg-card/40 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Wand2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">AI Studio Workspace</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Configure your campaign parameters on the left and click &quot;Generate AI Content&quot; to review multi-channel variations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
