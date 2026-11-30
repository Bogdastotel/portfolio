import { PlayPromo } from "~/components/sections/PlayPromo";
import { ButtonLink } from "~/components/ui/Button";
import { CountUp } from "~/components/ui/CountUp";
import { profile } from "~/content/profile";

export function Hero() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-28">
        <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
          {profile.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{profile.intro}</p>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink to="/#work">View work</ButtonLink>
          <ButtonLink href={profile.cv} variant="secondary" download>
            Download CV
          </ButtonLink>
        </div>

        <p className="mt-8 text-sm text-muted">
          {profile.location}. {profile.availability}.
        </p>
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <PlayPromo />

        <dl className="reveal mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-5">
          {profile.proof.map((item) => (
            <div
              key={item.label}
              className="flex flex-col-reverse justify-end gap-2 bg-surface p-6 last:col-span-2 lg:last:col-span-1"
            >
              <dt className="text-sm text-muted">{item.label}</dt>
              <dd className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                <CountUp value={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
