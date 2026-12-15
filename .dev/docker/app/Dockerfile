# syntax=docker/dockerfile:1

# Node's major matches .nvmrc: change both together.
FROM node:24-slim AS base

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
