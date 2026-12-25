import "server-only";
import { notFound } from "next/navigation";

export async function readJournal(path = "") {
  const res = await fetch(
    `http://127.0.0.1:${process.env.BLOG_API_PORT || 4310}/api/stories${path}`,
    { cache: "no-store" },
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Could not load the journal.");
  return res.json();
}
