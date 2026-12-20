(function () {
  window.LESSONS.push({
    id: 'cookies',
    title: 'Cookies',
    summary: 'How websites remember you between requests: the Set-Cookie and Cookie headers, session cookies and logins, expiry, the Secure, HttpOnly and SameSite attributes, first-party versus third-party cookies and tracking, and cookie banners.',
    sections: [
      {
        heading: 'Why cookies exist',
        html: `
          <p>HTTP (Lesson 1) is <b>stateless</b>: every request stands alone. The server does not automatically know that the request for your basket came from the same person who logged in a minute ago.</p>
          <p>A <b>cookie</b> is a small piece of text (a name and a value, at most about 4 KB) that a server asks the browser to keep and send back with every later request to that site:</p>
          <pre><code>Server → browser:  Set-Cookie: session=8f3a91c2; Path=/; HttpOnly; Secure
Browser → server:  Cookie: session=8f3a91c2   (on every request to that site)</code></pre>
          <p>Cookies were invented in 1994 for shopping baskets. Today they mostly carry <b>login sessions</b>, <b>preferences</b> (language, dark mode) and, controversially, <b>tracking</b> identifiers.</p>`
      },
      {
        heading: 'Sessions and logins',
        html: `
          <ol>
            <li>You log in with your password.</li>
            <li>The server checks it, creates a <b>session</b> in its own database (who you are, when you logged in) and gives it a long random id.</li>
            <li>It sends that id back in a cookie.</li>
            <li>Every later request carries the cookie; the server looks up the id and knows it is you.</li>
          </ol>
          <p>The cookie itself holds no password, just a random ticket. But anyone who steals the ticket can act as you until it expires, which is why session cookies must be protected (next section) and why "Log out" should delete the session on the server, not only the cookie.</p>`
      },
      {
        heading: 'Expiry and attributes',
        html: `
          <table class="tbl">
            <tr><th>Attribute</th><th>Meaning</th></tr>
            <tr><td>(no Expires or Max-Age)</td><td>A <b>session cookie</b>: deleted when the browser closes (though "continue where you left off" can keep it).</td></tr>
            <tr><td><code>Expires=…</code> / <code>Max-Age=…</code></td><td>A <b>persistent cookie</b>: kept until that date or for that many seconds. "Remember me" uses this.</td></tr>
            <tr><td><code>Domain</code>, <code>Path</code></td><td>Which addresses the cookie is sent to.</td></tr>
            <tr><td><code>Secure</code></td><td>Only sent over https, never plain http.</td></tr>
            <tr><td><code>HttpOnly</code></td><td>Page JavaScript cannot read it (<code>document.cookie</code> does not show it), so a malicious script cannot steal it.</td></tr>
            <tr><td><code>SameSite=Lax / Strict / None</code></td><td>Whether it is sent when another site links to or loads from this one. Lax (the default in modern browsers) blocks most cross-site form tricks (Chapter 16).</td></tr>
          </table>
          <p>A good session cookie is <code>Secure; HttpOnly; SameSite=Lax</code>.</p>`
      },
      {
        heading: 'First-party and third-party',
        html: `
          <p>A <b>first-party</b> cookie belongs to the site in the address bar. A <b>third-party</b> cookie belongs to some other site whose content is embedded in the page: an advert, a "like" button, an analytics script.</p>
          <p>If the same ad company is embedded on a news site, a shop and a recipe blog, its cookie is sent to it from all three, so it can build a profile of the sites you visit. That is <b>cross-site tracking</b>.</p>
          <ul>
            <li>Safari and Firefox block third-party cookies by default; Chrome lets users choose and limits them in other ways.</li>
            <li>Laws such as the EU\'s GDPR and ePrivacy rules require consent for non-essential cookies, which is why sites show <b>cookie banners</b>. Strictly necessary cookies (logins, baskets) need no consent.</li>
          </ul>`
      },
      {
        heading: 'Seeing and clearing cookies',
        html: `
          <p>In DevTools, Application → Cookies (Lesson 2) lists every cookie for the site with its value, domain, expiry and flags; you can edit or delete them. In the browser settings you can clear cookies for one site or all.</p>
          <p>Clearing cookies logs you out of sites and resets preferences. It does not, by itself, clear local storage or the cache; "Clear site data" does all of them (Lesson 6).</p>
          <p>From JavaScript, <code>document.cookie</code> reads and writes cookies that are not HttpOnly, as one long string like <code>"theme=dark; lang=en"</code>. For data the server does not need, local storage (Lesson 4) is simpler, because cookies are sent with every request and make each one bigger.</p>`
      }
    ],
    mistakes: [
      'Storing passwords or personal data in a cookie value.',
      'Session cookies without Secure and HttpOnly.',
      'Logging out by deleting only the cookie, leaving the session alive on the server.',
      'Using cookies for large app data that the server never needs, slowing every request.',
      'Thinking cookies are programs: they are just small pieces of text.'
    ],
    recap: [
      'HTTP is stateless; cookies are small name/value pairs the browser sends back to a site.',
      'Login sessions: a random id in a cookie points to session data on the server.',
      'Session cookies vanish when the browser closes; persistent ones last until they expire.',
      'Secure, HttpOnly and SameSite protect cookies from theft and misuse.',
      'Third-party cookies enable cross-site tracking and are increasingly blocked.'
    ],
    exercises: [
      {
        id: 'cook-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which attribute?',
        instructions: '<p>Match each need to the cookie attribute that meets it.</p>',
        buckets: ['Secure', 'HttpOnly', 'SameSite', 'Max-Age'],
        items: [
          { text: 'Never send the cookie over plain http', bucket: 'Secure', why: 'https only.' },
          { text: 'Stop page scripts from reading the session id', bucket: 'HttpOnly', why: 'Hidden from document.cookie.' },
          { text: 'Keep me logged in for 30 days', bucket: 'Max-Age', why: 'A persistent cookie.' },
          { text: 'Do not send the cookie when another site submits a form to us', bucket: 'SameSite', why: 'Lax or Strict.' },
          { text: 'A stolen script on the page must not be able to grab the login', bucket: 'HttpOnly', why: 'Scripts cannot see it.' }
        ],
        hint: 'Transport, scripts, other sites, or time?'
      },
      {
        id: 'cook-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The same advert everywhere',
        instructions: '<p>After looking at hiking boots on a shop, Ana sees adverts for the same boots on a news site and a recipe blog. What most likely made this possible?</p>',
        options: [
          { text: 'A third-party cookie from an ad company embedded on all three sites', why: 'Correct. The same cookie is sent to the ad company from every site that embeds it.' },
          { text: 'The shop emailed the news site', why: 'Not how ad targeting usually works.' },
          { text: 'Her browser cache', why: 'The cache stores files, not interests.' },
          { text: 'A virus', why: 'This is ordinary, legal (if unwelcome) tracking.' }
        ],
        answer: 0,
        hint: 'Whose cookie travels across sites?'
      },
      {
        id: 'cook-code',
        title: 'Parse a Set-Cookie header',
        instructions: `<p>Write <code>parseSetCookie(header)</code> that turns a header such as <code>'session=8f3a; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax'</code> into <code>{ name, value, attrs }</code>, where <code>attrs</code> has lower-case keys; flags with no value (Secure, HttpOnly) become <code>true</code>. Trim spaces. The value may itself contain <code>=</code>.</p>`,
        starter: `function parseSetCookie(header) {
}

console.log(parseSetCookie('session=8f3a; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax'));`,
        solution: `function parseSetCookie(header) {
  const parts = header.split(';').map((p) => p.trim()).filter(Boolean);
  const first = parts.shift();
  const eq = first.indexOf('=');
  const name = first.slice(0, eq).trim(), value = first.slice(eq + 1).trim();
  const attrs = {};
  for (const p of parts) {
    const i = p.indexOf('=');
    if (i < 0) attrs[p.toLowerCase()] = true;
    else attrs[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim();
  }
  return { name, value, attrs };
}

console.log(parseSetCookie('session=8f3a; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax'));`,
        tests: `
          const c = parseSetCookie('session=8f3a; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax');
          test('name', () => assertEqual(c.name, 'session'));
          test('value', () => assertEqual(c.value, '8f3a'));
          test('flags', () => assertEqual(c.attrs.secure && c.attrs.httponly, true));
          test('max-age', () => assertEqual(c.attrs['max-age'], '3600'));
          test('samesite', () => assertEqual(c.attrs.samesite, 'Lax'));
          test('value with =', () => assertEqual(parseSetCookie('t=a=b; Path=/').value, 'a=b'));
        `,
        hint: 'Split on ";", take the first part as name=value, then each remaining part as a key, with or without "=".'
      }
    ],
    quiz: [
      { q: 'Why do websites need cookies?', options: ['To run programs', 'HTTP is stateless, so cookies let a site recognise later requests from the same browser', 'To speed up the CPU', 'To store images'], answer: 1, explain: 'Logins, baskets, preferences.' },
      { q: 'A login session cookie usually contains…', options: ['Your password', 'A long random session id the server looks up', 'Your bank details', 'The whole web page'], answer: 1, explain: 'The real data stays on the server.' },
      { q: 'HttpOnly means…', options: ['Only sent over http', 'Page JavaScript cannot read the cookie', 'Only for images', 'Deleted at once'], answer: 1, explain: 'Protects against script theft.' },
      { q: 'A cookie with no Expires or Max-Age is…', options: ['Kept forever', 'A session cookie, deleted when the browser closes', 'Invalid', 'Third-party'], answer: 1, explain: 'Persistent cookies set an expiry.' },
      { q: 'Third-party cookies are mainly controversial because…', options: ['They are large', 'They let embedded companies track you across many sites', 'They break logins', 'They use the GPU'], answer: 1, explain: 'Safari and Firefox block them by default.' },
      { q: 'Clearing cookies for a site will…', options: ['Delete its local storage too', 'Log you out of it and reset cookie-based preferences', 'Uninstall the browser', 'Clear your downloads'], answer: 1, explain: '"Clear site data" removes everything.' }
    ],
    project: {
      id: 'cook-project',
      title: 'A cookie jar',
      instructions: `<p>Build a tiny browser cookie jar. <code>makeJar()</code> returns <code>{ set(header, now), header(now) }</code>. <code>set</code> stores a cookie from a Set-Cookie header received at time <code>now</code> (seconds); a <code>Max-Age</code> attribute makes it expire at <code>now + maxAge</code>, and <code>Max-Age=0</code> deletes it. Setting the same name again replaces it. <code>header(now)</code> returns the Cookie header to send, like <code>'a=1; b=2'</code> in the order cookies were first set, skipping expired ones. You may reuse your parser idea.</p>`,
      starter: `function makeJar() {
}

const jar = makeJar();
jar.set('session=abc; Max-Age=60', 0);
jar.set('theme=dark', 0);
console.log(jar.header(30));
console.log(jar.header(90));`,
      solution: `function makeJar() {
  const cookies = new Map();
  function parse(h) {
    const parts = h.split(';').map((p) => p.trim()).filter(Boolean);
    const first = parts.shift(), eq = first.indexOf('=');
    const out = { name: first.slice(0, eq), value: first.slice(eq + 1), maxAge: null };
    for (const p of parts) {
      const [k, v] = p.split('=');
      if (k.trim().toLowerCase() === 'max-age') out.maxAge = Number(v);
    }
    return out;
  }
  return {
    set(header, now) {
      const c = parse(header);
      if (c.maxAge !== null && c.maxAge <= 0) { cookies.delete(c.name); return; }
      const expires = c.maxAge === null ? Infinity : now + c.maxAge;
      if (cookies.has(c.name)) { const old = cookies.get(c.name); old.value = c.value; old.expires = expires; }
      else cookies.set(c.name, { value: c.value, expires });
    },
    header(now) {
      const out = [];
      for (const [name, c] of cookies) if (c.expires > now) out.push(name + '=' + c.value);
      return out.join('; ');
    }
  };
}

const jar = makeJar();
jar.set('session=abc; Max-Age=60', 0);
jar.set('theme=dark', 0);
console.log(jar.header(30));
console.log(jar.header(90));`,
      tests: `
        test('both', () => { const j = makeJar(); j.set('session=abc; Max-Age=60', 0); j.set('theme=dark', 0); assertEqual(j.header(30), 'session=abc; theme=dark'); });
        test('expired', () => { const j = makeJar(); j.set('session=abc; Max-Age=60', 0); j.set('theme=dark', 0); assertEqual(j.header(90), 'theme=dark'); });
        test('replace keeps order', () => { const j = makeJar(); j.set('a=1', 0); j.set('b=2', 0); j.set('a=3', 5); assertEqual(j.header(6), 'a=3; b=2'); });
        test('delete', () => { const j = makeJar(); j.set('a=1', 0); j.set('a=1; Max-Age=0', 1); assertEqual(j.header(2), ''); });
      `,
      hint: 'A Map keeps insertion order; store each cookie\'s value and expiry time.'
    }
  });
})();
