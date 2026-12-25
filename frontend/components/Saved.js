"use client";
import { useSyncExternalStore } from "react";
import { Icon } from "./Icons";

const key = "offset.reading-list.v1";
function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("offset-saved", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("offset-saved", callback);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}
function parse(raw) {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
export function useSaved() {
  return parse(useSyncExternalStore(subscribe, snapshot, () => "[]"));
}
export function Bookmark({ id, variant = "cover" }) {
  const active = useSaved().includes(id);
  function toggle() {
    const ids = parse(snapshot());
    try {
      localStorage.setItem(
        key,
        JSON.stringify(
          ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
        ),
      );
      window.dispatchEvent(new Event("offset-saved"));
    } catch {
      window.alert(
        "Your browser couldn’t save this story. Allow local storage to use your reading list.",
      );
    }
  }
  const label = active ? "Remove from reading list" : "Save to reading list";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`bookmark bm-${variant} ${active ? "is-saved" : ""}`}
      onClick={toggle}
    >
      <Icon name="bookmark" size={16} />
      {variant === "text" && (active ? "Saved" : "Save story")}
    </button>
  );
}
