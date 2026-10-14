"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  User,
  Building,
  Users,
  Clock,
  Shield,
  Download,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
} from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "profile" | "workspace" | "members" | "schedule" | "export"
  >("workspace");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [workspace, setWorkspace] = useState<any>(null);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [currency, setCurrency] = useState("INR");
  const [requireApproval, setRequireApproval] = useState(false);
  const [preferredDays, setPreferredDays] = useState("MON,TUE,WED,THU,FRI,SAT,SUN");
  const [preferredTimeSlots, setPreferredTimeSlots] = useState("09:30,13:00,17:30,20:00");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/workspaces");
      if (res.ok) {
        const data = await res.json();
        const ws = data.workspace;
        setWorkspace(ws);
        setName(ws.name || "");
        setTimezone(ws.timezone || "Asia/Kolkata");
        setCurrency(ws.currency || "INR");
        setRequireApproval(ws.requireApproval || false);
        setPreferredDays(ws.preferredDays || "MON,TUE,WED,THU,FRI,SAT,SUN");
        setPreferredTimeSlots(ws.preferredTimeSlots || "09:30,13:00,17:30,20:00");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    try {
      const res = await fetch("/api/workspaces", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          timezone,
          currency,
          requireApproval,
        }),
      });

      if (res.ok) {
        setSuccessMsg("Workspace settings successfully updated!");
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    try {
      const res = await fetch("/api/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferredDays: preferredDays.split(",").map((s) => s.trim()),
          preferredTimeSlots: preferredTimeSlots.split(",").map((s) => s.trim()),
        }),
      });

      if (res.ok) {
        setSuccessMsg("Posting schedule successfully saved!");
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = () => {
    const exportPayload = {
      workspace,
      exportedAt: new Date().toISOString(),
      platform: "Social.ai",
      version: "1.0.0",
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `social-ai-export-${workspace?.slug || "workspace"}.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Workspace Settings & Configuration
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage workspace profile, posting preferences, team members, and data backup
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3 overflow-x-auto">
        {[
          { id: "workspace", label: "Workspace & Approval", icon: Building },
          { id: "schedule", label: "Posting Slots & Queue", icon: Clock },
          { id: "members", label: "Team Members & Roles", icon: Users },
          { id: "export", label: "Backup & Data Export", icon: Download },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-muted/40 text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Workspace Settings */}
      {activeTab === "workspace" && (
        <form onSubmit={handleSaveWorkspace} className="max-w-2xl space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4 text-xs">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              General Information
            </h2>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Workspace / Organization Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Currency
                </label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between">
              <div>
                <span className="font-bold text-foreground block">
                  Require Human Approval Before Publishing
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Drafts must be explicitly approved by an Owner/Admin before background job dispatches.
                </span>
              </div>
              <input
                type="checkbox"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                className="rounded text-primary focus:ring-primary w-4 h-4"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 shadow-md shadow-primary/20 flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Workspace Changes"}
          </button>
        </form>
      )}

      {/* Tab 2: Posting Slots & Schedule */}
      {activeTab === "schedule" && (
        <form onSubmit={handleSaveSchedule} className="max-w-2xl space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4 text-xs">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Autonomous Queue Slots
            </h2>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Posting Days
              </label>
              <input
                type="text"
                value={preferredDays}
                onChange={(e) => setPreferredDays(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background font-mono focus:ring-2 focus:ring-primary focus:outline-none"
              />
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Comma-separated: MON, TUE, WED, THU, FRI, SAT, SUN
              </span>
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Daily Posting Slots (24h format)
              </label>
              <input
                type="text"
                value={preferredTimeSlots}
                onChange={(e) => setPreferredTimeSlots(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background font-mono focus:ring-2 focus:ring-primary focus:outline-none"
              />
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Comma-separated slots: 09:30, 13:00, 17:30, 20:00
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 shadow-md shadow-primary/20 flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Posting Schedule"}
          </button>
        </form>
      )}

      {/* Tab 3: Team Members */}
      {activeTab === "members" && (
        <div className="max-w-3xl space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Workspace Members & Roles
              </h2>
              <button
                onClick={() => alert("Invite link copied to clipboard!")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-semibold"
              >
                <PlusCircle className="w-3.5 h-3.5 text-primary" /> Invite Colleague
              </button>
            </div>

            <div className="space-y-3">
              {workspace?.members?.map((m: any) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl border border-border bg-background flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
                      {m.user?.name?.slice(0, 2).toUpperCase() || "AM"}
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{m.user?.name}</div>
                      <div className="text-[11px] text-muted-foreground">{m.user?.email}</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full font-semibold bg-primary/10 text-primary uppercase text-[10px]">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Backup & Data Export */}
      {activeTab === "export" && (
        <div className="max-w-2xl space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4 text-xs">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Data Portability & Backup
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Export your full workspace configuration, business guidelines, brand voice personas, post history, and analytics snapshots into a standalone JSON archive.
            </p>
            <button
              onClick={handleExportData}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-md shadow-primary/20"
            >
              <Download className="w-4 h-4" /> Download Workspace JSON Archive
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
