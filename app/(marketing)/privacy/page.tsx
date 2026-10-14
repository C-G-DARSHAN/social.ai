import React from "react";

export default function PrivacyPage() {
  return (
    <div className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">Effective Date: October 2026</p>

      <div className="prose dark:prose-invert max-w-none space-y-6 text-sm text-muted-foreground leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">1. Data Isolation & Security</h2>
          <p>
            Social.ai is designed with strict multi-tenant workspace isolation. Each workspace’s brand guidelines, post drafts, scheduled media, and publishing credentials are isolated and accessible only to verified members with appropriate role permissions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">2. Social Platform Integrations</h2>
          <p>
            When you link social accounts, access tokens are encrypted using AES-256-GCM. We never store social credentials in browser local storage or transmit unencrypted tokens to the frontend client. In Demo Mode, realistic simulated IDs are utilized without contacting external platforms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">3. AI Content Prompts</h2>
          <p>
            Prompts submitted in AI Studio are processed securely via configured server-side providers (Google Gemini or OpenAI). Your proprietary brand guidelines and audience personas are never utilized for model training.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">4. User Rights & Data Deletion</h2>
          <p>
            Users can export their complete workspace data, post history, and brand assets at any time via the Settings panel, or permanently purge their account and associated files.
          </p>
        </section>
      </div>
    </div>
  );
}
