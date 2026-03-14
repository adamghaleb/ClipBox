"use client";

import { useState } from "react";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

const blogPosts = [
  {
    title: "How Top Creators Are Earning $5K+ Monthly on ClipBox",
    excerpt:
      "We interviewed 10 top-earning creators on the platform to break down their strategies, posting cadence, and campaign selection tips.",
    category: "Creator Tips",
    categoryColor: "text-status-green",
    date: "Mar 5, 2026",
    readTime: "6 min read",
    gradient: "from-brand to-status-purple",
  },
  {
    title: "Platform Update: New Analytics Dashboard & Real-Time Tracking",
    excerpt:
      "Your earnings dashboard just got a major overhaul. Track views, conversions, and payouts in real-time with our new analytics suite.",
    category: "Platform Update",
    categoryColor: "text-status-blue",
    date: "Feb 28, 2026",
    readTime: "4 min read",
    gradient: "from-status-blue to-brand",
  },
  {
    title: "Campaign Spotlight: How 'Phantom Blade' Hit 50M Views in 2 Weeks",
    excerpt:
      "A deep dive into one of the most successful campaigns on ClipBox. Learn what made it go viral and how creators maximized their payouts.",
    category: "Campaign Spotlight",
    categoryColor: "text-status-purple",
    date: "Feb 21, 2026",
    readTime: "8 min read",
    gradient: "from-status-purple to-status-red",
  },
  {
    title: "The State of Short-Form Gaming Content in 2026",
    excerpt:
      "Gaming clips dominate TikTok, YouTube Shorts, and Instagram Reels. Here's what the data says about where the industry is heading.",
    category: "Industry News",
    categoryColor: "text-status-amber",
    date: "Feb 14, 2026",
    readTime: "10 min read",
    gradient: "from-status-amber to-status-red",
  },
  {
    title: "5 Mistakes That Kill Your View Count (And How to Fix Them)",
    excerpt:
      "Common pitfalls new creators make when posting campaign clips. From bad hooks to wrong hashtags, avoid these costly errors.",
    category: "Creator Tips",
    categoryColor: "text-status-green",
    date: "Feb 7, 2026",
    readTime: "5 min read",
    gradient: "from-status-green to-brand",
  },
  {
    title: "New Feature: Multi-Platform Submissions Now Supported",
    excerpt:
      "Submit the same clip to TikTok, YouTube Shorts, and Instagram Reels in a single submission. Views from all platforms count toward your earnings.",
    category: "Platform Update",
    categoryColor: "text-status-blue",
    date: "Jan 31, 2026",
    readTime: "3 min read",
    gradient: "from-brand-light to-status-blue",
  },
];

export default function BlogPage() {
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  return (
    <>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <p className="micro-label mb-4">Latest Updates</p>
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            The ClipBox <span className="text-brand">Blog</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-text-secondary">
            Creator tips, platform updates, and campaign insights.
          </p>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-6 sm:grid-cols-2">
            {blogPosts.map((post, i) => (
              <AnimateOnScroll key={post.title} delay={i * 100}>
                <article
                  className="glass-card shimmer-card group cursor-pointer rounded-2xl"
                  onClick={() =>
                    setExpandedPost(
                      expandedPost === post.title ? null : post.title,
                    )
                  }
                >
                  {/* Gradient Thumbnail */}
                  <div
                    className={`h-44 w-full rounded-t-2xl bg-gradient-to-br ${post.gradient} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
                  />

                  {/* Content */}
                  <div className="p-5">
                    {/* Category + Meta */}
                    <div className="mb-3 flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider ${post.categoryColor}`}
                      >
                        {post.category}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-text-muted" />
                      <span className="text-xs text-text-muted">
                        {post.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="mb-2 text-lg font-semibold leading-snug text-text-primary transition-colors group-hover:text-brand">
                      {post.title}
                    </h2>

                    {/* Excerpt */}
                    <p
                      className={`mb-4 text-sm leading-relaxed text-text-secondary ${expandedPost === post.title ? "" : "line-clamp-2"}`}
                    >
                      {post.excerpt}
                    </p>

                    {/* Read Time */}
                    <div className="flex items-center justify-between">
                      <span className="micro-label">{post.readTime}</span>
                      <span className="text-xs text-brand font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        {expandedPost === post.title
                          ? "Show less"
                          : "Read more"}{" "}
                        &rarr;
                      </span>
                    </div>
                  </div>
                </article>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
