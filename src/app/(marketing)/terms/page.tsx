export default function TermsOfServicePage() {
  return (
    <section className="py-32 sm:py-40">
      <div className="mx-auto max-w-3xl px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="micro-label mb-4">Legal</p>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Terms of Service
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
              1. Acceptance of Terms
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              By accessing or using ClipBox (&quot;the Platform&quot;), you
              agree to be bound by these Terms of Service. If you do not agree
              to these terms, you may not access or use the Platform. We reserve
              the right to update or modify these terms at any time, and your
              continued use of the Platform after such changes constitutes
              acceptance of the revised terms.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 2 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              2. Eligibility
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              You must be at least 13 years of age to create an account and use
              ClipBox. If you are under 18, you represent that you have your
              parent or legal guardian&apos;s consent to use the Platform. By
              creating an account, you represent and warrant that all
              information you provide is accurate and that you meet the
              eligibility requirements outlined herein.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 3 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              3. Creator Accounts
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                Creators may apply to participate in campaigns listed on the
                Platform. By submitting content, you agree to the following:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  All submitted content must be original or you must have the
                  rights to use it. You retain ownership of your content.
                </li>
                <li>
                  Submissions are subject to review and approval by campaign
                  owners. ClipBox does not guarantee approval of any submission.
                </li>
                <li>
                  You grant ClipBox a non-exclusive, royalty-free license to
                  display submission metadata (thumbnails, view counts, links)
                  within the Platform for campaign tracking purposes.
                </li>
                <li>
                  You must comply with all campaign-specific guidelines,
                  including content requirements, platform restrictions, and
                  disclosure obligations.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 4 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              4. Campaign Owner Accounts
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                Campaign owners (&quot;Brands&quot;) may create and fund
                campaigns on the Platform. By creating a campaign, you agree to
                the following:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  Campaign budgets require an upfront deposit. Funds are held in
                  escrow and distributed to creators based on verified view
                  performance.
                </li>
                <li>
                  Refunds for unused campaign budget are available upon request
                  after the campaign ends. Funds already distributed to creators
                  are non-refundable.
                </li>
                <li>
                  Campaign owners retain the right to approve or reject
                  submissions and may request content moderation for submissions
                  that violate campaign guidelines.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 5 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              5. Payments &amp; Fees
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                ClipBox charges a 20% platform fee on all creator earnings. This
                fee is automatically deducted from each payout. Key payment
                details:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  Creator earnings are paid out weekly, every Monday, for the
                  prior week&apos;s verified views.
                </li>
                <li>
                  A minimum balance of $10.00 is required to receive a payout.
                  If your balance is below $10, it will roll over to the next
                  payout cycle.
                </li>
                <li>
                  Payment is processed via Stripe. You are responsible for
                  providing accurate payment information.
                </li>
                <li>
                  ClipBox reserves the right to withhold payments if fraudulent
                  activity is detected, pending investigation.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 6 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              6. Prohibited Content &amp; Conduct
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                The following content and activities are strictly prohibited on
                ClipBox:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  Hate speech, harassment, threats, or content promoting
                  violence or discrimination.
                </li>
                <li>Sexually explicit or pornographic material.</li>
                <li>
                  Misleading content, including fake endorsements,
                  misrepresentation of products, or deceptive thumbnails.
                </li>
                <li>
                  Viewbotting, artificial inflation of views, or any form of
                  view manipulation. Accounts found engaging in view fraud will
                  be permanently banned and all earnings forfeited.
                </li>
                <li>
                  Content that infringes on intellectual property rights,
                  copyrights, or trademarks of third parties.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 7 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              7. Termination
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              ClipBox reserves the right to suspend or terminate your account at
              any time, with or without notice, for any violation of these Terms
              of Service or for any conduct that we determine, in our sole
              discretion, is harmful to other users, third parties, or the
              Platform. Upon termination, your right to use the Platform ceases
              immediately. Any pending earnings may be forfeited if termination
              is due to a policy violation.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 8 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              8. Limitation of Liability
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              ClipBox is provided &quot;as is&quot; and &quot;as available&quot;
              without warranties of any kind, either express or implied. To the
              fullest extent permitted by applicable law, ClipBox shall not be
              liable for any indirect, incidental, special, consequential, or
              punitive damages, including but not limited to loss of profits,
              data, use, or goodwill, arising from your use of the Platform. Our
              total liability for any claim arising out of these terms shall not
              exceed the amount paid to you through the Platform in the 12
              months preceding the claim.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 9 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              9. Contact
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              If you have any questions about these Terms of Service, please
              contact us at{" "}
              <a
                href="mailto:legal@clipbox.gg"
                className="text-brand hover:underline"
              >
                legal@clipbox.gg
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
