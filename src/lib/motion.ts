import type { Transition, Variants } from "framer-motion";

// ─── Duration Tokens (ms) ─────────────────────────────────────────────────────
// These mirror the CSS custom properties defined in globals.css

export const duration = {
  instant: 0.1, // 100ms — hover, focus, active
  fast: 0.15, // 150ms — tooltips, dropdowns
  normal: 0.2, // 200ms — panels, accordions, filters
  slow: 0.3, // 300ms — modals, drawers, page transitions
} as const;

// ─── Easing Curves ────────────────────────────────────────────────────────────

export const easing = {
  default: [0.4, 0, 0.2, 1] as [number, number, number, number],
  enter: [0, 0, 0.2, 1] as [number, number, number, number],
  exit: [0.4, 0, 1, 1] as [number, number, number, number],
} as const;

// ─── Shared Transitions ──────────────────────────────────────────────────────

export const transition = {
  instant: {
    duration: duration.instant,
    ease: easing.default,
  } satisfies Transition,
  fast: {
    duration: duration.fast,
    ease: easing.default,
  } satisfies Transition,
  normal: {
    duration: duration.normal,
    ease: easing.default,
  } satisfies Transition,
  slow: {
    duration: duration.slow,
    ease: easing.default,
  } satisfies Transition,
  enter: {
    duration: duration.normal,
    ease: easing.enter,
  } satisfies Transition,
  exit: {
    duration: duration.fast,
    ease: easing.exit,
  } satisfies Transition,
  spring: {
    type: "spring" as const,
    damping: 30,
    stiffness: 300,
  } satisfies Transition,
} as const;

// ─── Framer Motion Variant Presets ────────────────────────────────────────────

/** Fade in/out — use for overlays, tooltips, general presence */
export const fadeVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

/** Fade + slide up — use for modals, panels, cards entering */
export const fadeUpVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 12 },
};

/** Fade + slide down — use for dropdowns, notifications */
export const fadeDownVariants: Variants = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

/** Scale in — use for micro-interactions, popovers */
export const scaleVariants: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

/** Slide from right — use for drawers */
export const slideRightVariants: Variants = {
  initial: { x: "100%" },
  animate: { x: 0 },
  exit: { x: "100%" },
};

/** Slide from left — use for sidebars */
export const slideLeftVariants: Variants = {
  initial: { x: "-100%" },
  animate: { x: 0 },
  exit: { x: "-100%" },
};

/** Accordion expand/collapse — use for FAQ, expandable sections */
export const accordionVariants: Variants = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
};

/** Stagger children container — use for lists, grids */
export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

/** Individual stagger child — pairs with staggerContainerVariants */
export const staggerChildVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

/** Page transition — horizontal slide for onboarding-style flows */
export const pageSlideVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
};

// ─── Optimistic Micro-Interaction Presets ──────────────────────────────────────

/** Quick scale tap for optimistic actions (bookmark, like, join) */
export const tapScale = {
  whileTap: { scale: 0.95 },
  transition: transition.instant,
} as const;

/** Success pulse — scale up then settle */
export const successPulse: Variants = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.15, 1],
    transition: { duration: duration.normal, ease: easing.default },
  },
};
