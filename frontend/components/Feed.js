"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StoryCard } from "./Stories";
import { Icon } from "./Icons";
import { useSaved } from "./Saved";
import { topicsFor } from "@/lib/journal";

export default function Feed({
  stories,
  featureId,
  topic = "",
  savedOnly = false,
}) {
  const router = useRouter();
  const saved = useSaved();
  const [sort, setSort] = useState("new");
  const source = savedOnly
    ? stories.filter((s) => saved.includes(s.id))
    : stories;
  const filtered = source.filter((s) =>
    topic ? s.category === topic : savedOnly || s.id !== featureId,
  );
  const sorted = [...filtered].sort((a, b) =>
    sort === "title"
      ? a.title.localeCompare(b.title)
      : sort === "old"
        ? a.published.localeCompare(b.published)
        : b.published.localeCompare(a.published),
  );
  function choose(t) {
    router.replace(t ? `/?topic=${encodeURIComponent(t)}#latest` : "/#latest", {
      scroll: false,
    });
  }
  return (
    <section className={`feed ${savedOnly ? "saved-page" : ""}`} id="latest">
      <div className="feed-title">
        <div>
          <span className="section-mark" aria-hidden="true" />
          {savedOnly ? <h1>Reading list</h1> : <h2>Latest stories</h2>}
        </div>
        <label className="sorter">
          <Icon name="sort" size={15} />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort stories"
          >
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
          <Icon name="down" size={12} />
        </label>
      </div>
      {!savedOnly && (
        <div className="filter-row" aria-label="Filter by topic">
          <button
            aria-pressed={!topic}
            className={!topic ? "selected" : ""}
            onClick={() => choose("")}
          >
            All stories
          </button>
          {topicsFor(stories).map((t) => (
            <button
              key={t}
              aria-pressed={topic === t}
              className={topic === t ? "selected" : ""}
              onClick={() => choose(t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      {sorted.length ? (
        <div className="story-grid">
          {sorted.map((s) => (
            <StoryCard key={s.id} story={s} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Icon name={savedOnly ? "bookmark" : "layers"} size={30} />
          <h3>
            {savedOnly ? "Save a story for later" : "No stories here yet"}
          </h3>
          <p>
            {savedOnly
              ? "Tap the bookmark on a story to keep it here on this device."
              : "More writing will appear here as it’s published."}
          </p>
          {savedOnly && (
            <Link className="primary" href="/">
              Explore the journal <Icon name="arrow" size={16} />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
