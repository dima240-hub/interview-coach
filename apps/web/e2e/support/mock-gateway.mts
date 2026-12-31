// Preloaded into the e2e server: the app calls the AI from the server, where page.route can't reach.
const GATEWAY_HOST = "ai-gateway.vercel.sh";

const questions = [
  {
    category: "technical",
    text: "How does React decide when to re-render a component?",
    whatTheyLookFor: "State and props changes.",
  },
  {
    category: "behavioral",
    text: "Tell me about a time you disagreed with a teammate.",
    whatTheyLookFor: "A respectful resolution.",
  },
  {
    category: "experience",
    text: "Which TypeScript project are you most proud of?",
    whatTheyLookFor: "Ownership and impact.",
  },
];

const feedback = {
  summary: "You explain concepts clearly. Practise giving concrete examples next.",
  items: [4, 2, 5].map((score, position) => ({
    index: position + 1,
    score,
    strengths: [`Strength ${position + 1}`],
    weakPoints: [`Weak Point ${position + 1}`],
    modelAnswer: `Model Answer ${position + 1}`,
  })),
};

const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };

type ModelCall = {
  responseFormat?: { schema?: { properties?: Record<string, unknown> } };
};

const generatedObject = (value: unknown) =>
  Response.json({
    content: [{ type: "text", text: JSON.stringify(value) }],
    finishReason: { unified: "stop" },
    usage,
    warnings: [],
  });

const reply = (call: ModelCall): Response => {
  const outputFields = call.responseFormat?.schema?.properties;
  if (outputFields?.questions) return generatedObject({ questions });
  if (outputFields?.items) return generatedObject(feedback);
  if (outputFields?.messageKind) {
    return generatedObject({ messageKind: "attempt", followUp: null, transition: "Thank you." });
  }
  throw new Error("The e2e gateway got a call it does not know.");
};

const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (new URL(url).host !== GATEWAY_HOST) return realFetch(input, init);
  return reply(await new Request(input, init).json());
};
