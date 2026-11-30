/** Calls back the first time the element is on screen, then stops watching. Returns the cleanup. */
export function onceInView(el: Element, callback: () => void, threshold = 0.5) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        callback();
      }
    },
    { threshold },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
