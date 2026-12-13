(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160, label: 'Chat users' },
      { id: 'app', type: 'service', x: 260, y: 160, label: 'Chat API' },
      { id: 'model', type: 'external', x: 520, y: 160, label: 'Model servers (GPUs)' }
    ],
    edges: [{ from: 'users', to: 'app' }, { from: 'app', to: 'model' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 180, label: 'Chat users (streaming)' },
      { id: 'gw', type: 'gateway', x: 170, y: 180, label: 'Gateway: auth, token rate limits' },
      { id: 'app', type: 'service', x: 340, y: 180, label: 'Chat orchestrator', props: { replicas: 4 } },
      { id: 'cache', type: 'cache', x: 520, y: 40, label: 'Response cache' },
      { id: 'rag', type: 'search', x: 520, y: 150, label: 'Retrieval (vector + keyword)' },
      { id: 'guard', type: 'service', x: 520, y: 260, label: 'Safety checks', props: { replicas: 2 } },
      { id: 'model', type: 'external', x: 720, y: 180, label: 'Model serving (small + large tiers)' },
      { id: 'hist', type: 'db', x: 340, y: 340, label: 'Conversations' },
      { id: 'usage', type: 'stream', x: 520, y: 360, label: 'Usage + cost events' }
    ],
    edges: [{ from: 'users', to: 'gw' }, { from: 'gw', to: 'app' }, { from: 'app', to: 'cache' }, { from: 'app', to: 'rag' }, { from: 'app', to: 'guard' }, { from: 'app', to: 'model' }, { from: 'app', to: 'hist' }, { from: 'app', to: 'usage', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'llm-assistant',
    title: 'Case Study: An LLM Chat Assistant',
    summary: 'Design the architecture around a large language model: streaming responses, an orchestrator that adds retrieval and safety checks, model tiers and routing, GPU capacity and queueing, caching, and rate limits by tokens and cost. (The model itself belongs to the AI Engineering shelf.)',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> users chat with an assistant that can answer from the company's documents; conversations are saved; answers stream word by word.</p>
          <p><b>Non-functional:</b> the first words appear within ~1 second (time to first token); full answers within ~10-20 s; GPU capacity is scarce and expensive, so <b>cost per conversation</b> is a first-class metric; unsafe inputs and outputs are caught; per-user fair use.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>200 requests/s at peak; average prompt 2,000 tokens (with retrieved context), answer 400 tokens.</li>
            <li>Generation is the slow part: if one GPU server produces 2,000 output tokens/s across its batched requests, 200 req/s × 400 tokens = 80,000 tokens/s → <b>40 GPU servers</b> busy, more for headroom.</li>
            <li>A response takes seconds, not milliseconds: hundreds of requests are in flight at once, so connections are long-lived and streamed.</li>
          </ul>
          <p>Use the GPU capacity simulator below: queue time explodes as utilisation nears 100%.</p>`
      },
      {
        heading: 'The orchestrator',
        html: `
          <p>The chat API is an <b>orchestrator</b> around the model:</p>
          <ol>
            <li>Authenticate; check the user's token budget at the gateway (limits are in tokens or cost, not just requests).</li>
            <li>Load the recent conversation; run input safety checks.</li>
            <li><b>Retrieval</b>: search the document index (vector + keyword) and add the best passages to the prompt.</li>
            <li><b>Route</b> to a model tier: a small, cheap model for simple questions, a large one for hard ones.</li>
            <li>Stream tokens back to the user (server-sent events or WebSocket) while checking output safety.</li>
            <li>Save the turn; publish usage and cost events asynchronously.</li>
          </ol>`
      },
      {
        heading: 'Serving, caching and cost',
        html: `
          <ul>
            <li><b>Batching</b>: model servers process many requests together; it raises throughput a lot at a small latency cost.</li>
            <li><b>Queues and priorities</b>: paid users and interactive chat before batch jobs; shed or degrade to the small model when queues grow.</li>
            <li><b>Caching</b>: exact-match caching of common questions; caching of the shared prompt prefix (instructions + documents) on the model servers saves much of the prompt work.</li>
            <li><b>Cost per request</b> = input tokens × price + output tokens × price. Shorter retrieved context and smaller models for easy questions are the biggest levers.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>GPU shortage</b>: queue with honest waiting, fall back to a smaller model, or to another provider/region.</li>
            <li><b>Model server crash mid-answer</b>: the stream breaks; the client shows a retry button; the orchestrator retries once on another server.</li>
            <li><b>Retrieval down</b>: answer without documents, clearly flagged, rather than failing.</li>
            <li><b>At 10x</b>: more routing to small models, aggressive prefix caching, regional GPU pools, and per-tenant quotas.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Rate limiting by requests when cost is driven by tokens.',
      'Waiting for the whole answer before showing anything.',
      'Sending every question to the largest model.',
      'Running GPUs near 100% busy and wondering why queues explode.'
    ],
    recap: [
      'An orchestrator wraps the model: history, safety, retrieval, routing, streaming.',
      'Stream tokens; measure time to first token.',
      'GPU capacity: batch, prioritise, keep headroom.',
      'Cache prefixes and common answers; route easy questions to small models.',
      'Limit and bill by tokens; track cost per conversation.'
    ],
    exercises: [
      {
        id: 'llm-design',
        kind: 'design',
        title: 'Design the assistant',
        instructions: '<p>Extend the starter: a <b>gateway</b> for auth and token limits in front of several orchestrator instances; the orchestrator uses a <b>search</b> index for retrieval, a <b>cache</b>, stores conversations in a <b>database</b>, and publishes usage events <b>asynchronously</b> to a <b>stream</b>.</p>',
        palette: ['client', 'gateway', 'lb', 'service', 'cache', 'search', 'db', 'stream', 'queue', 'external'],
        starter: start,
        rubric: [
          { text: 'Users go through a gateway', path: ['client', 'gateway', 'service'], why: 'Auth and token limits at the front.' },
          { text: 'Retrieval from a search index', edge: ['service', 'search'], why: 'Answer from documents.' },
          { text: 'A cache is used', edge: ['service', 'cache'], why: 'Cache common answers.' },
          { text: 'Conversations are stored', edge: ['service', 'db'], why: 'Save the history.' },
          { text: 'Usage events are asynchronous', asyncEdge: ['service', ['stream', 'queue']], why: 'Do not slow answers with billing.' },
          { text: 'Orchestrator has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single point of failure.' }
        ],
        reference: ref,
        referenceNote: '<p>The gateway authenticates and enforces token budgets. The orchestrator checks the cache, retrieves passages, runs safety checks, routes to a model tier and streams the answer, saving the conversation and publishing usage events.</p>',
        hint: 'Gateway, retrieval, cache, database, stream, replicas.'
      },
      {
        id: 'llm-est',
        kind: 'estimate',
        title: 'How many GPU servers?',
        instructions: '<p>Peak load is 120 requests/s with an average answer of 500 output tokens. One GPU server generates 2,500 output tokens/s with batching. You want servers at most 60% busy. How many servers?</p>',
        answer: 40,
        tolerance: 0.05,
        unit: 'servers',
        steps: '120 × 500 = 60,000 tokens/s ÷ 2,500 = 24 servers fully busy ÷ 0.6 = <b>40 servers</b>.',
        hint: 'Tokens per second needed ÷ per server ÷ target utilisation.'
      }
    ],
    quiz: [
      { q: 'Time to first token matters because…', options: ['Streaming makes the answer feel fast even if it takes seconds', 'It is the total cost', 'It measures accuracy', 'It controls caching'], answer: 0, explain: 'Users see words immediately.' },
      { q: 'LLM rate limits are best expressed in…', options: ['Tokens or cost per user', 'Requests only', 'Bytes of HTML', 'Minutes of login'], answer: 0, explain: 'Cost scales with tokens.' },
      { q: 'Routing easy questions to a small model…', options: ['Cuts cost and frees large-model capacity', 'Always lowers quality unacceptably', 'Is impossible', 'Increases cost'], answer: 0, explain: 'Model tiers.' },
      { q: 'Why keep GPU servers well below 100% busy?', options: ['Queue time grows sharply near full utilisation', 'GPUs break at 100%', 'Billing rules', 'Caching needs it'], answer: 0, explain: 'Queueing theory.' },
      { q: 'If retrieval is down, a good fallback is…', options: ['Answer without documents and say so', 'Fail every request', 'Retry forever', 'Invent sources'], answer: 0, explain: 'Degrade gracefully and honestly.' }
    ],
    project: {
      id: 'llm-project',
      kind: 'decision',
      title: 'Halve cost per conversation',
      instructions: '<p>The assistant costs $0.09 per conversation and finance wants $0.045 within a quarter, without users noticing worse answers. Make a plan.</p>',
      prompts: [
        { label: 'Measure first', rows: 2 },
        { label: 'Cost levers', rows: 4 },
        { label: 'Guarding quality', rows: 3 }
      ],
      checklist: [
        'Breaks cost into input tokens, output tokens and models used.',
        'Routing to small models, shorter context, prefix and response caching.',
        'Quality measured with evaluations before and after.',
        'Rolled out gradually (canary) with a rollback.'
      ],
      model: `<ul>
        <li><b>Measure:</b> cost per conversation split by input/output tokens, model tier and feature; most cost is usually input context.</li>
        <li><b>Levers:</b> retrieve fewer, better passages; cache the shared instruction prefix; route 60% of easy turns to the small model; cache answers to frequent questions; cap answer length where appropriate.</li>
        <li><b>Quality:</b> an evaluation set scored before and after each change; canary 5% of traffic and compare satisfaction and escalation rates.</li>
      </ul>`,
      hint: 'Most cost hides in the input tokens.'
    }
  });
})();
