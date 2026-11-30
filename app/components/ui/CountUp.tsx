import { useEffect, useRef } from "react";

import { onceInView, prefersReducedMotion } from "~/lib/inView";

const DURATION = 1400;

/**
 * A stat such as "10M+", "37%" or "99.95%" that counts up from zero the first
 * time it is on screen. The page is prerendered with the final value, so it
 * reads correctly without JavaScript and with reduced motion.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!el || !match || prefersReducedMotion()) return;

    const [, prefix, digits, suffix] = match;
    const target = Number(digits);
    const decimals = digits.split(".")[1]?.length ?? 0;
    let frame = 0;

    const stop = onceInView(el, () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        const eased = 1 - (1 - t) ** 3;
        el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });

    return () => {
      stop();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
