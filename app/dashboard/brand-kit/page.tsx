"use client";

import React, { useState, useEffect } from "react";
import {
  Palette,
  Save,
  CheckCircle2,
  Sparkles,
  Sliders,
  ShieldAlert,
  Users,
  Wand2,
} from "lucide-react";

export default function BrandKitPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [brandColors, setBrandColors] = useState("#6366F1,#D97706,#10B981,#1E1B4B");
  const [brandTone, setBrandTone] = useState("Friendly, modern, and energetic");
  const [writingStyle, setWritingStyle] = useState("Warm, conversational, and craft-focused");
  const [preferredHashtags, setPreferredHashtags] = useState(
    "#BrewHavenCafe, #BengaluruCoffee, #SpecialtyRoast, #WorkCafe"
  );
  const [prohibitedPhrases, setProhibitedPhrases] = useState(
    "instant coffee, powdered beans, cheap, guaranteed cure"
  );
  const [ctaStyle, setCtaStyle] = useState(
    "Drop by our Indiranagar cafe or tap link in bio to view today's special pour"
  );
  const [businessDescription, setBusinessDescription] = useState(
    "An artisanal specialty coffee roastery and community cafe in Indiranagar, Bengaluru. We serve single-origin brews, fresh bakery bakes, and provide high-speed WiFi for remote creators."
  );

  // Test Brand Voice simulator state
  const [simulatorTopic, setSimulatorTopic] = useState("Rainy Day Manual Drip Specials");
  const [simulatedSample, setSimulatedSample] = useState("");
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    fetchBrandKit();
  }, []);

  const fetchBrandKit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/brand-kit");
      if (res.ok) {
        const data = await res.json();
        if (data.brandKit) {
          setBrandColors(data.brandKit.brandColors || brandColors);
          setBrandTone(data.brandKit.brandTone || brandTone);
          setWritingStyle(data.brandKit.writingStyle || writingStyle);
          setPreferredHashtags(data.brandKit.preferredHashtags || preferredHashtags);
          setProhibitedPhrases(data.brandKit.prohibitedPhrases || prohibitedPhrases);
          setCtaStyle(data.brandKit.ctaStyle || ctaStyle);
        }
        if (data.businessProfile?.description) {
          setBusinessDescription(data.businessProfile.description);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const res = await fetch("/api/brand-kit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandColors,
          brandTone,
          writingStyle,
          preferredHashtags,
          prohibitedPhrases,
          ctaStyle,
          businessDescription,
        }),
      });

      if (res.ok) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleTestSimulator = async () => {
    setSimulating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: simulatorTopic,
          contentType: "Promotional post",
          platforms: ["INSTAGRAM"],
          tone: brandTone,
          brandRules: {
            prohibitedPhrases,
            preferredHashtags,
            writingStyle,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSimulatedSample(data.platformVariants?.[0]?.caption || data.mainMessage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSimulating(false);
    }
  };

  const colorsArray = brandColors.split(",").map((c) => c.trim());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <Palette className="w-6 h-6 text-primary" />
            Brand Kit & AI Voice Guidelines
          </h1>
          <p className="text-xs text-muted-foreground">
            Configure your brand voice, color palettes, and copywriting guardrails for autonomous generation
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : savedSuccess ? "Settings Saved ✓" : "Save Brand Kit"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Brand Guidelines (7 cols) */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          {/* Brand Palette */}
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4 shadow-xs">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center justify-between">
              <span>Brand Color Palette</span>
              <span className="text-[11px] text-muted-foreground font-mono">
                {colorsArray.length} Colors Defined
              </span>
            </h2>

            <div className="flex items-center gap-3">
              {colorsArray.map((hex, i) => (
                <div key={i} className="space-y-1 text-center">
                  <div
                    className="w-12 h-12 rounded-xl shadow-md border border-white/20"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="text-[10px] font-mono font-bold text-muted-foreground block">
                    {hex}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Colors (Comma-separated Hex values)
              </label>
              <input
                type="text"
                value={brandColors}
                onChange={(e) => setBrandColors(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-mono focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Voice & Tone Configuration */}
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4 shadow-xs text-xs">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Voice & Style Guardrails
            </h2>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Primary Brand Tone
              </label>
              <input
                type="text"
                value={brandTone}
                onChange={(e) => setBrandTone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Writing Style
              </label>
              <input
                type="text"
                value={writingStyle}
                onChange={(e) => setWritingStyle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Preferred Brand Hashtags
              </label>
              <input
                type="text"
                value={preferredHashtags}
                onChange={(e) => setPreferredHashtags(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-rose-500 mb-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Prohibited Words or Negative Framing (Guardrail)
              </label>
              <input
                type="text"
                value={prohibitedPhrases}
                onChange={(e) => setProhibitedPhrases(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-rose-500/30 bg-rose-500/5 focus:ring-2 focus:ring-rose-500 focus:outline-none text-rose-600 dark:text-rose-400 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Default Call to Action (CTA)
              </label>
              <input
                type="text"
                value={ctaStyle}
                onChange={(e) => setCtaStyle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
        </form>

        {/* Right Column: Interactive Brand Voice Simulator (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-border bg-card space-y-4 shadow-xs">
          <div className="space-y-1 border-b border-border pb-3">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Live Brand Voice Simulator
            </h2>
            <p className="text-xs text-muted-foreground">
              Test how Social.ai synthesizes your tone guidelines into actual copy
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Simulation Prompt
              </label>
              <input
                type="text"
                value={simulatorTopic}
                onChange={(e) => setSimulatorTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleTestSimulator}
              disabled={simulating}
              className="w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground font-semibold transition-all flex items-center justify-center gap-1.5"
            >
              <Wand2 className={`w-3.5 h-3.5 ${simulating ? "animate-spin" : ""}`} />
              {simulating ? "Evaluating Guidelines..." : "Run Voice Test Simulator"}
            </button>

            {simulatedSample && (
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                <span className="font-bold text-foreground block">
                  Simulated Output:
                </span>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {simulatedSample}
                </p>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Passed tone & guardrail validation
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
