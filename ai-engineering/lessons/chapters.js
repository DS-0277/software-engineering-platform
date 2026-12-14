/*
 * The AI Engineering course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'ai-foundations',
    title: 'Foundations of AI Engineering',
    summary: 'What AI engineering is, the anatomy of an LLM application, framing a feature (and knowing when not to use AI), choosing a model, and the triangle of quality, latency and cost.',
    lessons: ['what-is-ai-engineering', 'anatomy-llm-app', 'framing-ai-features', 'choosing-a-model', 'quality-latency-cost']
  },
  {
    id: 'how-llms-work',
    title: 'How LLMs Work, for Builders',
    summary: 'The parts of a language model an engineer needs: tokens, embeddings, attention and the transformer, how models are trained, decoding and sampling, and context windows and hallucination.',
    lessons: ['tokens', 'embeddings', 'attention', 'training-llms', 'decoding-sampling', 'context-hallucination']
  },
  {
    id: 'model-apis',
    title: 'Calling Models through APIs',
    summary: 'The engineering of a model call: the request and response, roles and parameters, streaming, errors, rate limits and retries, counting tokens and cost, and adapters that let you switch and route between providers.',
    lessons: ['chat-request', 'roles-parameters', 'streaming', 'errors-retries', 'tokens-cost', 'adapters-routing']
  },
  {
    id: 'prompting',
    title: 'Prompt and Context Engineering',
    summary: 'Writing instructions models follow, few-shot examples, structured output and validation, reasoning models and thinking, deciding what goes into the context window, and prompt caching with versioned templates.',
    lessons: ['clear-instructions', 'few-shot', 'structured-output', 'reasoning-models', 'context-engineering', 'caching-templates']
  }
];
