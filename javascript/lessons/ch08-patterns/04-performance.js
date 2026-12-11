window.LESSONS.push({
  id: 'performance',
  title: 'Performance in Practice',
  summary: 'Measure before you optimize, then fix the usual suspects: repeated work, the wrong data structure, too much DOM work, layout thrashing, and loading too much code.',
  sections: [
    {
      heading: 'Measure, change one thing, measure again',
      html: `
        <p>Performance work is a loop:</p>
        <ol>
          <li><b>Measure</b> with real data. Use <code>performance.now()</code> around the suspect code, or record in the browser's <b>Performance</b> panel to see where time really goes.</li>
          <li>Find the <b>biggest</b> cost. Speeding up something that takes 1% of the time cannot help much.</li>
          <li>Change <b>one</b> thing.</li>
          <li>Measure again. Keep the change only if it helped.</li>
        </ol>
        <p>Timing one run is noisy (the engine warms up, the garbage collector may run). Run the code several times and look at the typical value.</p>`,
      examples: [
        {
          code: `function bench(label, fn, runs = 5) {
  const times = [];
  for (let i = 0; i < runs; i++) {
    const t = performance.now();
    fn();
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  console.log(label.padEnd(16), "median", times[Math.floor(runs / 2)].toFixed(2), "ms");
}

const words = Array.from({ length: 20000 }, (_, i) => "w" + (i % 5000));
bench("concat in loop", () => { let s = ""; for (const w of words) s += w + ","; });
bench("join", () => words.join(","));`
        }
      ]
    },
    {
      heading: 'Do less work',
      html: `
        <p>The fastest code is code that does not run. The common wins:</p>
        <ul>
          <li><b>Move work out of loops</b>: compute things that do not change once, before the loop.</li>
          <li><b>Pick the right structure</b>: a Set or Map instead of searching an array (Chapter 3).</li>
          <li><b>Cache results</b> of expensive pure functions (memoization).</li>
          <li><b>Stop early</b>: <code>some</code>, <code>find</code> and <code>break</code> stop at the first match; <code>filter(...).length &gt; 0</code> does not.</li>
          <li><b>Avoid repeated copying</b>: spreading an accumulator in <code>reduce</code> (<code>{ ...acc, [k]: v }</code>) copies everything each time, so the work grows much faster than the array.</li>
        </ul>`,
      examples: [
        {
          code: `const users = Array.from({ length: 3000 }, (_, i) => ({ id: i, name: "user" + i }));

let t = performance.now();
const slow = users.reduce((acc, u) => ({ ...acc, [u.id]: u.name }), {});   // copies acc every time
console.log("spread in reduce:", (performance.now() - t).toFixed(1), "ms");

t = performance.now();
const fast = {};
for (const u of users) fast[u.id] = u.name;                                 // one object, changed in place
console.log("plain loop:      ", (performance.now() - t).toFixed(1), "ms");
console.log(Object.keys(slow).length === Object.keys(fast).length);`
        }
      ]
    },
    {
      heading: 'The browser: rendering and layout',
      html: `
        <p>In the browser, the slow part is often not your JavaScript but what the browser must do after it changes the page: recalculate <b>styles</b>, compute <b>layout</b> (sizes and positions), then <b>paint</b>.</p>
        <ul>
          <li><b>Batch DOM changes</b>: build many elements in a <code>DocumentFragment</code> or one HTML string, then insert once.</li>
          <li><b>Avoid layout thrashing</b>: reading a size (<code>offsetHeight</code>, <code>getBoundingClientRect</code>) right after writing styles forces the browser to do layout immediately. In a loop that alternates read, write, read, write, it does layout every time. Do all reads first, then all writes.</li>
          <li><b>Animate cheap properties</b>: <code>transform</code> and <code>opacity</code> can skip layout and paint. Animating <code>width</code>, <code>top</code> or <code>left</code> cannot.</li>
          <li><b>Use requestAnimationFrame</b> for visual updates, so they happen once per frame, right before painting.</li>
        </ul>
        <p>To stay smooth at 60 frames per second, each frame has about <b>16 ms</b>, including the browser's own work.</p>`
    },
    {
      heading: 'Loading less',
      html: `
        <p>For web pages, the first thing users feel is <b>load time</b>. Useful habits:</p>
        <ul>
          <li><b>Lazy load</b>: <code>import()</code> code only when a feature is used; <code>&lt;img loading="lazy"&gt;</code> for images below the fold.</li>
          <li><b>Ship less JavaScript</b>: check what big libraries you really need. A date library might be replaceable by <code>Intl</code>.</li>
          <li><b>Do not block</b>: put scripts at the end or use <code>defer</code>/<code>type="module"</code> so HTML can render first.</li>
          <li><b>Cache</b>: let the browser keep files that do not change, and avoid fetching the same data twice.</li>
        </ul>
        <p>Google's <b>Core Web Vitals</b> measure what users feel: how fast the main content appears (LCP), how quickly the page responds to input (INP), and how much the layout jumps around (CLS).</p>`,
      tip: 'Write clear code first. Optimize only the parts that measurement shows are slow, and leave a comment explaining why the faster version looks the way it does.'
    }
  ],
  exercises: [
    {
      id: 'perf-hoist',
      title: 'Move work out of the loop',
      instructions: `<p><code>tagged(items, allowed)</code> returns the items whose <code>tag</code> is in the <code>allowed</code> array. The starter rebuilds a lower-cased copy of <code>allowed</code> for <b>every</b> item. Make it build a lower-cased <code>Set</code> <b>once</b>, before filtering. Matching ignores case.</p>`,
      starter: `function tagged(items, allowed) {
  return items.filter((item) => allowed.map((a) => a.toLowerCase()).includes(item.tag.toLowerCase()));
}`,
      hint: 'const ok = new Set(allowed.map((a) => a.toLowerCase())); return items.filter((item) => ok.has(item.tag.toLowerCase()));',
      solution: `function tagged(items, allowed) {
  const ok = new Set(allowed.map((a) => a.toLowerCase()));
  return items.filter((item) => ok.has(item.tag.toLowerCase()));
}`,
      tests: `
        test('filters ignoring case', () => assertEqual(tagged([{ tag: 'JS' }, { tag: 'css' }, { tag: 'Go' }], ['js', 'GO']), [{ tag: 'JS' }, { tag: 'Go' }]));
        test('uses a Set built once', () => assert(source.includes('Set') && !source.includes('includes'), 'Build a Set once and use has().'));
      `
    },
    {
      id: 'perf-early',
      title: 'Stop at the first match',
      instructions: `<p><code>hasAdmin(users)</code> should return <code>true</code> if any user has <code>role === "admin"</code>. The starter filters the whole array first. Rewrite it with <code>some</code>, which stops at the first match.</p>`,
      starter: `function hasAdmin(users) {
  return users.filter((u) => u.role === "admin").length > 0;
}`,
      hint: 'return users.some((u) => u.role === "admin");',
      solution: `function hasAdmin(users) {
  return users.some((u) => u.role === "admin");
}`,
      tests: `
        test('works', () => { assertEqual(hasAdmin([{ role: 'user' }, { role: 'admin' }]), true); assertEqual(hasAdmin([{ role: 'user' }]), false); });
        test('stops early', () => { let checks = 0; const users = new Proxy([{ role: 'admin' }, { role: 'user' }, { role: 'user' }], { get(t, k) { if (/^\\d+$/.test(String(k))) checks++; return t[k]; } }); hasAdmin(users); assertEqual(checks, 1, 'It looked at ' + checks + ' users.'); });
      `
    },
    {
      id: 'perf-fragment',
      title: 'Build the list in one go',
      instructions: `<p><code>renderList(doc, ul, names)</code> should add one <code>&lt;li&gt;</code> per name to the <code>ul</code>. (The document is passed in as <code>doc</code> so the function can be tested with a pretend page.) Instead of appending to the live list once per name, build all the items in <code>doc.createDocumentFragment()</code> and append it to <code>ul</code> <b>once</b>.</p>`,
      starter: `function renderList(doc, ul, names) {
  for (const name of names) {
    const li = doc.createElement("li");
    li.textContent = name;
    ul.appendChild(li);
  }
}`,
      hint: 'const frag = doc.createDocumentFragment(); append each li to frag; then ul.appendChild(frag) after the loop.',
      solution: `function renderList(doc, ul, names) {
  const frag = doc.createDocumentFragment();
  for (const name of names) {
    const li = doc.createElement("li");
    li.textContent = name;
    frag.appendChild(li);
  }
  ul.appendChild(frag);
}`,
      tests: `
        function fakePage() {
          const node = (tag) => ({ tag, textContent: '', children: [], appendChild(n) { this.children.push(...(n.tag === '#fragment' ? n.children : [n])); return n; } });
          const doc = { createElement: (tag) => node(tag), createDocumentFragment: () => node('#fragment') };
          const ul = node('ul');
          let writes = 0;
          const real = ul.appendChild;
          ul.appendChild = function (n) { writes++; return real.call(this, n); };
          return { doc, ul, writes: () => writes };
        }
        test('renders items', () => { const p = fakePage(); renderList(p.doc, p.ul, ['a', 'b', 'c']); assertEqual(p.ul.children.map((li) => li.textContent), ['a', 'b', 'c']); });
        test('touches the live list once', () => { const p = fakePage(); renderList(p.doc, p.ul, ['a', 'b', 'c', 'd']); assertEqual(p.writes(), 1); });
      `
    }
  ],
  mistakes: [
    'Optimizing without measuring, or measuring a single noisy run.',
    'Spreading the accumulator inside reduce on big arrays.',
    'Reading layout (offsetHeight) and writing styles alternately in a loop.',
    'Animating width/top/left instead of transform and opacity.'
  ],
  recap: [
    'Measure, change one thing, measure again.',
    'Do less: hoist work out of loops, use Sets and Maps, cache, and stop early.',
    'In the browser, batch DOM writes, separate reads from writes, and animate transform/opacity.',
    'Load less: lazy-load code and images, defer scripts, cache.'
  ],
  project: {
    id: 'perf-project',
    title: 'Project: A tiny benchmark tool',
    instructions: `<p>Write <code>benchmark(cases, runs)</code>. <code>cases</code> is an object like <code>{ join: fn1, concat: fn2 }</code>. Call each function <code>runs</code> times, timing every call with <code>performance.now()</code>. Return an array of <code>{ name, median }</code> sorted from fastest to slowest median (in ms).</p>
      <p>The median of a sorted list of times is the middle one (for an even count, use the lower middle: index <code>Math.floor((runs - 1) / 2)</code>).</p>`,
    starter: `function benchmark(cases, runs) {

}`,
    hint: 'For each [name, fn] of Object.entries(cases): collect times, sort numerically, pick the median. Then sort the results by median.',
    solution: `function benchmark(cases, runs) {
  const results = Object.entries(cases).map(([name, fn]) => {
    const times = [];
    for (let i = 0; i < runs; i++) {
      const start = performance.now();
      fn();
      times.push(performance.now() - start);
    }
    times.sort((a, b) => a - b);
    return { name, median: times[Math.floor((runs - 1) / 2)] };
  });
  return results.sort((a, b) => a.median - b.median);
}`,
    tests: `
      test('runs each case the right number of times', () => { let a = 0, b = 0; benchmark({ a: () => a++, b: () => b++ }, 7); assertEqual([a, b], [7, 7]); });
      test('sorted fastest first', () => { const r = benchmark({ slow: () => { let x = 0; for (let i = 0; i < 300000; i++) x += i; return x; }, fast: () => 1 }, 3); assertEqual(r.map((x) => x.name), ['fast', 'slow']); assert(typeof r[0].median === 'number'); });
    `,
    stretch: ['Also report <code>min</code> and how many times slower each case is than the fastest.']
  },
  quiz: [
    { q: 'What should you do first when code feels slow?', options: ['Rewrite it', 'Measure where the time goes', 'Add caching everywhere', 'Switch frameworks'], answer: 1, explain: 'Find the real bottleneck.' },
    { q: 'What is layout thrashing?', options: ['Too many CSS files', 'Alternating DOM reads and writes so the browser recomputes layout repeatedly', 'A memory leak', 'Slow network'], answer: 1, explain: 'Batch reads, then writes.' },
    { q: 'Which properties are cheapest to animate?', options: ['width and height', 'top and left', 'transform and opacity', 'margin'], answer: 2, explain: 'They can skip layout and paint.' },
    { q: 'Why is { ...acc, [k]: v } inside reduce slow for big arrays?', options: ['Spread is broken', 'It copies the whole object on every step', 'reduce is slow', 'Keys must be strings'], answer: 1, explain: 'Mutate one object in a loop instead.' }
  ]
});
