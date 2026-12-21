import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import type { Release } from "./useLatestRelease";

export function render(release: Release | null) {
  return renderToString(
    <StrictMode>
      <App initialRelease={release} />
    </StrictMode>,
  );
}
