# syntax=docker/dockerfile:1

# Node's major matches .nvmrc: change both together. Used by the base and runtime stages.
ARG NODE_IMAGE=node:24-slim

FROM ${NODE_IMAGE} AS base

# Corepack installs the pnpm version pinned in package.json's packageManager.
# A shared COREPACK_HOME lets the non-root user reuse the copy fetched at build time.
ENV COREPACK_HOME=/usr/local/share/corepack \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0

WORKDIR /srv/app

COPY package.json ./
RUN corepack enable pnpm \
    && corepack install \
    && chmod -R a+rX "$COREPACK_HOME"

FROM base AS dev

RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

# The node_modules volumes copy this ownership when first created, so `node` can write to them.
RUN mkdir -p node_modules apps/web/node_modules \
    && chown -R node:node /srv/app

USER node

EXPOSE 3101

FROM base AS build

ENV NEXT_TELEMETRY_DISABLED=1

# Manifests first, so the install layer is reused until the lockfile changes.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile

COPY apps/web apps/web
RUN pnpm --filter web build

# Only the standalone server and static assets: no source, dev dependencies or .env files.
# Add a COPY of apps/web/public here once that folder exists.
FROM ${NODE_IMAGE} AS runtime

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

WORKDIR /srv/app

# node owns the files so Next.js can write its .next/cache at run time.
COPY --from=build --chown=node:node /srv/app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /srv/app/apps/web/.next/static ./apps/web/.next/static

USER node

EXPOSE 3000
CMD ["node", "apps/web/server.js"]
