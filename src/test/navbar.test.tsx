/**
 * Tests for the Navbar component (src/components/layout/navbar.tsx).
 *
 * Verifies hamburger menu toggle, route-change closure, and body scroll lock.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";

// ── Track the current pathname and allow tests to change it ─────
let currentPathname = "/";
const pathnameListeners: Array<() => void> = [];

function setPathname(newPath: string) {
  currentPathname = newPath;
  pathnameListeners.forEach((fn) => fn());
}

// ── Mock next/navigation ────────────────────────────────────────
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => currentPathname,
}));

// ── Mock Supabase client ────────────────────────────────────────
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
      signOut: () => Promise.resolve({ error: null }),
    },
  }),
}));

// ── Mock child components to keep tests focused ─────────────────
vi.mock("@/components/ui/clipbox-logo", () => ({
  ClipBoxLogo: () => <span data-testid="logo">Logo</span>,
}));

vi.mock("@/components/ui/theme-toggle", () => ({
  ThemeToggle: () => <button data-testid="theme-toggle">Theme</button>,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    ...props
  }: React.PropsWithChildren<
    React.ButtonHTMLAttributes<HTMLButtonElement>
  >) => <button {...props}>{children}</button>,
}));

// ── Import component after mocks ────────────────────────────────
import Navbar from "@/components/layout/navbar";

// ── Reset between tests ─────────────────────────────────────────
beforeEach(() => {
  currentPathname = "/";
  document.body.style.overflow = "";
});

// ═════════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════════

describe("Navbar mobile menu", () => {
  // ── 1. Hamburger button toggles menu visibility ────────────────
  describe("hamburger toggle", () => {
    it("renders a hamburger button on mobile", () => {
      render(<Navbar />);
      const hamburger = screen.getByLabelText("Open menu");
      expect(hamburger).toBeInTheDocument();
    });

    it("opens the mobile menu when hamburger is clicked", () => {
      render(<Navbar />);
      const hamburger = screen.getByLabelText("Open menu");

      fireEvent.click(hamburger);

      // Menu panel should be visible (translated to 0)
      const menu = screen.getByRole("dialog");
      expect(menu).toBeInTheDocument();
      expect(menu.className).toContain("translate-x-0");
    });

    it("closes the mobile menu when hamburger is clicked again", () => {
      render(<Navbar />);
      const hamburger = screen.getByLabelText("Open menu");

      // Open
      fireEvent.click(hamburger);
      expect(screen.getByRole("dialog").className).toContain("translate-x-0");

      // Close via the hamburger button (first "Close menu" element — the one with aria-expanded)
      const closeButtons = screen.getAllByLabelText("Close menu");
      const closeHamburger = closeButtons.find((el) =>
        el.hasAttribute("aria-expanded"),
      )!;
      fireEvent.click(closeHamburger);

      // Menu should be translated off-screen
      const menu = screen.getByRole("dialog");
      expect(menu.className).toContain("translate-x-full");
    });

    it("updates aria-expanded on the hamburger button", () => {
      render(<Navbar />);
      const hamburger = screen.getByLabelText("Open menu");

      expect(hamburger).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(hamburger);

      // After opening, find the hamburger by its aria-expanded attribute
      const closeButtons = screen.getAllByLabelText("Close menu");
      const closeHamburger = closeButtons.find((el) =>
        el.hasAttribute("aria-expanded"),
      )!;
      expect(closeHamburger).toHaveAttribute("aria-expanded", "true");
    });
  });

  // ── 2. Menu closes on route change ─────────────────────────────
  describe("route change closure", () => {
    it("closes the menu when the pathname changes", () => {
      const { rerender } = render(<Navbar />);

      // Open menu
      fireEvent.click(screen.getByLabelText("Open menu"));
      expect(screen.getByRole("dialog").className).toContain("translate-x-0");

      // Simulate route change
      act(() => {
        setPathname("/campaigns");
      });
      rerender(<Navbar />);

      // Menu should now be closed
      const menu = screen.getByRole("dialog");
      expect(menu.className).toContain("translate-x-full");
    });
  });

  // ── 3. Body scroll lock ────────────────────────────────────────
  describe("body scroll lock", () => {
    it("locks body scroll when menu is open", () => {
      render(<Navbar />);
      fireEvent.click(screen.getByLabelText("Open menu"));

      expect(document.body.style.overflow).toBe("hidden");
    });

    it("unlocks body scroll when menu is closed", () => {
      render(<Navbar />);
      const hamburger = screen.getByLabelText("Open menu");

      fireEvent.click(hamburger);
      expect(document.body.style.overflow).toBe("hidden");

      // Click the panel close button
      const closeBtn = screen.getAllByLabelText("Close menu");
      fireEvent.click(closeBtn[0]);

      expect(document.body.style.overflow).toBe("");
    });
  });

  // ── 4. Nav links present in mobile menu ────────────────────────
  describe("mobile menu content", () => {
    it("contains all navigation links in the mobile panel", () => {
      render(<Navbar />);
      fireEvent.click(screen.getByLabelText("Open menu"));

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveTextContent("Browse Campaigns");
      expect(dialog).toHaveTextContent("For Brands");
      expect(dialog).toHaveTextContent("Discord");
    });

    it("shows Log In and Sign Up for unauthenticated users", () => {
      render(<Navbar />);
      fireEvent.click(screen.getByLabelText("Open menu"));

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveTextContent("Log In");
      expect(dialog).toHaveTextContent("Sign Up");
    });
  });

  // ── 5. Close button inside panel ───────────────────────────────
  describe("panel close button", () => {
    it("closes the menu via the X button inside the panel", () => {
      render(<Navbar />);
      fireEvent.click(screen.getByLabelText("Open menu"));

      // There are two close buttons: hamburger (now showing X) and the panel X
      const closeButtons = screen.getAllByLabelText("Close menu");
      // The panel close button is the last one in the DOM
      fireEvent.click(closeButtons[closeButtons.length - 1]);

      expect(screen.getByRole("dialog").className).toContain(
        "translate-x-full",
      );
    });
  });
});
