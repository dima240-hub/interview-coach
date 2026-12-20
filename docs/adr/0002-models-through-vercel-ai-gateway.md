# Models are reached through Vercel AI Gateway

The app calls models through Vercel AI Gateway with the `ai` package only, not through a provider package such as `@ai-sdk/anthropic`. `getModel()` in `src/lib/ai.ts` stays the single entry point: it returns the `AI_MODEL` value, a gateway ID in `provider/model` form (e.g. `anthropic/claude-haiku-…`), and authenticates with `AI_GATEWAY_API_KEY`. We chose this because switching or adding a provider later becomes a change of env value, not of code or dependencies.

## Consequences

- The app needs a Vercel account for the gateway key and billing, but does not have to run on Vercel: the key works locally, in Docker and in CI.
- Env vars are `AI_GATEWAY_API_KEY` and `AI_MODEL`, not `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL`.
- Tests never reach the gateway: they use the AI SDK's mock model from `ai/test` or an injected fake.
