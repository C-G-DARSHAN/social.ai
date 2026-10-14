"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, HelpCircle } from "lucide-react";

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("yearly");

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
          Transparent, Predictable Pricing
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Choose the plan that suits your publishing frequency. Upgrade, downgrade, or cancel at any time.
        </p>

        <div className="mt-8 inline-flex items-center p-1 rounded-full border border-border bg-muted/50 text-xs font-semibold">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={`px-4 py-1.5 rounded-full transition-all ${
              billingPeriod === "monthly"
                ? "bg-primary text-primary-foreground shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setBillingPeriod("yearly")}
            className={`px-4 py-1.5 rounded-full transition-all ${
              billingPeriod === "yearly"
                ? "bg-primary text-primary-foreground shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Annual Billing (Save 20%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-20">
        {/* Free Starter */}
        <div className="p-8 rounded-2xl border border-border bg-card flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Free Starter</h2>
            <p className="text-sm text-muted-foreground mt-1">Ideal for evaluating features and solo testing.</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-foreground">₹0</span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 3 Connected Accounts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 30 AI Posts / month
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Visual Calendar
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Demo Simulation Mode
              </li>
            </ul>
          </div>
          <Link
            href="/signup"
            className="w-full py-3 rounded-xl border border-border text-center text-sm font-semibold hover:bg-muted transition-colors"
          >
            Start Free
          </Link>
        </div>

        {/* Professional */}
        <div className="p-8 rounded-2xl border-2 border-primary bg-card relative shadow-xl shadow-primary/10 flex flex-col justify-between space-y-6">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-[11px] font-bold tracking-wider uppercase">
            Recommended
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Professional</h2>
            <p className="text-sm text-muted-foreground mt-1">For active cafes, local stores, and brands.</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-foreground">
                {billingPeriod === "yearly" ? "₹1,499" : "₹1,899"}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Unlimited Connected Accounts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Unlimited AI Content Generation
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> DALL-E 3 Image Generation
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Automated Background Worker
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Brand Kit & Tone Customization
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Full Analytics Suite
              </li>
            </ul>
          </div>
          <Link
            href="/signup"
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-center text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
          >
            Start 14-Day Free Trial
          </Link>
        </div>

        {/* Agency */}
        <div className="p-8 rounded-2xl border border-border bg-card flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Agency</h2>
            <p className="text-sm text-muted-foreground mt-1">For marketing firms managing multiple clients.</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-foreground">
                {billingPeriod === "yearly" ? "₹3,999" : "₹4,999"}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Unlimited Client Workspaces
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Client Approval Workflow
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Role-Based Access Control
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Custom S3 Storage Integration
              </li>
            </ul>
          </div>
          <Link
            href="/signup"
            className="w-full py-3 rounded-xl border border-border text-center text-sm font-semibold hover:bg-muted transition-colors"
          >
            Contact Sales
          </Link>
        </div>
      </div>
    </div>
  );
}
