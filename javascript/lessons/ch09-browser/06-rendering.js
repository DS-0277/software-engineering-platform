window.LESSONS.push({
  id: 'rendering',
  title: 'How the Browser Loads & Renders',
  summary: 'Follow a page from HTML to pixels, load scripts without blocking it, react to the page lifecycle, and watch elements efficiently with observers.',
  sections: [
    {
      heading: 'From HTML to pixels',
      html: `
        <p>When a page loads, the browser works through a pipeline, often called the <b>critical rendering path</b>:</p>
        <ol>
          <li><b>Parse HTML</b> into the <b>DOM</b> tree.</li>
          <li><b>Parse CSS</b> into the <b>CSSOM</b> (the styles).</li>
          <li>Combine them into the <b>render tree</b>: only visible elements, each with its computed style.</li>
          <li><b>Layout</b>: work out the size and position of every box.</li>
          <li><b>Paint</b>: fill in pixels for text, colors, borders, images.</li>
          <li><b>Composite</b>: stack the painted layers on screen.</li>
        </ol>
        <p>After that, every change you make in JavaScript re-runs some of these steps: a size change needs layout again, a color change needs paint, a <code>transform</code> often only needs composite. That is why the performance lesson said to animate transforms.</p>`
    },
    {
      heading: 'Loading scripts: blocking, defer and async',
      html: `
        <p>A plain <code>&lt;script src&gt;</code> in the <code>&lt;head&gt;</code> <b>stops HTML parsing</b> until the file is downloaded and run. The user stares at a blank page meanwhile, and the script cannot find elements that are not parsed yet.</p>
        <table class="tbl">
          <tr><th>Tag</th><th>Downloads</th><th>Runs</th></tr>
          <tr><td><code>&lt;script&gt;</code></td><td>blocks parsing</td><td>immediately, in order</td></tr>
          <tr><td><code>&lt;script defer&gt;</code></td><td>in parallel</td><td>after HTML is parsed, in order</td></tr>
          <tr><td><code>&lt;script async&gt;</code></td><td>in parallel</td><td>as soon as it arrives, any order</td></tr>
          <tr><td><code>&lt;script type="module"&gt;</code></td><td>in parallel</td><td>deferred by default</td></tr>
        </table>
        <p>Rule of thumb: use <code>defer</code> (or modules) for your app code, and <code>async</code> only for independent scripts like analytics.</p>`
    },
    {
      heading: 'The page lifecycle',
      html: `
        <ul>
          <li><code>DOMContentLoaded</code> (on <code>document</code>): the HTML is parsed and deferred scripts have run. The DOM is ready to use.</li>
          <li><code>load</code> (on <code>window</code>): everything, including images and stylesheets, has finished loading.</li>
          <li><code>visibilitychange</code>: the tab was hidden or shown. Check <code>document.visibilityState</code>; pause videos, polling and animations while hidden.</li>
          <li><code>pagehide</code>: the user is leaving. A good last moment to save a draft (<code>beforeunload</code> is less reliable, especially on phones).</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<p id="out">Switch to another tab and back.</p>`,
          code: `const out = document.getElementById("out");
console.log("readyState:", document.readyState);
document.addEventListener("visibilitychange", () => {
  out.textContent = "visibility is now: " + document.visibilityState + " at " + new Date().toLocaleTimeString();
});`
        }
      ]
    },
    {
      heading: 'Observers: watch without polling',
      html: `
        <p>Checking positions or sizes in a <code>scroll</code> handler on every frame is slow. The browser offers <b>observers</b> that tell you when something actually changes:</p>
        <ul>
          <li><code>IntersectionObserver</code>: an element entered or left the visible area. Use it for lazy-loading images, infinite scroll, and "fade in when visible".</li>
          <li><code>ResizeObserver</code>: an element changed size (great for charts that must redraw).</li>
          <li><code>MutationObserver</code>: elements or attributes inside a node changed.</li>
        </ul>
        <p>They all follow the same shape: create one with a callback, call <code>observe(element)</code>, and <code>unobserve</code>/<code>disconnect</code> when done.</p>`,
      examples: [
        {
          caption: 'Scroll the box: each item reports when it becomes visible.',
          preview: true,
          html: `<div id="box" style="height:120px;overflow:auto;border:1px solid #ccd">
  <p class="item" style="margin:60px 10px">item 1</p>
  <p class="item" style="margin:60px 10px">item 2</p>
  <p class="item" style="margin:60px 10px">item 3</p>
  <p class="item" style="margin:60px 10px">item 4</p>
</div>`,
          code: `const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      console.log(entry.target.textContent, "is visible");
      entry.target.style.background = "#e4f6ee";
      io.unobserve(entry.target);          // only once
    }
  }
}, { root: document.getElementById("box") });

document.querySelectorAll(".item").forEach((el) => io.observe(el));`
        }
      ],
      tip: 'For images, the HTML attribute loading="lazy" does lazy-loading for free. Reach for IntersectionObserver when you need custom behavior.'
    }
  ],
  exercises: [
    {
      id: 'render-cost',
      title: 'What does this change cost?',
      instructions: `<p>Write <code>renderCost(property)</code> that returns which pipeline stage a CSS change forces, from most to least expensive:</p>
        <ul>
          <li><code>"layout"</code> for <code>width</code>, <code>height</code>, <code>margin</code>, <code>padding</code>, <code>top</code>, <code>left</code>, <code>font-size</code>, <code>display</code></li>
          <li><code>"composite"</code> for <code>transform</code> and <code>opacity</code></li>
          <li><code>"paint"</code> for anything else (colors, shadows, backgrounds...)</li>
        </ul>`,
      starter: `function renderCost(property) {

}`,
      hint: 'Make two Sets of property names and check them with has().',
      solution: `const LAYOUT = new Set(["width", "height", "margin", "padding", "top", "left", "font-size", "display"]);
const COMPOSITE = new Set(["transform", "opacity"]);

function renderCost(property) {
  if (LAYOUT.has(property)) return "layout";
  if (COMPOSITE.has(property)) return "composite";
  return "paint";
}`,
      tests: `
        test('layout', () => { assertEqual(renderCost('width'), 'layout'); assertEqual(renderCost('font-size'), 'layout'); });
        test('composite', () => { assertEqual(renderCost('transform'), 'composite'); assertEqual(renderCost('opacity'), 'composite'); });
        test('paint', () => { assertEqual(renderCost('color'), 'paint'); assertEqual(renderCost('box-shadow'), 'paint'); });
      `
    },
    {
      id: 'render-lazy',
      title: 'Lazy-load images',
      instructions: `<p>Write <code>lazyLoad(images, makeObserver)</code>. Each image has <code>dataset.src</code> holding the real URL. <code>makeObserver(callback)</code> creates an IntersectionObserver-like object with <code>observe(el)</code> and <code>unobserve(el)</code> (it is passed in so we can test without a browser).</p>
        <ul>
          <li>Observe every image.</li>
          <li>When the callback receives entries, for each entry with <code>isIntersecting</code>, copy <code>dataset.src</code> into <code>target.src</code> and unobserve that image.</li>
        </ul>`,
      starter: `function lazyLoad(images, makeObserver) {

}`,
      hint: 'const io = makeObserver((entries) => { for (const e of entries) if (e.isIntersecting) { e.target.src = e.target.dataset.src; io.unobserve(e.target); } }); images.forEach((img) => io.observe(img));',
      solution: `function lazyLoad(images, makeObserver) {
  const io = makeObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.src = entry.target.dataset.src;
        io.unobserve(entry.target);
      }
    }
  });
  images.forEach((img) => io.observe(img));
}`,
      tests: `
        function fake() { const f = { watched: new Set(), cb: null }; f.make = (cb) => { f.cb = cb; return { observe: (el) => f.watched.add(el), unobserve: (el) => f.watched.delete(el) }; }; return f; }
        const imgs = () => [1, 2, 3].map((n) => ({ src: '', dataset: { src: 'photo' + n + '.jpg' } }));
        test('observes all images', () => { const f = fake(), list = imgs(); lazyLoad(list, f.make); assertEqual(f.watched.size, 3); assertEqual(list[0].src, ''); });
        test('loads only visible ones', () => { const f = fake(), list = imgs(); lazyLoad(list, f.make); f.cb([{ target: list[1], isIntersecting: true }, { target: list[2], isIntersecting: false }]); assertEqual(list.map((i) => i.src), ['', 'photo2.jpg', '']); assertEqual(f.watched.has(list[1]), false); assertEqual(f.watched.size, 2); });
      `
    },
    {
      id: 'render-scroll',
      kind: 'dom',
      title: 'A reading progress bar',
      instructions: `<p>As the box <code>#article</code> scrolls, set the width of <code>#bar</code> to the percentage scrolled: <code>scrollTop / (scrollHeight - clientHeight) * 100</code>, as a CSS value like <code>"50%"</code>. Round to a whole number.</p>`,
      html: `<div id="bar" style="height:6px;background:#4f46e5;width:0%"></div>
<div id="article" style="height:100px;overflow:auto;border:1px solid #ccd">
  <div style="height:500px">A long article...</div>
</div>`,
      starter: `const article = document.getElementById("article");
const bar = document.getElementById("bar");

// update the bar when the article scrolls
`,
      hint: 'article.addEventListener("scroll", () => { const pct = Math.round(article.scrollTop / (article.scrollHeight - article.clientHeight) * 100); bar.style.width = pct + "%"; });',
      solution: `const article = document.getElementById("article");
const bar = document.getElementById("bar");

article.addEventListener("scroll", () => {
  const max = article.scrollHeight - article.clientHeight;
  const pct = Math.round(article.scrollTop / max * 100);
  bar.style.width = pct + "%";
});`,
      tests: `
        const a = doc.getElementById('article'), bar = doc.getElementById('bar');
        const scrollTo = (frac) => { a.scrollTop = Math.round((a.scrollHeight - a.clientHeight) * frac); a.dispatchEvent(new Event('scroll')); };
        test('halfway', () => { scrollTo(0.5); assertEqual(bar.style.width, '50%'); });
        test('the end', () => { scrollTo(1); assertEqual(bar.style.width, '100%'); });
        test('the top', () => { scrollTo(0); assertEqual(bar.style.width, '0%'); });
      `
    }
  ],
  mistakes: [
    'Putting blocking scripts in the head, so the page stays blank and elements are missing.',
    'Using async for scripts that depend on each other (their order is not guaranteed).',
    'Measuring element positions in a scroll handler every frame instead of using IntersectionObserver.',
    'Forgetting to unobserve or disconnect observers you no longer need.'
  ],
  recap: [
    'HTML → DOM, CSS → CSSOM, render tree → layout → paint → composite.',
    'Use defer (or type="module") for app scripts; async only for independent ones.',
    'DOMContentLoaded = DOM ready; load = everything loaded; visibilitychange and pagehide for pausing and saving.',
    'Intersection, Resize and Mutation observers report changes so you do not have to poll.'
  ],
  project: {
    id: 'render-project',
    title: 'Project: Infinite scroll logic',
    instructions: `<p>Write <code>createInfiniteList(loadPage, makeObserver, sentinel)</code> for a feed that loads more items when the user scrolls to a <code>sentinel</code> element at the bottom.</p>
      <ul>
        <li><code>loadPage(n)</code> returns a promise of <code>{ items, hasMore }</code>. Pages start at 1.</li>
        <li>Observe <code>sentinel</code> with an observer from <code>makeObserver(callback)</code>.</li>
        <li>When an entry is intersecting: if nothing is loading and there is more, load the next page and append its items.</li>
        <li>When <code>hasMore</code> is false, set done and <code>unobserve</code> the sentinel.</li>
        <li>Return <code>{ items(), loading(), done() }</code>.</li>
      </ul>
      <p>Two intersect events while a page is still loading must load only one page.</p>`,
    starter: `function createInfiniteList(loadPage, makeObserver, sentinel) {

}`,
    hint: 'Keep items = [], page = 0, loading = false, done = false. In the callback: if (!entries.some((e) => e.isIntersecting) || loading || done) return; loading = true; loadPage(++page).then(...).',
    solution: `function createInfiniteList(loadPage, makeObserver, sentinel) {
  const items = [];
  let page = 0;
  let loading = false;
  let done = false;
  const io = makeObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting) || loading || done) return;
    loading = true;
    loadPage(++page).then((result) => {
      items.push(...result.items);
      loading = false;
      if (!result.hasMore) {
        done = true;
        io.unobserve(sentinel);
      }
    });
  });
  io.observe(sentinel);
  return {
    items: () => [...items],
    loading: () => loading,
    done: () => done
  };
}`,
    tests: `
      function setup(pages) {
        const f = { cb: null, watched: new Set(), calls: [] };
        const make = (cb) => { f.cb = cb; return { observe: (el) => f.watched.add(el), unobserve: (el) => f.watched.delete(el) }; };
        const load = (n) => { f.calls.push(n); return new Promise((r) => setTimeout(() => r({ items: pages[n - 1], hasMore: n < pages.length }), 50)); };
        const sentinel = { id: 'sentinel' };
        f.list = createInfiniteList(load, make, sentinel);
        f.sentinel = sentinel;
        f.hit = () => f.cb([{ target: sentinel, isIntersecting: true }]);
        return f;
      }
      test('observes the sentinel', () => { const f = setup([['a']]); assert(f.watched.has(f.sentinel)); });
      test('loads pages in order', async () => { const f = setup([['a', 'b'], ['c'], ['d']]); f.hit(); await sleep(100); f.hit(); await sleep(100); assertEqual(f.list.items(), ['a', 'b', 'c']); assertEqual(f.calls, [1, 2]); });
      test('no double loading', async () => { const f = setup([['a'], ['b']]); f.hit(); f.hit(); assertEqual(f.list.loading(), true); await sleep(100); assertEqual(f.calls, [1]); });
      test('stops at the end', async () => { const f = setup([['a'], ['b']]); f.hit(); await sleep(100); f.hit(); await sleep(100); assertEqual(f.list.done(), true); assertEqual(f.watched.has(f.sentinel), false); f.hit(); await sleep(100); assertEqual(f.calls, [1, 2]); });
    `,
    stretch: ['Handle a failed load: show the error and let the next intersect retry the same page.']
  },
  quiz: [
    { q: 'What does a plain <script src> in the head do while it downloads?', options: ['Nothing', 'It stops HTML parsing', 'It runs after the page', 'It loads images'], answer: 1, explain: 'That is why defer exists.' },
    { q: 'Which keeps the order of your scripts AND does not block parsing?', options: ['async', 'defer', 'a plain script', 'inline script'], answer: 1, explain: 'defer runs in order after parsing.' },
    { q: 'Which event means "the DOM is ready, images may still be loading"?', options: ['load', 'DOMContentLoaded', 'pagehide', 'visibilitychange'], answer: 1, explain: 'load waits for everything.' },
    { q: 'Best way to know when an element scrolls into view?', options: ['A scroll handler that measures every frame', 'IntersectionObserver', 'setInterval', 'MutationObserver'], answer: 1, explain: 'The browser tells you, efficiently.' }
  ]
});
