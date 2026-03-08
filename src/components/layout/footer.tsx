import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-bg-base">
      {/* Top Row: Logo + Nav */}
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-brand"
            >
              <path
                d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-bold text-text-primary">ClipBox</span>
          </Link>

          {/* Nav Links */}
          <nav className="flex flex-wrap items-center gap-6 text-sm text-text-secondary">
            <Link
              href="#"
              className="transition-colors hover:text-text-primary"
            >
              Browse Campaigns
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-primary"
            >
              For Brands
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-primary"
            >
              FAQ
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-primary"
            >
              Blog
            </Link>
          </nav>
        </div>

        {/* Divider */}
        <div className="my-8 h-px bg-border" />

        {/* Bottom Row: Legal + Socials */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Legal Links */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
            <span>&copy; {new Date().getFullYear()} ClipBox</span>
            <Link
              href="#"
              className="transition-colors hover:text-text-secondary"
            >
              Terms
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-secondary"
            >
              Privacy
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-secondary"
            >
              FTC Disclosure
            </Link>
            <Link
              href="#"
              className="transition-colors hover:text-text-secondary"
            >
              Support
            </Link>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-4">
            {/* Discord */}
            <Link
              href="#"
              className="text-text-muted transition-colors hover:text-text-secondary"
              aria-label="Discord"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
              </svg>
            </Link>
            {/* Twitter / X */}
            <Link
              href="#"
              className="text-text-muted transition-colors hover:text-text-secondary"
              aria-label="Twitter"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>
            {/* TikTok */}
            <Link
              href="#"
              className="text-text-muted transition-colors hover:text-text-secondary"
              aria-label="TikTok"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.88-2.88 2.89 2.89 0 012.88-2.88c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V9.31a8.16 8.16 0 004.76 1.52v-3.4a4.85 4.85 0 01-1-.74z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
