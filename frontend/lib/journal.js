export const covers = {
  "continuous-form": "Continuous form",
  "glass-keys": "Glass keys",
  "paper-studies": "Paper studies",
  "chrome-mark": "Chrome mark",
};
export const defaultTopics = ["Design", "Technology", "Culture"];
export function coverUrl(story) {
  return story.cover === "upload"
    ? story.image || `/api/covers/${story.id}?v=${story.revision}`
    : `/art/${story.cover}.webp`;
}
export const storyHref = (story) =>
  "/stories/" + encodeURIComponent(story.slug);
export function dateLabel(value) {
  if (!value) return "Draft";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}
export function topicsFor(stories) {
  return [
    ...new Set([
      ...defaultTopics.filter((topic) =>
        stories.some((s) => s.category === topic),
      ),
      ...stories.map((s) => s.category),
    ]),
  ];
}
