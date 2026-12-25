import Link from "next/link";
import { notFound } from "next/navigation";
import { readJournal } from "@/lib/server";
import CoverImage from "@/components/CoverImage";
import { dateLabel } from "@/lib/journal";
import { Icon } from "@/components/Icons";
import { Bookmark } from "@/components/Saved";
import { ArticleBody } from "@/components/Stories";

async function storyFor(params) {
  const { slug } = await params;
  // Next can pass a percent-encoded path segment on direct page loads.
  let titleSlug;
  try {
    titleSlug = decodeURIComponent(slug);
  } catch {
    notFound();
  }
  if (!/^[\p{L}\p{M}\p{N}-]+$/u.test(titleSlug)) notFound();
  return readJournal("/" + encodeURIComponent(titleSlug));
}
export async function generateMetadata({ params }) {
  const s = await storyFor(params);
  return {
    title: s.title,
    description: s.excerpt,
    openGraph: {
      type: "article",
      title: s.title,
      description: s.excerpt,
      authors: [s.author],
      publishedTime: s.published,
    },
  };
}
export default async function Story({ params }) {
  const story = await storyFor(params);
  return (
    <article className="article-page">
      <Link className="back-link" href="/#latest">
        <Icon name="back" size={15} /> Back to journal
      </Link>
      <header className="article-heading">
        <Link
          className="article-topic"
          href={`/?topic=${encodeURIComponent(story.category)}#latest`}
        >
          {story.category}
        </Link>
        <h1>{story.title}</h1>
        <p>{story.excerpt}</p>
        <div className="article-info">
          <div className="byline">
            <span className="avatar">{story.author.slice(0, 1)}</span>
            <strong>{story.author}</strong>
            <span>·</span>
            <span>{dateLabel(story.published)}</span>
            <span>·</span>
            <span>{story.minutes} min read</span>
          </div>
          <Bookmark id={story.id} variant="text" />
        </div>
      </header>
      <CoverImage
        className="article-cover"
        story={story}
        sizes="(max-width: 1000px) 94vw, 930px"
        loading="eager"
      />
      <ArticleBody text={story.body} />
      <div className="article-end">
        <Link href="/#latest" className="back-link">
          <Icon name="back" size={16} /> All stories
        </Link>
        <Bookmark id={story.id} variant="text" />
      </div>
    </article>
  );
}
