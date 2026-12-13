(function () {
  window.LESSONS.push({
    id: 'cache-patterns',
    title: 'Cache Patterns',
    summary: 'Who reads and writes the cache, and when: cache-aside, read-through, write-through, write-behind and refresh-ahead, step by step, with their trade-offs.',
    sections: [
      {
        heading: 'Five patterns',
        html: `
          <ul>
            <li><b>Cache-aside</b> (lazy loading): the app checks the cache; on a miss it reads the database and puts the result in the cache. On a write, it updates the database and <i>deletes</i> the cached copy. The most common pattern.</li>
            <li><b>Read-through:</b> like cache-aside, but the cache library loads from the database itself on a miss. The app only talks to the cache.</li>
            <li><b>Write-through:</b> every write goes to the cache and the database together. The cache is always fresh, but writes are slower and the cache fills with data nobody may read.</li>
            <li><b>Write-behind</b> (write-back): writes go to the cache, and the cache writes to the database later, in batches. Very fast writes, but data is lost if the cache dies first.</li>
            <li><b>Refresh-ahead:</b> popular entries are refreshed shortly before they expire, so users never wait for a miss.</li>
          </ul>`
      },
      {
        heading: 'Step through each pattern',
        html: `<p>The scene shows one read and one write under each pattern. Watch who talks to whom, and in which order.</p>`
      },
      {
        heading: 'Delete, don\'t update',
        html: `
          <p>In cache-aside, the usual rule on a write is: <b>update the database, then delete the cache entry</b>. The next read loads the fresh value.</p>
          <p>Why not write the new value into the cache directly? Because two writers can race: writer A sets the cache to its value, writer B sets the database last, and the cache keeps A\'s older value indefinitely. Deleting is idempotent and leaves the next reader to load the truth. Lesson 4 shows the remaining races and how TTLs cap the damage.</p>`
      },
      {
        heading: 'Choosing',
        html: `
          <table class="tbl">
            <tr><th>Need</th><th>Pattern</th></tr>
            <tr><td>General read-heavy data, simple to run</td><td>Cache-aside (with TTL)</td></tr>
            <tr><td>Keep app code simple, one place for loading logic</td><td>Read-through</td></tr>
            <tr><td>Reads must see writes immediately, writes are rare</td><td>Write-through</td></tr>
            <tr><td>Huge write volume where losing a few seconds is acceptable (counters, view counts)</td><td>Write-behind</td></tr>
            <tr><td>A few very hot keys that must never miss</td><td>Refresh-ahead</td></tr>
          </table>`,
        tip: 'Always set a TTL, even with careful invalidation. It is the safety net that heals any bug in your invalidation logic within a bounded time.'
      }
    ],
    mistakes: [
      'Updating the cache instead of deleting it on writes, causing races.',
      'Using write-behind for data that must never be lost, like payments.',
      'Forgetting a TTL "because we invalidate correctly".',
      'Write-through for data that is written often but rarely read, filling the cache with waste.'
    ],
    recap: [
      'Cache-aside: read cache, on miss load and fill; on write update the database and delete the entry.',
      'Read-through moves loading into the cache layer.',
      'Write-through keeps the cache fresh at the cost of slower writes.',
      'Write-behind is fast but can lose data; refresh-ahead hides misses for hot keys.',
      'Always add a TTL as a safety net.'
    ],
    exercises: [
      {
        id: 'cp-order',
        kind: 'scenario',
        type: 'order',
        title: 'A cache-aside read',
        instructions: '<p>Order the steps of a cache-aside read that misses.</p>',
        items: ['App asks the cache for the key', 'Cache answers: miss', 'App reads the value from the database', 'App stores the value in the cache with a TTL', 'App returns the value to the user'],
        hint: 'Check, miss, load, fill, answer.'
      },
      {
        id: 'cp-code',
        title: 'Code cache-aside with a TTL',
        instructions: '<p>Write <code>makeCachedGetter(load, ttl)</code>. It returns <code>get(key, now)</code>. If the cache holds the key and <code>now &lt; expiry</code>, return the cached value. Otherwise call <code>load(key)</code>, store the result with expiry <code>now + ttl</code>, and return it. Also return a function <code>invalidate(key)</code> that removes the entry. Return both as <code>{ get, invalidate }</code>.</p>',
        starter: `function makeCachedGetter(load, ttl) {
  // your code here
}

let calls = 0;
const c = makeCachedGetter(k => { calls++; return k.toUpperCase(); }, 10);
console.log(c.get('a', 0), c.get('a', 5), calls);`,
        solution: `function makeCachedGetter(load, ttl) {
  const store = new Map();
  function get(key, now) {
    const e = store.get(key);
    if (e && now < e.expiry) return e.value;
    const value = load(key);
    store.set(key, { value, expiry: now + ttl });
    return value;
  }
  function invalidate(key) { store.delete(key); }
  return { get, invalidate };
}

let calls = 0;
const c = makeCachedGetter(k => { calls++; return k.toUpperCase(); }, 10);
console.log(c.get('a', 0), c.get('a', 5), calls);`,
        tests: `
          test('second read within TTL is a hit', () => { let n = 0; const c = makeCachedGetter(k => { n++; return k + '!'; }, 10); c.get('x', 0); assertEqual([c.get('x', 9), n], ['x!', 1]); });
          test('expired entry reloads', () => { let n = 0; const c = makeCachedGetter(k => { n++; return n; }, 10); c.get('x', 0); assertEqual([c.get('x', 10), n], [2, 2]); });
          test('invalidate forces a reload', () => { let n = 0; const c = makeCachedGetter(k => { n++; return n; }, 100); c.get('x', 0); c.invalidate('x'); assertEqual(c.get('x', 1), 2); });
          test('keys are separate', () => { const c = makeCachedGetter(k => k.length, 10); assertEqual([c.get('ab', 0), c.get('abc', 0)], [2, 3]); });
        `,
        hint: 'A Map from key to { value, expiry }. Expired is "now >= expiry".'
      },
      {
        id: 'cp-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'Counting video views',
        instructions: '<p>A video site counts views: 300,000 increments per second at peak. Showing a count that is a few seconds behind is fine, and losing a few seconds of counts in a rare crash is acceptable. Which pattern fits?</p>',
        options: [
          { text: 'Write-through: update the database on every view.', why: '300,000 database writes per second for a number nobody needs exactly.' },
          { text: 'Write-behind: increment in the cache, flush totals to the database every few seconds.', why: 'Yes. Batching turns 300,000 writes per second into a few thousand, and the small risk is acceptable here.' },
          { text: 'No cache, write directly.', why: 'The database would melt.' },
          { text: 'Refresh-ahead.', why: 'That helps reads, not writes.' }
        ],
        answer: 1,
        hint: 'Huge write volume, small loss acceptable.'
      }
    ],
    quiz: [
      { q: 'In cache-aside, who fills the cache on a miss?', options: ['The application', 'The database', 'The CDN', 'The user'], answer: 0, explain: 'The app loads and fills.' },
      { q: 'On a write with cache-aside, the safest common rule is…', options: ['Update the database, then delete the cache entry', 'Update only the cache', 'Delete the database row', 'Do nothing'], answer: 0, explain: 'Deleting avoids writer races.' },
      { q: 'The risk of write-behind is…', options: ['Losing writes if the cache dies before flushing', 'Slow writes', 'Stale reads only', 'Too many database writes'], answer: 0, explain: 'Do not use it for payments.' },
      { q: 'Refresh-ahead is useful for…', options: ['A few very hot keys that must never miss', 'Rarely read data', 'Write-heavy logs', 'Deleting data'], answer: 0, explain: 'It reloads before expiry.' },
      { q: 'Why keep a TTL even with invalidation?', options: ['It heals invalidation bugs within a bounded time', 'TTL makes reads slower', 'It is required by HTTP', 'No reason'], answer: 0, explain: 'A safety net.' }
    ],
    project: {
      id: 'cp-project',
      kind: 'decision',
      title: 'Pick patterns for a shop',
      instructions: '<p>Choose a caching pattern for each, with a TTL and a reason: (1) product details, edited a few times a day; (2) stock level shown on the product page; (3) a "people viewing this now" counter; (4) the home page banner, changed weekly.</p>',
      prompts: [
        { label: 'Product details', rows: 2 },
        { label: 'Stock level', rows: 2 },
        { label: 'Viewing counter', rows: 2 },
        { label: 'Home banner', rows: 2 }
      ],
      checklist: [
        'Product details use cache-aside with invalidation on edit and a TTL.',
        'Stock shown on the page may be a little stale, but checkout always checks the database.',
        'The counter uses write-behind or an approximate in-cache counter.',
        'The banner is cached long (CDN), purged when changed.'
      ],
      model: `<ol>
        <li><b>Product details:</b> cache-aside, delete on edit, TTL 1 hour.</li>
        <li><b>Stock level:</b> cache-aside with a 30-second TTL for display; the checkout path reads the database (and reserves) so it is never wrong where it matters.</li>
        <li><b>Viewing counter:</b> increments in the cache with a short expiry per viewer; never written to the database (or write-behind if you want history).</li>
        <li><b>Banner:</b> CDN and cache with a 1-day TTL; purge on change.</li>
      </ol>`,
      hint: 'Where does staleness hurt, and where is it harmless?'
    }
  });
})();
