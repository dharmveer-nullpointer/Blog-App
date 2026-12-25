import Link from "next/link";
import CoverImage from "./CoverImage";
import { covers, dateLabel, storyHref } from "@/lib/journal";
import { Bookmark } from "./Saved";
import { Icon } from "./Icons";

export function StoryCard({ story }) {
  const tag =
    { Design: "orange", Technology: "mint", Culture: "violet" }[
      story.category
    ] || "blue";
  return (
    <article className="story-card">
      <div className="card-picture">
        <Link href={storyHref(story)} aria-label={story.title}>
          <CoverImage
            story={story}
            sizes="(max-width: 600px) 92vw, (max-width: 760px) 46vw, 31vw"
          />
        </Link>
        <Bookmark id={story.id} />
      </div>
      <div className="card-copy">
        <div className="card-meta">
          <span className={`topic-tag ${tag}`}>
            <i />
            {story.category}
          </span>
          <span className="meta-dot">·</span>
          <span>{story.minutes} min read</span>
        </div>
        <h3>
          <Link href={storyHref(story)}>{story.title}</Link>
        </h3>
        <p>{story.excerpt}</p>
        <div className="card-bottom">
          <span>{dateLabel(story.published)}</span>
          <Link href={storyHref(story)} aria-label={`Read ${story.title}`}>
            <Icon name="upRight" size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function Hero({ story }) {
  return (
    <section className="hero" aria-labelledby="featured-title">
      <div
        className={`hero-art ${story.cover === "continuous-form" ? "knot" : "custom-art"}`}
      >
        <CoverImage
          story={story}
          width={1400}
          height={933}
          sizes="(max-width: 600px) 90vw, 48vw"
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className="hero-copy">
        <div className="feature-kicker">
          <Icon name="sparkle" size={15} /> Featured story
        </div>
        <h1 id="featured-title">{story.title}</h1>
        <p>{story.excerpt}</p>
        <div className="byline">
          <span className="avatar">{story.author.trim().slice(0, 1)}</span>
          <strong>{story.author}</strong>
          <span className="meta-dot">/</span>
          <span>{dateLabel(story.published)}</span>
        </div>
        <div className="hero-actions">
          <Link href={storyHref(story)} className="primary">
            Read story <Icon name="arrow" size={17} />
          </Link>
          <span className="hero-time">
            <Icon name="clock" size={15} />
            {story.minutes} min read
          </span>
        </div>
      </div>
      <div className="art-corner tl" />
      <div className="art-corner tr" />
      <div className="art-corner br" />
      {covers[story.cover] && (
        <div className="art-caption">
          <span className="caption-rule" />
          {covers[story.cover]}
          <span className="caption-slash">/</span>3D Study
        </div>
      )}
    </section>
  );
}
export function ArticleBody({ text }) {
  return (
    <div className="prose">
      {text
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((part, i) => {
          const lines = part.trim().split("\n");
          return (
            <div key={i}>
              {lines.map((line, j) =>
                /^#{1,3}\s+/.test(line) ? (
                  <h2 key={j}>{line.replace(/^#{1,3}\s+/, "")}</h2>
                ) : (
                  <p key={j}>{line}</p>
                ),
              )}
            </div>
          );
        })}
    </div>
  );
}
