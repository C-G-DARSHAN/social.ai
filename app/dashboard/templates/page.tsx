"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  PlusCircle,
  Search,
  Filter,
  Copy,
  ArrowRight,
  X,
  Layers,
} from "lucide-react";

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New template form
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Promotion");
  const [newPlatform, setNewPlatform] = useState("ALL");
  const [newCaption, setNewCaption] = useState("");
  const [newHashtags, setNewHashtags] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/templates?category=${selectedCategory}`);
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          targetPlatform: newPlatform,
          captionTemplate: newCaption,
          sampleHashtags: newHashtags,
        }),
      });

      if (res.ok) {
        setCreateModalOpen(false);
        setNewTitle("");
        setNewCaption("");
        setNewHashtags("");
        fetchTemplates();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseTemplate = (tpl: any) => {
    localStorage.setItem(
      "social_ai_composer_prefill",
      JSON.stringify({
        title: tpl.title,
        content: `${tpl.captionTemplate}\n\n${tpl.sampleHashtags}`,
        platforms: tpl.targetPlatform === "ALL" ? ["INSTAGRAM", "LINKEDIN"] : [tpl.targetPlatform],
      })
    );
    router.push("/dashboard/posts/new");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Social Content Templates
          </h1>
          <p className="text-xs text-muted-foreground">
            Proven copywriting formulas and structured blueprints across industry categories
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
        >
          <PlusCircle className="w-4 h-4" /> Create Custom Template
        </button>
      </div>

      {/* Categories Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-border pb-3">
        {["ALL", "Promotion", "BehindTheScenes", "Announcement", "Engagement"].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground shadow"
                : "bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat === "BehindTheScenes" ? "Behind The Scenes" : cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-muted-foreground">
          Loading templates...
        </div>
      ) : templates.length === 0 ? (
        <div className="py-16 text-center text-xs text-muted-foreground">
          No templates found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-6 rounded-2xl border border-border bg-card hover:border-primary/40 transition-all flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase tracking-wider">
                    {tpl.category}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold">
                    {tpl.targetPlatform}
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground">{tpl.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {tpl.description}
                </p>

                <div className="p-3 rounded-xl bg-muted/40 border border-border/70 text-xs font-sans whitespace-pre-wrap leading-relaxed line-clamp-4">
                  {tpl.captionTemplate}
                </div>
              </div>

              <button
                onClick={() => handleUseTemplate(tpl)}
                className="w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
              >
                Use Template in Composer <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CREATE TEMPLATE MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-foreground">Create Custom Template</h3>
              <button onClick={() => setCreateModalOpen(false)}>
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Template Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Flash Hour Discount Post"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    <option>Promotion</option>
                    <option>BehindTheScenes</option>
                    <option>Announcement</option>
                    <option>Engagement</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Target Channel
                  </label>
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    <option value="ALL">All Platforms</option>
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="LINKEDIN">LinkedIn</option>
                    <option value="X">X</option>
                    <option value="FACEBOOK">Facebook</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Caption Template (Supports {`{Placeholders}`})
                </label>
                <textarea
                  rows={4}
                  required
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="Treat yourself to {SpecialOffer} at {BusinessName}..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Default Hashtags
                </label>
                <input
                  type="text"
                  value={newHashtags}
                  onChange={(e) => setNewHashtags(e.target.value)}
                  placeholder="#LocalFavorites #WeekendDeal"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold"
                >
                  {submitting ? "Saving..." : "Save Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
