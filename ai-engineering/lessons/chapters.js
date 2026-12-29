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
  },
  {
    id: 'vector-search',
    title: 'Embeddings and Vector Search',
    summary: 'How search by meaning works and how to run it at scale: embedding models, similarity measures and top-k search, vector indexes (flat, IVF, HNSW), vector databases with metadata filters and tenant isolation, and hybrid search with BM25 and rerankers.',
    lessons: ['embedding-models', 'similarity-measures', 'vector-indexes', 'vector-databases', 'hybrid-search']
  },
  {
    id: 'rag',
    title: 'Retrieval-Augmented Generation',
    summary: 'Building assistants that answer from your documents: the RAG pipeline, ingestion and chunking, retrieval, reranking and context assembly, grounded answers with checked citations, advanced techniques for follow-ups and multi-hop questions, and diagnosing failures stage by stage. It ends with a two-part project: a private legal assistant that finds the right article, explains it and checks its own quotes.',
    lessons: ['rag-pipeline', 'chunking', 'retrieval-reranking', 'grounded-answers', 'advanced-rag', 'rag-failures', 'law-library', 'legal-assistant']
  },
  {
    id: 'tools',
    title: 'Tool Use and MCP',
    summary: 'Letting models act through your code: how tool calling works, designing tool contracts a model can use, the tool loop and its errors, side effects with idempotency and approval gates, and the Model Context Protocol for connecting tools and data across applications.',
    lessons: ['tool-calling', 'tool-contracts', 'tool-loop', 'side-effects', 'mcp']
  },
  {
    id: 'agents',
    title: 'Agents',
    summary: 'When to let a model direct a multi-step task: what an agent is and when not to build one, the agent loop, workflow patterns, memory and resumable state, multi-agent systems, and bounding agents with budgets, permissions and guards.',
    lessons: ['what-is-an-agent', 'agent-loop', 'workflow-patterns', 'agent-memory', 'multi-agent', 'bounding-agents']
  },
  {
    id: 'evaluation',
    title: 'Evaluation',
    summary: 'Measuring AI features the way tests measure code: why evals matter, building golden datasets, metrics for classification, retrieval and generation, LLM-as-judge, human review and slices, and running evals as gates in CI.',
    lessons: ['why-evals', 'golden-datasets', 'eval-metrics', 'llm-judge', 'human-review', 'evals-in-ci']
  },
  {
    id: 'safety',
    title: 'Safety, Security and Governance',
    summary: 'Keeping AI features safe when the model is fooled or wrong: prompt injection and trust boundaries, jailbreaks and guardrails, privacy and personal data, reducing hallucinations, responsible and accessible AI, and release gates and incident response.',
    lessons: ['prompt-injection', 'guardrails', 'privacy-pii', 'hallucinations', 'responsible-ai', 'release-gates']
  },
  {
    id: 'production',
    title: 'Production and LLMOps',
    summary: 'Running AI features for real traffic: serving architecture with a gateway, caches and queues, latency and streaming UX, cost optimisation, tracing and observability, rollouts with A/B tests and rollback, and self-hosting open models.',
    lessons: ['serving-architecture', 'latency-streaming', 'cost-optimisation', 'observability', 'rollouts', 'self-hosting']
  },
  {
    id: 'multimodal',
    title: 'Multimodal and Voice',
    summary: 'Building apps that see and listen: images and vision input, documents and OCR grounding, voice loops with speech to text, text to speech and turn-taking, and evaluating multimodal apps by field, word error rate and slice.',
    lessons: ['vision-input', 'documents-ocr', 'voice-loops', 'multimodal-evals']
  },
  {
    id: 'customising',
    title: 'Customising Models',
    summary: 'When and how to change the model itself: choosing between prompting, retrieval and fine-tuning, fine-tuning and distillation in practice with LoRA and clean data, and evaluating a tuned model before it ships.',
    lessons: ['prompt-rag-or-tune', 'tuning-in-practice', 'evaluating-tuned']
  },
  {
    id: 'interview',
    title: 'Interview Prep',
    summary: 'Getting ready for AI engineering interviews: answering concept questions with depth, working through AI system design questions such as a support bot and a code assistant, debugging scenarios, and running mock interviews that turn into a study plan.',
    lessons: ['concept-questions', 'ai-system-design', 'debugging-scenarios', 'mock-interview']
  },
  {
    id: 'capstones',
    title: 'Capstones and Final Exam',
    summary: 'Three end-to-end builds that bring the course together: a policy assistant with retrieval, citations and abstention; a support agent whose refunds pass a policy gate and human approval; and a real local Node.js service with streaming, limits, logs and a rollback drill. Then a review of the whole course and the final exam.',
    lessons: ['policy-capstone', 'support-agent-capstone', 'shipping-capstone', 'course-review']
  }
];
