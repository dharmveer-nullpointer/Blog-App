export function apiOrigin() {
  const configured = process.env.BLOG_API_ORIGIN?.trim();
  if (!configured) return `http://127.0.0.1:${process.env.BLOG_API_PORT || 4310}`;

  const url = new URL(configured);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash
  ) {
    throw new Error("Set BLOG_API_ORIGIN to the backend origin, e.g. https://api.example.com");
  }
  return url.origin;
}
