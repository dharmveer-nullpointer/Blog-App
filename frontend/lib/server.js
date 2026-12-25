import "server-only";
import { notFound } from "next/navigation";
import { apiOrigin } from "./api-origin.mjs";

export async function readJournal(path = "") {
  const res = await fetch(
    `${apiOrigin()}/api/stories${path}`,
    { cache: "no-store" },
  );
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Could not load the journal.");
  return res.json();
}
