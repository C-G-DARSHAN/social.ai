"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Send,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Share2,
} from "lucide-react";

export default function PostDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [params.id]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setPost(data.post);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishNow = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/posts/${params.id}/publish`, {
        method: "POST",
      });
      if (res.ok) {
        fetchPost();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetry = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/posts/${params.id}/retry`, {
        method: "POST",
      });
      if (res.ok) {
        fetchPost();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`/api/posts/${params.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard/posts");
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-muted-foreground">
        Loading post details...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="py-16 text-center space-y-3">
        <h2 className="text-base font-bold text-foreground">Post Not Found</h2>
        <Link
          href="/dashboard/posts"
          className="text-xs text-primary font-semibold hover:underline"
        >
          Return to posts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Posts
        </Link>

        <div className="flex items-center gap-2">
          {post.status === "FAILED" && (
            <button
              onClick={handleRetry}
              disabled={actionLoading}
              className="px-3.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          )}

          {(post.status === "DRAFT" || post.status === "SCHEDULED") && (
            <button
              onClick={handlePublishNow}
              disabled={actionLoading}
              className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Publish Now
            </button>
          )}

          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            title="Delete post"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-6 rounded-2xl border border-border bg-card space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="space-y-0.5">
            <h1 className="text-lg font-bold text-foreground">{post.title || "Untitled Post"}</h1>
            <span className="text-[11px] text-muted-foreground">
              Created {new Date(post.createdAt).toLocaleString()}
            </span>
          </div>

          <span className="px-3 py-1 rounded-full font-bold uppercase text-[10px] bg-primary/10 text-primary">
            {post.status}
          </span>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-muted/40 border border-border text-sm leading-relaxed whitespace-pre-wrap">
            {post.content}
          </div>

          {post.media?.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {post.media.map((m: any, i: number) => (
                <div key={i} className="w-32 h-32 rounded-xl overflow-hidden border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.mediaAsset?.storageUrl}
                    alt="Media"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Platform Variants */}
        <div className="pt-4 border-t border-border space-y-3">
          <h2 className="font-bold text-foreground uppercase tracking-wider text-[11px]">
            Platform Delivery Variants
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {post.variants?.map((v: any) => (
              <div
                key={v.id}
                className="p-3.5 rounded-xl border border-border bg-background space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{v.platform}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      v.status === "PUBLISHED"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : v.status === "FAILED"
                        ? "bg-rose-500/10 text-rose-500"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
                {v.externalPostId && (
                  <div className="text-[10px] font-mono text-muted-foreground">
                    External ID: {v.externalPostId}
                  </div>
                )}
                {v.errorMessage && (
                  <div className="text-[10px] text-rose-500">{v.errorMessage}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Publishing Audit Attempts */}
        {post.attempts?.length > 0 && (
          <div className="pt-4 border-t border-border space-y-3">
            <h2 className="font-bold text-foreground uppercase tracking-wider text-[11px]">
              Publishing Audit Log & Latency
            </h2>
            <div className="space-y-2">
              {post.attempts.map((att: any) => (
                <div
                  key={att.id}
                  className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        att.status === "SUCCESS" || att.status === "SIMULATED"
                          ? "bg-emerald-500"
                          : "bg-rose-500"
                      }`}
                    />
                    <span className="font-bold text-foreground">{att.platform}</span>
                    <span className="text-muted-foreground">
                      Status: {att.status} {att.isSimulated && "(Simulated)"}
                    </span>
                  </div>
                  <div className="text-muted-foreground">
                    Latency: {att.latencyMs}ms • {new Date(att.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
