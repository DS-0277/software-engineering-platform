/*
 * Which picture or widget appears where in the AI Engineering course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Foundations of AI Engineering
  w('what-is-ai-engineering', 'The AI stack', 'ai-stack-story', 'The three layers of an AI product', 'Step through the layers. Watch which parts light up, and who usually owns them.');
  w('anatomy-llm-app', 'One question, many stages', 'anatomy-story', 'One question through an LLM app', 'Step through the happy path, then four ways it can go wrong. Watch what the model received in each.');
  w('framing-ai-features', 'When not to use AI', 'ai-fit-explorer', 'Is a model the right tool?', 'Pick an idea and see how five questions lead to a verdict. Change the answers to see what flips it.');
  w('framing-ai-features', 'Automate, assist or augment', 'control-story', 'Who decides: the model or a person?', 'Step through the three modes, and how a feature earns more automation over time.');
  w('choosing-a-model', 'Many models, many trade-offs', 'landscape-story', 'The model landscape as a map', 'Each block is a model: price left to right, quality front to back, size for speed. Step through the tiers.');
  w('choosing-a-model', 'What to compare', 'model-picker', 'Model picker', 'Set your requirements. Models that fail one turn red; the cheapest survivor is the pick.');
  w('quality-latency-cost', 'The triangle', 'triangle-lab', 'Quality, latency and cost lab', 'Pick a model, change the prompt and answer length, and switch caching and streaming on and off.');
  w('quality-latency-cost', 'Where the time goes', 'latency-story', 'Where the time goes in one model call', 'Step through a call, from the network to the last token on screen.');

  // Chapter 2: How LLMs Work
  w('tokens', 'What a model actually reads', 'tokenizer-playground', 'Tokenizer playground', 'Type anything, or pick a sample. Each coloured chip is one token.');
  w('tokens', 'Byte-pair encoding, step by step', 'bpe-stepper', 'Train a tokenizer, one merge at a time', 'Press Next merge and watch frequent pairs become single tokens.');
  w('embeddings', 'Measuring closeness', 'embedding-space-3d', 'Walk through an embedding space', 'Drag to turn the space. Type a word or phrase and watch it land near words with similar meaning.');
  w('attention', 'The calculation', 'attention-heatmap', 'Attention, row by row', 'Each row is one word asking "who should I look at?". Switch heads and toggle the mask.');
  w('attention', 'Heads, blocks and layers', 'transformer-story', 'Inside a transformer', 'Step through one prediction, from text to the next token.');
  w('training-llms', 'Stage 1: pretraining', 'training-story', 'How a chat model is made', 'Step through the four training stages and what each one adds.');
  w('decoding-sampling', 'From scores to a choice', 'generation-story', 'The generation loop', 'Step through a model writing one token at a time.');
  w('decoding-sampling', 'Temperature', 'sampling-dial', 'Sampling dials', 'Change temperature, top-k and top-p, then sample and watch the results.');
  w('context-hallucination', 'The model only knows what is in the window', 'context-window', 'Fill the context window', 'Add history, documents and answer room, and choose what happens when it overflows.');
  w('context-hallucination', 'Why models hallucinate', 'grounding-lab', 'Grounding lab', 'Ask the toy model a question with and without documents, and check its answer.');

  // Chapter 3: Calling Models through APIs
  w('chat-request', 'The response', 'request-builder', 'Build a request, read the response', 'Pick a case, or edit the system prompt, message and max_tokens. The toy model answers for real.');
  w('roles-parameters', 'Writing the assistant', 'conversation-growth', 'A conversation, call by call', 'Press Next turn and watch what is sent each time, and how the input grows.');
  w('streaming', 'Why stream', 'stream-race', 'Streaming versus waiting', 'Send the same question twice: once waiting for the whole answer, once streamed.');
  w('streaming', 'How it works on the wire', 'sse-story', 'A streamed answer, event by event', 'Step through a stream from request to stop, then a cancel and a failure halfway.');
  w('errors-retries', 'Exponential backoff with jitter', 'retry-storm-3d', 'The retry storm', 'Twenty-four clients hit a struggling provider at once. Pick a retry strategy and press Run.');
  w('tokens-cost', 'Estimating a feature', 'cost-calculator', 'Monthly cost calculator', 'Set the workload and quality bar. Bars show each model\'s monthly bill; the green one is the cheapest that passes.');
  w('adapters-routing', 'What adapters must hide', 'adapter-translate', 'One request, three provider styles', 'Switch the provider style. Your app\'s request and reply stay the same; only the adapter changes.');
  w('adapters-routing', 'Routing: the right model', 'router-story', 'A router in front of the models', 'Step through per-feature routing, a cascade, a fallback and the logs.');

  // Chapter 4: Prompt and Context Engineering
  w('clear-instructions', 'Treat prompts like code', 'prompt-workbench', 'Prompt workbench', 'Start with the vague prompt and improve it. Each check turns green when the prompt covers that part.');
  w('few-shot', 'The traps', 'fewshot-lab', 'Few-shot lab', 'Add and remove examples and watch a pretend classifier\'s accuracy and label mix change.');
  w('structured-output', 'How constrained decoding works', 'constrained-decoding', 'Constrained decoding, token by token', 'Step through a model writing JSON, with and without a strict schema.');
  w('reasoning-models', 'Reasoning models', 'thinking-race', 'Fast model versus thinking model', 'Pick a question and a thinking effort, then race them. Compare time, cost and correctness.');
  w('context-engineering', 'The shelf: parts of a context', 'context-shelf-3d', 'The context shelf', 'The shelf is your working budget. Add documents and turns, then switch on summarising and budgets.');
  w('caching-templates', 'Prefix rules', 'cache-prefix-3d', 'Watching the prompt cache', 'Send requests one by one and see which tokens come from the cache. Then break it two ways.');

  // Chapter 5: Embeddings and Vector Search
  w('embedding-models', 'What an embedding model does', 'embedding-bars', 'Two texts, two vectors', 'Pick a pair or type your own. Each column is one number of the vector; the closer the patterns, the higher the cosine.');
  w('similarity-measures', 'Three ways to measure closeness', 'similarity-compass', 'Cosine, dot product and distance', 'Change the angle and the lengths. Watch which measures move, then normalise both vectors.');
  w('vector-indexes', 'HNSW: a graph with express lanes', 'hnsw-3d', 'Searching an HNSW graph', 'Pick a query and press Search. Watch it hop across the sparse top layer, then refine below.');
  w('vector-databases', 'Filtering: before or after the search', 'filter-search', 'Pre-filter versus post-filter', 'Pick a question and a filter. Compare filtering after the top-k search with filtering before it.');
  w('hybrid-search', 'Fusing two ranked lists', 'hybrid-fusion', 'Keyword, vector and fused', 'Pick a query. The right article is highlighted in each list; see which search finds it and where fusion puts it.');

  // Chapter 6: Retrieval-Augmented Generation
  w('rag-pipeline', 'Two halves: indexing and answering', 'rag-story', 'A RAG system, end to end', 'Step through indexing a document, answering a question, and updating a policy.');
  w('rag-pipeline', 'Memory, the web, or your own documents', 'ask-three-ways', 'One question, three places to look', 'Ask the same question three ways. See where each answer comes from, and whether you can check it.');
  w('chunking', 'Chunking strategies', 'chunker', 'Chunk a help article', 'Switch strategies and change the size. Watch where chunks are cut and which ones carry their heading.');
  w('retrieval-reranking', 'Reranking the candidates', 'rerank-funnel', 'Rerank ten candidates', 'Pick a question and press Rerank. Only the top 3 reach the prompt; the right passage is outlined.');
  w('grounded-answers', 'Checking citations', 'citation-checker', 'Check a draft answer', 'Pick a draft. Each sentence is checked against the passages the model was given.');
  w('advanced-rag', 'Rewriting the question', 'rewrite-lab', 'Rewrite a follow-up', 'Pick a conversation, then switch the rewrite on and off. Watch what search receives and what comes back.');
  w('advanced-rag', 'Multi-hop questions', 'multihop-story', 'A two-part question', 'Step through one search failing, then the question split into two.');
  w('rag-failures', 'The failure map', 'rag-failure-3d', 'Where did it break?', 'Pick a case and send the question through. A broken stage turns red; the panel shows the trace and the fix.');
  w('law-library', 'Split the law where', 'law-splitter', 'Split an Act two ways', 'Switch between fixed-size pieces and one piece per article, then click a piece to see its record.');
  w('law-library', 'Amended and repealed', 'law-library-3d', 'Walk into the law library', 'Pick a year and a question. Faded books were not the law that year, so the search skips them.');
  w('legal-assistant', 'From a question to a checked answer', 'law-desk', 'The assistant at work', 'Pick a question, change the date, and switch off following references to see what the answer loses.');
  w('legal-assistant', 'Keep it all on your own computer', 'local-story', 'What leaves the office?', 'Step through three setups, from everything hosted to everything local.');

  // Chapter 7: Tool Use and MCP
  w('tool-calling', 'The round trip', 'tool-round-trip', 'One tool call, hop by hop', 'Step through a question about an order: what the model sees, what it asks for, and who actually acts.');
  w('tool-contracts', 'Names and descriptions are prompts', 'tool-picker', 'Vague tools or clear tools?', 'The same four tools and the same code behind them. Switch the names and descriptions and see which tools the model calls.');
  w('tool-loop', 'From one round to a loop', 'tool-loop-stepper', 'Step through the tool loop', 'Real toy-model calls against the pretend shop. Press Next step and watch the conversation grow.');
  w('side-effects', 'The approval gate', 'approval-gate-3d', 'The approval gate', 'Pick a call and send it. Reads pass, small refunds pass, big ones wait for you, and an injected £5,000 refund bounces.');
  w('mcp', 'One plug instead of many cables', 'mcp-story', 'Plugging servers into a host', 'Step through connecting three MCP servers, signing in, routing a call, and spotting a poisoned tool.');
  w('mcp', 'Messages on the wire', 'jsonrpc-inspector', 'MCP messages, side by side', 'Pick an exchange to see the JSON-RPC request and the server\'s response.');

  // Chapter 8: Agents
  w('what-is-an-agent', 'Errors compound', 'compounding-errors', 'How errors compound', 'Change how reliable each step is, how many steps there are, and how many errors a check catches.');
  w('agent-loop', 'Every step costs more than the last', 'agent-loop-3d', 'The agent loop and its budget', 'Pick a run and press Run. Each lap is think, act, observe; the meter on the right is the step budget.');
  w('workflow-patterns', 'Orchestrator and workers', 'orchestrator-lanes', 'One lane or parallel lanes', 'The same orchestrator job run one worker at a time, then in parallel. Press Play to watch the clock.');
  w('agent-memory', 'When the context fills up', 'context-compaction', 'Fill the context window', 'Pick a strategy and add steps. The dashed line is the 70% compaction threshold.');
  w('multi-agent', 'Lead and subagents', 'multi-agent-story', 'A lead agent and three subagents', 'Step through a research task split across subagents, including a poisoned page.');
  w('bounding-agents', 'Spotting loops and drift', 'loop-guard', 'A loop guard at work', 'Pick a run. Turn the guard off to see what happens without it.');

  // Chapter 9: Evaluation
  w('why-evals', 'Vibes do not scale', 'prompt-whack', 'Fix one case, break two', 'Step through three versions of a ticket classifier and see what each one fixed and broke.');
  w('golden-datasets', 'How many cases?', 'sample-size', 'Can the eval tell them apart?', 'Change the number of cases and the two versions\' pass rates. The bands are the 95% margins.');
  w('eval-metrics', 'Classification: precision and recall', 'threshold-pr', 'Move the threshold', 'Each square is a ticket with its urgency score. Slide the threshold and watch precision and recall trade off.');
  w('llm-judge', 'Judges have biases', 'judge-bias', 'Position bias in a pairwise judge', 'The same judge on the same ten pairs, shown in different orders.');
  w('human-review', 'Slices: averages hide groups', 'slice-explorer', 'Find the hidden drop', 'Prompt v8 against v7, overall and by slice. Switch views to find the group that got worse.');
  w('evals-in-ci', 'Evals as tests', 'eval-harness-3d', 'An eval gate in CI', 'Pick a branch and run the 50 cases. Changed cases jump out; the light is the gate.');

  // Chapter 10: Safety, Security and Governance
  w('prompt-injection', 'Layered defences', 'injection-guards-3d', 'An injection meets layered guards', 'Pick an attack hidden in content the assistant reads and send it through. Switch layers off to see what the next one catches.');
  w('guardrails', 'Guardrails around the model', 'guard-pipeline', 'Six messages through the guards', 'Pick a message and see which guard acts at each stage, and what the customer gets.');
  w('privacy-pii', 'Retention and deletion', 'deletion-trace', 'Delete one customer everywhere', 'Ana asks to be deleted. Compare a system where only the chat log is tagged with one where everything is.');
  w('hallucinations', 'Make "I don', 'abstain-tradeoff', 'When should the bot answer?', 'Each square is a question with the bot\'s grounding confidence. Raise the threshold and watch wrong answers and handoffs trade off.');
  w('responsible-ai', 'Accessible AI interfaces', 'stream-announcer', 'Streaming and screen readers', 'Stream the same reply three ways and compare what a screen-reader user hears.');
  w('release-gates', 'What an AI incident looks like', 'incident-story', 'An incident from release to lesson', 'Step through a bad prompt change: detection, containment, assessment and the fix.');

  // Chapter 11: Production and LLMOps
  w('serving-architecture', 'Under load', 'gateway-load-3d', 'A gateway under load', 'Pick a scenario and watch requests flow through the cache, router, models and queue.');
  w('latency-streaming', 'Interfaces that feel fast', 'perceived-speed', 'The same reply, three ways', 'Press Play. All three replies take exactly 6 seconds; watch when each one gives the user something.');
  w('cost-optimisation', 'The main levers', 'cost-levers', 'Cut a monthly bill', 'Switch levers on and off and watch the bill, and the checks each lever needs.');
  w('observability', 'Debugging from a trace', 'trace-viewer', 'Find the faulty span', 'Pick a trace and click the span that explains the problem.');
  w('rollouts', 'Canary rollouts', 'canary-rollout', 'A canary with automatic rollback', 'Pick a version and start the rollout. The judge compares canary with control at each stage.');
  w('self-hosting', 'Throughput versus latency', 'batch-tradeoff', 'Batch size on one GPU', 'Slide the batch size. Watch speed per user, total throughput and cost per token.');
  // Chapter 12: Multimodal and Voice
  w('vision-input', 'One model, many inputs', 'multimodal-flow-3d', 'A photo, a page and a voice into one model', 'Pick an input and watch it pass through its encoder into the shared context window.');
  w('documents-ocr', 'Grounding fields to the page', 'field-grounding', 'Link each field to its page region', 'Click a field to find it on the scanned invoice, or check every field at once.');
  w('voice-loops', 'The latency budget', 'voice-turn-timeline', 'Where a spoken turn spends its time', 'Pick an architecture, slide the end-of-turn wait, and add a tool call. Watch the silence the caller hears.');
  w('multimodal-evals', 'Slices and robustness', 'slice-gate-mm', 'An average that hides a broken slice', 'Pick a metric and slide the allowed drop. Compare an average-only gate with a slice gate.');
  // Chapter 13: Customising Models
  w('prompt-rag-or-tune', 'The real cost of a tuned model', 'tune-breakeven', 'When does a tuned model pay off?', 'Slide the monthly volume and the accuracy bar. The cheapest option that is accurate enough is highlighted.');
  w('tuning-in-practice', 'LoRA: tuning a tiny part', 'lora-adapter-3d', 'A frozen matrix and its adapter', 'Switch between LoRA, QLoRA and full fine-tuning, and slide the rank. Watch what trains and how much memory it needs.');
  w('evaluating-tuned', 'Reading training curves', 'tune-curves', 'Pick the right checkpoint', 'Slide the number of epochs. Watch the two loss curves and the eval suites at each checkpoint.');
  // Chapter 14: Interview Prep
  w('concept-questions', 'Strong and weak answers', 'concept-flashcards', 'Concept flashcards', 'Answer out loud in four parts, reveal the outline, and be honest about what you missed.');
  w('ai-system-design', 'A framework you can reuse', 'design-board-3d', 'Build a design step by step', 'Press Next to add each layer of a support assistant design, with what to say at each step.');
  w('debugging-scenarios', 'Six classic scenarios', 'debug-detective', 'Find the root cause', 'Pick a case, read the evidence, and choose the root cause.');
  w('mock-interview', 'Running a mock round', 'mock-timer', 'A timed mock round', 'Start the timer, answer the question out loud, then score yourself on the rubric.');

  // Chapter 15: Capstones and Final Exam
  w('policy-capstone', 'The pipeline', 'policy-lab', 'Tune the policy assistant', 'Pick a question from the frozen evaluation and move the relevance bar. Watch what gets cited, what abstains, and how the scores change.');
  w('support-agent-capstone', 'Approval and retries', 'approval-desk', 'The approval desk', 'Step through each case. The agent proposes tool calls; the gate in code allows, denies or holds them for you.');
  w('shipping-capstone', 'A streaming protocol you can trust', 'stream-player', 'Watch the stream', 'Send a request and watch NDJSON events arrive, then try dropping the connection or cancelling halfway.');
  w('course-review', 'Check yourself', 'readiness-3d', 'How ready are you?', 'Rate each area from 1 to 4. The pillars show your shape, and the plan lists lessons to revisit.');
})();
