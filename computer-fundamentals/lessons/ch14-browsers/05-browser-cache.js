(function () {
  window.LESSONS.push({
    id: 'browser-cache',
    title: 'The Browser Cache',
    summary: 'How browsers avoid downloading the same files again: the HTTP cache, Cache-Control and max-age, ETags and 304 Not Modified, cache busting with versioned file names, normal versus hard reload, and service workers that make pages work offline.',
    sections: [
      {
        heading: 'Why cache?',
        html: `
          <p>A typical page loads dozens of files (Lesson 1): logo, fonts, style sheets, scripts. Most of them are the same on every visit. Downloading them again wastes time, battery and data.</p>
          <p>So the browser keeps copies in its <b>HTTP cache</b> on disk (and a small memory cache for the current session), exactly the caching idea from Chapters 4 and 6: keep recently used things close so the next access is fast. A file served from the cache appears in the Network panel (Lesson 2) as "(disk cache)" or "(memory cache)" and takes a millisecond instead of hundreds.</p>
          <p>The hard part, as with every cache, is knowing when a saved copy is <b>stale</b>.</p>`
      },
      {
        heading: 'Cache-Control: how long is it fresh?',
        html: `
          <p>The server tells the browser how to cache each response with the <code>Cache-Control</code> header:</p>
          <table class="tbl">
            <tr><th>Header</th><th>Meaning</th></tr>
            <tr><td><code>max-age=31536000</code></td><td>Fresh for a year: use the saved copy without asking.</td></tr>
            <tr><td><code>max-age=0, must-revalidate</code> or <code>no-cache</code></td><td>Keep a copy, but check with the server before every use.</td></tr>
            <tr><td><code>no-store</code></td><td>Never save it (bank statements, private data).</td></tr>
            <tr><td><code>private</code> / <code>public</code></td><td>Only this browser may cache it / shared caches (CDNs) may too.</td></tr>
          </table>
          <p>While a copy is <b>fresh</b>, the browser does not even send a request. Once it is <b>stale</b>, it must check.</p>`
      },
      {
        heading: 'Checking: ETags and 304',
        html: `
          <p>Checking does not mean downloading again. With the file, the server sends a fingerprint called an <b>ETag</b> (or a <code>Last-Modified</code> date). When the copy is stale, the browser asks:</p>
          <pre><code>GET /style.css
If-None-Match: "a1b2c3"</code></pre>
          <p>If the file has not changed, the server replies <b>304 Not Modified</b> with no body, and the browser reuses its copy and marks it fresh again. Only if it changed does the server send a 200 with the new file and a new ETag.</p>
          <p>A 304 still costs a round trip to the server, but saves the download. For small files on slow networks, that round trip is most of the time, which is why long <code>max-age</code> values matter.</p>`
      },
      {
        heading: 'Cache busting and reloads',
        html: `
          <p>Long caching creates a problem: if <code>app.js</code> is cached for a year, how do users get the new version tomorrow? The standard answer is <b>cache busting</b>: put a version or content fingerprint in the file name or address.</p>
          <pre><code>&lt;script src="app.3f9c2a.js"&gt;&lt;/script&gt;      (build tools add a fingerprint)
&lt;script src="app.js?v=1734650000"&gt;&lt;/script&gt;  (or a version stamp)</code></pre>
          <p>A changed file gets a new name, so the browser treats it as a brand new file. The HTML page itself is served with a short or no-cache lifetime so it always points at the newest names. (The 3D library on this site loads its scripts with a <code>?v=</code> stamp for exactly this reason.)</p>
          <table class="tbl">
            <tr><th>Action</th><th>What the browser does</th></tr>
            <tr><td>Normal reload (<kbd>F5</kbd>, <kbd>⌘</kbd><kbd>R</kbd>)</td><td>Revalidates the page; fresh files may still come from cache</td></tr>
            <tr><td>Hard reload (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>, <kbd>⌘</kbd><kbd>⇧</kbd><kbd>R</kbd>)</td><td>Ignores the cache and downloads everything</td></tr>
            <tr><td>DevTools "Disable cache"</td><td>No caching while DevTools is open</td></tr>
            <tr><td>Clear browsing data → cached files</td><td>Empties the cache (keeps cookies and storage unless ticked)</td></tr>
          </table>`
      },
      {
        heading: 'Service workers and offline pages',
        html: `
          <p>A <b>service worker</b> is a script a site installs that sits between the page and the network, like a programmable proxy. It runs on its own thread, keeps working after the tab closes, and can answer requests itself from <b>Cache Storage</b> (seen in DevTools → Application).</p>
          <ul>
            <li><b>Cache first</b>: answer from the saved copy at once, fall back to the network. Fast, and works offline.</li>
            <li><b>Network first</b>: try the network, fall back to the cache when offline. Fresher.</li>
            <li><b>Stale while revalidate</b>: answer from cache now, fetch an update in the background for next time.</li>
          </ul>
          <p>Service workers are what let installable web apps (<b>PWAs</b>) open with no connection. They also explain a classic puzzle: "I deployed a fix but users still see the old site" can be an old service worker still serving its cache until it updates.</p>`
      }
    ],
    mistakes: [
      'Caching app.js for a year without changing its name when it changes.',
      'Giving the HTML page itself a long max-age, so users never see new versions.',
      'Using no-store everywhere and making every visit slow.',
      'Testing a fix with a normal reload and seeing the old cached file.',
      'Forgetting that a service worker can keep serving an old version.'
    ],
    recap: [
      'The HTTP cache keeps downloaded files so repeat visits are fast.',
      'Cache-Control max-age sets freshness; no-cache means check first; no-store means never keep.',
      'Stale copies are revalidated with ETags; 304 Not Modified means reuse the copy.',
      'Cache busting gives changed files new names; hard reload ignores the cache.',
      'Service workers can answer requests from Cache Storage, enabling offline apps.'
    ],
    exercises: [
      {
        id: 'bcache-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick the caching rule',
        instructions: '<p>Choose the Cache-Control for each response.</p>',
        buckets: ['max-age=31536000', 'no-cache', 'no-store'],
        items: [
          { text: 'app.3f9c2a.js, a fingerprinted script', bucket: 'max-age=31536000', why: 'A new version gets a new name.' },
          { text: 'index.html, the page that lists the script names', bucket: 'no-cache', why: 'Always check, so it points at the newest files.' },
          { text: 'A bank statement page', bucket: 'no-store', why: 'Private: never save it to disk.' },
          { text: 'logo.8a1d.png', bucket: 'max-age=31536000', why: 'Fingerprinted, never changes.' },
          { text: 'A news front page that changes every few minutes', bucket: 'no-cache', why: 'Reuse only after checking.' }
        ],
        hint: 'Does the name change when the content does? Is it private?'
      },
      {
        id: 'bcache-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The fix nobody sees',
        instructions: '<p>Raj fixed a bug in <code>main.js</code> and deployed it. He still sees the old behaviour after pressing F5. The file is served with <code>max-age=86400</code> and the same name. What is going on?</p>',
        options: [
          { text: 'The browser is using its cached copy, still fresh for a day; a hard reload or a new file name fixes it', why: 'Correct. Fresh copies are used without asking the server.' },
          { text: 'The server is broken', why: 'The server is never asked while the copy is fresh.' },
          { text: 'JavaScript cannot be updated', why: 'It can, with cache busting.' },
          { text: 'The DNS is wrong', why: 'DNS finds the server; this is caching.' }
        ],
        answer: 0,
        hint: 'What does max-age=86400 promise?'
      },
      {
        id: 'bcache-code',
        title: 'Fresh, revalidate or fetch?',
        instructions: `<p>Write <code>decide(entry, now, serverEtag)</code>. <code>entry</code> is the cached copy <code>{ savedAt, maxAge, etag }</code> (times in seconds) or <code>null</code>. Return <code>'fetch 200'</code> if there is no entry, <code>'cache'</code> if <code>now - savedAt &lt; maxAge</code>, otherwise revalidate: <code>'304 reuse'</code> if the server\'s current ETag equals the entry\'s, else <code>'200 new copy'</code>.</p>`,
        starter: `function decide(entry, now, serverEtag) {
}

console.log(decide({ savedAt: 0, maxAge: 60, etag: 'a1' }, 30, 'a1'));
console.log(decide({ savedAt: 0, maxAge: 60, etag: 'a1' }, 90, 'a1'));`,
        solution: `function decide(entry, now, serverEtag) {
  if (!entry) return 'fetch 200';
  if (now - entry.savedAt < entry.maxAge) return 'cache';
  return entry.etag === serverEtag ? '304 reuse' : '200 new copy';
}

console.log(decide({ savedAt: 0, maxAge: 60, etag: 'a1' }, 30, 'a1'));
console.log(decide({ savedAt: 0, maxAge: 60, etag: 'a1' }, 90, 'a1'));`,
        tests: `
          const e = { savedAt: 0, maxAge: 60, etag: 'a1' };
          test('none', () => assertEqual(decide(null, 5, 'a1'), 'fetch 200'));
          test('fresh', () => assertEqual(decide(e, 30, 'zz'), 'cache'));
          test('304', () => assertEqual(decide(e, 90, 'a1'), '304 reuse'));
          test('changed', () => assertEqual(decide(e, 90, 'b2'), '200 new copy'));
          test('no-cache', () => assertEqual(decide({ savedAt: 0, maxAge: 0, etag: 'a1' }, 0, 'a1'), '304 reuse'));
        `,
        hint: 'No copy, fresh copy, then stale: compare the ETags.'
      }
    ],
    quiz: [
      { q: 'While a cached file is still fresh, the browser…', options: ['Downloads it again', 'Uses the saved copy without asking the server', 'Sends a 404', 'Deletes it'], answer: 1, explain: 'That is why long max-age values are fast.' },
      { q: '304 Not Modified means…', options: ['The file is missing', 'Your saved copy is still right: reuse it', 'Server error', 'Moved to a new address'], answer: 1, explain: 'No body is sent, saving the download.' },
      { q: 'Cache-Control: no-store means…', options: ['Cache for a year', 'Never save this response', 'Check before each use', 'Only CDNs may cache'], answer: 1, explain: 'For private data.' },
      { q: 'Why do build tools rename app.js to app.3f9c2a.js?', options: ['To hide the code', 'So a new version gets a new name and bypasses old cached copies', 'To compress it', 'For SEO'], answer: 1, explain: 'Cache busting.' },
      { q: 'A hard reload…', options: ['Restarts the computer', 'Ignores the cache and downloads everything', 'Clears cookies', 'Only reloads images'], answer: 1, explain: 'Ctrl+Shift+R or Cmd+Shift+R.' },
      { q: 'A service worker can make a site work offline by…', options: ['Storing the whole internet', 'Answering requests from its own Cache Storage', 'Using cookies', 'Turning off Wi-Fi'], answer: 1, explain: 'A programmable proxy inside the browser.' }
    ],
    project: {
      id: 'bcache-project',
      title: 'Simulate a week of visits',
      instructions: `<p>A page has files <code>{ name, kb, maxAge }</code> (maxAge in seconds). Each visit, a file with no cached copy or a stale copy is downloaded in full and cached at that time; a fresh copy costs nothing. (Assume files never change, and ignore revalidation.) Write <code>totalKb(files, visits)</code> where <code>visits</code> is a list of visit times in seconds, returning the total kilobytes downloaded.</p>`,
      starter: `function totalKb(files, visits) {
}

const files = [
  { name: 'index.html', kb: 20, maxAge: 0 },
  { name: 'app.3f9c.js', kb: 300, maxAge: 31536000 },
  { name: 'news.json', kb: 50, maxAge: 3600 }
];
console.log(totalKb(files, [0, 600, 7200]));`,
      solution: `function totalKb(files, visits) {
  const savedAt = {};
  let total = 0;
  for (const t of visits) {
    for (const f of files) {
      const s = savedAt[f.name];
      if (s === undefined || t - s >= f.maxAge) { total += f.kb; savedAt[f.name] = t; }
    }
  }
  return total;
}

const files = [
  { name: 'index.html', kb: 20, maxAge: 0 },
  { name: 'app.3f9c.js', kb: 300, maxAge: 31536000 },
  { name: 'news.json', kb: 50, maxAge: 3600 }
];
console.log(totalKb(files, [0, 600, 7200]));`,
      tests: `
        const files = [{ name: 'index.html', kb: 20, maxAge: 0 }, { name: 'app.3f9c.js', kb: 300, maxAge: 31536000 }, { name: 'news.json', kb: 50, maxAge: 3600 }];
        test('three visits', () => assertEqual(totalKb(files, [0, 600, 7200]), 460));
        test('one visit', () => assertEqual(totalKb(files, [0]), 370));
        test('no caching', () => assertEqual(totalKb([{ name: 'a', kb: 10, maxAge: 0 }], [0, 1, 2]), 30));
        test('no visits', () => assertEqual(totalKb(files, []), 0));
      `,
      hint: 'Remember when each file was last downloaded; download again only if it is missing or stale.'
    }
  });
})();
