window.LESSONS.push({
  id: 'async-iteration',
  title: 'Async Iteration & Streams',
  summary: 'Process data that arrives a piece at a time: for await...of, async generators, paginated APIs, and the Streams API for reading big data in chunks.',
  sections: [
    {
      heading: 'Data that arrives over time',
      html: `
        <p>Normal iteration (<code>for...of</code>) pulls values that are already there. Sometimes values arrive <b>later</b>: pages of results from an API, lines of a big file, messages from a chat. For these, JavaScript has <b>async iterables</b>: their <code>next()</code> returns a <b>promise</b> of <code>{ value, done }</code>.</p>
        <p>You loop over them with <code>for await (const x of source)</code>, which waits for each value before running the body. It works inside async functions (and at the top level of modules).</p>`,
      examples: [
        {
          code: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function* ticker(count) {
  for (let i = 1; i <= count; i++) {
    await sleep(200);       // pretend each value takes time to arrive
    yield "tick " + i;
  }
}

(async () => {
  for await (const t of ticker(3)) console.log(t);
  console.log("done");
})();`
        }
      ]
    },
    {
      heading: 'Async generators',
      html: `
        <p>An <code>async function*</code> is an <b>async generator</b>: it can <code>await</code> inside and <code>yield</code> values one at a time. Whoever loops over it controls the pace: the generator pauses at each <code>yield</code> until the next value is requested. That makes it easy to process huge or endless sources without loading everything into memory.</p>`,
      examples: [
        {
          caption: 'Async generators can be chained into a pipeline:',
          code: `async function* numbers() {
  for (let i = 1; i <= 6; i++) { await null; yield i; }
}
async function* onlyEven(source) {
  for await (const n of source) if (n % 2 === 0) yield n;
}
async function* squared(source) {
  for await (const n of source) yield n * n;
}

(async () => {
  const results = [];
  for await (const v of squared(onlyEven(numbers()))) results.push(v);
  console.log(results);   // [4, 16, 36]
})();`
        }
      ]
    },
    {
      heading: 'Paginated APIs',
      html: `
        <p>Many APIs return results a <b>page</b> at a time with a "next page" token or number. An async generator can hide the paging: the caller just sees one long stream of items, and pages are fetched only when needed. If the caller <code>break</code>s early, no more pages are requested.</p>`,
      examples: [
        {
          code: `// A pretend API: 7 users, 3 per page
const ALL = ["Ada", "Alan", "Grace", "Linus", "Margaret", "Tim", "Barbara"];
async function getPage(page) {
  await new Promise((r) => setTimeout(r, 100));
  console.log("  (fetched page " + page + ")");
  const items = ALL.slice(page * 3, page * 3 + 3);
  return { items, nextPage: (page + 1) * 3 < ALL.length ? page + 1 : null };
}

async function* allUsers() {
  let page = 0;
  while (page !== null) {
    const res = await getPage(page);
    yield* res.items;
    page = res.nextPage;
  }
}

(async () => {
  for await (const name of allUsers()) {
    console.log(name);
    if (name === "Margaret") break;    // stop early: page 2 is never fetched
  }
})();`
        }
      ]
    },
    {
      heading: 'The Streams API',
      html: `
        <p>Browsers (and Node) have a built-in <b>Streams API</b> for data that flows in chunks. A <code>ReadableStream</code> produces chunks; you can read it with a reader, or (in modern environments) with <code>for await</code>. <code>fetch</code> responses expose their body as a stream (<code>response.body</code>), so you can show download progress or process a huge file without waiting for all of it.</p>
        <p><code>TextDecoder</code> turns byte chunks into text, carefully handling characters that are split across two chunks.</p>`,
      examples: [
        {
          code: `const stream = new ReadableStream({
  start(controller) {
    ["Hello, ", "streaming ", "world!"].forEach((chunk) => controller.enqueue(chunk));
    controller.close();
  }
});

(async () => {
  const reader = stream.getReader();
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    console.log("chunk:", JSON.stringify(value));
    text += value;
  }
  console.log("whole:", text);
})();`
        },
        {
          caption: 'In a real browser, reading a download with progress (not runnable here):',
          noRun: true,
          code: `const res = await fetch("/big-file.json");
const total = Number(res.headers.get("Content-Length"));
let received = 0;
for await (const chunk of res.body) {
  received += chunk.length;
  console.log(Math.round(received / total * 100) + "%");
}`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ai-countdown',
      title: 'An async countdown',
      instructions: `<p>Write an async generator <code>countdown(n)</code> that yields <code>n, n-1, ..., 1</code>, waiting 100 ms before each value.</p>`,
      starter: `async function* countdown(n) {

}`,
      hint: 'for (let i = n; i >= 1; i--) { await new Promise((r) => setTimeout(r, 100)); yield i; }',
      solution: `async function* countdown(n) {
  for (let i = n; i >= 1; i--) {
    await new Promise((r) => setTimeout(r, 100));
    yield i;
  }
}`,
      tests: `
        test('yields n down to 1', async () => { const got = []; for await (const v of countdown(3)) got.push(v); assertEqual(got, [3, 2, 1]); });
        test('takes time', async () => { const t = Date.now(); for await (const v of countdown(2)) {} assert(Date.now() - t >= 200, 'Wait 100 ms before each value.'); });
      `
    },
    {
      id: 'ai-collect',
      title: 'Collect the first N',
      instructions: `<p>Write <code>take(source, n)</code>: an async function that reads values from any async iterable and resolves with an array of the first <code>n</code> values. It must stop reading after <code>n</code> (use <code>break</code>).</p>`,
      starter: `async function take(source, n) {

}`,
      hint: 'const out = []; if (n <= 0) return out; for await (const v of source) { out.push(v); if (out.length >= n) break; } return out;',
      solution: `async function take(source, n) {
  const out = [];
  if (n <= 0) return out;
  for await (const v of source) {
    out.push(v);
    if (out.length >= n) break;
  }
  return out;
}`,
      tests: `
        test('first three', async () => {
          async function* nums() { let i = 0; while (true) { await null; yield i++; } }
          assertEqual(await take(nums(), 3), [0, 1, 2]);
        });
        test('stops reading early', async () => {
          let produced = 0;
          async function* src() { for (let i = 0; i < 100; i++) { produced++; yield i; } }
          await take(src(), 2);
          assertEqual(produced, 2);
        });
        test('shorter sources', async () => { async function* two() { yield 'a'; yield 'b'; } assertEqual(await take(two(), 5), ['a', 'b']); });
      `
    },
    {
      id: 'ai-pages',
      title: 'Flatten pages',
      instructions: `<p>Write an async generator <code>allItems(getPage)</code>. <code>getPage(cursor)</code> resolves with <code>{ items, next }</code>; start with cursor <code>0</code> and continue while <code>next</code> is not <code>null</code>. Yield every item, one at a time.</p>`,
      starter: `async function* allItems(getPage) {

}`,
      hint: 'let cursor = 0; while (cursor !== null) { const { items, next } = await getPage(cursor); yield* items; cursor = next; }',
      solution: `async function* allItems(getPage) {
  let cursor = 0;
  while (cursor !== null) {
    const { items, next } = await getPage(cursor);
    yield* items;
    cursor = next;
  }
}`,
      tests: `
        const pages = { 0: { items: [1, 2], next: 5 }, 5: { items: [3], next: 9 }, 9: { items: [4, 5], next: null } };
        test('reads every page', async () => { const got = []; for await (const x of allItems(async (c) => pages[c])) got.push(x); assertEqual(got, [1, 2, 3, 4, 5]); });
        test('a single empty page', async () => { const got = []; for await (const x of allItems(async () => ({ items: [], next: null }))) got.push(x); assertEqual(got, []); });
      `
    }
  ],
  mistakes: [
    'Using <code>for...of</code> instead of <code>for await...of</code> on an async iterable.',
    'Using <code>for await</code> outside an async function (except at the top level of a module).',
    'Loading every page into an array first, when you could process them as they arrive.',
    'Forgetting that <code>break</code> in a <code>for await</code> stops the generator, which is usually what you want.'
  ],
  recap: [
    'Async iterables return promises from <code>next()</code>; loop over them with <code>for await...of</code>.',
    '<code>async function*</code> can await and yield, producing values on demand.',
    'Async generators hide pagination and chain into pipelines.',
    'ReadableStream and <code>response.body</code> deliver data in chunks.'
  ],
  project: {
    id: 'ai-project',
    title: 'Project: A log processor',
    instructions: `<p>Logs arrive in chunks of text that may cut a line in half. Write:</p>
      <ol>
        <li><code>lines(chunks)</code>: an async generator that takes an async iterable of text chunks and yields <b>complete lines</b> (split on <code>"\\n"</code>), carrying any partial line over to the next chunk, and yielding the last partial line at the end if it is not empty.</li>
        <li><code>countLevels(chunks)</code>: an async function that uses <code>lines</code> and resolves with an object counting lines that start with <code>"ERROR"</code>, <code>"WARN"</code> and <code>"INFO"</code>, like <code>{ ERROR: 1, WARN: 0, INFO: 2 }</code>.</li>
      </ol>`,
    starter: `async function* lines(chunks) {

}

async function countLevels(chunks) {

}`,
    hint: 'let buffer = ""; for await (const chunk of chunks) { buffer += chunk; const parts = buffer.split("\\n"); buffer = parts.pop(); yield* parts; } if (buffer) yield buffer;',
    solution: `async function* lines(chunks) {
  let buffer = "";
  for await (const chunk of chunks) {
    buffer += chunk;
    const parts = buffer.split("\\n");
    buffer = parts.pop();
    yield* parts;
  }
  if (buffer) yield buffer;
}

async function countLevels(chunks) {
  const counts = { ERROR: 0, WARN: 0, INFO: 0 };
  for await (const line of lines(chunks)) {
    for (const level of Object.keys(counts)) {
      if (line.startsWith(level)) counts[level]++;
    }
  }
  return counts;
}`,
    tests: `
      async function* from(list) { for (const c of list) { await null; yield c; } }
      test('joins split lines', async () => {
        const got = [];
        for await (const l of lines(from(['INFO sta', 'rted\\nWARN lo', 'w disk\\nERROR boom']))) got.push(l);
        assertEqual(got, ['INFO started', 'WARN low disk', 'ERROR boom']);
      });
      test('counts levels', async () => assertEqual(await countLevels(from(['INFO a\\nINFO b\\nERR', 'OR c\\n'])), { ERROR: 1, WARN: 0, INFO: 2 }));
      test('no input', async () => assertEqual(await countLevels(from([])), { ERROR: 0, WARN: 0, INFO: 0 }));
    `,
    stretch: ['Yield objects <code>{ level, message }</code> instead of raw lines.']
  },
  quiz: [
    { q: 'What does an async iterator\'s next() return?', options: ['{ value, done }', 'A promise of { value, done }', 'An array', 'Nothing'], answer: 1, explain: 'That is the difference from normal iterators.' },
    { q: 'Which loop reads an async iterable?', options: ['for...in', 'for...of', 'for await...of', 'while await'], answer: 2, explain: 'for await waits for each value.' },
    { q: 'What is an advantage of paging with an async generator?', options: ['It fetches every page up front', 'Pages are fetched only when needed', 'It avoids promises', 'It is synchronous'], answer: 1, explain: 'Breaking early skips the remaining pages.' },
    { q: 'What is response.body in fetch?', options: ['A string', 'A ReadableStream of the body', 'A JSON object', 'A Blob only'], answer: 1, explain: 'You can read it chunk by chunk.' }
  ]
});
