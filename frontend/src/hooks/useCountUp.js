import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

// Animates an integer from 0 → target on mount / when target changes.
// Respects the user's reduced-motion preference (snaps instantly).
export function useCountUp(target, duration = 1.1) {
  const [value, setValue] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const end = Number(target) || 0;
    if (reduce) {
      setValue(end);
      return;
    }
    const controls = animate(0, end, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [target, duration, reduce]);

  return value;
}
