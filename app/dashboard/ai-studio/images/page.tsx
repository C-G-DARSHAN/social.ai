"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Image as ImageIcon,
  Wand2,
  Sparkles,
  Download,
  Share2,
  Sliders,
  CheckCircle2,
  ArrowRight,
  Layers,
  Save,
} from "lucide-react";

function ImageStudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryPrompt = searchParams.get("prompt");

  const [prompt, setPrompt] = useState(
    queryPrompt ||
      "Warm morning sunlight streaming across a sleek glass of nitro cold brew with velvety microfoam on a rustic wooden table, shallow depth of field, 8k resolution commercial food photography"
  );
  const [visualStyle, setVisualStyle] = useState("Photorealistic");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:5" | "16:9" | "9:16">("1:1");
  const [overlayText, setOverlayText] = useState("Cascara Nitro • Indiranagar");
  const [showOverlay, setShowOverlay] = useState(true);
  const [loading, setLoading] = useState(false);
  const [savedToMedia, setSavedToMedia] = useState(false);

  const [generatedImage, setGeneratedImage] = useState<any>({
    url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1200&q=80",
    aspectRatio: "1:1",
    style: "Photorealistic",
    isDemo: true,
    provider: "Social.ai-CreativeCanvas-Demo",
  });

  const handleGenerateImage = async () => {
    setLoading(true);
    setSavedToMedia(false);
    try {
      const res = await fetch("/api/ai/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          visualStyle,
          aspectRatio,
          overlayText: showOverlay ? overlayText : undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedImage(data);
      }
    } catch (e) {
      console.error("Image generation failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToMedia = async () => {
    if (!generatedImage?.url) return;
    setLoading(true);
    try {
      // Create media asset record
      await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: `ai-gen-${Date.now()}.jpg`,
          url: generatedImage.url,
          tags: `${visualStyle}, AI Generated, ${aspectRatio}`,
        }),
      });
      setSavedToMedia(true);
      setTimeout(() => setSavedToMedia(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAttachToPost = () => {
    localStorage.setItem(
      "social_ai_composer_attached_image",
      JSON.stringify({
        url: generatedImage.url,
        caption: overlayText,
      })
    );
    router.push("/dashboard/posts/new");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-500 text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            AI Image Studio & Creative Canvas
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
            Creative Visual Designer
          </h1>
          <p className="text-xs text-muted-foreground">
            Generate, customize, and overlay on-brand visuals tailored for feed posts and stories
          </p>
        </div>

        {generatedImage?.isDemo && (
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
            ● Demo Creative Engine Active
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Generation Parameters */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-border bg-card space-y-5">
          <div className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center justify-between">
            <span>Image Parameters</span>
            <Sliders className="w-4 h-4 text-violet-500" />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Visual Description Prompt
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs focus:ring-2 focus:ring-primary focus:outline-none leading-relaxed"
                placeholder="Describe lighting, subject, angles, mood..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Visual Style
                </label>
                <select
                  value={visualStyle}
                  onChange={(e) => setVisualStyle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option>Photorealistic</option>
                  <option>Minimal & Clean</option>
                  <option>Editorial Magazine</option>
                  <option>Modern Commercial</option>
                  <option>Product Photography</option>
                  <option>Illustration</option>
                  <option>Festive & Warm</option>
                  <option>Luxury Cinematic</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Aspect Ratio
                </label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="1:1">1:1 Square (Instagram Feed)</option>
                  <option value="4:5">4:5 Portrait (Facebook/Insta)</option>
                  <option value="16:9">16:9 Landscape (X/LinkedIn)</option>
                  <option value="9:16">9:16 Story / Reel</option>
                </select>
              </div>
            </div>

            {/* Creative Canvas Overlays */}
            <div className="p-4 rounded-xl border border-border/70 bg-muted/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Branded Text Overlay
                </span>
                <input
                  type="checkbox"
                  checked={showOverlay}
                  onChange={(e) => setShowOverlay(e.target.checked)}
                  className="rounded text-primary focus:ring-primary"
                />
              </div>

              {showOverlay && (
                <input
                  type="text"
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="e.g. Weekend Special Pour"
                />
              )}
            </div>

            <button
              onClick={handleGenerateImage}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-md shadow-violet-600/20 disabled:opacity-50"
            >
              <Wand2 className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Rendering Visual..." : "Generate Creative Image"}
            </button>
          </div>
        </div>

        {/* Right Column: Visual Canvas Preview & Actions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs font-bold text-foreground">
                Creative Canvas ({aspectRatio})
              </span>
              <span className="text-[11px] text-muted-foreground">
                Style: {visualStyle}
              </span>
            </div>

            {/* Visual Canvas Display */}
            <div className="relative mx-auto rounded-xl overflow-hidden border border-border shadow-lg bg-black flex items-center justify-center max-h-[460px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={generatedImage?.url}
                alt={prompt}
                className="w-full h-full object-cover max-h-[460px]"
              />

              {/* Dynamic Text Overlay */}
              {showOverlay && overlayText && (
                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-between">
                  <div className="text-xs font-bold tracking-tight">{overlayText}</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-600 text-white">
                    Brew Haven Cafe
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveToMedia}
                  disabled={loading}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savedToMedia ? "Saved to Media Library" : "Save to Media"}
                </button>

                <a
                  href={generatedImage?.url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>

              <button
                onClick={handleAttachToPost}
                className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 flex items-center gap-1.5 shadow-md shadow-primary/20"
              >
                Attach to New Post <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AIImageStudioPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-muted-foreground">Loading Studio...</div>}>
      <ImageStudioContent />
    </Suspense>
  );
}
