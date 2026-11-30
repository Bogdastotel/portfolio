type Props = {
  id: string;
  title: string;
  children: React.ReactNode;
};

/** A homepage section under one display heading. The nav names the section; the heading says something about it. */
export function Section({ id, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-t border-line py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2
          id={`${id}-title`}
          className="reveal max-w-2xl font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          {title}
        </h2>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
