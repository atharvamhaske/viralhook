import { useCallback, useEffect, useRef, useState } from "react";

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt("Copy this:", text);
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }, [text]);
  return { copied, copy };
}

const SAVED_KEY = "viralhook:saved";

let unsaved: string[] = [];

const readSaved = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return unsaved;
  }
};

export function useSaved() {
  const [saved, setSaved] = useState(readSaved);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === SAVED_KEY || e.key === null) setSaved(readSaved());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const toggle = useCallback((id: string) => {
    const list = readSaved();
    const next = list.includes(id) ? list.filter((v) => v !== id) : [...list, id];
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      unsaved = next;
    }
    setSaved(next);
  }, []);
  return { saved, toggle };
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let starCount: Promise<number> | undefined;

/** The repo's star count, fetched once per visit. Falls back to the last count read by hand. */
export function useStars(repoUrl: string, fallback: number) {
  const [stars, setStars] = useState(fallback);
  useEffect(() => {
    starCount ??= fetch(repoUrl.replace("https://github.com/", "https://api.github.com/repos/"))
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((repo: { stargazers_count: number }) => repo.stargazers_count);
    let live = true;
    starCount.then(
      (count) => live && setStars(count),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [repoUrl]);
  return stars;
}
