import Feed from "@/components/Feed";
import { readJournal } from "@/lib/server";
export const metadata = { title: "Reading list" };
export default async function ReadingList() {
  return <Feed stories={await readJournal()} savedOnly />;
}
