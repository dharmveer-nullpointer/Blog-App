import Link from "next/link";
export default function NotFound() {
  return (
    <section className="empty-state missing">
      <h1>Story not found</h1>
      <p>This page may have moved or the story may still be a draft.</p>
      <Link href="/" className="primary">
        Back to the journal
      </Link>
    </section>
  );
}
