# jabu.vinipires.dev

The Jabu website, built with Vite and React, and the one-line installers.

```
bun install
bun dev          # local development
bun run build    # builds the site and renders the page to static HTML
bun run start    # serves the built site on port 8080
bun run check    # type check
```

The page is rendered to HTML when it is built, so search engines and link previews see the full content. The server in `server/` serves `dist/` and checks for a new Jabu release every hour, so the version shown stays current without a new deploy.

- `public/install.sh`: `curl -fsSL https://jabu.vinipires.dev/install.sh | sh`
- `public/install.ps1`: `irm https://jabu.vinipires.dev/install.ps1 | iex`

## Hosting

The site runs on [Discloud](https://discloud.com) with `discloud.config`. Upload the folder without `node_modules`, `dist` and `dist-server`: Discloud installs and builds it.
