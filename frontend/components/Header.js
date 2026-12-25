"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, Mark } from "./Icons";
import { storyHref, topicsFor } from "@/lib/journal";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Offset home">
      <Mark />
      <span>
        Offset<span className="brand-period">.</span>
      </span>
    </Link>
  );
}

export default function Header({ stories }) {
  const path = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const dialog = useRef(null);
  const topics = useRef(null);
  function showSearch() {
    setQuery("");
    setMobile(false);
    if (!dialog.current.open) dialog.current.showModal();
  }
  useEffect(() => {
    function shortcuts(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        showSearch();
      }
      if (event.key === "Escape") {
        setMobile(false);
        if (topics.current) topics.current.open = false;
      }
    }
    function outside(event) {
      if (topics.current && !topics.current.contains(event.target))
        topics.current.open = false;
    }
    window.addEventListener("keydown", shortcuts);
    window.addEventListener("click", outside);
    return () => {
      window.removeEventListener("keydown", shortcuts);
      window.removeEventListener("click", outside);
    };
  }, []);
  function navigate() {
    setMobile(false);
    if (topics.current) topics.current.open = false;
    dialog.current?.close();
  }
  const found = stories.filter((s) =>
    [s.title, s.excerpt, s.category, s.author]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav
          className={`nav-main ${mobile ? "mobile-open" : ""}`}
          aria-label="Main menu"
        >
          <Link
            href="/"
            onClick={navigate}
            className={path === "/" ? "current" : ""}
          >
            Journal
          </Link>
          <details ref={topics} className="topic-menu">
            <summary>
              Topics <Icon name="down" size={13} />
            </summary>
            <div className="dropdown">
              {topicsFor(stories).map((topic) => (
                <Link
                  key={topic}
                  onClick={navigate}
                  href={`/?topic=${encodeURIComponent(topic)}#latest`}
                >
                  {topic}
                  <Icon name="upRight" size={12} />
                </Link>
              ))}
              {!stories.length && <span>No topics yet</span>}
            </div>
          </details>
          <Link
            href="/reading-list"
            onClick={navigate}
            className={path === "/reading-list" ? "current" : ""}
          >
            Reading list
          </Link>
        </nav>
        <div className="header-actions">
          <button
            className="search-trigger"
            aria-label="Search stories"
            onClick={showSearch}
          >
            <Icon name="search" size={19} />
          </button>
          <span className="header-divider" />
          <Link className="studio-link" href="/admin" onClick={navigate}>
            <Icon name="pen" size={15} />
            <span>Writer’s studio</span>
            <Icon name="upRight" size={13} />
          </Link>
          <button
            className="mobile-toggle"
            onClick={() => setMobile(!mobile)}
            aria-expanded={mobile}
            aria-label="Toggle navigation"
          >
            <Icon name={mobile ? "close" : "menu"} />
          </button>
        </div>
        <dialog
          className="search-dialog"
          ref={dialog}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div className="search-box">
            <div className="search-input">
              <Icon name="search" />
              <input
                autoFocus
                aria-label="Search the journal"
                placeholder="Search the journal…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && found[0]) {
                    navigate();
                    router.push(storyHref(found[0]));
                  }
                }}
              />
              <button
                onClick={() => dialog.current.close()}
                aria-label="Close search"
              >
                <Icon name="close" />
              </button>
            </div>
            <p className="eyebrow muted">
              {query ? "Search results" : "Latest stories"}
            </p>
            <div className="search-results">
              {found.map((s) => (
                <Link href={storyHref(s)} onClick={navigate} key={s.id}>
                  <span>
                    <small>{s.category}</small>
                    {s.title}
                  </span>
                  <Icon name="arrow" size={17} />
                </Link>
              ))}
              {!found.length && (
                <p className="muted">
                  No stories found. Try a different word or topic.
                </p>
              )}
            </div>
          </div>
        </dialog>
      </div>
    </header>
  );
}
