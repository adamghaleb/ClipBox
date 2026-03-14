"use client";

import Link from "next/link";
import { Bell, Lightbulb, Headphones, Users, Clock, Hash } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ---------- Discord Logo SVG ---------- */
function DiscordLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 71 55"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.4778 44.3433C53.8332 44.6363 54.2055 44.9293 54.5805 45.2082C54.7092 45.304 54.7008 45.5041 54.5609 45.5858C52.7926 46.6168 50.9513 47.4931 49.0185 48.2228C48.8926 48.2707 48.8366 48.4172 48.8982 48.5383C49.9674 50.6034 51.1876 52.5699 52.5765 54.435C52.6325 54.5139 52.7332 54.5477 52.8256 54.5195C58.6268 52.7249 64.5094 50.0174 70.5823 45.5576C70.6355 45.5182 70.6691 45.459 70.6747 45.3942C72.1755 30.0791 68.2048 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1099 30.1693C30.1099 34.1136 27.2799 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9370 34.1136 40.9370 30.1693C40.9370 26.225 43.7636 23.0133 47.3178 23.0133C50.8999 23.0133 53.7545 26.2532 53.7018 30.1693C53.7018 34.1136 50.8999 37.3253 47.3178 37.3253Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ---------- Benefit card data ---------- */
const benefits = [
  {
    icon: Bell,
    title: "Campaign Alerts",
    description:
      "Get notified first when high-CPM campaigns drop. Never miss a payout window again.",
    accent: "from-[#5865F2]/20 to-brand/10",
  },
  {
    icon: Lightbulb,
    title: "Creator Tips",
    description:
      "Learn from top earners, share editing techniques, and level up your clip game.",
    accent: "from-status-purple/20 to-[#5865F2]/10",
  },
  {
    icon: Headphones,
    title: "Direct Support",
    description:
      "Get help from the ClipBox team in real-time. Bug reports, payouts, account questions -- all answered fast.",
    accent: "from-status-green/20 to-[#5865F2]/10",
  },
] as const;

/* ---------- Stats ---------- */
const stats = [
  { icon: Users, value: "12,400+", label: "Members" },
  { icon: Clock, value: "24/7", label: "Active" },
  { icon: Hash, value: "50+", label: "Channels" },
] as const;

/* ========== PAGE ========== */
export default function DiscordPage() {
  return (
    <div className="relative">
      {/* ---- Hero ---- */}
      <section className="hero-gradient relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
        {/* Faint grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <AnimateOnScroll>
            <DiscordLogo className="mx-auto mb-8 h-16 w-auto text-[#5865F2] drop-shadow-[0_0_32px_rgba(88,101,242,0.35)]" />
          </AnimateOnScroll>

          <AnimateOnScroll delay={100}>
            <p className="micro-label mb-4 text-[#5865F2]">Community</p>
          </AnimateOnScroll>

          <AnimateOnScroll delay={200}>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="text-gradient">Join 12,400+ </span>
              <span className="text-[#5865F2]">Clippers</span>
            </h1>
          </AnimateOnScroll>

          <AnimateOnScroll delay={300}>
            <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary leading-relaxed">
              The home base for ClipBox creators. Get campaign alerts, swap
              editing tips, and connect with thousands of creators earning from
              their clips.
            </p>
          </AnimateOnScroll>

          <AnimateOnScroll delay={400}>
            <Link
              href="https://discord.gg/clipbox"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-block"
            >
              <Button
                size="lg"
                className="bg-[#5865F2] hover:bg-[#4752c4] text-white shadow-lg shadow-[#5865F2]/25 px-8 text-base"
              >
                <DiscordLogo className="h-5 w-5" />
                Join the Discord
              </Button>
            </Link>
          </AnimateOnScroll>
        </div>
      </section>

      {/* ---- Section line ---- */}
      <div className="section-line mx-auto max-w-5xl" />

      {/* ---- Benefits Grid ---- */}
      <section className="mx-auto max-w-5xl px-6 py-24 sm:py-32">
        <AnimateOnScroll>
          <p className="micro-label mb-3 text-center">Why Join</p>
          <h2 className="text-gradient text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to earn more
          </h2>
        </AnimateOnScroll>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, i) => (
            <AnimateOnScroll key={benefit.title} delay={150 * (i + 1)}>
              <div
                className={cn(
                  "glass-card shimmer-card gradient-border rounded-2xl p-6 h-full flex flex-col",
                )}
              >
                {/* Icon circle */}
                <div
                  className={cn(
                    "mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br",
                    benefit.accent,
                  )}
                >
                  <benefit.icon className="h-5 w-5 text-[#5865F2]" />
                </div>

                <h3 className="mb-2 text-lg font-semibold text-text-primary">
                  {benefit.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {benefit.description}
                </p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </section>

      {/* ---- Section line ---- */}
      <div className="section-line mx-auto max-w-5xl" />

      {/* ---- Community Stats ---- */}
      <section className="mx-auto max-w-3xl px-6 py-24 sm:py-32">
        <AnimateOnScroll>
          <p className="micro-label mb-3 text-center">Community Pulse</p>
          <h2 className="text-gradient text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Always growing, always on
          </h2>
        </AnimateOnScroll>

        <AnimateOnScroll delay={200}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="glass-card flex items-center gap-3 rounded-full px-6 py-3"
              >
                <stat.icon className="h-4 w-4 text-[#5865F2]" />
                <span className="text-base font-semibold text-text-primary">
                  {stat.value}
                </span>
                <span className="text-sm text-text-muted">{stat.label}</span>
              </div>
            ))}
          </div>
        </AnimateOnScroll>
      </section>

      {/* ---- Section line ---- */}
      <div className="section-line mx-auto max-w-5xl" />

      {/* ---- Big CTA ---- */}
      <section className="relative mx-auto max-w-3xl px-6 py-24 sm:py-32 text-center">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-64 w-64 rounded-full bg-[#5865F2]/10 blur-[120px]" />
        </div>

        <AnimateOnScroll>
          <div className="relative">
            <DiscordLogo className="mx-auto mb-6 h-10 w-auto text-[#5865F2] opacity-60" />

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-text-primary">
              Ready to clip with the community?
            </h2>

            <p className="mt-4 text-text-secondary text-lg">
              Free to join. No spam. Just clips.
            </p>

            <Link
              href="https://discord.gg/clipbox"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block"
            >
              <Button
                size="lg"
                className="bg-[#5865F2] hover:bg-[#4752c4] text-white shadow-lg shadow-[#5865F2]/25 px-10 py-4 text-lg rounded-2xl"
              >
                <DiscordLogo className="h-5 w-5" />
                Join the Discord
              </Button>
            </Link>
          </div>
        </AnimateOnScroll>
      </section>
    </div>
  );
}
