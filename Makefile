# Common tasks, run inside the Docker dev container (see docker-compose.yaml).
# `make` with no target lists them all.

SHELL := bash
.SHELLFLAGS := -o pipefail -c
.DEFAULT_GOAL := help

COMPOSE := docker compose
# -T: no TTY, so output can be piped and the targets work in scripts.
EXEC := $(COMPOSE) exec -T app

.PHONY: help init start install attach \
	lint format check-types test build check \
	docker-build docker-up docker-down docker-stop docker-config \
	image image-run

###@ Local development

help: ## Show this help
	@awk 'BEGIN { FS = ":.*## " } \
		/^###@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 6) } \
		/^[a-zA-Z_-]+:.*## / { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

# Install in a one-off container before `up`, so it never races the dev container's own install.
init: docker-build ## Build the image, install deps and start the dev server (fresh clone)
	$(COMPOSE) run --rm app pnpm install --frozen-lockfile
	$(MAKE) docker-up
	@echo "Dev server starting at http://localhost:3101"

start: ## Run the dev server in the foreground, with logs
	$(COMPOSE) up

install: ## Install workspace dependencies in the running container
	$(EXEC) pnpm install --frozen-lockfile

attach: ## Open a shell in the running container
	$(COMPOSE) exec app bash

###@ Checks

lint: ## Lint + format check (biome ci), changes nothing
	$(EXEC) pnpm --filter web lint

format: ## Fix formatting and safe lint issues
	$(EXEC) pnpm --filter web format

# Route types are gitignored, so generate them before tsc.
check-types: ## Type check (generates route types first)
	$(EXEC) pnpm --filter web exec next typegen
	$(EXEC) pnpm --filter web exec tsc --noEmit

test: ## Unit tests (Vitest)
	$(EXEC) pnpm --filter web test

build: ## Production build
	$(EXEC) pnpm --filter web build

# Sequential recipe, not prerequisites: under `make -j` those would run in parallel.
check: ## Lint, type check and tests (CI minus build)
	$(MAKE) lint && $(MAKE) check-types && $(MAKE) test

###@ Docker

docker-build: ## Build the dev image
	$(COMPOSE) build

docker-up: ## Start the container in the background (installs deps, runs the dev server)
	$(COMPOSE) up -d

docker-down: ## Stop and remove the container (keeps the node_modules volumes)
	$(COMPOSE) down

docker-stop: ## Stop the container without removing it
	$(COMPOSE) stop

docker-config: ## Print the resolved Compose config
	$(COMPOSE) config

###@ Production image

IMAGE := interview-coach:local
# Host port for image-run; override if 3000 is taken: `make image-run IMAGE_PORT=3999`.
IMAGE_PORT ?= 3000

image: ## Build the production image (runtime stage)
	docker build -f .dev/docker/app/Dockerfile --target runtime -t $(IMAGE) .

# Secrets come from apps/web/.env.local at run time, never from the image.
image-run: ## Run the production image at http://localhost:3000
	docker run --rm -p $(IMAGE_PORT):3000 $(if $(wildcard apps/web/.env.local),--env-file apps/web/.env.local) $(IMAGE)
