import { Carousel } from "~/components/ui/Carousel";
import { Section } from "~/components/ui/Section";
import { profile } from "~/content/profile";
import { recommendations, type Recommendation } from "~/content/recommendations";

function Card({ item }: { item: Recommendation }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <span aria-hidden="true" className="font-display text-5xl leading-none text-accent">
        “
      </span>
      <blockquote className="mt-2 text-lg leading-relaxed text-fg">{item.quote}</blockquote>
      <figcaption className="mt-auto pt-6">
        <span className="block border-t border-line pt-5 font-medium">{item.name}</span>
        <span className="block text-sm text-muted">{item.title}</span>
        {item.relation && <span className="mt-2 block text-sm text-muted">{item.relation}</span>}
      </figcaption>
    </figure>
  );
}

export function Recommendations() {
  if (recommendations.length === 0) return null;

  return (
    <Section id="recommendations" title="What it is like to work with me.">
      {recommendations.length >= 3 ? (
        // Three or more quotes scroll in a row. The trailing spacer lets the last card reach the left edge, so every card gets its own stop.
        <Carousel
          items={recommendations}
          label="Recommendations"
          itemLabel="recommendation"
          getKey={(item) => item.name + item.quote.slice(0, 24)}
          renderItem={(item) => <Card item={item} />}
          itemClassName="w-[88%] sm:w-[34rem]"
          trackClassName="after:w-[calc(12%-1.25rem)] after:shrink-0 after:content-[''] sm:after:w-[calc(100%-35.25rem)]"
        />
      ) : (
        // One or two quotes fit on screen, so there is nothing to scroll.
        <ul className={`grid gap-5 ${recommendations.length === 2 ? "md:grid-cols-2" : "max-w-3xl"}`}>
          {recommendations.map((item) => (
            <li key={item.name + item.quote.slice(0, 24)}>
              <Card item={item} />
            </li>
          ))}
        </ul>
      )}

      {profile.recommendations && (
        <p className="mt-8">
          <a
            href={profile.recommendations}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-fg underline decoration-line underline-offset-4 hover:decoration-accent"
          >
            Read the full recommendations on LinkedIn ↗
          </a>
        </p>
      )}
    </Section>
  );
}
