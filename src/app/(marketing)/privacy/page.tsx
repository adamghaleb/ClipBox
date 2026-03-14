export default function PrivacyPolicyPage() {
  return (
    <section className="py-32 sm:py-40">
      <div className="mx-auto max-w-3xl px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="micro-label mb-4">Legal</p>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Privacy Policy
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
              1. Information We Collect
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                We collect the following types of information when you use
                ClipBox:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  <strong className="text-text-primary">
                    Account Information
                  </strong>{" "}
                  &mdash; name, email address, username, profile picture, and
                  password when you register for an account.
                </li>
                <li>
                  <strong className="text-text-primary">
                    Social Platform Data
                  </strong>{" "}
                  &mdash; when you connect your TikTok, YouTube, or Instagram
                  accounts, we access public profile information, follower
                  counts, and video performance metrics (views, likes, shares).
                </li>
                <li>
                  <strong className="text-text-primary">
                    Payment Information
                  </strong>{" "}
                  &mdash; billing details and payout information processed
                  through our payment provider, Stripe. ClipBox does not store
                  your full credit card or bank account numbers.
                </li>
                <li>
                  <strong className="text-text-primary">Usage Data</strong>{" "}
                  &mdash; device information, browser type, IP address, pages
                  visited, actions taken on the Platform, and timestamps.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 2 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              2. How We Use Your Information
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>We use the information we collect to:</p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  Create and manage your account, authenticate your identity,
                  and provide customer support.
                </li>
                <li>
                  Process payments, calculate earnings, and facilitate payouts
                  to creators.
                </li>
                <li>
                  Generate analytics and performance reports for campaigns,
                  including view tracking and engagement metrics.
                </li>
                <li>
                  Detect and prevent fraudulent activity, including viewbotting,
                  fake accounts, and payment fraud.
                </li>
                <li>
                  Improve the Platform, develop new features, and personalize
                  your experience.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 3 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              3. Information Sharing
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                We do not sell your personal information. We may share
                information with third parties only in the following
                circumstances:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  <strong className="text-text-primary">
                    Payment Processors
                  </strong>{" "}
                  &mdash; Stripe processes all financial transactions. Their use
                  of your data is governed by their own privacy policy.
                </li>
                <li>
                  <strong className="text-text-primary">Platform APIs</strong>{" "}
                  &mdash; we interact with TikTok, YouTube, and Instagram APIs
                  to verify submissions and track view counts. Only necessary
                  data is shared.
                </li>
                <li>
                  <strong className="text-text-primary">
                    Legal Requirements
                  </strong>{" "}
                  &mdash; we may disclose information if required by law,
                  subpoena, court order, or if necessary to protect the rights,
                  property, or safety of ClipBox, our users, or the public.
                </li>
              </ul>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 4 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              4. Data Retention
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              We retain your personal information for as long as your account is
              active or as needed to provide you with the Platform&apos;s
              services. If you delete your account, we will remove your personal
              data within 30 days, except where we are required to retain it for
              legal, tax, or compliance purposes. Anonymized analytics data may
              be retained indefinitely.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 5 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              5. Your Rights
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                Depending on your jurisdiction, you may have the following
                rights regarding your personal data:
              </p>
              <ul className="list-inside list-disc space-y-2 pl-2">
                <li>
                  <strong className="text-text-primary">Access</strong> &mdash;
                  request a copy of the personal data we hold about you.
                </li>
                <li>
                  <strong className="text-text-primary">Deletion</strong>{" "}
                  &mdash; request that we delete your personal data, subject to
                  legal retention requirements.
                </li>
                <li>
                  <strong className="text-text-primary">Portability</strong>{" "}
                  &mdash; request your data in a portable, machine-readable
                  format.
                </li>
              </ul>
              <p>
                To exercise any of these rights, contact us at{" "}
                <a
                  href="mailto:privacy@clipbox.gg"
                  className="text-brand hover:underline"
                >
                  privacy@clipbox.gg
                </a>
                . We will respond within 30 days.
              </p>
            </div>
          </div>

          <div className="section-line my-8" />

          {/* Section 6 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              6. Cookies &amp; Tracking
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              ClipBox uses essential cookies to maintain your session and
              authentication state. We also use analytics cookies to understand
              how users interact with the Platform. You can manage cookie
              preferences through your browser settings. Note that disabling
              essential cookies may prevent you from using certain features of
              the Platform.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 7 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              7. Security
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              We implement industry-standard security measures to protect your
              personal information, including encryption in transit (TLS 1.3),
              encryption at rest, secure authentication protocols, and regular
              security audits. However, no method of electronic transmission or
              storage is 100% secure, and we cannot guarantee absolute security.
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 8 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              8. Children&apos;s Privacy
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              ClipBox is not intended for children under the age of 13. We do
              not knowingly collect personal information from children under 13.
              If we become aware that we have collected data from a child under
              13, we will promptly delete that information. If you believe a
              child under 13 has provided us with personal data, please contact
              us at{" "}
              <a
                href="mailto:privacy@clipbox.gg"
                className="text-brand hover:underline"
              >
                privacy@clipbox.gg
              </a>
              .
            </p>
          </div>

          <div className="section-line my-8" />

          {/* Section 9 */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-text-primary">
              9. Contact
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              If you have any questions or concerns about this Privacy Policy,
              please contact us at{" "}
              <a
                href="mailto:privacy@clipbox.gg"
                className="text-brand hover:underline"
              >
                privacy@clipbox.gg
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
