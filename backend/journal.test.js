import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

test("publishing preserves private drafts, stable Unicode URLs, and saved content across restarts", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "offset-journal-test-"));
  process.env.BLOG_DATA_DIR = directory;
  const { listStories, getStory, saveStory, db } = await import("./store.js");
  t.after(() => {
    db.close();
    rmSync(directory, { recursive: true });
    delete process.env.BLOG_DATA_DIR;
  });
  const initial = listStories().length;
  const first = saveStory({
    title: "मेरी डायरी",
    excerpt: "",
    body: "",
    author: "लेखक",
    category: "विचार",
    cover: "paper-studies",
    status: "draft",
  });
  assert.equal(getStory(first.slug), undefined);
  assert.equal(listStories().length, initial);
  assert.throws(
    () => saveStory({ ...first, status: "published" }, first.id),
    /story field/,
  );
  const published = saveStory(
    { ...first, body: "आज का पहला लेख।", status: "published", featured: true },
    first.id,
  );
  assert.equal(getStory(first.slug).body, "आज का पहला लेख।");
  assert.equal(published.excerpt, published.body);
  assert.equal(listStories().filter((s) => s.featured).length, 1);
  const duplicate = saveStory({ ...published, featured: false });
  assert.match(duplicate.slug, /-2$/);
  assert.throws(
    () => saveStory({ ...first, title: "Outdated" }, first.id),
    (error) => error.status === 409,
  );
  const edited = saveStory(
    { ...published, featured: true, title: "नया शीर्षक" },
    first.id,
  );
  assert.equal(edited.slug, "मेरी-डायरी");
  assert.equal(edited.published, published.published);
  const restarted = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import {getStory,listStories} from './store.js'; console.log(JSON.stringify([getStory('मेरी-डायरी').title,listStories().length]));`,
    ],
    { cwd: new URL(".", import.meta.url), encoding: "utf8" },
  );
  assert.equal(restarted.status, 0, restarted.stderr);
  assert.deepEqual(JSON.parse(restarted.stdout), [edited.title, initial + 2]);
  saveStory({ ...edited, status: "draft" }, first.id);
  assert.equal(getStory(edited.slug), undefined);
  assert.equal(getStory(first.id, true).title, "नया शीर्षक");
});
