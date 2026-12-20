(function () {
  window.LESSONS.push({
    id: 'web-and-app-security',
    title: 'Web and App Security Basics',
    summary: 'A light first look at how websites and apps get attacked and defended: never trust the client, injection (SQL and XSS) and why escaping fixes it, cross-site request forgery and SameSite cookies, firewalls, and keeping secrets out of code. Enough to recognise the ideas; deeper coverage comes in later courses.',
    sections: [
      {
        heading: 'Never trust the client',
        html: `
          <p>Everything that runs in the browser (Chapter 14) is under the user\'s control. Anyone can open DevTools, edit the page, change a hidden form field, or send requests with a script. So:</p>
          <ul>
            <li>Checks in the browser (like "price must be positive") are for <b>convenience</b>. The <b>server</b> must check everything again.</li>
            <li>Never decide prices, permissions or scores on the client and trust what it sends back.</li>
            <li>Hiding a button does not stop someone calling the URL behind it. The server must check that this user is allowed.</li>
          </ul>
          <p>A shop that took the price from the browser would let anyone buy a laptop for £1 by editing one number.</p>`
      },
      {
        heading: 'Injection: when data becomes code',
        html: `
          <p>Many attacks work by sneaking <b>code</b> into a place meant for <b>data</b>.</p>
          <ul>
            <li><b>SQL injection</b>: a site builds a database query by gluing text together, such as <code>"SELECT * FROM users WHERE name = '" + input + "'"</code>. Typing <code>' OR '1'='1</code> as your name changes the query\'s meaning and can return every user. The fix is <b>parameterised queries</b>, where the input is passed separately and never treated as SQL. (Databases get their own course.)</li>
            <li><b>Cross-site scripting (XSS)</b>: a site shows user text as HTML. A comment like <code>&lt;script&gt;steal(document.cookie)&lt;/script&gt;</code> then runs in every visitor\'s browser. The fix is <b>escaping</b>: turning <code>&lt;</code> into <code>&amp;lt;</code> so the browser shows the characters instead of running them, plus HttpOnly cookies (Chapter 14) and a Content Security Policy.</li>
          </ul>
          <p>The same rule covers both: keep data and code apart, and let a tested library do the separating.</p>`
      },
      {
        heading: 'Forged requests and SameSite cookies',
        html: `
          <p>Your browser sends a site\'s cookies with every request to it, even a request triggered by some <i>other</i> page. In <b>cross-site request forgery (CSRF)</b>, a malicious page contains a hidden form that posts to <code>bank.example/transfer</code>; your browser helpfully attaches your bank login cookie.</p>
          <ul>
            <li><b>SameSite</b> cookies (Chapter 14) tell the browser not to send the cookie on requests started by other sites. Modern browsers default to <code>Lax</code>, which blocks most CSRF.</li>
            <li>Sites also add a secret <b>CSRF token</b> to each form, which the attacker\'s page cannot know.</li>
            <li>Changes should never happen on a plain GET link.</li>
          </ul>`
      },
      {
        heading: 'Firewalls and exposed services',
        html: `
          <p>A <b>firewall</b> decides which network connections are allowed, by port, address and program. Your home router\'s NAT (Chapter 15) already blocks unsolicited incoming connections; Windows and macOS have their own firewalls too.</p>
          <ul>
            <li>Rules are checked <b>in order</b>, and the first match wins. A good default is <b>deny everything</b> incoming, then allow only what is needed.</li>
            <li>Every open port is attack surface (Lesson 1). A database or remote desktop open to the whole internet gets scanned and attacked within minutes.</li>
            <li>Turning on "port forwarding" or UPnP on your router punches holes on purpose; use it only when you know why.</li>
          </ul>`
      },
      {
        heading: 'Secrets, logs and dependencies',
        html: `
          <ul>
            <li><b>Keep secrets out of code.</b> API keys and passwords committed to a public repository are found by bots within minutes. Use environment variables or a secrets manager, and rotate any key that leaks.</li>
            <li><b>Do not log secrets</b> or full card numbers. Logs get copied, shared and kept for years.</li>
            <li><b>Dependencies are code too.</b> A typical app pulls in hundreds of packages; one compromised package can affect everyone using it. Keep them updated and use tools that warn about known vulnerabilities.</li>
            <li><b>Show friendly error messages</b>, not stack traces that reveal file paths and versions.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Validating only in the browser and trusting what it sends.',
      'Building SQL or HTML by gluing user input into strings.',
      'Hiding a button and assuming nobody can reach the action.',
      'Committing API keys to a repository.',
      'Opening ports to the whole internet "just for testing".'
    ],
    recap: [
      'The client is under the user\'s control: the server must check everything.',
      'Injection mixes data into code; parameterised queries and escaping keep them apart.',
      'CSRF abuses automatic cookies; SameSite and CSRF tokens stop it.',
      'Firewalls: deny by default, allow only what is needed, first match wins.',
      'Keep secrets out of code and logs; keep dependencies updated.'
    ],
    exercises: [
      {
        id: 'websec-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Name the attack',
        instructions: '<p>Which attack is each?</p>',
        buckets: ['XSS', 'SQL injection', 'CSRF', 'Trusting the client'],
        items: [
          { text: 'A forum comment contains a script that runs for every reader', bucket: 'XSS', why: 'User text shown as HTML.' },
          { text: 'Typing \' OR \'1\'=\'1 into a login box logs you in', bucket: 'SQL injection', why: 'Input changed the query.' },
          { text: 'A cat-video page silently posts a password change to your email provider', bucket: 'CSRF', why: 'Your cookies were sent with a forged request.' },
          { text: 'Editing a hidden "price" field in DevTools buys a TV for £1', bucket: 'Trusting the client', why: 'The server took the browser\'s word.' },
          { text: 'A search page shows "Results for: <img onerror=…>" and runs code', bucket: 'XSS', why: 'Search term echoed as HTML.' },
          { text: 'Changing ?user=41 to ?user=42 shows someone else\'s invoices', bucket: 'Trusting the client', why: 'No server-side permission check.' }
        ],
        hint: 'Script in HTML, input in a query, forged cross-site request, or missing server check?'
      },
      {
        id: 'websec-code',
        title: 'Escape it',
        instructions: `<p>Write <code>escapeHtml(text)</code> that replaces <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code> and <code>'</code> with <code>&amp;amp;</code>, <code>&amp;lt;</code>, <code>&amp;gt;</code>, <code>&amp;quot;</code> and <code>&amp;#39;</code>. Replace <code>&amp;</code> first (why?). Then write <code>renderComment(name, text)</code> returning <code>'&lt;p&gt;&lt;b&gt;' + name + '&lt;/b&gt;: ' + text + '&lt;/p&gt;'</code> with both parts escaped.</p>`,
        starter: `function escapeHtml(text) {
}

function renderComment(name, text) {
}

console.log(renderComment('Mallory', '<script>alert(1)</script>'));`,
        solution: `function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderComment(name, text) {
  return '<p><b>' + escapeHtml(name) + '</b>: ' + escapeHtml(text) + '</p>';
}

console.log(renderComment('Mallory', '<script>alert(1)</script>'));`,
        tests: `
          test('script', () => assertEqual(escapeHtml('<script>'), '&lt;script&gt;'));
          test('amp first', () => assertEqual(escapeHtml('a & <b>'), 'a &amp; &lt;b&gt;'));
          test('quotes', () => assertEqual(escapeHtml('"hi" it\\'s'), '&quot;hi&quot; it&#39;s'));
          test('comment', () => assertEqual(renderComment('<i>Eve</i>', 'x<y'), '<p><b>&lt;i&gt;Eve&lt;/i&gt;</b>: x&lt;y</p>'));
          test('plain', () => assertEqual(escapeHtml('hello'), 'hello'));
        `,
        hint: 'Chain .replace calls with /g; doing & last would double-escape the others.'
      },
      {
        id: 'websec-fw',
        title: 'A tiny firewall',
        instructions: `<p>Rules are <code>{ action: 'allow'|'deny', port, from }</code> where <code>port</code> is a number or <code>'*'</code> and <code>from</code> is <code>'lan'</code>, <code>'internet'</code> or <code>'*'</code>. Write <code>decide(rules, packet)</code> for a packet <code>{ port, from }</code>: return the action of the <b>first</b> matching rule, or <code>'deny'</code> if none match.</p>`,
        starter: `function decide(rules, packet) {
}

const rules = [
  { action: 'allow', port: 443, from: '*' },
  { action: 'allow', port: 22, from: 'lan' },
  { action: 'deny', port: '*', from: '*' }
];
console.log(decide(rules, { port: 22, from: 'internet' }));`,
        solution: `function decide(rules, packet) {
  for (const r of rules) {
    const portOk = r.port === '*' || r.port === packet.port;
    const fromOk = r.from === '*' || r.from === packet.from;
    if (portOk && fromOk) return r.action;
  }
  return 'deny';
}

const rules = [
  { action: 'allow', port: 443, from: '*' },
  { action: 'allow', port: 22, from: 'lan' },
  { action: 'deny', port: '*', from: '*' }
];
console.log(decide(rules, { port: 22, from: 'internet' }));`,
        tests: `
          const r = [{ action: 'allow', port: 443, from: '*' }, { action: 'allow', port: 22, from: 'lan' }, { action: 'deny', port: '*', from: '*' }];
          test('https', () => assertEqual(decide(r, { port: 443, from: 'internet' }), 'allow'));
          test('ssh lan', () => assertEqual(decide(r, { port: 22, from: 'lan' }), 'allow'));
          test('ssh internet', () => assertEqual(decide(r, { port: 22, from: 'internet' }), 'deny'));
          test('order matters', () => assertEqual(decide([{ action: 'deny', port: '*', from: '*' }, ...r], { port: 443, from: 'lan' }), 'deny'));
          test('default deny', () => assertEqual(decide([], { port: 80, from: 'lan' }), 'deny'));
        `,
        hint: 'Loop in order; a rule matches when each field equals or is \'*\'.'
      }
    ],
    quiz: [
      { q: 'Why must the server re-check form data the browser already validated?', options: ['Browsers are slow', 'Anyone can bypass or edit the browser\'s checks', 'To save bandwidth', 'It does not need to'], answer: 1, explain: 'Never trust the client.' },
      { q: 'The main fix for SQL injection is…', options: ['Longer passwords', 'Parameterised queries', 'HTTPS', 'Bigger servers'], answer: 1, explain: 'Input is passed separately, never as SQL.' },
      { q: 'Escaping &lt; as &amp;lt; prevents…', options: ['CSRF', 'XSS', 'DDoS', 'Phishing'], answer: 1, explain: 'The browser shows the text instead of running it.' },
      { q: 'SameSite cookies mainly defend against…', options: ['CSRF', 'SQL injection', 'Ransomware', 'Brute force'], answer: 0, explain: 'The cookie is not sent on cross-site requests.' },
      { q: 'A good default firewall policy for incoming connections is…', options: ['Allow all', 'Deny all, then allow only what is needed', 'Allow the internet, deny the LAN', 'Random'], answer: 1, explain: 'Small attack surface.' },
      { q: 'You accidentally pushed an API key to a public repo. Best action?', options: ['Delete the commit and hope', 'Revoke/rotate the key immediately', 'Make the repo bigger', 'Nothing'], answer: 1, explain: 'Bots find leaked keys within minutes; deleting does not un-leak it.' }
    ],
    project: {
      id: 'websec-project',
      kind: 'decision',
      title: 'Review a sign-up page',
      instructions: '<p>A friend built a small sign-up site. It checks the email format only in JavaScript, builds its SQL by string concatenation, shows the username back as raw HTML on the welcome page, keeps the database password in <code>app.js</code> on GitHub, and has the database port open to the internet. Write a short, kind security review.</p>',
      prompts: [
        { label: 'Problems found, most serious first', rows: 5 },
        { label: 'Fix for each', rows: 5 },
        { label: 'One habit to adopt going forward', rows: 2 }
      ],
      checklist: [
        'Leaked database password: rotate it and move it to an environment variable',
        'Database port open: close it with the firewall',
        'SQL concatenation: use parameterised queries',
        'Raw HTML username: escape output',
        'Client-only validation: validate on the server too'
      ],
      model: '<p><b>1. Password on GitHub</b> (anyone can log in): rotate it now, store it in an environment variable, scan history. <b>2. Database open to the internet</b>: firewall it so only the app server can connect. <b>3. SQL concatenation</b>: switch to parameterised queries. <b>4. Username as raw HTML</b>: escape all output (or use a framework that does). <b>5. Client-only checks</b>: repeat validation on the server.</p><p><b>Habit:</b> treat every input as hostile and every secret as something that must never be in code.</p>',
      hint: 'Rank by how easily an attacker could exploit each problem.'
    }
  });
})();
