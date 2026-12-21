# Monta o site (página inicial e docs) com o bun.
FROM oven/bun:1 AS build
WORKDIR /site
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# Serve só o que foi montado, com o servidor de server/index.mjs.
FROM node:22-slim
WORKDIR /site
COPY --from=build /site/dist ./dist
COPY server/index.mjs ./server/index.mjs
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server/index.mjs"]
