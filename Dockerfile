# Monta o site (página inicial e docs) com o bun.
FROM oven/bun:1 AS build
WORKDIR /site
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build
# only what the server needs to make the package pages again (react, marked, the icons)
RUN rm -rf node_modules && bun install --frozen-lockfile --production

# Serve só o que foi montado, com o servidor de server/index.mjs.
FROM node:22-slim
WORKDIR /site
COPY --from=build /site/dist ./dist
COPY server/index.mjs ./server/index.mjs
# the server makes the package pages again every 10 minutes, with these
COPY scripts/marketplace.mjs scripts/layout.mjs ./scripts/
COPY --from=build /site/node_modules ./node_modules
COPY package.json ./
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server/index.mjs"]
