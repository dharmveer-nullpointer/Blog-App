import { readJournal } from "@/lib/server";
import { Hero } from "@/components/Stories";
import Feed from "@/components/Feed";

export default async function Home({ searchParams }) {
  const [stories, params] = await Promise.all([readJournal(), searchParams]);
  const featured = stories.find((story) => story.featured) || stories[0];
  return (
    <>
      {featured && <Hero story={featured} />}
      <Feed
        stories={stories}
        featureId={featured?.id}
        topic={typeof params.topic === "string" ? params.topic : ""}
      />
    </>
  );
}
