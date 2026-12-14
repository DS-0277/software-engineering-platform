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
})();
