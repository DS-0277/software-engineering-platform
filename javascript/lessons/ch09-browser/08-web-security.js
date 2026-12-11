window.LESSONS.push({
  id: 'web-security',
  title: 'Web Security Basics',
  summary: 'The attacks every front-end developer must know (XSS, CSRF, clickjacking, leaked secrets) and the habits that stop them: escaping, safe DOM APIs, CSP, CORS and careful storage.',
  sections: [
    {
      heading: 'Never trust input',
      html: `
        <p>Anything that comes from outside your code can be hostile: form fields, URL parameters, <code>localStorage</code>, data from an API (which might contain text other users typed), even file names.</p>
        <p>Two rules cover most front-end security:</p>
        <ol>
          <li><b>Treat input as data, never as code or HTML.</b></li>
          <li><b>The server is the real gatekeeper.</b> Anything in the browser can be read and changed by the user, so checks in the browser are for convenience only.</li>
        </ol>`
    },
    {
      heading: 'Cross-site scripting (XSS)',
      html: `
        <p><b>XSS</b> happens when an attacker gets their own JavaScript to run on your page, in your users' browsers. From there it can read the page, act as the user, and steal tokens.</p>
        <p>The classic cause: putting untrusted text into <code>innerHTML</code>. If a "username" is <code>&lt;img src=x onerror="stealCookies()"&gt;</code>, the browser creates that image and runs the handler.</p>
        <p>Defenses:</p>
        <ul>
          <li>Use <code>textContent</code> (or <code>createElement</code> + <code>textContent</code>) for text. It never parses HTML.</li>
          <li>If you must build HTML strings, <b>escape</b> <code>&amp; &lt; &gt; " '</code> first.</li>
          <li>Never pass untrusted strings to <code>eval</code>, <code>new Function</code>, <code>setTimeout("code")</code>, or <code>href="javascript:..."</code>.</li>
          <li>If users may write rich HTML (comments with bold text), run it through a sanitizer library such as DOMPurify.</li>
        </ul>`,
      examples: [
        {
          caption: 'Type <img src=x onerror="alert(1)"> into each box. Only innerHTML runs it.',
          preview: true,
          html: `<input id="name" value='<img src=x onerror="console.log(&quot;XSS ran!&quot;)">' style="width:100%">
<button id="unsafe">Show with innerHTML</button> <button id="safe">Show with textContent</button>
<p id="out"></p>`,
          code: `const out = document.getElementById("out");
const value = () => document.getElementById("name").value;
document.getElementById("unsafe").onclick = () => { out.innerHTML = "Hello, " + value(); };     // dangerous
document.getElementById("safe").onclick = () => { out.textContent = "Hello, " + value(); };     // safe`
        }
      ]
    },
    {
      heading: 'Content Security Policy',
      html: `
        <p>A <b>Content Security Policy</b> (CSP) is a header the server sends that tells the browser which scripts may run. A strict policy such as</p>
        <pre>Content-Security-Policy: script-src 'self'; object-src 'none'</pre>
        <p>blocks inline scripts and event-handler attributes and only allows script files from your own site. Even if an attacker manages to inject HTML, their script will not run. CSP is a <b>second line of defense</b> behind escaping, not a replacement.</p>`
    },
    {
      heading: 'CSRF, CORS and clickjacking',
      html: `
        <p><b>CSRF</b> (cross-site request forgery): a malicious page makes the user's browser send a request to your site, and the browser attaches your site's cookies. Defenses: cookies with <code>SameSite=Lax</code> or <code>Strict</code>, anti-CSRF tokens, and never changing data on <code>GET</code> requests.</p>
        <p><b>CORS</b> (cross-origin resource sharing) is often misunderstood: it is not a protection for your server. The browser's <b>same-origin policy</b> blocks pages from <i>reading</i> responses from other origins; CORS headers are how a server <i>relaxes</i> that for origins it trusts. Never respond with <code>Access-Control-Allow-Origin: *</code> on private data.</p>
        <p><b>Clickjacking</b>: another site shows your page in an invisible frame and tricks users into clicking it. Stop it with the header <code>Content-Security-Policy: frame-ancestors 'self'</code> (or the older <code>X-Frame-Options: DENY</code>).</p>`
    },
    {
      heading: 'Secrets, tokens and dependencies',
      html: `
        <ul>
          <li><b>No secrets in front-end code.</b> API keys in your JavaScript are public: anyone can open dev tools. Keep secret keys on a server and call it from the page.</li>
          <li><b>Tokens</b>: <code>localStorage</code> is readable by any script on the page, so an XSS bug leaks everything in it. Session cookies marked <code>HttpOnly; Secure; SameSite</code> cannot be read by JavaScript at all.</li>
          <li><b>HTTPS everywhere</b>, so nobody on the network can read or change your traffic.</li>
          <li><b>Dependencies</b> are code you run with full trust. Keep them few and up to date (<code>npm audit</code>), and pin versions.</li>
          <li>Links that open in a new tab with <code>target="_blank"</code> should have <code>rel="noopener"</code> (modern browsers do this by default).</li>
        </ul>`,
      tip: 'When you catch yourself writing innerHTML with a variable in it, stop and ask: could this text ever come from a user? If the answer is "maybe", use textContent or escape it.'
    }
  ],
  exercises: [
    {
      id: 'sec-escape',
      title: 'Escape HTML',
      instructions: `<p>Write <code>escapeHtml(text)</code> that replaces <code>&amp;</code> with <code>&amp;amp;</code>, <code>&lt;</code> with <code>&amp;lt;</code>, <code>&gt;</code> with <code>&amp;gt;</code>, <code>"</code> with <code>&amp;quot;</code> and <code>'</code> with <code>&amp;#39;</code>. The ampersand must be replaced <b>first</b> (or in a single pass), otherwise you double-escape.</p>`,
      starter: `function escapeHtml(text) {
  return text;
}`,
      hint: 'const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", \'"\': "&quot;", "\'": "&#39;" }; return text.replace(/[&<>"\']/g, (ch) => map[ch]);',
      solution: `function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}`,
      tests: `
        test('escapes a tag', () => assertEqual(escapeHtml('<img src=x onerror="go()">'), '&lt;img src=x onerror=&quot;go()&quot;&gt;'));
        test('ampersands once', () => assertEqual(escapeHtml('Tom & Jerry &lt;3'), 'Tom &amp; Jerry &amp;lt;3'));
        test('quotes', () => assertEqual(escapeHtml("it's"), 'it&#39;s'));
        test('plain text unchanged', () => assertEqual(escapeHtml('hello'), 'hello'));
      `
    },
    {
      id: 'sec-url',
      title: 'Only safe links',
      instructions: `<p>User profiles can contain a website link. Write <code>safeUrl(input)</code> that returns the URL as a string if it is a valid <code>http:</code> or <code>https:</code> URL, and <code>null</code> otherwise (that blocks <code>javascript:</code> links and garbage). Use <code>new URL(input)</code> inside <code>try/catch</code>.</p>`,
      starter: `function safeUrl(input) {
  return input;
}`,
      hint: 'try { const u = new URL(input); return ["http:", "https:"].includes(u.protocol) ? u.href : null; } catch { return null; }',
      solution: `function safeUrl(input) {
  try {
    const url = new URL(input);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}`,
      tests: `
        test('allows https', () => assertEqual(safeUrl('https://example.com/me'), 'https://example.com/me'));
        test('blocks javascript:', () => { assertEqual(safeUrl('javascript:alert(1)'), null); assertEqual(safeUrl(' JavaScript:alert(1)'), null); });
        test('blocks garbage and data:', () => { assertEqual(safeUrl('not a url'), null); assertEqual(safeUrl('data:text/html,hi'), null); });
      `
    },
    {
      id: 'sec-dom',
      kind: 'dom',
      title: 'Render comments safely',
      instructions: `<p>Write <code>renderComments(list, comments)</code> that adds one <code>&lt;li&gt;</code> per comment to <code>list</code>, containing a <code>&lt;b&gt;</code> with the author and then the text, like <b>Ada</b>: Nice post. Do <b>not</b> use <code>innerHTML</code>: create elements and set <code>textContent</code>, so comments containing HTML show as plain text.</p>`,
      html: `<ul id="comments"></ul>`,
      starter: `function renderComments(list, comments) {
  for (const c of comments) {
    list.innerHTML += "<li><b>" + c.author + "</b>: " + c.text + "</li>";
  }
}

renderComments(document.getElementById("comments"), [
  { author: "Ada", text: "Nice post" },
  { author: "Mallory", text: '<img src=x onerror="window.hacked = true">' }
]);`,
      hint: 'const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = c.author; li.append(b, ": " + c.text); list.append(li);',
      solution: `function renderComments(list, comments) {
  for (const c of comments) {
    const li = document.createElement("li");
    const b = document.createElement("b");
    b.textContent = c.author;
    li.append(b, ": " + c.text);
    list.append(li);
  }
}

renderComments(document.getElementById("comments"), [
  { author: "Ada", text: "Nice post" },
  { author: "Mallory", text: '<img src=x onerror="window.hacked = true">' }
]);`,
      tests: `
        const items = [...doc.querySelectorAll('#comments li')];
        test('two comments', () => assertEqual(items.map((li) => li.textContent), ['Ada: Nice post', 'Mallory: <img src=x onerror="window.hacked = true">']));
        test('author in bold', () => assertEqual(items[0].querySelector('b').textContent, 'Ada'));
        test('no HTML was created from the text', () => assertEqual(doc.querySelectorAll('#comments img').length, 0, 'The comment text was turned into a real <img>.'));
      `
    }
  ],
  mistakes: [
    'Building HTML with innerHTML and user text.',
    'Putting API secrets in front-end JavaScript.',
    'Storing long-lived tokens in localStorage on a page with any XSS risk.',
    'Thinking CORS protects your server, or using Access-Control-Allow-Origin: * on private data.'
  ],
  recap: [
    'All input is untrusted; the server makes the final decisions.',
    'XSS: use textContent, escape HTML, never eval input, sanitize rich HTML; add a CSP as a backstop.',
    'CSRF: SameSite cookies and tokens. Clickjacking: frame-ancestors.',
    'No secrets in the browser; HttpOnly cookies for sessions; HTTPS; keep dependencies few and updated.'
  ],
  project: {
    id: 'sec-project',
    title: 'Project: A tiny safe template function',
    instructions: `<p>Write a <b>tagged template</b> <code>html</code> that escapes every inserted value but keeps the template's own HTML:</p>
      <pre>html\`&lt;p&gt;Hello, \${name}!&lt;/p&gt;\`</pre>
      <p>with <code>name = "&lt;b&gt;Bob&lt;/b&gt;"</code> gives <code>&lt;p&gt;Hello, &amp;lt;b&amp;gt;Bob&amp;lt;/b&amp;gt;!&lt;/p&gt;</code>.</p>
      <ul>
        <li>Escape <code>&amp; &lt; &gt; " '</code> in every value.</li>
        <li>If a value is an <b>array</b>, escape each item and join them with no separator.</li>
        <li>If a value is an object created by <code>trusted(str)</code>, insert <code>str</code> as-is (for HTML you produced yourself). Write <code>trusted</code> too.</li>
        <li><code>null</code> and <code>undefined</code> insert nothing.</li>
      </ul>`,
    starter: `function trusted(str) {

}

function html(strings, ...values) {

}`,
    hint: 'trusted can return { __trusted: str }. In html, build the result by alternating strings[i] and render(values[i]), where render handles null, arrays, trusted objects and everything else (String + escape).',
    solution: `const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (s) => String(s).replace(/[&<>"']/g, (ch) => ESC[ch]);

function trusted(str) {
  return { __trusted: String(str) };
}

function render(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(render).join("");
  if (typeof value === "object" && "__trusted" in value) return value.__trusted;
  return escape(value);
}

function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => { out += render(v) + strings[i + 1]; });
  return out;
}`,
    tests: `
      test('escapes values', () => { const name = '<b>Bob</b>'; assertEqual(html\`<p>Hello, \${name}!</p>\`, '<p>Hello, &lt;b&gt;Bob&lt;/b&gt;!</p>'); });
      test('arrays', () => { const items = ['a<', 'b']; assertEqual(html\`<ul>\${items.map((x) => html\`<li>\${x}</li>\`).map(trusted)}</ul>\`, '<ul><li>a&lt;</li><li>b</li></ul>'); });
      test('trusted and empty values', () => assertEqual(html\`\${trusted('<hr>')}[\${null}][\${undefined}]\${0}\`, '<hr>[][]0'));
      test('attributes are safe', () => { const v = '" onmouseover="x()'; assertEqual(html\`<a title="\${v}">\`, '<a title="&quot; onmouseover=&quot;x()">'); });
    `,
    stretch: ['Make <code>html</code> return a trusted object itself, so nested templates do not need <code>.map(trusted)</code>.']
  },
  quiz: [
    { q: 'Which is safe for showing user-provided text?', options: ['el.innerHTML = text', 'el.textContent = text', 'document.write(text)', 'eval(text)'], answer: 1, explain: 'textContent never parses HTML.' },
    { q: 'Where should secret API keys live?', options: ['In the JavaScript bundle', 'In localStorage', 'On the server only', 'In a hidden input'], answer: 2, explain: 'Everything in the browser is public.' },
    { q: 'What does a Content Security Policy do?', options: ['Encrypts the page', 'Tells the browser which scripts may run, blocking injected ones', 'Validates forms', 'Speeds up loading'], answer: 1, explain: 'A strong second line of defense against XSS.' },
    { q: 'CORS headers on a server...', options: ['Protect it from all attacks', 'Relax the same-origin policy for origins it trusts', 'Encrypt responses', 'Block CSRF'], answer: 1, explain: 'They grant access, they do not protect.' }
  ]
});
