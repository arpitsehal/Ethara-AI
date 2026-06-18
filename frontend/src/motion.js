// Shared Framer Motion variants — transform/opacity only (GPU-composited),
// timings follow common UI guidance: appear 300–450ms, list stagger ~0.05s.

const easeOut = [0.22, 1, 0.36, 1];

// Stagger container for grids / lists.
export const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

// A card / stat tile rising into place.
export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: easeOut } },
};

// A lighter variant for table rows (cheaper, snappier).
export const rowItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeOut } },
  exit: { opacity: 0, x: -12, transition: { duration: 0.2 } },
};

// Page-level enter/exit used by route transitions.
export const pageVariants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: easeOut } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

// Modal scale + fade.
export const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.28, ease: easeOut } },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.18 } },
};

// Interactive button feel.
export const tap = { scale: 0.96 };
export const hoverLift = { y: -3, transition: { duration: 0.2, ease: easeOut } };
