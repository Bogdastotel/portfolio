import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "~/lib/inView";

type Props<T> = {
  items: T[];
  /** Names the row for screen readers, for example "Recommendations". */
  label: string;
  /** Singular noun for the buttons: "Previous recommendation". */
  itemLabel: string;
  getKey: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Width of one item, plus anything else the `li` needs. */
  itemClassName: string;
  /** Extra classes for the track, such as a trailing spacer or the cross-axis alignment. */
  trackClassName?: string;
};

/** A row that moves by swipe, trackpad, arrow keys or the buttons. It never moves by itself. */
export function Carousel<T>({
  items,
  label,
  itemLabel,
  getKey,
  renderItem,
  itemClassName,
  trackClassName = "",
}: Props<T>) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  // False when every item already fits, so there is nothing to step through.
  const [scrollable, setScrollable] = useState(true);

  // Distance between the left edges of two neighbouring items.
  const step = () => {
    const cards = track.current?.children;
    if (!cards || cards.length < 2) return 0;
    return (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setAtEnd(end);
      setScrollable(el.scrollWidth > el.clientWidth + 2);
      setCurrent(end ? items.length - 1 : Math.round(el.scrollLeft / (step() || 1)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  const move = (direction: 1 | -1) => {
    track.current?.scrollBy({ left: direction * step(), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const button =
    "grid size-11 place-items-center rounded-full border border-line bg-surface text-fg transition-[color,border-color,scale] duration-200 hover:border-accent hover:text-accent active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-fg disabled:active:scale-100 motion-reduce:transition-none";

  return (
    <div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={label}
        className={`-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden ${trackClassName}`}
      >
        {items.map((item, index) => (
          <li key={getKey(item)} className={`shrink-0 snap-start ${itemClassName}`}>
            {renderItem(item, index)}
          </li>
        ))}
      </ul>
      <div className={`mt-6 items-center gap-3 ${scrollable ? "flex" : "hidden"}`}>
        <button type="button" className={button} onClick={() => move(-1)} disabled={current === 0}>
          <span aria-hidden="true">←</span>
          <span className="sr-only">Previous {itemLabel}</span>
        </button>
        <button type="button" className={button} onClick={() => move(1)} disabled={atEnd}>
          <span aria-hidden="true">→</span>
          <span className="sr-only">Next {itemLabel}</span>
        </button>
        <p className="ml-2 font-mono text-xs text-muted" aria-live="polite">
          {String(current + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}
