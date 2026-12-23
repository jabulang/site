import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/figtree";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import App from "./App";
import type { Release } from "./useLatestRelease";
import { langFromPath } from "./i18n";

const root = document.getElementById("root")!;
const data = document.getElementById("release-data")?.textContent;
const initialRelease: Release | null = data ? JSON.parse(data) : null;
const app = (
  <StrictMode>
    <App initialRelease={initialRelease} lang={langFromPath(window.location.pathname)} />
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
