"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CoverImage from "./CoverImage";
import { covers, dateLabel, defaultTopics, storyHref } from "@/lib/journal";
import { Icon } from "./Icons";
import { ArticleBody } from "./Stories";

async function request(path, method = "GET", body) {
  const res = await fetch("/api/studio/" + path, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", "X-Offset-Studio": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok)
    throw Object.assign(
      new Error(json.error || "Couldn’t reach the studio. Please try again."),
      { status: res.status },
    );
  return json;
}
const blank = () => ({
  title: "",
  excerpt: "",
  body: "",
  category: "Design",
  author: "Dhami",
  cover: "continuous-form",
  status: "draft",
  featured: false,
});
function Login({ onSuccess }) {
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("login", "POST", { password: pass });
      await onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-layout">
      <div className="login-art">
        <CoverImage story={{ cover: "continuous-form" }} sizes="420px" />
        <span className="art-caption">Continuous form / Studio collection</span>
      </div>
      <form className="login-form" onSubmit={login}>
        <div className="feature-kicker">
          <Icon name="pen" size={15} /> Publishing desk
        </div>
        <h1>Writer’s studio</h1>
        <p>Sign in to write, edit, and publish your stories.</p>
        <label>
          Studio password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="error-note">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <Icon name="arrow" size={17} />
        </button>
        <Link href="/" className="back-link">
          <Icon name="back" size={15} /> Back to journal
        </Link>
      </form>
    </div>
  );
}

