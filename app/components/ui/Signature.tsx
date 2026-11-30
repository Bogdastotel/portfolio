import { useEffect, useRef } from "react";

import { onceInView, prefersReducedMotion } from "~/lib/inView";

/**
 * The strokes of the handwritten name, in the order a pen would make them, with
 * how long each takes and when it starts (seconds). Replace the paths to swap in
 * a real signature: any stroked path works, since each one is drawn by length.
 */
const strokes = [
  // N
  { d: "M12 62C14 44 17 26 22 14C28 30 36 48 44 62C46 44 49 26 54 12", duration: 0.45, delay: 0 },
  // ikola, in one line
  {
    d: "M60 58C64 52 67 46 69 40C68 48 67 55 70 59C73 62 78 56 82 48C88 36 94 20 92 12C90 8 86 22 85 40C84 50 84 56 84 61C86 48 94 40 98 44C101 48 92 52 87 51C94 52 98 60 104 60C108 60 112 54 115 48C118 42 126 40 128 46C130 54 124 62 118 60C112 58 113 46 120 42C126 40 132 46 138 46C146 38 152 20 150 12C148 6 143 22 143 42C143 54 146 61 151 60C155 59 158 54 161 49C164 42 172 39 176 43C170 39 162 46 163 54C164 62 173 60 177 46C176 54 177 61 182 60C188 59 194 52 200 44",
    duration: 1,
    delay: 0.5,
  },
  // the dot on the first i
  { d: "M70.5 30.5L71 31", duration: 0.1, delay: 1.5 },
  // B
  {
    d: "M228 14C226 30 224 46 222 62C224 44 226 28 229 18C238 8 254 12 250 24C247 33 238 36 230 37C244 36 256 43 253 53C250 63 234 66 224 59",
    duration: 0.5,
    delay: 1.7,
  },
  // ogdanović, in one line
  {
    d: "M262 52C264 44 272 40 276 45C279 52 274 62 267 60C261 58 262 46 269 42C275 40 281 46 287 46C292 46 298 41 304 44C298 40 290 46 291 54C292 62 301 60 305 46C305 58 305 70 301 80C298 87 289 86 290 79C291 72 302 66 312 58C316 54 320 42 330 44C324 40 316 46 317 54C318 62 327 60 331 46C333 34 336 20 336 12C335 24 332 44 333 54C334 61 338 61 342 59C346 58 349 53 352 48C355 41 363 38 367 42C361 38 353 45 354 53C355 61 364 59 368 45C367 53 368 60 373 59C376 58 378 50 379 43C379 49 378 55 378 60C380 50 386 42 391 44C394 47 392 54 393 58C394 61 399 60 403 56C405 54 407 51 408 48C411 42 419 40 421 46C423 54 417 62 411 60C405 58 406 46 413 42C419 40 425 46 431 46C433 46 435 54 438 60C441 56 445 49 446 43C448 50 454 48 458 43C457 49 456 55 458 59C460 62 465 58 468 53C470 47 476 41 481 44C476 40 469 46 470 54C471 62 480 61 487 52",
    duration: 1.5,
    delay: 2.25,
  },
  // the dot on the second i
  { d: "M459 33L459.5 33.5", duration: 0.1, delay: 3.8 },
  // the accent on the ć
  { d: "M476 35C478 33 481 30 483 27", duration: 0.12, delay: 3.95 },
  // underline
  { d: "M30 80C140 70 350 69 484 77", duration: 0.45, delay: 4.12 },
];

/** A handwritten "Nikola Bogdanović" that draws itself the first time it is on screen, and again on hover. */
export function Signature({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    // Hidden only once JavaScript is running, so the prerendered page shows the finished signature.
    el.dataset.draw = "armed";
    return onceInView(el, () => {
      el.dataset.draw = "go";
    });
  }, []);

  const replay = () => {
    const el = ref.current;
    if (!el || el.dataset.draw !== "done") return;
    el.dataset.draw = "armed";
    // Reading layout makes the browser register the hidden state before the drawing starts again.
    void el.getBoundingClientRect();
    el.dataset.draw = "go";
  };

  return (
    <svg
      ref={ref}
      viewBox="0 0 500 96"
      role="img"
      aria-label="Nikola Bogdanović, handwritten"
      className={`signature ${className}`}
      onPointerEnter={replay}
    >
      {strokes.map((stroke, index) => (
        <path
          key={stroke.d}
          d={stroke.d}
          pathLength={1}
          style={{ "--d": `${stroke.duration}s`, "--at": `${stroke.delay}s` } as React.CSSProperties}
          onAnimationEnd={
            index === strokes.length - 1
              ? () => {
                  if (ref.current) ref.current.dataset.draw = "done";
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
}
