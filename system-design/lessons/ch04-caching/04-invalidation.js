(function () {
  window.LESSONS.push({
    id: 'invalidation',
    title: 'Invalidation and Consistency',
    summary: 'Keeping copies correct: TTLs versus explicit invalidation, stale reads, the classic race where a stale value overwrites a fresh one, versioned keys, and change-data-capture.',
    sections: [
      {
        heading: 'The hard part',
        html: `
          <p>Filling a cache is easy. Knowing when a copy is wrong is hard. There are two basic tools:</p>
          <ul>
            <li><b>Expiry (TTL):</b> every copy dies after a fixed time. Simple and self-healing. Data can be stale for up to the TTL.</li>
            <li><b>Explicit invalidation:</b> when the data changes, delete (or update) the cached copy. Fresh almost at once, but every write path must remember to do it, and messages can be lost or arrive late.</li>
          </ul>
          <p>Most systems use both: invalidate on change for freshness, and keep a TTL so any missed invalidation heals itself.</p>`
      },
      {
        heading: 'Watch the race',
        html: `<p>Step through the classic cache-aside race. A slow reader loads a value, a writer updates the database and deletes the cache entry, and then the slow reader writes its old value into the cache, where it stays until the TTL expires. Then step through two fixes.</p>`
      },
      {
        heading: 'Fixes for races',
        html: `
          <ul>
            <li><b>Short TTLs</b> bound how long a stale value can survive.</li>
            <li><b>Delayed double delete:</b> delete on write, then delete again a moment later (after any in-flight reads have finished).</li>
            <li><b>Versioned values:</b> store a version number with each value; the cache only accepts a set if its version is newer than what it holds ("compare-and-set").</li>
            <li><b>Versioned keys:</b> include a version in the key (<code>product:42:v7</code>). A write bumps the version, so readers simply ask for the new key and old entries age out. No delete needed.</li>
            <li><b>Change data capture (CDC):</b> a process reads the database's change log and invalidates the cache for every committed change, in order. No write path can forget.</li>
          </ul>`
      },
      {
        heading: 'What will the user see?',
        html: `
          <p>Decide per feature how stale is acceptable, and make the design match:</p>
          <ul>
            <li><b>Read-your-writes:</b> a user who just changed their profile photo must see the new one. Read from the database (or a fresh cache key) for that user for a short time after a write, even if others still see the cached version.</li>
            <li><b>Prices at checkout:</b> show cached prices on the listing, but always confirm against the source at checkout.</li>
            <li><b>Counts and feeds:</b> seconds of staleness are usually fine.</li>
          </ul>`,
        tip: 'Write down the worst-case staleness for each cached item: "up to 60 s, or 5 s after an edit". If nobody can say, the cache will surprise someone.'
      }
    ],
    mistakes: [
      'Relying only on explicit invalidation with no TTL.',
      'Setting a value into the cache on writes, which opens race windows.',
      'Showing a user their old data right after they changed it.',
      'Trusting cached prices or stock for the final step of a purchase.'
    ],
    recap: [
      'TTLs are simple and self-healing; invalidation is fresh but fragile; use both.',
      'The classic race: a slow reader re-inserts an old value after a write\'s delete.',
      'Fixes: short TTLs, double delete, version checks, versioned keys, change data capture.',
      'Decide staleness per feature; give users read-your-writes for their own changes.'
    ],
    exercises: [
      {
        id: 'inv-see',
        kind: 'scenario',
        type: 'choice',
        title: 'What does the user see?',
        instructions: '<p>A user renames their shop from "Pottery Corner" to "Clay &amp; Co". The shop page is cached with a 10-minute TTL and no invalidation. They reload the page straight away. What do they see, and what is the best fix?</p>',
        options: [
          { text: '"Clay & Co": caches always update instantly.', why: 'Nothing removed the old copy.' },
          { text: '"Pottery Corner" for up to 10 minutes. Fix: invalidate the shop page on rename (and keep the TTL as a safety net).', why: 'Yes. The owner, of all people, must see their change right away.' },
          { text: 'An error.', why: 'The cache still has a valid-looking copy.' },
          { text: 'A blank page.', why: 'The cached page is served.' }
        ],
        answer: 1,
        hint: 'What removes the old copy?'
      },
      {
        id: 'inv-versions',
        title: 'Only accept newer versions',
        instructions: '<p>Write <code>makeVersionedCache()</code> returning <code>{ set(key, value, version), get(key) }</code>. <code>set</code> stores the value only if the key is empty or <code>version</code> is greater than the stored version, and returns <code>true</code> if it stored, <code>false</code> otherwise. <code>get</code> returns the stored value or <code>undefined</code>.</p>',
        starter: `function makeVersionedCache() {
  // your code here
}

const c = makeVersionedCache();
console.log(c.set('p', 'new', 7), c.set('p', 'old', 6), c.get('p'));`,
        solution: `function makeVersionedCache() {
  const m = new Map();
  return {
    set(key, value, version) {
      const cur = m.get(key);
      if (cur && version <= cur.version) return false;
      m.set(key, { value, version });
      return true;
    },
    get(key) { const cur = m.get(key); return cur ? cur.value : undefined; }
  };
}

const c = makeVersionedCache();
console.log(c.set('p', 'new', 7), c.set('p', 'old', 6), c.get('p'));`,
        tests: `
          test('a stale set is rejected', () => { const c = makeVersionedCache(); c.set('p', 'new', 7); assertEqual([c.set('p', 'old', 6), c.get('p')], [false, 'new']); });
          test('a newer set wins', () => { const c = makeVersionedCache(); c.set('p', 'a', 1); assertEqual([c.set('p', 'b', 2), c.get('p')], [true, 'b']); });
          test('same version does not overwrite', () => { const c = makeVersionedCache(); c.set('p', 'a', 3); assertEqual(c.set('p', 'b', 3), false); });
          test('empty key returns undefined', () => assertEqual(makeVersionedCache().get('zz'), undefined));
        `,
        hint: 'Store { value, version } per key and compare before writing.'
      },
      {
        id: 'inv-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'How fresh must it be?',
        instructions: '<p>Choose a freshness strategy for each.</p>',
        buckets: ['TTL alone is fine', 'Invalidate on change (+ TTL)', 'Read the source of truth'],
        items: [
          { text: 'Weather forecast widget', bucket: 'TTL alone is fine', why: 'Updates hourly anyway.' },
          { text: 'A product description after an edit', bucket: 'Invalidate on change (+ TTL)', why: 'Editors expect to see their change.' },
          { text: 'Remaining seats at the moment of booking', bucket: 'Read the source of truth', why: 'Must be exact.' },
          { text: 'A list of trending hashtags', bucket: 'TTL alone is fine', why: 'Minutes of staleness are harmless.' },
          { text: 'A user\'s own profile right after saving it', bucket: 'Invalidate on change (+ TTL)', why: 'Read-your-writes.' }
        ],
        hint: 'How bad is a stale answer?'
      }
    ],
    quiz: [
      { q: 'Why keep a TTL alongside invalidation?', options: ['Any missed invalidation heals itself in bounded time', 'It makes writes faster', 'It replaces the database', 'No reason'], answer: 0, explain: 'Safety net.' },
      { q: 'In the classic race, the stale value comes from…', options: ['A slow reader that loaded before the write and stored after the delete', 'The CDN', 'The user', 'A deleted database'], answer: 0, explain: 'Order of operations goes wrong.' },
      { q: 'Versioned keys work by…', options: ['Putting a version in the key so writes make readers use a new key', 'Deleting all keys', 'Encrypting keys', 'Sorting keys'], answer: 0, explain: 'Old entries simply age out.' },
      { q: 'Change data capture invalidates the cache…', options: ['From the database\'s change log, for every committed change', 'Only at night', 'Randomly', 'From the browser'], answer: 0, explain: 'No write path can forget.' },
      { q: 'Read-your-writes means…', options: ['A user sees their own changes immediately', 'Everyone sees every change instantly', 'Writes are cached forever', 'Reads are disabled'], answer: 0, explain: 'Others may still see the cached version briefly.' }
    ],
    project: {
      id: 'inv-project',
      kind: 'decision',
      title: 'Freshness rules for a marketplace',
      instructions: '<p>A marketplace caches listing pages (title, photos, price, stock) in a distributed cache with cache-aside. Sellers complain their edits take minutes to show; buyers sometimes reach checkout with a price that changed. Write the freshness rules.</p>',
      prompts: [
        { label: 'What happens when a seller edits a listing', rows: 3 },
        { label: 'What the seller sees right after editing', rows: 2 },
        { label: 'How checkout avoids stale prices', rows: 2 },
        { label: 'Safety nets', rows: 2 }
      ],
      checklist: [
        'Edits trigger invalidation (or a version bump), ideally from the database change log.',
        'The seller gets read-your-writes for their own listings.',
        'Checkout confirms price and stock against the source of truth.',
        'Every cached listing has a TTL.'
      ],
      model: `<ul>
        <li><b>On edit:</b> the listing service writes the database; a CDC consumer deletes <code>listing:{id}</code> from the cache (and purges the CDN page).</li>
        <li><b>Seller view:</b> for 30 s after an edit, the seller's own requests bypass the cache for that listing.</li>
        <li><b>Checkout:</b> re-reads price and stock from the database and shows "the price changed" if it differs.</li>
        <li><b>Safety nets:</b> 5-minute TTL on listings; versioned sets so a slow reader cannot reinsert an older version.</li>
      </ul>`,
      hint: 'Separate "what everyone sees" from "what the editor sees" and "what the purchase uses".'
    }
  });
})();
