export default function FTCDisclosurePage() {
  return (
    <section className="py-32 sm:py-40">
      <div className="mx-auto max-w-3xl px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="micro-label mb-4">Compliance</p>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            FTC Disclosure
          </h1>
          <p className="mt-3 text-sm text-text-muted">
            Last updated: March 1, 2026
          </p>
        </div>

        {/* Content */}
        <div className="glass-card rounded-2xl p-8 sm:p-10">
          {/* Section 1 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              1. Compensation Disclosure
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              Creators who participate in campaigns on ClipBox receive monetary
              compensation on a per-view basis for the content they create and
              publish. This compensation constitutes a material connection
              between the creator and the campaign owner (brand, game studio, or
              advertiser). In accordance with the Federal Trade
              Commission&apos;s Endorsement Guides (16 CFR Part 255), this
              relationship must be clearly disclosed in all sponsored content.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 2 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              2. Creator Responsibilities
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                All creators on ClipBox are required to clearly and
                conspicuously disclose their paid partnerships in every piece of
                sponsored content. This includes but is not limited to:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  Using disclosure hashtags such as{" "}
                  <strong className="text-text-primary">#ad</strong>,{" "}
                  <strong className="text-text-primary">#sponsored</strong>, or{" "}
                  <strong className="text-text-primary">
                    #paidpartnership
                  </strong>{" "}
                  in video captions and descriptions.
                </li>
                <li>
                  Utilizing platform-native disclosure tools (e.g.,
                  TikTok&apos;s &quot;Paid Partnership&quot; label,
                  YouTube&apos;s &quot;Includes paid promotion&quot; checkbox)
                  where available.
                </li>
                <li>
                  Ensuring disclosures are visible, not buried in hashtag lists
                  or placed where viewers are unlikely to notice them.
                </li>
                <li>
                  Following the FTC&apos;s guidelines for endorsements and
                  testimonials in all content, including short-form video.
                </li>
              </ul>
              <p>
                Failure to properly disclose may result in content rejection,
                account suspension, or permanent removal from the Platform.
              </p>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 3 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              3. Content Authenticity
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              All views and engagement on ClipBox campaigns must be organic.
              Viewbotting, purchasing views, using click farms, or any form of
              artificial view inflation is strictly prohibited. ClipBox employs
              automated fraud detection systems to identify suspicious activity.
              Creators found engaging in view manipulation will have their
              accounts permanently banned and all pending earnings forfeited.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 4 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              4. Platform Role
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              ClipBox operates as a marketplace that connects campaign owners
              with content creators. While ClipBox facilitates the relationship,
              provides campaign management tools, and processes payments, the
              Platform does not control, direct, or approve the specific
              creative content produced by creators. Creators are independent
              contractors and are solely responsible for ensuring their content
              complies with all applicable laws, platform terms of service, and
              FTC regulations.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 5 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              5. Contact
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              If you have questions about this FTC Disclosure or need guidance
              on proper disclosure practices, please contact us at{" "}
              <a
                href="mailto:compliance@clipbox.gg"
                className="text-brand hover:underline"
              >
                compliance@clipbox.gg
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
