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
  }
];
