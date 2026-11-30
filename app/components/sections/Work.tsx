import { Link } from "react-router";

import { CountUp } from "~/components/ui/CountUp";
import { PhoneFrame } from "~/components/ui/PhoneFrame";
import { ProjectDoodles } from "~/components/ui/ProjectDoodles";
import { Section } from "~/components/ui/Section";
import { TagList } from "~/components/ui/Tag";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { featuredProjects, moreProjects } from "~/content/projects";

export function Work() {
  return (
    <Section id="work" title="Apps in people’s hands, and the systems behind them.">
      <ul className="grid gap-6 md:grid-cols-2">
        {featuredProjects.map((project, index) => (
          <li key={project.slug} className="reveal" style={{ "--i": index % 2 } as React.CSSProperties}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,translate] duration-300 hover:border-muted motion-safe:hover:-translate-y-1">
              <div
                aria-hidden={project.screenshots.length === 0}
                className="relative flex h-56 justify-center overflow-hidden pt-8"
                style={{ background: `linear-gradient(180deg, ${project.tint[0]}22, transparent)` }}
              >
                <ProjectDoodles slug={project.slug} tint={project.tint} />
                {/* The transition is named on the visible part of the phone, so it morphs already cropped. */}
                <div
                  className="h-full w-40 shrink-0 [view-transition-class:phone_phone-card]"
                  style={{ viewTransitionName: `phone-${project.slug}` }}
                >
                  <PhoneFrame
                    name={project.name}
                    tint={project.tint}
                    screenshot={project.screenshots[0]}
                    className="w-full transition-transform duration-300 group-hover:-translate-y-2"
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted">
                    {project.company}, {project.role}
                  </p>
                  {project.status && <StatusBadge status={project.status} />}
                </div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-balance">
                  <Link to={`/work/${project.slug}`} viewTransition className="after:absolute after:inset-0">
                    {project.name}
                  </Link>
                </h3>
                <p className="text-muted">{project.summary}</p>
                {project.outcomes[0] && (
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-display text-5xl font-semibold tracking-tight text-fg">
                      <CountUp value={project.outcomes[0].value} />
                    </span>
                    <span className="text-sm text-muted">{project.outcomes[0].label}</span>
                  </p>
                )}
                <div className="mt-auto pt-2">
                  <TagList items={project.stack.slice(0, 4)} label={`${project.name} tech stack`} />
                </div>
                <p className="text-sm font-medium text-accent" aria-hidden="true">
                  <span className="link-draw">Read case study</span>
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {moreProjects.length > 0 && (
        <div className="mt-16">
          <h3 className="font-display text-xl font-semibold tracking-tight">More work</h3>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {moreProjects.map((project, index) => (
              <li key={project.slug} className="reveal" style={{ "--i": index % 2 } as React.CSSProperties}>
                <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-[border-color,translate] duration-300 hover:border-muted motion-safe:hover:-translate-y-0.5">
                  <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted">
                      {project.company}, {project.period}
                    </p>
                    {project.status && <StatusBadge status={project.status} />}
                  </div>
                  <h4 className="font-display text-lg font-semibold tracking-tight">
                    <Link to={`/work/${project.slug}`} viewTransition className="after:absolute after:inset-0">
                      {project.name}
                    </Link>
                  </h4>
                  <p className="text-sm text-muted">{project.summary}</p>
                  <div className="mt-auto pt-1">
                    <TagList items={project.stack.slice(0, 3)} label={`${project.name} tech stack`} />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
