"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Filter,
  X,
  Send,
  Trash2,
} from "lucide-react";

export default function CalendarPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"MONTH" | "WEEK" | "LIST">("MONTH");
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState("ALL");

  // Reschedule Modal / Post detail modal
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => {
    fetchCalendarPosts();
  }, [platformFilter]);

  const fetchCalendarPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/calendar?platform=${platformFilter}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === "MONTH") {
      next.setMonth(next.getMonth() - 1);
    } else {
      next.setDate(next.getDate() - 7);
    }
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === "MONTH") {
      next.setMonth(next.getMonth() + 1);
    } else {
      next.setDate(next.getDate() + 7);
    }
    setCurrentDate(next);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Reschedule API Call
  const handleSaveReschedule = async () => {
    if (!selectedPost || !rescheduleDate) return;
    setRescheduling(true);
    try {
      const res = await fetch(`/api/posts/${selectedPost.id}/reschedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: rescheduleDate }),
      });

      if (res.ok) {
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) => (p.id === selectedPost.id ? { ...p, scheduledAt: rescheduleDate } : p))
        );
        setSelectedPost(null);
      }
    } catch (e) {
      console.error("Reschedule failed:", e);
    } finally {
      setRescheduling(false);
    }
  };

  const handlePublishNow = async (id: string) => {
    try {
      await fetch(`/api/posts/${id}/publish`, { method: "POST" });
      fetchCalendarPosts();
      setSelectedPost(null);
    } catch (e) {}
  };

  // Generate Month Matrix
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthDays: Array<{ dayNumber: number; dateStr: string; isCurrentMonth: boolean }> = [];

  // Fill padding days
  for (let i = 0; i < firstDayIndex; i++) {
    monthDays.push({ dayNumber: 0, dateStr: "", isCurrentMonth: false });
  }

  // Fill current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    monthDays.push({ dayNumber: d, dateStr: dStr, isCurrentMonth: true });
  }

  const getPostsForDate = (dateStr: string) => {
    if (!dateStr) return [];
    return posts.filter((p) => {
      const pDate = p.scheduledAt || p.publishedAt;
      if (!pDate) return false;
      return pDate.startsWith(dateStr);
    });
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-primary" />
            Social Media Content Calendar
          </h1>
          <p className="text-xs text-muted-foreground">
            Schedule, rearrange, and inspect upcoming posts visually with timezone awareness
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Month / Week / List toggle */}
          <div className="inline-flex p-1 rounded-xl border border-border bg-muted/40 text-xs font-semibold">
            {(["MONTH", "WEEK", "LIST"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  viewMode === mode
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {mode.charAt(0) + mode.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <Link
            href="/dashboard/posts/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Schedule Post
          </Link>
        </div>
      </div>

      {/* Navigation & Filters Bar */}
      <div className="p-4 rounded-2xl border border-border bg-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-lg border border-border hover:bg-muted text-foreground"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-lg border border-border hover:bg-muted text-foreground"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleToday}
            className="px-3 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
          >
            Today
          </button>

          <span className="text-base font-extrabold text-foreground ml-2">
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="ALL">All Channels</option>
            <option value="INSTAGRAM">Instagram</option>
            <option value="FACEBOOK">Facebook</option>
            <option value="LINKEDIN">LinkedIn</option>
            <option value="X">X (Twitter)</option>
          </select>
        </div>
      </div>

      {/* Calendar Views */}
      {viewMode === "MONTH" && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 border-b border-border bg-muted/30 text-center text-xs font-bold text-muted-foreground py-2.5">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-border">
            {monthDays.map((item, index) => {
              const dayPosts = getPostsForDate(item.dateStr);
              return (
                <div
                  key={index}
                  className={`min-h-[110px] sm:min-h-[130px] p-2 flex flex-col justify-between transition-colors ${
                    item.isCurrentMonth
                      ? "bg-card hover:bg-muted/10 cursor-pointer"
                      : "bg-muted/10 opacity-30 cursor-default"
                  }`}
                  onClick={() => {
                    if (item.isCurrentMonth && dayPosts.length === 0) {
                      router.push(`/dashboard/posts/new?date=${item.dateStr}`);
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        item.dayNumber === new Date().getDate() &&
                        month === new Date().getMonth() &&
                        year === new Date().getFullYear()
                          ? "w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.dayNumber || ""}
                    </span>

                    {item.isCurrentMonth && (
                      <span className="text-[10px] text-muted-foreground opacity-0 hover:opacity-100 transition-opacity">
                        + Add
                      </span>
                    )}
                  </div>

                  {/* Render Posts for this Day */}
                  <div className="space-y-1.5 my-1 overflow-y-auto max-h-24">
                    {dayPosts.map((post) => (
                      <div
                        key={post.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPost(post);
                          setRescheduleDate(
                            post.scheduledAt ? post.scheduledAt.slice(0, 16) : ""
                          );
                        }}
                        className={`p-1.5 rounded-lg border text-[10px] font-medium truncate transition-all shadow-xs cursor-pointer ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                            : post.status === "FAILED"
                            ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
                            : "bg-primary/10 border-primary/30 text-primary"
                        }`}
                      >
                        <div className="flex items-center gap-1 truncate">
                          <span className="font-bold">
                            {new Date(post.scheduledAt || post.publishedAt).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </span>
                          <span className="truncate">
                            {post.title || post.content.slice(0, 20)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === "LIST" && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
            All Scheduled & Published Pipeline Posts
          </div>
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => {
                setSelectedPost(post);
                setRescheduleDate(post.scheduledAt ? post.scheduledAt.slice(0, 16) : "");
              }}
              className="p-4 rounded-xl border border-border hover:border-primary/50 transition-all flex items-center justify-between text-xs cursor-pointer"
            >
              <div className="space-y-1">
                <div className="font-bold text-foreground">
                  {post.title || post.content.slice(0, 50)}
                </div>
                <div className="text-muted-foreground">
                  Channels: <span className="font-semibold">{post.targetPlatforms}</span> • Time:{" "}
                  {new Date(post.scheduledAt || post.publishedAt).toLocaleString()}
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  post.status === "PUBLISHED"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : post.status === "FAILED"
                    ? "bg-rose-500/10 text-rose-500"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {post.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* POST DETAILS & RESCHEDULE MODAL */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="space-y-0.5">
                <h3 className="font-bold text-foreground text-sm">
                  {selectedPost.title || "Post Details"}
                </h3>
                <span className="text-[10px] text-muted-foreground">
                  ID: {selectedPost.id}
                </span>
              </div>
              <button onClick={() => setSelectedPost(null)}>
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 border border-border leading-relaxed whitespace-pre-wrap">
                {selectedPost.content}
              </div>

              {selectedPost.media?.length > 0 && (
                <div className="rounded-lg overflow-hidden border border-border max-h-40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPost.media[0].mediaAsset?.storageUrl}
                    alt="Media preview"
                    className="w-full h-full object-cover max-h-40"
                  />
                </div>
              )}

              {/* Reschedule Date Control */}
              <div className="p-3 rounded-xl border border-border bg-background space-y-2">
                <label className="block text-[11px] font-semibold text-foreground">
                  Reschedule Scheduled Date & Time:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="datetime-local"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs font-mono focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    onClick={handleSaveReschedule}
                    disabled={rescheduling}
                    className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shrink-0"
                  >
                    {rescheduling ? "Updating..." : "Update Schedule"}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between">
              <button
                onClick={() => handlePublishNow(selectedPost.id)}
                className="px-3.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5 text-primary" /> Publish Now
              </button>
              <button
                onClick={() => setSelectedPost(null)}
                className="px-4 py-1.5 rounded-lg border border-border text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
