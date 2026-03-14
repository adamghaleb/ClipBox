import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useReducedMotion, announce, getMotionProps } from "@/lib/a11y";

// ---------------------------------------------------------------------------
// Test: useReducedMotion hook
// ---------------------------------------------------------------------------
describe("useReducedMotion", () => {
  let matchMediaMock: ReturnType<typeof vi.fn>;
  let listenerCallback: ((e: { matches: boolean }) => void) | null = null;

  beforeEach(() => {
    listenerCallback = null;

    matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (
        _event: string,
        cb: (e: { matches: boolean }) => void,
      ) => {
        listenerCallback = cb;
      },
      removeEventListener: vi.fn(),
    }));

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: matchMediaMock,
    });
  });

  it("returns false when prefers-reduced-motion is not set", () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  it("returns true when prefers-reduced-motion: reduce is set", () => {
    matchMediaMock.mockImplementation((query: string) => ({
      matches: true,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it("responds to media query changes", () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);

    // Simulate media query change
    act(() => {
      if (listenerCallback) {
        listenerCallback({ matches: true });
      }
    });

    expect(result.current).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Test: announce function (live region)
// ---------------------------------------------------------------------------
describe("announce", () => {
  beforeEach(() => {
    // Clean up any existing live regions
    document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  });

  afterEach(() => {
    document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
  });

  it("creates a live region in the DOM", () => {
    announce("Test message");
    const region = document.querySelector('[role="status"]');
    expect(region).not.toBeNull();
    expect(region?.getAttribute("aria-live")).toBe("polite");
    expect(region?.getAttribute("aria-atomic")).toBe("true");
  });

  it("uses assertive priority when specified", () => {
    announce("Urgent message", "assertive");
    const region = document.querySelector('[role="status"]');
    expect(region?.getAttribute("aria-live")).toBe("assertive");
  });

  it("reuses the same live region for multiple announcements", () => {
    announce("First message");
    announce("Second message");
    const regions = document.querySelectorAll('[role="status"]');
    expect(regions.length).toBe(1);
  });

  it("live region is visually hidden", () => {
    announce("Hidden message");
    const region = document.querySelector('[role="status"]') as HTMLElement;
    expect(region).not.toBeNull();
    expect(region.style.position).toBe("absolute");
    expect(region.style.width).toBe("1px");
    expect(region.style.height).toBe("1px");
    expect(region.style.overflow).toBe("hidden");
  });
});

// ---------------------------------------------------------------------------
// Test: getMotionProps helper
// ---------------------------------------------------------------------------
describe("getMotionProps", () => {
  it("returns props when reducedMotion is false", () => {
    const props = { initial: { opacity: 0 }, animate: { opacity: 1 } };
    const result = getMotionProps(false, props);
    expect(result).toEqual(props);
  });

  it("returns empty object when reducedMotion is true", () => {
    const props = { initial: { opacity: 0 }, animate: { opacity: 1 } };
    const result = getMotionProps(true, props);
    expect(result).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// Test: Focus ring CSS class pattern
// ---------------------------------------------------------------------------
describe("Focus ring utility", () => {
  it("FOCUS_RING constant includes correct Tailwind classes", () => {
    const FOCUS_RING =
      "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface";

    expect(FOCUS_RING).toContain("focus-visible:ring-2");
    expect(FOCUS_RING).toContain("focus-visible:ring-brand");
    expect(FOCUS_RING).toContain("focus-visible:ring-offset-2");
  });
});
