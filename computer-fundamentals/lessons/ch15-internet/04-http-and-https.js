(function () {
  window.LESSONS.push({
    id: 'http-and-https',
    title: 'HTTP and HTTPS',
    summary: 'The language of the web: a URL taken apart, HTTP requests and responses, methods such as GET and POST, status codes, headers, and how HTTPS uses TLS encryption and certificates to keep traffic private and prove which site you are talking to.',
    sections: [
      {
        heading: 'A URL, piece by piece',
        html: `
          <pre><code>https://shop.example.com:443/teas/green?sort=price&amp;page=2#reviews
└─┬─┘   └──────┬───────┘ └┬┘└────┬────┘ └───────┬───────┘ └──┬──┘
scheme       host       port   path          query         fragment</code></pre>
          <ul>
            <li><b>Scheme</b>: which protocol, here https.</li>
            <li><b>Host</b>: which server, looked up with DNS (Lesson 2).</li>
            <li><b>Port</b>: usually left out, because 443 is the default for https (Lesson 3).</li>
            <li><b>Path</b>: which resource on that server.</li>
            <li><b>Query</b>: extra settings after <code>?</code>, as <code>name=value</code> pairs joined by <code>&amp;</code>.</li>
            <li><b>Fragment</b>: after <code>#</code>, a place within the page. It is never sent to the server.</li>
          </ul>`
      },
      {
        heading: 'Requests and responses',
        html: `
          <p>HTTP is a simple, text-based conversation: the browser sends a <b>request</b>, the server sends back a <b>response</b>. (Chapter 14 showed what the browser then does with it.)</p>
          <pre><code>GET /teas/green?sort=price HTTP/1.1      ← method, path, version
Host: shop.example.com                   ← headers
Accept-Language: en-GB
Cookie: session=8f3a91c2

HTTP/1.1 200 OK                          ← status
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=60

&lt;!DOCTYPE html&gt;…                         ← body</code></pre>
          <table class="tbl">
            <tr><th>Method</th><th>Means</th></tr>
            <tr><td><code>GET</code></td><td>Fetch something. Should never change anything on the server.</td></tr>
            <tr><td><code>POST</code></td><td>Send data to create or do something (submit a form, place an order).</td></tr>
            <tr><td><code>PUT</code> / <code>PATCH</code></td><td>Replace / change something.</td></tr>
            <tr><td><code>DELETE</code></td><td>Remove something.</td></tr>
          </table>`
      },
      {
        heading: 'Status codes',
        html: `
          <p>The three-digit status tells you how it went. The first digit is the family:</p>
          <table class="tbl">
            <tr><th>Family</th><th>Meaning</th><th>Common ones</th></tr>
            <tr><td>2xx</td><td>Success</td><td>200 OK, 201 Created, 204 No Content</td></tr>
            <tr><td>3xx</td><td>Go elsewhere / use your copy</td><td>301 Moved Permanently, 302 Found, 304 Not Modified (Chapter 14)</td></tr>
            <tr><td>4xx</td><td>You (the client) got something wrong</td><td>400 Bad Request, 401 Unauthorized (log in), 403 Forbidden, 404 Not Found, 429 Too Many Requests</td></tr>
            <tr><td>5xx</td><td>The server failed</td><td>500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable</td></tr>
          </table>
          <p>A handy rule when something breaks: <b>4xx, check what you sent; 5xx, it is not your fault</b>, try again later.</p>`
      },
      {
        heading: 'HTTPS: private and proven',
        html: `
          <p>Plain HTTP travels as readable text: anyone on the path (a café\'s Wi-Fi, a compromised router) could read or change it. <b>HTTPS</b> is HTTP inside <b>TLS</b>, which gives three things:</p>
          <ul>
            <li><b>Privacy</b>: everything is encrypted. An eavesdropper sees which site you visit, but not the pages, passwords or cookies.</li>
            <li><b>Integrity</b>: any change in transit is detected.</li>
            <li><b>Authenticity</b>: the server proves it really is <code>shop.example.com</code> with a <b>certificate</b>, signed by a <b>certificate authority</b> (CA) that your browser or OS already trusts.</li>
          </ul>
          <p>When the TLS connection starts, the browser checks that the certificate is for this exact name, has not expired, and was signed by a trusted CA. If not, you get a full-page warning: take it seriously. The padlock means "this connection is encrypted to the site named in the address bar", <b>not</b> "this site is honest". Scam sites have padlocks too (Chapter 16).</p>
          <p>Today almost all web traffic is HTTPS, and free certificate authorities such as Let\'s Encrypt made that possible.</p>`
      }
    ],
    mistakes: [
      'Reading the padlock as "this site is safe and trustworthy" rather than "this connection is encrypted".',
      'Clicking through certificate warnings.',
      'Using GET for actions that change data, such as deleting an item.',
      'Blaming the server for a 404 caused by a typo in the address.',
      'Putting secrets in URL query strings, where they end up in logs and history.'
    ],
    recap: [
      'A URL has scheme, host, port, path, query and fragment.',
      'HTTP is request (method, path, headers, body) and response (status, headers, body).',
      'GET fetches, POST sends; status families 2xx ok, 3xx redirect, 4xx client error, 5xx server error.',
      'HTTPS = HTTP over TLS: encrypted, tamper-evident, and authenticated by a certificate.',
      'The padlock proves the connection, not the honesty of the site.'
    ],
    exercises: [
      {
        id: 'http-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which status family?',
        instructions: '<p>Which status family would each situation most likely produce?</p>',
        buckets: ['2xx', '3xx', '4xx', '5xx'],
        items: [
          { text: 'You mistype a page name', bucket: '4xx', why: '404 Not Found.' },
          { text: 'The page loads normally', bucket: '2xx', why: '200 OK.' },
          { text: 'The site moved from http to https and sends you on', bucket: '3xx', why: '301 Moved Permanently.' },
          { text: 'The server\'s database crashed', bucket: '5xx', why: '500 or 503.' },
          { text: 'You open an admin page without being allowed', bucket: '4xx', why: '403 Forbidden.' },
          { text: 'Your cached copy is still current', bucket: '3xx', why: '304 Not Modified.' }
        ],
        hint: 'Success, redirect, your mistake, or theirs?'
      },
      {
        id: 'http-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The padlock',
        instructions: '<p>An email links to <code>https://paypa1-secure-login.com</code>. The page shows a padlock and looks exactly like PayPal. What does the padlock tell you?</p>',
        options: [
          { text: 'Only that your connection to paypa1-secure-login.com is encrypted; it says nothing about who runs it', why: 'Correct. Look at the name: it is not paypal.com. This is phishing (Chapter 16).' },
          { text: 'That it is the real PayPal', why: 'Anyone can get a certificate for a name they own.' },
          { text: 'That the site has been checked for scams', why: 'Certificates do not check honesty.' },
          { text: 'Nothing at all', why: 'It does prove the connection is encrypted to that name.' }
        ],
        answer: 0,
        hint: 'Read the host name carefully.'
      },
      {
        id: 'http-code',
        title: 'Take a URL apart',
        instructions: `<p>Write <code>parseUrl(url)</code> returning <code>{ scheme, host, port, path, query, fragment }</code>. <code>port</code> is a number, defaulting to 443 for https and 80 for http. <code>path</code> defaults to <code>'/'</code>. <code>query</code> is an object of name/value strings (empty if none). <code>fragment</code> is the text after <code>#</code>, or <code>''</code>. Do it with string methods, not the <code>URL</code> class.</p>`,
        starter: `function parseUrl(url) {
}

console.log(parseUrl('https://shop.example.com/teas/green?sort=price&page=2#reviews'));`,
        solution: `function parseUrl(url) {
  let rest = url, fragment = '', queryText = '';
  const hash = rest.indexOf('#');
  if (hash >= 0) { fragment = rest.slice(hash + 1); rest = rest.slice(0, hash); }
  const q = rest.indexOf('?');
  if (q >= 0) { queryText = rest.slice(q + 1); rest = rest.slice(0, q); }
  const sep = rest.indexOf('://');
  const scheme = rest.slice(0, sep).toLowerCase();
  rest = rest.slice(sep + 3);
  const slash = rest.indexOf('/');
  const hostPort = slash >= 0 ? rest.slice(0, slash) : rest;
  const path = slash >= 0 ? rest.slice(slash) : '/';
  const [host, p] = hostPort.split(':');
  const port = p ? Number(p) : scheme === 'https' ? 443 : 80;
  const query = {};
  for (const pair of queryText.split('&')) {
    if (!pair) continue;
    const i = pair.indexOf('=');
    if (i < 0) query[pair] = '';
    else query[pair.slice(0, i)] = pair.slice(i + 1);
  }
  return { scheme, host: host.toLowerCase(), port, path, query, fragment };
}

console.log(parseUrl('https://shop.example.com/teas/green?sort=price&page=2#reviews'));`,
        tests: `
          const u = parseUrl('https://shop.example.com/teas/green?sort=price&page=2#reviews');
          test('scheme and host', () => assertEqual(u.scheme + ' ' + u.host, 'https shop.example.com'));
          test('default port', () => assertEqual(u.port, 443));
          test('path', () => assertEqual(u.path, '/teas/green'));
          test('query', () => assertEqual(u.query.sort + ',' + u.query.page, 'price,2'));
          test('fragment', () => assertEqual(u.fragment, 'reviews'));
          test('bare', () => assertEqual(JSON.stringify(parseUrl('http://a.org:8080')), '{"scheme":"http","host":"a.org","port":8080,"path":"/","query":{},"fragment":""}'));
        `,
        hint: 'Peel off the fragment, then the query, then the scheme, then split host from path.'
      }
    ],
    quiz: [
      { q: 'Which part of a URL is never sent to the server?', options: ['The path', 'The query', 'The fragment after #', 'The host'], answer: 2, explain: 'The browser uses it to jump within the page.' },
      { q: 'Which method should only fetch, never change anything?', options: ['POST', 'GET', 'DELETE', 'PUT'], answer: 1, explain: 'Browsers and caches assume GET is safe to repeat.' },
      { q: 'A 503 status means…', options: ['Page not found', 'The server is unavailable or overloaded right now', 'You must log in', 'Success'], answer: 1, explain: '5xx is the server\'s problem.' },
      { q: 'What does HTTPS add to HTTP?', options: ['Faster images', 'Encryption, tamper detection and proof of the site\'s identity', 'Cookies', 'Compression only'], answer: 1, explain: 'HTTP inside TLS.' },
      { q: 'The padlock in the address bar proves…', options: ['The site is honest', 'The connection is encrypted to the site named in the address bar', 'The site has no viruses', 'The site is a bank'], answer: 1, explain: 'Scam sites can have padlocks too.' }
    ],
    project: {
      id: 'http-project',
      title: 'Explain a status code',
      instructions: `<p>Write <code>explain(status)</code> returning <code>{ family, advice }</code>. <code>family</code> is <code>'success'</code> (200 to 299), <code>'redirect'</code> (300 to 399), <code>'client error'</code> (400 to 499), <code>'server error'</code> (500 to 599) or <code>'invalid'</code>. <code>advice</code> is a specific message for 404 (<code>'Check the address for typos.'</code>), 401 (<code>'Log in and try again.'</code>), 429 (<code>'Slow down and retry later.'</code>) and 304 (<code>'Use your cached copy.'</code>); otherwise a family message: success <code>'All good.'</code>, redirect <code>'Follow the new location.'</code>, client error <code>'Check what you sent.'</code>, server error <code>'Not your fault: try again later.'</code>, invalid <code>'Not an HTTP status.'</code>.</p>`,
      starter: `function explain(status) {
}

console.log(explain(404), explain(503));`,
      solution: `function explain(status) {
  let family = 'invalid';
  if (Number.isInteger(status)) {
    if (status >= 200 && status <= 299) family = 'success';
    else if (status >= 300 && status <= 399) family = 'redirect';
    else if (status >= 400 && status <= 499) family = 'client error';
    else if (status >= 500 && status <= 599) family = 'server error';
  }
  const special = { 404: 'Check the address for typos.', 401: 'Log in and try again.', 429: 'Slow down and retry later.', 304: 'Use your cached copy.' };
  const general = { success: 'All good.', redirect: 'Follow the new location.', 'client error': 'Check what you sent.', 'server error': 'Not your fault: try again later.', invalid: 'Not an HTTP status.' };
  return { family, advice: special[status] || general[family] };
}

console.log(explain(404), explain(503));`,
      tests: `
        test('404', () => assertEqual(explain(404).advice, 'Check the address for typos.'));
        test('503', () => assertEqual(JSON.stringify(explain(503)), '{"family":"server error","advice":"Not your fault: try again later."}'));
        test('201', () => assertEqual(explain(201).family, 'success'));
        test('304', () => assertEqual(explain(304).advice, 'Use your cached copy.'));
        test('403', () => assertEqual(explain(403).advice, 'Check what you sent.'));
        test('999', () => assertEqual(explain(999).family, 'invalid'));
      `,
      hint: 'Work out the family from the range first, then look for a specific message.'
    }
  });
})();
