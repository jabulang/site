import { useEffect, useState } from "react";

export type Release = { version: string; url: string };

const cacheKey = "jabu-latest-release";
const cacheTime = 60 * 60 * 1000;

function readCache(): Release | null {
  try {
    const raw = localStorage.getItem(cacheKey);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Release & { at: number };
    if (Date.now() - saved.at > cacheTime) return null;
    return { version: saved.version, url: saved.url };
  } catch {
    return null;
  }
}

function writeCache(release: Release) {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ...release, at: Date.now() }));
  } catch {
    return;
  }
}

export function useLatestRelease(initial: Release | null): Release | null {
  const [release, setRelease] = useState<Release | null>(initial);

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setRelease(cached);
      return;
    }
    const controller = new AbortController();
    fetch("https://api.github.com/repos/jabulang/jabu/releases/latest", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data?.tag_name) return;
        const latest = { version: String(data.tag_name).replace(/^v/, ""), url: String(data.html_url) };
        setRelease(latest);
        writeCache(latest);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return release;
}
