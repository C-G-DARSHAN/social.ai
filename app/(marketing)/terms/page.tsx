import React from "react";

export default function TermsPage() {
  return (
    <div className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Terms of Service</h1>
      <p className="text-sm text-muted-foreground">Effective Date: October 2026</p>

      <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the Social.ai application and related services, you agree to be bound by these terms. This platform is provided as an engineering demonstration and production-grade social management platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">2. Responsible Content Generation</h2>
          <p>
            Users are solely responsible for all content generated, scheduled, or published through Social.ai. Content must comply with the Community Guidelines and Terms of Service of target platforms (Meta, X, LinkedIn, Pinterest, YouTube).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-foreground">3. Automated Publishing & API Quotas</h2>
          <p>
            Publishing rate limits are subject to third-party social API constraints. In Demo Mode, operations simulate network responses without creating external postings.
          </p>
        </section>
      </div>
    </div>
  );
}