export default function Studio() {
  const [view, setView] = useState("loading");
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("All stories");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState(null);
  const router = useRouter();
  async function dashboard() {
    const data = await request("stories");
    setItems(data);
    setView("dashboard");
    setEditing(null);
    setError("");
  }
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const session = await request("session");
        const list = session.signedIn ? await request("stories") : [];
        if (active) {
          setItems(list);
          setView(session.signedIn ? "dashboard" : "login");
        }
      } catch (err) {
        if (active) {
          setError(err.message);
          setView("loadError");
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);
  async function edit(id) {
    setBusy(true);
    setError("");
    setNote(null);
    try {
      setEditing(await request("stories/" + id));
      setView("edit");
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
      if (err.status === 401) setView("login");
    } finally {
      setBusy(false);
    }
  }
  async function finish(story) {
    await dashboard();
    setFilter("All stories");
    setNote({
      text: story
        ? story.status === "published"
          ? "Story published."
          : "Draft saved."
        : "Story deleted.",
      href: story?.status === "published" ? storyHref(story) : "",
    });
    router.refresh();
    window.scrollTo(0, 0);
  }
  async function logout() {
    setBusy(true);
    setError("");
    try {
      await request("logout", "POST");
      setItems([]);
      setView("login");
      setNote(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (view === "loading")
    return (
      <div className="studio-loading" role="status">
        Opening your studio…
      </div>
    );
  if (view === "loadError")
    return (
      <div className="empty-state missing">
        <h1>Couldn’t open the studio</h1>
        <p role="alert">{error}</p>
        <button className="primary" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  if (view === "login") return <Login onSuccess={dashboard} />;
  if (view === "edit")
    return (
      <Editor
        initial={editing}
        topics={[
          ...new Set([...defaultTopics, ...items.map((s) => s.category)]),
        ]}
        onFinish={finish}
        onClose={() => {
          setEditing(null);
          setView("dashboard");
        }}
      />
    );
  const filtered = items.filter(
    (s) =>
      filter === "All stories" ||
      s.status === (filter === "Drafts" ? "draft" : "published"),
  );
  return (
    <section className="dashboard">
      <div className="feature-kicker">
        <Icon name="pen" size={15} /> Publishing desk
      </div>
      <div className="desk-head">
        <h1>Writer’s studio</h1>
        <div>
          <button className="quiet" disabled={busy} onClick={logout}>
            <Icon name="logout" size={15} /> Sign out
          </button>
          <button
            className="primary"
            onClick={() => {
              setEditing(blank());
              setNote(null);
              setView("edit");
            }}
          >
            <Icon name="plus" size={17} /> New story
          </button>
        </div>
      </div>
      {note && (
        <div className="success-note" role="status">
          <Icon name="check" size={17} />
          {note.text}
          {note.href && <Link href={note.href}>View story ↗</Link>}
        </div>
      )}
      {error && (
        <p className="error-note" role="alert">
          {error}
        </p>
      )}
      <div className="filter-row">
        {["All stories", "Published", "Drafts"].map((f) => (
          <button
            key={f}
            className={filter === f ? "selected" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="desk-list">
        {filtered.map((s) => (
          <div key={s.id} className="desk-row">
            <CoverImage story={s} sizes="90px" />
            <div className="desk-story">
              <span className="eyebrow muted">{s.category}</span>
              <button onClick={() => edit(s.id)} disabled={busy}>
                {s.title}
              </button>
              <small>Updated {dateLabel(s.updated)}</small>
            </div>
            <span className={`status ${s.status}`}>{s.status}</span>
            <button
              className="icon-button"
              onClick={() => edit(s.id)}
              aria-label={`Edit ${s.title}`}
              disabled={busy}
            >
              <Icon name="pen" size={17} />
            </button>
          </div>
        ))}
        {!filtered.length && (
          <div className="empty-state">
            <Icon name="pen" size={24} />
            <h3>No {filter === "Drafts" ? "drafts" : "stories"} yet</h3>
            <p>Choose New story to start writing.</p>
          </div>
        )}
      </div>
    </section>
  );
}
function Editor({ initial, topics, onFinish, onClose }) {
  const [form, setForm] = useState({
    ...initial,
    featured: Boolean(initial.featured),
  });
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reauth, setReauth] = useState(false);
  const uploadInput = useRef();
  const submitLock = useRef(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }
  function close() {
    if (!dirty || window.confirm("Discard your unsaved changes?")) onClose();
  }
  async function save(status) {
    if (submitLock.current) return;
    if (!form.title.trim()) {
      setError("Add a title before saving.");
      setPreview(false);
      return;
    }
    if (status === "published" && !form.body.trim()) {
      setError("Write some story content before publishing.");
      setPreview(false);
      return;
    }
    if (
      status === "draft" &&
      initial.status === "published" &&
      !window.confirm("Move this published story back to drafts?")
    )
      return;
    submitLock.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = await request(
        form.id ? "stories/" + form.id : "stories",
        form.id ? "PUT" : "POST",
        { ...form, status },
      );
      setDirty(false);
      setForm({ ...saved, featured: Boolean(saved.featured) });
      await onFinish(saved);
    } catch (err) {
      setError(err.message);
      if (err.status === 401) setReauth(true);
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }
  async function remove() {
    if (!window.confirm("Permanently delete this story?")) return;
    setBusy(true);
    setError("");
    try {
      await request("stories/" + form.id, "DELETE", {
        revision: form.revision,
      });
      setDirty(false);
      await onFinish(null);
    } catch (err) {
      setError(err.message);
      if (err.status === 401) setReauth(true);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (
      file.size > 3 * 1024 * 1024 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      setError("Choose a JPEG, PNG or WebP up to 3 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Couldn’t open this image."));
        reader.readAsDataURL(file);
      });
      setForm((prev) => ({ ...prev, cover: "upload", image }));
      setDirty(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (reauth)
    return (
      <Login
        onSuccess={async () => {
          setReauth(false);
          setError("Signed in. You can save your changes now.");
        }}
      />
    );
  return (
    <section className="editor">
      <button
        type="button"
        className="back-link"
        onClick={close}
        disabled={busy}
      >
        <Icon name="back" size={15} /> All stories
      </button>
      <div className="desk-head">
        <h1>{form.id ? "Edit story" : "New story"}</h1>
        <button
          className="quiet"
          type="button"
          onClick={() => setPreview(!preview)}
        >
          <Icon name={preview ? "pen" : "eye"} size={16} />
          {preview ? "Continue editing" : "Preview"}
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save("published");
        }}
      >
        {preview ? (
          <div className="preview-panel">
            <span className="article-topic">{form.category}</span>
            <h2>{form.title || "Untitled story"}</h2>
            <p className="dek">{form.excerpt}</p>
            <CoverImage
              story={form}
              alt="Cover preview"
              sizes="(max-width: 820px) 90vw, 800px"
            />
            <ArticleBody text={form.body || "Your story will appear here."} />
          </div>
        ) : (
          <div className="editor-grid">
            <div className="write-panel">
              <label>
                Title
                <input
                  maxLength={180}
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Give your story a title"
                />
              </label>
              <label>
                Summary{" "}
                <span className="field-hint">
                  Optional · Generated from your opening if left blank
                </span>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={form.excerpt}
                  onChange={(e) => update("excerpt", e.target.value)}
                  placeholder="A short introduction for readers"
                />
              </label>
              <label>
                Story
                <textarea
                  className="body-input"
                  rows={16}
                  maxLength={160000}
                  value={form.body}
                  onChange={(e) => update("body", e.target.value)}
                  placeholder="Start writing here…"
                />
              </label>
              <small className="field-hint">
                Separate paragraphs with a blank line. Start a section heading
                with ##.
              </small>
            </div>
            <aside className="settings-panel">
              <h2>Story settings</h2>
              <label>
                Author
                <input
                  value={form.author}
                  maxLength={80}
                  onChange={(e) => update("author", e.target.value)}
                />
              </label>
              <label>
                Topic
                <input
                  list="topic-options"
                  value={form.category}
                  maxLength={48}
                  onChange={(e) => update("category", e.target.value)}
                />
              </label>
              <datalist id="topic-options">
                {topics.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              <fieldset>
                <legend>Cover image</legend>
                <div className="cover-picker">
                  {Object.entries(covers).map(([key, name]) => (
                    <button
                      type="button"
                      aria-label={name}
                      title={name}
                      aria-pressed={form.cover === key}
                      key={key}
                      className={form.cover === key ? "picked" : ""}
                      onClick={() => update("cover", key)}
                    >
                      <CoverImage story={{ cover: key }} sizes="70px" />
                    </button>
                  ))}
                </div>
                {form.cover === "upload" && (
                  <CoverImage
                    className="upload-preview"
                    story={form}
                    alt="Selected custom cover"
                  />
                )}
                <button
                  className="quiet upload"
                  type="button"
                  disabled={busy}
                  onClick={() => uploadInput.current.click()}
                >
                  <Icon name="upload" size={15} /> Upload image
                </button>
                <input
                  ref={uploadInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={upload}
                />
                <small className="field-hint">
                  JPG, PNG or WebP · Up to 3 MB
                </small>
              </fieldset>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => update("featured", e.target.checked)}
                />{" "}
                Feature on the homepage
              </label>
            </aside>
          </div>
        )}
        {error && (
          <p className="error-note" role="alert">
            {error}
          </p>
        )}
        <div className="editor-actions">
          {form.id && (
            <button
              type="button"
              className="delete-link"
              disabled={busy}
              onClick={remove}
            >
              Delete story
            </button>
          )}
          <span className="spacer" />
          <button
            type="button"
            className="quiet"
            disabled={busy}
            onClick={() => save("draft")}
          >
            {initial.status === "published" ? "Move to drafts" : "Save draft"}
          </button>
          <button className="primary" disabled={busy}>
            {busy
              ? "Working…"
              : initial.status === "published"
                ? "Update story"
                : "Publish story"}{" "}
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </form>
    </section>
  );
}
