(function () {
  window.LESSONS.push({
    id: 'self-hosting',
    title: 'Self-Hosting Open Models',
    summary: 'When running open-weight models on your own hardware makes sense, what it takes: GPU memory for weights and the KV cache, quantisation, serving engines with continuous batching, throughput versus latency, and an honest comparison of cost with hosted APIs.',
    sections: [
      {
        heading: 'Why self-host, and why not',
        html: `
          <p><b>Open-weight models</b> publish their weights, so you can run them on your own machines or cloud GPUs. Reasons teams do it:</p>
          <ul>
            <li><b>Data control</b>: data never leaves your infrastructure (Lesson 10.3).</li>
            <li><b>Cost at steady, high volume</b>: a busy GPU can be cheaper per token than an API.</li>
            <li><b>Customisation</b>: fine-tuned or specialised models (Chapter 13).</li>
            <li><b>Latency and availability</b>: no provider rate limits; can run close to users or offline.</li>
          </ul>
          <p>Reasons not to: the strongest models are often hosted only; you now run GPUs, scaling, upgrades, security patches and on-call; idle GPUs cost money; and quality may be lower for hard tasks. Many teams use a <b>mix</b>: hosted frontier models for hard requests, a self-hosted small model for high-volume simple ones, all behind one gateway (Lesson 11.1).</p>`
      },
      {
        heading: 'Memory: weights and the KV cache',
        html: `
          <p>A model must fit in GPU memory, with room to spare:</p>
          <ul>
            <li><b>Weights</b>: parameters × bytes per parameter. An 8-billion-parameter model at 16-bit precision (2 bytes) needs about 16 GB; a 70-billion one about 140 GB.</li>
            <li><b>KV cache</b>: while generating, the model keeps keys and values for every token of every active request (Lesson 2.3). It grows with context length × number of concurrent requests, and often decides how many users one GPU can serve.</li>
            <li><b>Overhead</b>: activations and the serving engine itself; leave 10–20%.</li>
          </ul>
          <p><b>Quantisation</b> stores weights with fewer bits (8-bit, 4-bit), cutting memory by 2–4× and often speeding things up, at some quality cost. Always run your evals on the quantised model; losses show up on hard cases and some languages first.</p>`,
        examples: [
          {
            code: `// Rough GPU memory estimate in GB.
function gpuGB({ paramsB, bits, ctx, users, kvPerTokenMB }) {
  const weights = paramsB * bits / 8;
  const kv = ctx * users * kvPerTokenMB / 1024;
  return { weights: +weights.toFixed(1), kv: +kv.toFixed(1), total: +((weights + kv) * 1.15).toFixed(1) };
}
console.log('8B, 16-bit', gpuGB({ paramsB: 8, bits: 16, ctx: 8000, users: 16, kvPerTokenMB: 0.125 }));
console.log('8B, 4-bit ', gpuGB({ paramsB: 8, bits: 4, ctx: 8000, users: 16, kvPerTokenMB: 0.125 }));
console.log('70B, 4-bit', gpuGB({ paramsB: 70, bits: 4, ctx: 8000, users: 16, kvPerTokenMB: 0.3125 }));`
          }
        ]
      },
      {
        heading: 'Serving engines and batching',
        html: `
          <p>Do not serve a model with a plain loop that handles one request at a time: the GPU would sit mostly idle. <b>Serving engines</b> such as vLLM and SGLang (both open source) provide:</p>
          <ul>
            <li><b>Continuous batching</b>: new requests join the running batch at every step instead of waiting for the batch to finish, so the GPU stays busy.</li>
            <li><b>Efficient KV cache memory</b>: paging the cache in blocks (vLLM\'s PagedAttention) or sharing common prefixes across requests (SGLang\'s RadixAttention), so more requests fit.</li>
            <li><b>Prefix caching</b>, structured output, quantised models, and <b>OpenAI-compatible APIs</b>, so your gateway can treat them like any provider.</li>
          </ul>
          <p>For local development and small, offline use, lighter tools that run models on a laptop are enough.</p>`
      },
      {
        heading: 'Throughput versus latency',
        html: `
          <p>Batching more requests together raises <b>throughput</b> (total tokens per second across all users), but each user\'s tokens arrive more slowly, so <b>latency</b> per request rises. The widget below shows the trade-off.</p>
          <ul>
            <li>Chat products need a latency target (Lesson 11.2): cap the batch size so each user still gets, say, 30+ tokens per second.</li>
            <li>Batch jobs (overnight tagging) want maximum throughput and can use large batches.</li>
            <li>Often the answer is separate deployments, or priority queues, for the two kinds of traffic.</li>
          </ul>
          <p>Scale by adding GPU replicas behind a load balancer; scaling up from zero is slow (loading weights takes minutes), so keep a minimum number warm for interactive traffic.</p>`
      },
      {
        heading: 'Comparing cost honestly',
        html: `
          <p>Self-hosting cost is mostly <b>GPU hours, used or not</b>. API cost is <b>per token</b>. To compare:</p>
          <ol>
            <li>Measure the throughput you actually get on your traffic, at your latency target, in tokens per second per GPU.</li>
            <li>Estimate your <b>utilisation</b>: traffic has peaks and quiet nights; a GPU busy 30% of the time costs three times as much per token as one busy all the time.</li>
            <li>Add engineering and on-call time, monitoring, upgrades and the redundancy you need.</li>
            <li>Compare with API prices for a model of <b>similar quality on your evals</b>, not the cheapest one.</li>
          </ol>
          <p>The break-even point moves as API prices fall and open models improve, so redo the sums when either changes.</p>`,
        tip: 'Point your gateway at a self-hosted endpoint with the same API shape as your provider, and canary it (Lesson 11.5) on one simple feature. Real traffic will tell you throughput and quality faster than any benchmark.'
      }
    ],
    mistakes: [
      'Self-hosting to save money without measuring utilisation; idle GPUs are expensive.',
      'Sizing GPU memory for the weights only, forgetting the KV cache for concurrent users.',
      'Shipping a quantised model without re-running evals.',
      'Serving one request at a time instead of with a batching engine.',
      'Maximising throughput for a chat product until each user\'s replies crawl.',
      'Comparing with the cheapest API model instead of one of similar quality.'
    ],
    recap: [
      'Self-host for data control, high steady volume, customisation or availability; expect to run GPUs and on-call.',
      'Memory needs weights (parameters × bytes), the KV cache (context × concurrent users) and overhead.',
      'Quantisation cuts memory 2–4× at some quality cost: always re-evaluate.',
      'Serving engines such as vLLM and SGLang give continuous batching, efficient KV cache and OpenAI-compatible APIs.',
      'Bigger batches raise throughput but slow each user; compare cost using real utilisation and equal-quality models.'
    ],
    exercises: [
      {
        id: 'host-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Self-host or API?',
        instructions: '<p>A furniture shop\'s assistant handles 3,000 conversations a day, mostly in office hours, with hard questions about policy and orders. No special data rules apply. The team has no GPU experience. What do you recommend?</p>',
        options: [
          { text: 'Buy two GPU servers and run a 70B open model', why: 'Low, peaky volume means poor utilisation, and the team would be learning GPU operations on the main product.' },
          { text: 'Keep a hosted API, with routing and caching through the gateway', why: 'Right. Volume is modest and peaky, quality matters, and nothing requires keeping data in-house.' },
          { text: 'Run a 4-bit 8B model on a laptop', why: 'Not reliable or strong enough for production policy questions.' },
          { text: 'Self-host because it is always cheaper', why: 'It is not: cost depends on utilisation and operations.' }
        ],
        answer: 1,
        hint: 'Volume, peaks, quality and team skills.'
      },
      {
        id: 'host-mem',
        kind: 'estimate',
        title: 'Will it fit?',
        instructions: '<p>A 32-billion-parameter model is quantised to 8 bits (1 byte per parameter). The KV cache for your target load needs 12 GB. Add 15% overhead to the total. About how many GB of GPU memory do you need?</p>',
        answer: 50.6,
        range: [49, 52],
        unit: 'GB',
        steps: ['Weights: 32 × 1 = 32 GB', 'Plus KV cache: 44 GB', 'With 15% overhead: 44 × 1.15 ≈ 50.6 GB'],
        hint: 'Weights plus cache, then overhead.'
      },
      {
        id: 'host-break',
        title: 'Break-even volume',
        instructions: `<p>Write <code>compare({ apiPerMTok, gpuPerHour, tokPerSecPerGpu, utilisation, fixedPerMonth = 0 }, monthlyMTok)</code>. Prices in pounds; <code>monthlyMTok</code> is millions of tokens per month. A month has 730 hours.</p>
          <ul>
            <li>API cost = <code>apiPerMTok × monthlyMTok</code>.</li>
            <li>One GPU at that utilisation produces <code>tokPerSecPerGpu × 3600 × 730 × utilisation / 1e6</code> million tokens a month. GPUs needed = that capacity divided into the volume, <b>rounded up</b>, minimum 1.</li>
            <li>Self-host cost = GPUs × <code>gpuPerHour</code> × 730 + <code>fixedPerMonth</code>.</li>
          </ul>
          <p>Return <code>{ api, selfHost, gpus, cheaper }</code> with costs rounded to whole pounds and <code>cheaper</code> = <code>'api'</code>, <code>'self-host'</code> or <code>'equal'</code>.</p>`,
        starter: `function compare({ apiPerMTok, gpuPerHour, tokPerSecPerGpu, utilisation, fixedPerMonth = 0 }, monthlyMTok) {
}

console.log(compare({ apiPerMTok: 2, gpuPerHour: 3, tokPerSecPerGpu: 1500, utilisation: 0.4 }, 500));`,
        solution: `function compare({ apiPerMTok, gpuPerHour, tokPerSecPerGpu, utilisation, fixedPerMonth = 0 }, monthlyMTok) {
  const api = Math.round(apiPerMTok * monthlyMTok);
  const perGpu = tokPerSecPerGpu * 3600 * 730 * utilisation / 1e6;
  const gpus = Math.max(1, Math.ceil(monthlyMTok / perGpu));
  const selfHost = Math.round(gpus * gpuPerHour * 730 + fixedPerMonth);
  return { api, selfHost, gpus, cheaper: api < selfHost ? 'api' : selfHost < api ? 'self-host' : 'equal' };
}

console.log(compare({ apiPerMTok: 2, gpuPerHour: 3, tokPerSecPerGpu: 1500, utilisation: 0.4 }, 500));`,
        tests: `
          const cfg = { apiPerMTok: 2, gpuPerHour: 3, tokPerSecPerGpu: 1500, utilisation: 0.4 };
          test('low volume: API', () => assertEqual(compare(cfg, 500), { api: 1000, selfHost: 2190, gpus: 1, cheaper: 'api' }));
          test('high volume: self-host', () => assertEqual(compare(cfg, 5000), { api: 10000, selfHost: 8760, gpus: 4, cheaper: 'self-host' }));
          test('fixed costs count', () => assertEqual(compare({ ...cfg, fixedPerMonth: 4000 }, 5000).cheaper, 'api'));
          test('utilisation matters', () => assertEqual(compare({ ...cfg, utilisation: 0.1 }, 5000).gpus, 13));
        `,
        hint: 'Capacity per GPU first, then round the GPU count up.'
      }
    ],
    quiz: [
      { q: 'Which is a good reason to self-host?', options: ['It is always cheaper', 'Data must stay in your own infrastructure', 'It removes the need for evals', 'Open models are always better'], answer: 1, explain: 'Data control is a strong reason.' },
      { q: 'An 8B model at 16-bit needs roughly how much memory for weights?', options: ['1 GB', '16 GB', '160 GB', '8 MB'], answer: 1, explain: '8 billion × 2 bytes.' },
      { q: 'What often limits how many users one GPU can serve?', options: ['The CPU', 'The KV cache for concurrent requests', 'The disk', 'The logo'], answer: 1, explain: 'It grows with context × users.' },
      { q: 'What does continuous batching do?', options: ['Runs one request at a time', 'Lets new requests join the running batch at each step, keeping the GPU busy', 'Caches answers', 'Compresses weights'], answer: 1, explain: 'Higher utilisation.' },
      { q: 'Bigger batches raise throughput. What is the cost?', options: ['None', 'Each user\'s tokens arrive more slowly', 'Lower accuracy', 'More disk'], answer: 1, explain: 'Throughput versus latency.' },
      { q: 'Your GPUs are busy 25% of the time. What does that do to cost per token?', options: ['Nothing', 'About 4× the cost of a fully used GPU', 'Halves it', 'Makes it free'], answer: 1, explain: 'You pay for idle hours too.' }
    ],
    project: {
      id: 'host-project',
      title: 'A continuous-batching simulator',
      instructions: `<p>Simulate a serving engine step by step. Write <code>simulate(requests, { maxBatch })</code>. Each request is <code>{ id, arrive, tokens }</code>: it arrives at step <code>arrive</code> and needs <code>tokens</code> decode steps. At each step <code>t</code> = 0, 1, 2, …:</p>
        <ol>
          <li>requests that have arrived (<code>arrive ≤ t</code>) and are waiting join the batch, in order of arrival then id, while the batch has fewer than <code>maxBatch</code> requests;</li>
          <li>every request in the batch produces one token;</li>
          <li>a request that has produced all its tokens finishes at step <code>t</code> and leaves the batch.</li>
        </ol>
        <p>Return <code>{ finish, steps, avgWait }</code>, where <code>finish</code> maps each id (in the order of the input list) to its finishing step, <code>steps</code> is the last finishing step + 1, and <code>avgWait</code> is the average of (first step in the batch − arrive), rounded to 2 decimals.</p>`,
      starter: `function simulate(requests, { maxBatch }) {
}
`,
      solution: `function simulate(requests, { maxBatch }) {
  const waiting = [...requests].sort((a, b) => a.arrive - b.arrive || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((r) => ({ ...r, left: r.tokens }));
  const batch = [], finish = {};
  let t = 0, waitSum = 0, done = 0;
  while (done < requests.length) {
    while (batch.length < maxBatch && waiting.length && waiting[0].arrive <= t) {
      const r = waiting.shift(); waitSum += t - r.arrive; batch.push(r);
    }
    for (const r of batch) r.left--;
    for (let i = batch.length - 1; i >= 0; i--) if (batch[i].left <= 0) { finish[batch[i].id] = t; batch.splice(i, 1); done++; }
    t++;
  }
  const ordered = {};
  for (const r of requests) ordered[r.id] = finish[r.id];
  return { finish: ordered, steps: t, avgWait: requests.length ? Math.round(waitSum / requests.length * 100) / 100 : 0 };
}
`,
      tests: `
        const reqs = [{ id: 'a', arrive: 0, tokens: 3 }, { id: 'b', arrive: 0, tokens: 1 }, { id: 'c', arrive: 1, tokens: 2 }];
        test('batch of 2', () => assertEqual(simulate(reqs, { maxBatch: 2 }), { finish: { a: 2, b: 0, c: 2 }, steps: 3, avgWait: 0 }));
        test('batch of 1 is sequential', () => assertEqual(simulate(reqs, { maxBatch: 1 }), { finish: { a: 2, b: 3, c: 5 }, steps: 6, avgWait: 2 }));
        test('late arrivals', () => assertEqual(simulate([{ id: 'x', arrive: 4, tokens: 1 }], { maxBatch: 4 }), { finish: { x: 4 }, steps: 5, avgWait: 0 }));
        test('empty', () => assertEqual(simulate([], { maxBatch: 2 }), { finish: {}, steps: 0, avgWait: 0 }));
      `,
      hint: 'A queue sorted by arrival, a batch array, and a step counter.'
    }
  });
})();
