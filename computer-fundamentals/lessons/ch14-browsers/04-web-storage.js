(function () {
  window.LESSONS.push({
    id: 'web-storage',
    title: 'localStorage, sessionStorage and IndexedDB',
    summary: 'The places a web page can keep data inside your browser: the origin rule that keeps sites apart, localStorage and sessionStorage for small key/value data, IndexedDB for real amounts of structured data, how they compare with cookies, and storage limits and eviction.',
    sections: [
      {
        heading: 'Each site gets its own box: the origin',
        html: `
          <p>Everything a page saves in the browser is filed under its <b>origin</b>: the scheme, host and port together.</p>
          <table class="tbl">
            <tr><th>Address</th><th>Same origin as <code>https://shop.com</code>?</th></tr>
            <tr><td><code>https://shop.com/basket</code></td><td>Yes (only the path differs)</td></tr>
            <tr><td><code>http://shop.com</code></td><td>No (different scheme)</td></tr>
            <tr><td><code>https://www.shop.com</code></td><td>No (different host)</td></tr>
            <tr><td><code>https://shop.com:8080</code></td><td>No (different port)</td></tr>
          </table>
          <p>This <b>same-origin policy</b> is one of the web\'s most important safety rules: a page from one origin cannot read another origin\'s storage, cookies (mostly) or data. It is the browser\'s version of the process isolation in Chapter 10.</p>`
      },
      {
        heading: 'localStorage and sessionStorage',
        html: `
          <p>Both are simple <b>key/value stores of strings</b>, with the same tiny API:</p>
          <pre><code>localStorage.setItem('theme', 'dark');
localStorage.getItem('theme');     // "dark"
localStorage.removeItem('theme');
localStorage.clear();             // everything for this origin</code></pre>
          <table class="tbl">
            <tr><th></th><th>localStorage</th><th>sessionStorage</th></tr>
            <tr><td>Lasts</td><td>Until the site or user deletes it, across restarts</td><td>Until that <b>tab</b> is closed</td></tr>
            <tr><td>Shared between tabs?</td><td>Yes, all tabs of the origin</td><td>No, each tab has its own</td></tr>
            <tr><td>Size</td><td colspan="2">About 5 MB per origin</td></tr>
          </table>
          <p>Values are always strings, so objects are stored with <code>JSON.stringify</code> and read back with <code>JSON.parse</code>. The calls are <b>synchronous</b>: they pause the main thread (Lesson 1), so they suit small data only. sessionStorage is handy for a half-filled form or a wizard step that should not leak into other tabs.</p>`
      },
      {
        heading: 'IndexedDB: a database in the browser',
        html: `
          <p>For more than a few megabytes, or data you need to search, browsers have <b>IndexedDB</b>: a real database of JavaScript objects.</p>
          <ul>
            <li>Data lives in <b>object stores</b> (like tables), each record found by a <b>key</b>, with optional <b>indexes</b> to look things up by other fields (Chapter 7\'s idea of an index, in miniature).</li>
            <li>It stores objects, arrays, dates and binary files (Blobs) directly, no JSON needed.</li>
            <li>It is <b>asynchronous</b>: you ask, and a callback or promise gives the answer later, so the page never freezes.</li>
            <li>Changes happen in <b>transactions</b>: either all of a group of writes succeed or none do.</li>
          </ul>
          <p>Its raw API is famously clumsy, so most apps use a small wrapper library. Offline-first apps (email, notes, maps, music players) keep their data here so they work with no connection. Databases get their own course; here it is enough to know it exists and when to reach for it.</p>`
      },
      {
        heading: 'Choosing where to store',
        html: `
          <table class="tbl">
            <tr><th>Store</th><th>Size</th><th>Sent to the server?</th><th>Good for</th></tr>
            <tr><td>Cookie</td><td>~4 KB each</td><td>Yes, with every request</td><td>Login sessions, things the server must see</td></tr>
            <tr><td>localStorage</td><td>~5 MB</td><td>No</td><td>Settings, small saved state, progress</td></tr>
            <tr><td>sessionStorage</td><td>~5 MB</td><td>No</td><td>Per-tab temporary state</td></tr>
            <tr><td>IndexedDB</td><td>Hundreds of MB or more</td><td>No</td><td>Large or structured data, offline apps, files</td></tr>
            <tr><td>Cache storage</td><td>Large</td><td>No</td><td>Saved responses for offline use (Lesson 5)</td></tr>
          </table>
          <p>Never put secrets such as passwords or login tokens in localStorage: any script running on the page, including a malicious one injected by an attacker, can read it. An HttpOnly cookie (Lesson 3) is safer for sessions.</p>`
      },
      {
        heading: 'Quotas and eviction',
        html: `
          <p>Browsers share a storage budget per origin, often a fraction of free disk space. When the disk gets full, the browser may <b>evict</b> (delete) data from sites you have not visited recently, oldest first. Safari also deletes script-written storage for sites you have not used for seven days.</p>
          <ul>
            <li><code>navigator.storage.estimate()</code> tells a page how much it uses and how much it may use.</li>
            <li><code>navigator.storage.persist()</code> asks the browser to protect the site\'s data from eviction.</li>
            <li>Writing past the limit throws a <code>QuotaExceededError</code>, which careful apps catch.</li>
          </ul>
          <p>Private (incognito) windows start with empty storage and throw it all away when closed. Browser storage is convenient, but it is not a safe place for the only copy of anything important (Lesson 6).</p>`
      }
    ],
    mistakes: [
      'Storing objects in localStorage without JSON.stringify and getting "[object Object]".',
      'Keeping login tokens or passwords in localStorage, where any script can read them.',
      'Expecting sessionStorage data to appear in a new tab.',
      'Putting megabytes of data in localStorage and freezing the page.',
      'Treating browser storage as permanent; it can be cleared or evicted.'
    ],
    recap: [
      'Storage is filed by origin (scheme + host + port); the same-origin policy keeps sites apart.',
      'localStorage: strings, ~5 MB, shared by tabs, survives restarts.',
      'sessionStorage: same API, one tab only, gone when the tab closes.',
      'IndexedDB: asynchronous object database with keys, indexes and transactions.',
      'Quotas apply, data can be evicted, and private windows forget everything.'
    ],
    exercises: [
      {
        id: 'store-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where should it go?',
        instructions: '<p>Pick the best place for each piece of data.</p>',
        buckets: ['Cookie', 'localStorage', 'sessionStorage', 'IndexedDB'],
        items: [
          { text: 'The login session the server must check on every request', bucket: 'Cookie', why: 'Sent automatically; can be HttpOnly.' },
          { text: 'Dark mode on or off', bucket: 'localStorage', why: 'Small, survives restarts.' },
          { text: 'Step 2 of a checkout form, only in this tab', bucket: 'sessionStorage', why: 'Per tab, temporary.' },
          { text: '3,000 emails for reading offline', bucket: 'IndexedDB', why: 'Large and searchable.' },
          { text: 'Which lessons of a course you finished', bucket: 'localStorage', why: 'Small JSON, kept between visits.' },
          { text: 'Photos a user is editing offline', bucket: 'IndexedDB', why: 'Binary files, big.' }
        ],
        hint: 'Size, lifetime, and whether the server needs it.'
      },
      {
        id: 'store-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Same origin?',
        instructions: '<p>A page at <code>https://app.example.com</code> saved settings in localStorage. Which page can read them?</p>',
        options: [
          { text: 'https://app.example.com/settings', why: 'Correct. Same scheme, host and port; only the path differs.' },
          { text: 'https://example.com', why: 'Different host.' },
          { text: 'http://app.example.com', why: 'Different scheme.' },
          { text: 'https://app.example.com:8443', why: 'Different port.' }
        ],
        answer: 0,
        hint: 'Scheme, host and port must all match.'
      },
      {
        id: 'store-code',
        title: 'Same origin check',
        instructions: `<p>Write <code>sameOrigin(a, b)</code> for two absolute URLs. Compare scheme, host (case-insensitive) and port, where a missing port means 443 for https and 80 for http. Do it by hand with string methods (no <code>URL</code> class).</p>`,
        starter: `function sameOrigin(a, b) {
}

console.log(sameOrigin('https://Shop.com/basket', 'https://shop.com:443/'));`,
        solution: `function sameOrigin(a, b) {
  function origin(u) {
    const i = u.indexOf('://');
    const scheme = u.slice(0, i).toLowerCase();
    let rest = u.slice(i + 3);
    const slash = rest.search(/[\\/?#]/);
    if (slash >= 0) rest = rest.slice(0, slash);
    let [host, port] = rest.split(':');
    if (!port) port = scheme === 'https' ? '443' : scheme === 'http' ? '80' : '';
    return scheme + '://' + host.toLowerCase() + ':' + port;
  }
  return origin(a) === origin(b);
}

console.log(sameOrigin('https://Shop.com/basket', 'https://shop.com:443/'));`,
        tests: `
          test('default port', () => assertEqual(sameOrigin('https://Shop.com/basket', 'https://shop.com:443/'), true));
          test('scheme', () => assertEqual(sameOrigin('http://shop.com', 'https://shop.com'), false));
          test('host', () => assertEqual(sameOrigin('https://www.shop.com', 'https://shop.com'), false));
          test('port', () => assertEqual(sameOrigin('https://shop.com:8080/a', 'https://shop.com/b'), false));
          test('query', () => assertEqual(sameOrigin('http://a.org?x=1', 'http://a.org:80/'), true));
        `,
        hint: 'Cut each URL down to scheme, host and port, fill in the default port, then compare.'
      }
    ],
    quiz: [
      { q: 'An origin is made of…', options: ['Just the host', 'Scheme, host and port', 'The full URL including path', 'The IP address only'], answer: 1, explain: 'The path does not matter.' },
      { q: 'What happens to sessionStorage when you close the tab?', options: ['It moves to localStorage', 'It is deleted', 'It is sent to the server', 'Nothing'], answer: 1, explain: 'It lives only as long as the tab.' },
      { q: 'localStorage stores values as…', options: ['Any JavaScript object', 'Strings', 'Images', 'Numbers only'], answer: 1, explain: 'Use JSON.stringify and JSON.parse for objects.' },
      { q: 'Which is best for 200 MB of offline data with searches?', options: ['A cookie', 'localStorage', 'IndexedDB', 'sessionStorage'], answer: 2, explain: 'Asynchronous, large, with indexes.' },
      { q: 'Why not keep a login token in localStorage?', options: ['It is too small', 'Any script on the page, including injected ones, can read it', 'It is sent to every site', 'It expires every minute'], answer: 1, explain: 'An HttpOnly cookie is safer.' },
      { q: 'Data in a private (incognito) window\'s storage…', options: ['Is kept forever', 'Is thrown away when the window closes', 'Is uploaded', 'Is shared with normal windows'], answer: 1, explain: 'Private windows start and end empty.' }
    ],
    project: {
      id: 'store-project',
      title: 'Build localStorage',
      instructions: `<p>Write <code>makeStorage(quotaChars)</code> returning an object that behaves like localStorage: <code>setItem(key, value)</code>, <code>getItem(key)</code> (returns <code>null</code> if missing), <code>removeItem(key)</code>, <code>clear()</code>, <code>key(i)</code> and a <code>length</code> property. Values are converted to strings with <code>String()</code>. The total size (sum of key lengths plus value lengths) may not exceed <code>quotaChars</code>: if a <code>setItem</code> would go over, throw an Error with message <code>'QuotaExceededError'</code> and leave the old data unchanged.</p>`,
      starter: `function makeStorage(quotaChars) {
}

const s = makeStorage(20);
s.setItem('theme', 'dark');
s.setItem('n', 5);
console.log(s.getItem('n'), typeof s.getItem('n'), s.length);`,
      solution: `function makeStorage(quotaChars) {
  const data = new Map();
  function size(m) { let n = 0; for (const [k, v] of m) n += k.length + v.length; return n; }
  return {
    setItem(key, value) {
      key = String(key); value = String(value);
      const next = new Map(data);
      next.set(key, value);
      if (size(next) > quotaChars) throw new Error('QuotaExceededError');
      data.set(key, value);
    },
    getItem(key) { key = String(key); return data.has(key) ? data.get(key) : null; },
    removeItem(key) { data.delete(String(key)); },
    clear() { data.clear(); },
    key(i) { return [...data.keys()][i] ?? null; },
    get length() { return data.size; }
  };
}

const s = makeStorage(20);
s.setItem('theme', 'dark');
s.setItem('n', 5);
console.log(s.getItem('n'), typeof s.getItem('n'), s.length);`,
      tests: `
        test('string values', () => { const s = makeStorage(100); s.setItem('n', 5); assertEqual(s.getItem('n'), '5'); });
        test('missing', () => assertEqual(makeStorage(10).getItem('x'), null));
        test('length and key', () => { const s = makeStorage(100); s.setItem('a', 1); s.setItem('b', 2); assertEqual(s.length + ':' + s.key(1), '2:b'); });
        test('quota', () => { const s = makeStorage(10); s.setItem('ab', 'cd'); assertThrows(() => s.setItem('long', 'value!')); });
        test('unchanged after quota', () => { const s = makeStorage(10); s.setItem('ab', 'cd'); try { s.setItem('ab', 'much too long'); } catch (e) {} assertEqual(s.getItem('ab'), 'cd'); });
        test('replace fits', () => { const s = makeStorage(6); s.setItem('ab', 'cd'); s.setItem('ab', 'wxyz'); assertEqual(s.getItem('ab'), 'wxyz'); });
        test('clear', () => { const s = makeStorage(50); s.setItem('a', 1); s.clear(); assertEqual(s.length, 0); });
      `,
      hint: 'Use a Map; work out the size the store would have after the change before making it.'
    }
  });
})();
