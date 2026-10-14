"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FolderOpen,
  Upload,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  PlusCircle,
  FileText,
  Image as ImageIcon,
  Video,
} from "lucide-react";

export default function MediaLibraryPage() {
  const router = useRouter();
  const [media, setMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchMedia();
  }, [filterType]);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      let url = `/api/media?type=${filterType}`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setMedia(data.media || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      formData.append("tags", "Uploaded via Dashboard");

      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        fetchMedia();
      } else {
        const err = await res.json();
        alert(err.error || "Upload failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this media asset?")) return;
    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setMedia((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUseInPost = (url: string) => {
    localStorage.setItem(
      "social_ai_composer_attached_image",
      JSON.stringify({ url })
    );
    router.push("/dashboard/posts/new");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <FolderOpen className="w-6 h-6 text-primary" />
            Media & Asset Library
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage high-resolution images, brand graphics, and promotional clips
          </p>
        </div>

        {/* Upload Button */}
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20 cursor-pointer">
          <Upload className={`w-4 h-4 ${uploading ? "animate-bounce" : ""}`} />
          {uploading ? "Uploading..." : "Upload Media Asset"}
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Filters Strip */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          {(["all", "image", "video"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterType === t
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? "All Media" : t === "image" ? "Images" : "Videos"}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchMedia()}
            placeholder="Search filenames, tags..."
            className="pl-8 pr-3 py-1.5 rounded-lg border border-border bg-background text-xs w-56 focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-muted-foreground">
          Loading media library...
        </div>
      ) : media.length === 0 ? (
        <div className="py-16 rounded-2xl border border-dashed border-border text-center space-y-2">
          <FolderOpen className="w-8 h-8 text-muted-foreground mx-auto" />
          <h3 className="text-sm font-bold text-foreground">No media assets found</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Upload product photos, cold brew shots, or cafe b-roll to attach to your posts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((asset) => (
            <div
              key={asset.id}
              className="rounded-2xl border border-border bg-card overflow-hidden group shadow-xs flex flex-col justify-between"
            >
              {/* Media Preview */}
              <div className="h-44 bg-muted/40 relative overflow-hidden flex items-center justify-center">
                {asset.mimeType?.startsWith("video/") ? (
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Video className="w-8 h-8 mb-1" />
                    <span className="text-[10px]">MP4 Video</span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.storageUrl}
                    alt={asset.originalName || asset.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}

                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="p-1.5 rounded-lg bg-black/60 text-white hover:bg-rose-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Metadata & Actions */}
              <div className="p-3 space-y-2">
                <div className="truncate text-xs font-bold text-foreground">
                  {asset.originalName || asset.filename}
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{(asset.sizeBytes / (1024 * 1024)).toFixed(1)} MB</span>
                  <span>Used {asset.usageCount || 0} times</span>
                </div>

                <button
                  onClick={() => handleUseInPost(asset.storageUrl)}
                  className="w-full py-1.5 rounded-lg border border-border hover:bg-muted text-[11px] font-semibold text-foreground transition-colors"
                >
                  Use in New Post
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
