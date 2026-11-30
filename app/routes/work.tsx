import { Link, useLocation } from "react-router";

import { NotFound } from "~/components/NotFound";
import { ButtonLink } from "~/components/ui/Button";
import { Carousel } from "~/components/ui/Carousel";
import { CountUp } from "~/components/ui/CountUp";
import { PhoneFrame } from "~/components/ui/PhoneFrame";
import { ProjectDoodles } from "~/components/ui/ProjectDoodles";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { TagList } from "~/components/ui/Tag";
import { getProject, projects } from "~/content/projects";
import { seo } from "~/lib/seo";

import type { Route } from "./+types/work";

export function meta({ params }: Route.MetaArgs) {
  const project = getProject(params.slug);
  if (!project) return seo({ title: "Page not found", description: "This page does not exist.", path: "/" });
  return seo({ title: project.name, description: project.summary, path: `/work/${project.slug}` });
}

const isStoreLink = (href: string) => /apps\.apple\.com|play\.google\.com|aptoide\.com/.test(href);

export default function Work({ params }: Route.ComponentProps) {
  const project = getProject(params.slug);
  // Visitors who drove here from the 3D playground get a way back to where they parked.
  const fromPlay = (useLocation().state as { from?: string } | null)?.from === "play";
  if (!project) return <NotFound />;

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const facts = [
    { label: "Role", value: project.role },
    { label: "Company", value: project.company },
    { label: "Period", value: project.period },
    { label: "Platforms", value: project.platforms },
  ];

  return (
    <article className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      {fromPlay ? (
        <Link to="/play" className="link-draw text-sm text-muted transition-colors hover:text-fg">
          ← Back to playground
        </Link>
      ) : (
        <Link to="/#work" viewTransition className="link-draw text-sm text-muted transition-colors hover:text-fg">
          ← All work
        </Link>
      )}

      <header className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="lg:self-center">
          {project.status && <StatusBadge status={project.status} />}
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {project.name}
          </h1>
          <p className="mt-5 max-w-2xl text-xl text-muted">{project.summary}</p>
          {(fromPlay || project.links.length > 0) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {fromPlay && <ButtonLink to="/play">← Back to playground</ButtonLink>}
              {project.links.map((link) => (
                <ButtonLink key={link.href} href={link.href} variant={isStoreLink(link.href) ? "primary" : "secondary"}>
                  {link.label} ↗
                </ButtonLink>
              ))}
            </div>
          )}
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="bg-surface p-5">
                <dt className="text-sm text-muted">{fact.label}</dt>
                <dd className="mt-2 font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {project.screenshots[0] && !project.cover && (
          <div
            className="group relative flex items-center justify-center overflow-hidden rounded-2xl border border-line px-8 py-10"
            style={{ background: `linear-gradient(180deg, ${project.tint[0]}33, transparent)` }}
          >
            <ProjectDoodles slug={project.slug} tint={project.tint} />
            <PhoneFrame
              name={project.name}
              tint={project.tint}
              screenshot={project.screenshots[0]}
              transitionName={`phone-${project.slug}`}
              eager
              className="relative w-44 transition-transform duration-300 group-hover:-translate-y-2"
            />
          </div>
        )}
        {project.cover && (
          <img
            src={project.cover.src}
            alt={project.cover.alt}
            className="aspect-[4/3] w-full rounded-2xl border border-line object-cover lg:aspect-auto lg:h-full lg:min-h-80"
          />
        )}
      </header>

      {project.outcomes.length > 0 && (
        <section aria-labelledby="outcomes" className="reveal mt-12">
          <h2 id="outcomes" className="sr-only">
            Results
          </h2>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-flow-col sm:auto-cols-fr">
            {project.outcomes.map((outcome) => (
              <div key={outcome.label} className="flex flex-col-reverse justify-end gap-3 bg-surface p-6 sm:p-8">
                <dt className="max-w-[22ch] text-muted">{outcome.label}</dt>
                <dd className="font-display text-6xl font-semibold leading-none tracking-tight text-accent sm:text-7xl lg:text-8xl">
                  <CountUp value={outcome.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-14">
          <section aria-labelledby="overview">
            <h2 id="overview" className="font-display text-2xl font-semibold tracking-tight">
              Overview
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{project.overview}</p>
          </section>

          {project.story && (
            <section aria-labelledby="challenge" className="reveal grid gap-10 sm:grid-cols-2">
              <div>
                <h2 id="challenge" className="font-display text-2xl font-semibold tracking-tight">
                  The challenge
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">{project.story.challenge}</p>
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">My approach</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">{project.story.approach}</p>
              </div>
            </section>
          )}

          <section aria-labelledby="contributions">
            <h2 id="contributions" className="font-display text-2xl font-semibold tracking-tight">
              What I worked on
            </h2>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {project.contributions.map((item) => (
                <li key={item} className="py-4 text-lg">
                  {item}
                </li>
              ))}
            </ol>
          </section>

          {project.review && (
            <section aria-labelledby="review" className="reveal">
              <h2 id="review" className="font-display text-2xl font-semibold tracking-tight">
                From the App Store
              </h2>
              <figure className="mt-6 border-l-2 border-accent pl-5">
                <p className="text-accent">
                  <span aria-hidden="true">{"★".repeat(project.review.rating)}</span>
                  <span className="sr-only">{project.review.rating} out of 5 stars</span>
                </p>
                <blockquote className="mt-2 font-display text-2xl leading-snug text-fg sm:text-3xl">
                  “{project.review.quote}”
                </blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  {project.review.author},{" "}
                  <a
                    href={project.review.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-fg underline decoration-line underline-offset-4 hover:decoration-accent"
                  >
                    {project.review.source}
                  </a>
                  {project.review.original && (
                    <span className="mt-1 block">
                      Translated from {project.review.original.language}: “{project.review.original.text}”
                    </span>
                  )}
                </figcaption>
              </figure>
            </section>
          )}
        </div>

        <aside className="space-y-10">
          <section aria-labelledby="stack">
            <h2 id="stack" className="font-display text-lg font-semibold tracking-tight">
              Stack
            </h2>
            <div className="mt-4">
              <TagList items={project.stack} label={`${project.name} tech stack`} />
            </div>
          </section>
        </aside>
      </div>

      {project.screenshots.length > 1 && (
        <section aria-labelledby="screens" className="mt-16">
          <h2 id="screens" className="font-display text-2xl font-semibold tracking-tight">
            Screens
          </h2>
          {(project.screensNote || project.screenshots.some((shot) => shot.store)) && (
            <p className="mt-2 text-sm text-muted">
              {project.screensNote ?? "The captioned panels are from the app's public store listing."}
            </p>
          )}
          <div className="mt-6">
            <Carousel
              items={project.screenshots}
              label={`${project.name} screens`}
              itemLabel="screen"
              getKey={(shot) => shot.src}
              itemClassName="w-52 sm:w-60"
              trackClassName="items-start"
              renderItem={(shot) =>
                shot.store || shot.panel ? (
                  // Same box as the phone frame, so every screen in the row is one height. A panel with other
                  // proportions is shown at full width: a taller one loses a sliver top and bottom, and behind a
                  // shorter one two hugely stretched copies continue the colours of its top and bottom edges.
                  <div className="relative aspect-[9/19] overflow-hidden rounded-[2rem] border border-line bg-surface">
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 overflow-hidden">
                      <img src={shot.src} alt="" loading="lazy" className="absolute inset-x-0 top-0 h-[4000%] w-full" />
                    </div>
                    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden">
                      <img
                        src={shot.src}
                        alt=""
                        loading="lazy"
                        className="absolute inset-x-0 bottom-0 h-[4000%] w-full"
                      />
                    </div>
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      loading="lazy"
                      className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2"
                    />
                  </div>
                ) : (
                  <PhoneFrame name={project.name} tint={project.tint} screenshot={shot} />
                )
              }
            />
          </div>
        </section>
      )}

      <nav aria-label="Next case study" className="mt-20 border-t border-line pt-10">
        <p className="text-sm text-muted">Next project</p>
        <Link
          to={`/work/${next.slug}`}
          state={fromPlay ? { from: "play" } : undefined}
          viewTransition
          className="mt-3 inline-block font-display text-xl font-semibold tracking-tight underline decoration-line decoration-2 underline-offset-8 transition-colors hover:text-accent hover:decoration-accent min-[375px]:text-2xl sm:text-4xl"
        >
          {next.name}
        </Link>
      </nav>
    </article>
  );
}
