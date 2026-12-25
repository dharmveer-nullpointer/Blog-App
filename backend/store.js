import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { sampleStories } from "./seed.js";

export const dataDir = resolve(
  process.env.BLOG_DATA_DIR ||
    fileURLToPath(new URL("./data/", import.meta.url)),
);
mkdirSync(dataDir, { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(resolve(dataDir, "journal.sqlite"));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
  CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, excerpt TEXT NOT NULL,
    body TEXT NOT NULL, category TEXT NOT NULL, author TEXT NOT NULL, cover TEXT NOT NULL,
    photo BLOB, mime TEXT, status TEXT NOT NULL, featured INTEGER NOT NULL DEFAULT 0,
    published TEXT, updated TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1, minutes INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL, credential TEXT NOT NULL);
`);

export function transaction(work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function readingTime(body) {
  return Math.max(1, Math.ceil(body.trim().split(/\s+/u).length / 200));
}

transaction(() => {
  if (db.prepare("SELECT 1 FROM settings WHERE name='seeded'").get()) return;
  const insert = db.prepare(`INSERT INTO stories
    (id,slug,title,excerpt,body,category,author,cover,status,featured,published,updated,minutes)
    VALUES (?,?,?,?,?,?,'Dhami',?,'published',?,?,?,?)`);
  for (const story of sampleStories) {
    const date = story.date + "T09:00:00.000Z";
    insert.run(
      randomUUID(),
      story.slug,
      story.title,
      story.excerpt,
      story.body,
      story.category,
      story.cover,
      story.featured || 0,
      date,
      date,
      readingTime(story.body),
    );
  }
  db.prepare("INSERT INTO settings VALUES ('seeded','1')").run();
});

const summary =
  "id,slug,title,excerpt,category,author,cover,status,featured,published,updated,revision,minutes";
export function listStories(admin = false) {
  return db
    .prepare(
      `SELECT ${summary} FROM stories ${admin ? "" : "WHERE status='published'"}
    ORDER BY ${admin ? "updated" : "published"} DESC, id`,
    )
    .all();
}
export function getStory(key, admin = false) {
  return db
    .prepare(
      `SELECT ${summary},body FROM stories WHERE ${admin ? "id=?" : "slug=? AND status='published'"}`,
    )
    .get(key);
}
export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
function field(value, max, name, required = true) {
  if (
    typeof value !== "string" ||
    value.trim().length > max ||
    (required && !value.trim())
  ) {
    fail(400, `Check the ${name} field (up to ${max} characters).`);
  }
  return value.trim();
}
function newSlug(title) {
  const base =
    title
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
      .slice(0, 90)
      .replace(/^-+|-+$/g, "") || "story";
  let slug = base;
  let suffix = 2;
  while (db.prepare("SELECT 1 FROM stories WHERE slug=?").get(slug))
    slug = base + "-" + suffix++;
  return slug;
}

const covers = new Set([
  "continuous-form",
  "glass-keys",
  "paper-studies",
  "chrome-mark",
]);
function parseCover(input, existing) {
  if (covers.has(input.cover))
    return { name: input.cover, bytes: null, mime: null };
  if (input.cover !== "upload") fail(400, "Choose a cover image.");
  if (!input.image && existing?.cover === "upload")
    return { name: "upload", keep: true };
  const match =
    typeof input.image === "string" &&
    /^data:image\/(jpeg|webp|png);base64,([a-zA-Z0-9+/=]+)$/.exec(input.image);
  if (!match) fail(400, "Choose a JPEG, PNG or WebP image.");
  const bytes = Buffer.from(match[2], "base64");
  const type = match[1];
  const valid =
    (type === "jpeg" && bytes.subarray(0, 3).toString("hex") === "ffd8ff") ||
    (type === "png" &&
      bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
    (type === "webp" &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP");
  if (!valid || bytes.length > 3 * 1024 * 1024)
    fail(400, "Choose a valid image up to 3 MB.");
  return { name: "upload", bytes, mime: "image/" + type };
}
export function saveStory(input, id) {
  return transaction(() => {
    const current = id && getStory(id, true);
    if (id && !current) fail(404, "This story no longer exists.");
    if (current && input.revision !== current.revision)
      fail(409, "This story changed in another tab. Reopen it before saving.");
    if (!["draft", "published"].includes(input.status))
      fail(400, "Choose a valid publication status.");
    const live = input.status === "published";
    const title = field(input.title, 180, "title");
    const body = field(input.body, 160000, "story", live);
    const excerpt =
      field(input.excerpt, 400, "summary", false) ||
      body.replace(/^#+\s*/gm, "").slice(0, 180);
    const author = field(input.author, 80, "author");
    const category = field(input.category, 48, "topic");
    const cover = parseCover(input, current);
    const now = new Date().toISOString();
    const published = live ? current?.published || now : null;
    const featured = Number(live && input.featured === true);
    if (featured)
      db.prepare(
        "UPDATE stories SET featured=0, revision=revision+1 WHERE featured=1 AND id!=?",
      ).run(id || "");
    const values = [
      title,
      excerpt,
      body,
      category,
      author,
      cover.name,
      input.status,
      featured,
      published,
      now,
      readingTime(body),
    ];
    if (current) {
      db.prepare(
        `UPDATE stories SET title=?,excerpt=?,body=?,category=?,author=?,cover=?,status=?,featured=?,published=?,updated=?,minutes=?,revision=revision+1 WHERE id=?`,
      ).run(...values, id);
    } else {
      id = randomUUID();
      db.prepare(
        `INSERT INTO stories (title,excerpt,body,category,author,cover,status,featured,published,updated,minutes,id,slug) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).run(...values, id, newSlug(title));
    }
    if (!cover.keep)
      db.prepare("UPDATE stories SET photo=?,mime=? WHERE id=?").run(
        cover.bytes,
        cover.mime,
        id,
      );
    return getStory(id, true);
  });
}
