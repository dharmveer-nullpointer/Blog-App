import express from "express";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  db,
  dataDir,
  getStory,
  listStories,
  saveStory,
  fail,
} from "./store.js";

function adminPassword() {
  if (process.env.BLOG_ADMIN_PASSWORD) return process.env.BLOG_ADMIN_PASSWORD;
  const path = join(dataDir, "admin-password.txt");
  try {
    writeFileSync(path, randomBytes(24).toString("base64url") + "\n", {
      flag: "wx",
      mode: 0o600,
    });
    console.log("Studio password created in " + path);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  return readFileSync(path, "utf8").trim();
}

const digest = (value) => createHash("sha256").update(value).digest();
const secret = adminPassword();
const credential = digest(secret).toString("hex");
const cookieName = "offset_session";
const lifetime = 7 * 24 * 60 * 60 * 1000;
function sessionToken(req) {
  const value =
    req.headers.cookie
      ?.split(/;\s*/)
      .find((part) => part.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1) || "";
  return digest(value).toString("hex");
}
function signedIn(req) {
  return Boolean(
    db
      .prepare(
        "SELECT 1 FROM sessions WHERE token=? AND expires>? AND credential=?",
      )
      .get(sessionToken(req), Date.now(), credential),
  );
}
function requireLogin(req, res, next) {
  if (!signedIn(req))
    return res
      .status(401)
      .json({ error: "Sign in to your studio to continue." });
  next();
}
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function startApi(
  port = Number(process.env.BLOG_API_PORT || 4310),
  onListen,
  host = "127.0.0.1",
) {
  const app = express();
  app.disable("x-powered-by");
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    res.set("X-Content-Type-Options", "nosniff");
    if (
      !["GET", "HEAD"].includes(req.method) &&
      req.get("X-Offset-Studio") !== "1"
    )
      return res.sendStatus(403);
    next();
  });
  app.use(express.json({ limit: "5mb" }));
  app.get("/api/stories", (req, res) => res.json(listStories()));
  app.get("/api/stories/:slug", (req, res) => {
    const story = getStory(req.params.slug);
    if (!story) fail(404, "Story not found.");
    res.json(story);
  });
  app.get("/api/covers/:id", (req, res) => {
    const row = db
      .prepare(
        "SELECT photo,mime FROM stories WHERE id=? AND cover='upload' AND (status='published' OR ?=1)",
      )
      .get(req.params.id, Number(signedIn(req)));
    if (!row?.photo) return res.sendStatus(404);
    res.type(row.mime).send(Buffer.from(row.photo));
  });
  app.get("/api/studio/session", (req, res) =>
    res.json({ signedIn: signedIn(req) }),
  );
  let attempts = 0;
  let windowEnds = 0;
  app.post("/api/studio/login", (req, res) => {
    if (Date.now() >= windowEnds) {
      attempts = 0;
      windowEnds = Date.now() + 60_000;
    }
    if (attempts >= 12) fail(429, "Too many attempts. Try again in a minute.");
    if (
      typeof req.body?.password !== "string" ||
      !timingSafeEqual(digest(req.body.password), digest(secret))
    ) {
      attempts++;
      fail(401, "That password didn’t match. Try again.");
    }
    attempts = 0;
    const token = randomBytes(32).toString("hex");
    db.prepare("DELETE FROM sessions WHERE expires<=? OR credential!=?").run(
      Date.now(),
      credential,
    );
    db.prepare("INSERT INTO sessions VALUES (?,?,?)").run(
      digest(token).toString("hex"),
      Date.now() + lifetime,
      credential,
    );
    res
      .cookie(cookieName, token, { ...cookieOptions, maxAge: lifetime })
      .json({ signedIn: true });
  });
  app.use("/api/studio", requireLogin);
  app.post("/api/studio/logout", (req, res) => {
    db.prepare("DELETE FROM sessions WHERE token=?").run(sessionToken(req));
    res.clearCookie(cookieName, cookieOptions).json({ signedIn: false });
  });
  app.get("/api/studio/stories", (req, res) => res.json(listStories(true)));
  app.get("/api/studio/stories/:id", (req, res) => {
    const story = getStory(req.params.id, true);
    if (!story) fail(404, "Story not found.");
    res.json(story);
  });
  app.post("/api/studio/stories", (req, res) =>
    res.status(201).json(saveStory(req.body || {})),
  );
  app.put("/api/studio/stories/:id", (req, res) =>
    res.json(saveStory(req.body || {}, req.params.id)),
  );
  app.delete("/api/studio/stories/:id", (req, res) => {
    const story = getStory(req.params.id, true);
    if (!story) fail(404, "Story not found.");
    if (story.revision !== req.body?.revision)
      fail(409, "This story has changed. Reopen it before deleting.");
    db.prepare("DELETE FROM stories WHERE id=? AND revision=?").run(
      story.id,
      story.revision,
    );
    res.json({ deleted: true });
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Page not found." }),
  );
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status || 500;
    if (status === 500) console.error(error);
    res
      .status(status)
      .json({
        error:
          status === 500
            ? "Couldn’t save or load your story. Please try again."
            : error.message,
      });
  });
  return app.listen(port, host, onListen);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const port = Number(process.env.PORT || process.env.BLOG_API_PORT || 4310);
  const defaultHost = process.env.RENDER === "true" ? "0.0.0.0" : "127.0.0.1";
  startApi(port, undefined, process.env.BLOG_API_HOST || defaultHost);
}
