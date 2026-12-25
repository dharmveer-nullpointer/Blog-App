import Header, { Brand } from "@/components/Header";
import { readJournal } from "@/lib/server";
import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: { default: "Offset — Independent Journal", template: "%s | Offset" },
  description:
    "An independent journal on design, technology, and digital culture.",
};
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }) {
  const stories = await readJournal();
  return (
    <html lang="en">
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Header stories={stories} />
        <main id="content" className="wrap">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <Brand />
            <span>Independent journal</span>
            <Link href="/admin">Writer’s studio ↗</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
