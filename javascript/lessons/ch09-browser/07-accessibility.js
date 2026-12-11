window.LESSONS.push({
  id: 'accessibility',
  title: 'Accessibility',
  summary: 'Build pages everyone can use: semantic HTML first, keyboard support and focus management, ARIA where HTML falls short, and announcing changes to screen readers.',
  sections: [
    {
      heading: 'Who accessibility is for',
      html: `
        <p>Accessibility (often written <b>a11y</b>) means people can use your page however they use a computer: with a <b>keyboard</b> only, a <b>screen reader</b> that speaks the page, <b>zoom</b>, voice control, or with low vision or color blindness. Plenty of people are in that group some of the time: a broken arm, bright sunlight, a slow phone.</p>
        <p>It is also often a legal requirement, and accessible pages tend to work better for everyone, including search engines.</p>
        <p>The browser builds an <b>accessibility tree</b> from your HTML: each element gets a <b>role</b> (button, link, heading...), a <b>name</b> (its text or label) and a <b>state</b> (checked, expanded, disabled). Screen readers read that tree, so your job is to make it correct.</p>`
    },
    {
      heading: 'Semantic HTML first',
      html: `
        <p>The single biggest win: use the element that means what you want.</p>
        <table class="tbl">
          <tr><th>Instead of</th><th>Use</th><th>Because you get free...</th></tr>
          <tr><td><code>&lt;div onclick&gt;</code></td><td><code>&lt;button&gt;</code></td><td>focus, Enter and Space, the "button" role</td></tr>
          <tr><td><code>&lt;span&gt;</code> that navigates</td><td><code>&lt;a href&gt;</code></td><td>link role, open in new tab, history</td></tr>
          <tr><td>bold text as a title</td><td><code>&lt;h1&gt;</code>–<code>&lt;h6&gt;</code></td><td>a page outline screen readers can jump through</td></tr>
          <tr><td>placeholder as a label</td><td><code>&lt;label for&gt;</code></td><td>a spoken name, a bigger click target</td></tr>
          <tr><td>a pile of divs</td><td><code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;header&gt;</code></td><td>landmarks to jump between</td></tr>
        </table>
        <p>Images need <code>alt</code> text that says what matters about them; decorative images get <code>alt=""</code> so they are skipped.</p>`
    },
    {
      heading: 'Keyboard and focus',
      html: `
        <p>Everything you can do with a mouse must work with the keyboard: <b>Tab</b> moves between interactive elements, <b>Enter</b>/<b>Space</b> activate them, <b>Escape</b> closes things, arrow keys move inside widgets like menus and tabs.</p>
        <ul>
          <li>Never remove the focus outline without replacing it. Style <code>:focus-visible</code> instead.</li>
          <li><code>tabindex="0"</code> makes a custom element focusable in the normal order; <code>tabindex="-1"</code> makes it focusable only from code (<code>el.focus()</code>). Avoid positive numbers.</li>
          <li><b>Manage focus</b> when things change: when a dialog opens, move focus into it; when it closes, put focus back on the button that opened it.</li>
        </ul>`,
      examples: [
        {
          caption: 'Use Tab, Enter and Escape: focus moves into the dialog and back.',
          preview: true,
          html: `<button id="open">Open settings</button>
<div id="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title" hidden style="border:2px solid #4f46e5;padding:10px;margin-top:8px">
  <h2 id="dlg-title">Settings</h2>
  <label>Name <input id="name"></label>
  <button id="close">Close</button>
</div>`,
          code: `const openBtn = document.getElementById("open");
const dlg = document.getElementById("dlg");
function open() { dlg.hidden = false; document.getElementById("name").focus(); }
function close() { dlg.hidden = true; openBtn.focus(); }      // focus goes back
openBtn.addEventListener("click", open);
document.getElementById("close").addEventListener("click", close);
dlg.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });`
        }
      ]
    },
    {
      heading: 'ARIA: when HTML is not enough',
      html: `
        <p><b>ARIA</b> attributes add roles, names and states to the accessibility tree. The first rule of ARIA: <b>do not use ARIA if a native element does the job</b>. A <code>&lt;button&gt;</code> beats <code>&lt;div role="button" tabindex="0"&gt;</code> plus key handlers.</p>
        <p>Common, useful ARIA:</p>
        <ul>
          <li><code>aria-label="Close"</code>: a name for a button that only shows an icon.</li>
          <li><code>aria-expanded="true|false"</code> on a button that opens a menu or section, with <code>aria-controls</code> pointing at it.</li>
          <li><code>aria-pressed</code> for toggle buttons; <code>aria-current="page"</code> for the current nav link.</li>
          <li><code>aria-invalid</code> and <code>aria-describedby</code> for form errors (you used these in the forms lesson).</li>
          <li><code>aria-live="polite"</code> on a region whose text changes, so screen readers <b>announce</b> updates like "3 results found" or "Saved".</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<button id="toggle" aria-expanded="false" aria-controls="more">Show details</button>
<div id="more" hidden><p>Here are the details.</p></div>
<p id="status" aria-live="polite"></p>`,
          code: `const btn = document.getElementById("toggle");
const more = document.getElementById("more");
btn.addEventListener("click", () => {
  const open = btn.getAttribute("aria-expanded") === "true";
  btn.setAttribute("aria-expanded", String(!open));
  more.hidden = open;
  btn.textContent = open ? "Show details" : "Hide details";
  document.getElementById("status").textContent = open ? "Details hidden" : "Details shown";
  console.log("aria-expanded =", btn.getAttribute("aria-expanded"));
});`
        }
      ]
    },
    {
      heading: 'Color, contrast and motion',
      html: `
        <ul>
          <li>Text needs enough <b>contrast</b> with its background: at least <b>4.5 : 1</b> for normal text and 3 : 1 for large text (the WCAG AA level).</li>
          <li>Do not use <b>color alone</b> to carry meaning. A red border for an error also needs an icon or a message.</li>
          <li>Respect <code>prefers-reduced-motion</code>: some people get dizzy from big animations. Tone them down in a media query.</li>
          <li>Support zoom: use relative units (<code>rem</code>), and do not disable pinch-zoom.</li>
        </ul>
        <p>Test it yourself: unplug the mouse and use the page with Tab, try your operating system's screen reader for five minutes, and run the browser's accessibility checker (Lighthouse).</p>`,
      tip: 'If you build a custom widget (tabs, menus, comboboxes), copy the keyboard behavior from the WAI-ARIA Authoring Practices guide instead of inventing your own.'
    }
  ],
  exercises: [
    {
      id: 'a11y-contrast',
      title: 'Check color contrast',
      instructions: `<p>Write <code>contrastRatio(hex1, hex2)</code> that returns the WCAG contrast ratio of two colors like <code>"#1d2233"</code>, rounded to 2 decimals.</p>
        <ol>
          <li>For each color, convert each channel to 0..1 (<code>c / 255</code>), then to linear: <code>c &lt;= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4</code>.</li>
          <li>Luminance <code>L = 0.2126 R + 0.7152 G + 0.0722 B</code>.</li>
          <li>Ratio = <code>(lighter + 0.05) / (darker + 0.05)</code>.</li>
        </ol>`,
      starter: `function contrastRatio(hex1, hex2) {

}`,
      hint: 'Write a helper luminance(hex): parse with parseInt(hex.slice(1, 3), 16) and so on. Then const [hi, lo] = [L1, L2].sort((a, b) => b - a).',
      solution: `function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1, hex2) {
  const [hi, lo] = [luminance(hex1), luminance(hex2)].sort((a, b) => b - a);
  return Math.round((hi + 0.05) / (lo + 0.05) * 100) / 100;
}`,
      tests: `
        test('black on white is 21', () => assertEqual(contrastRatio('#000000', '#ffffff'), 21));
        test('order does not matter', () => assertEqual(contrastRatio('#ffffff', '#000000'), 21));
        test('same color is 1', () => assertEqual(contrastRatio('#777777', '#777777'), 1));
        test('a mid grey', () => assertEqual(contrastRatio('#767676', '#ffffff'), 4.54));
      `
    },
    {
      id: 'a11y-toggle',
      kind: 'dom',
      title: 'An accessible disclosure',
      instructions: `<p>Make the button <code>#toggle</code> show and hide <code>#panel</code>. Keep <code>aria-expanded</code> on the button in sync (<code>"true"</code> when the panel is visible), and use the <code>hidden</code> property on the panel.</p>`,
      html: `<button id="toggle" aria-expanded="false" aria-controls="panel">Shipping info</button>
<div id="panel" hidden>Free shipping over $50.</div>`,
      starter: `const btn = document.getElementById("toggle");
const panel = document.getElementById("panel");

btn.addEventListener("click", () => {
  panel.hidden = !panel.hidden;
});`,
      hint: 'After toggling: btn.setAttribute("aria-expanded", String(!panel.hidden));',
      solution: `const btn = document.getElementById("toggle");
const panel = document.getElementById("panel");

btn.addEventListener("click", () => {
  panel.hidden = !panel.hidden;
  btn.setAttribute("aria-expanded", String(!panel.hidden));
});`,
      tests: `
        const btn = doc.getElementById('toggle'), panel = doc.getElementById('panel');
        test('opens', () => { btn.click(); assertEqual(panel.hidden, false); assertEqual(btn.getAttribute('aria-expanded'), 'true'); });
        test('closes again', () => { btn.click(); assertEqual(panel.hidden, true); assertEqual(btn.getAttribute('aria-expanded'), 'false'); });
      `
    },
    {
      id: 'a11y-audit',
      kind: 'dom',
      title: 'Find accessibility problems',
      instructions: `<p>Write <code>audit(root)</code> that returns an array of problems found inside <code>root</code>, in document order:</p>
        <ul>
          <li><code>"img missing alt"</code> for every <code>&lt;img&gt;</code> without an <code>alt</code> attribute (an empty <code>alt=""</code> is fine).</li>
          <li><code>"input missing label: NAME"</code> for every <code>&lt;input&gt;</code> that has no <code>&lt;label for&gt;</code> pointing at its id, is not inside a <code>&lt;label&gt;</code>, and has no <code>aria-label</code>. NAME is its <code>name</code> attribute.</li>
        </ul>`,
      html: `<div id="page">
  <img src="logo.png">
  <img src="divider.png" alt="">
  <label for="email">Email</label> <input id="email" name="email">
  <label>Phone <input name="phone"></label>
  <input name="search" aria-label="Search">
  <input name="nickname">
</div>`,
      starter: `function audit(root) {
  const problems = [];

  return problems;
}`,
      hint: 'Loop over root.querySelectorAll("img, input"). For inputs: const labelled = (el.id && root.querySelector("label[for=" + el.id + "]")) || el.closest("label") || el.hasAttribute("aria-label");',
      solution: `function audit(root) {
  const problems = [];
  for (const el of root.querySelectorAll("img, input")) {
    if (el.tagName === "IMG") {
      if (!el.hasAttribute("alt")) problems.push("img missing alt");
    } else {
      const labelled = (el.id && root.querySelector('label[for="' + el.id + '"]')) || el.closest("label") || el.hasAttribute("aria-label");
      if (!labelled) problems.push("input missing label: " + el.name);
    }
  }
  return problems;
}`,
      tests: `
        test('finds the problems', () => assertEqual(audit(doc.getElementById('page')), ['img missing alt', 'input missing label: nickname']));
        test('a clean page', () => { const div = doc.createElement('div'); div.innerHTML = '<img alt="Cat"><label>Name <input name="n"></label>'; assertEqual(audit(div), []); });
      `
    }
  ],
  mistakes: [
    'Clickable divs and spans instead of buttons and links.',
    'Removing the focus outline (outline: none) with nothing to replace it.',
    'Placeholders used instead of labels.',
    'Adding ARIA roles to elements that already have them, or ARIA that contradicts the HTML.'
  ],
  recap: [
    'Screen readers read the accessibility tree: role, name, state.',
    'Semantic HTML (button, a, label, headings, landmarks) gives you most of it for free.',
    'Everything must work by keyboard; move focus into dialogs and back out.',
    'Use ARIA for what HTML cannot say (expanded, live regions); check contrast and reduced motion.'
  ],
  project: {
    id: 'a11y-project',
    kind: 'dom',
    title: 'Project: Accessible tabs',
    instructions: `<p>Make the tabs work for mouse <b>and</b> keyboard, following the ARIA tabs pattern:</p>
      <ul>
        <li>Clicking a tab selects it: set <code>aria-selected="true"</code> on it and <code>"false"</code> on the others, show its panel (the id in its <code>aria-controls</code>) and hide the others with <code>hidden</code>.</li>
        <li>Only the selected tab has <code>tabindex="0"</code>; the others have <code>tabindex="-1"</code>.</li>
        <li>On the tab list, <code>ArrowRight</code> / <code>ArrowLeft</code> select the next / previous tab (wrapping around) and move focus to it.</li>
      </ul>`,
    html: `<div role="tablist" id="tabs">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1" tabindex="0">Overview</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Specs</button>
  <button role="tab" id="t3" aria-selected="false" aria-controls="p3" tabindex="-1">Reviews</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">A great product.</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>Weight: 1 kg.</div>
<div role="tabpanel" id="p3" aria-labelledby="t3" hidden>5 stars.</div>`,
    starter: `const tabs = [...document.querySelectorAll('[role="tab"]')];

function select(tab) {
  // update aria-selected, tabindex and the panels
}
`,
    hint: 'select(tab): tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; }); tab.focus(). For keys: find the index of the selected tab and add or subtract 1 with wrapping.',
    solution: `const tabs = [...document.querySelectorAll('[role="tab"]')];

function select(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  tab.focus();
}

tabs.forEach((t) => t.addEventListener("click", () => select(t)));

document.getElementById("tabs").addEventListener("keydown", (e) => {
  const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
  if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
  if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
});`,
    tests: `
      const t = (n) => doc.getElementById('t' + n), p = (n) => doc.getElementById('p' + n);
      const key = (k) => doc.getElementById('tabs').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      test('click selects a tab', () => { t(2).click(); assertEqual([t(1), t(2), t(3)].map((x) => x.getAttribute('aria-selected')), ['false', 'true', 'false']); assertEqual([p(1).hidden, p(2).hidden, p(3).hidden], [true, false, true]); });
      test('roving tabindex', () => { t(3).click(); assertEqual([t(1), t(2), t(3)].map((x) => x.tabIndex), [-1, -1, 0]); });
      test('arrow keys wrap and move focus', () => { t(3).click(); key('ArrowRight'); assertEqual(t(1).getAttribute('aria-selected'), 'true'); assertEqual(doc.activeElement, t(1)); key('ArrowLeft'); assertEqual(t(3).getAttribute('aria-selected'), 'true'); assertEqual(p(3).hidden, false); });
    `,
    stretch: ['Add Home and End keys to jump to the first and last tab.']
  },
  quiz: [
    { q: 'What is the first rule of ARIA?', options: ['Add roles to everything', 'Do not use ARIA if a native HTML element does the job', 'Always use aria-label', 'Use tabindex="1"'], answer: 1, explain: 'Native elements come with behavior built in.' },
    { q: 'Which alt text is right for a purely decorative image?', options: ['alt="image"', 'No alt attribute', 'alt=""', 'alt="decorative"'], answer: 2, explain: 'Empty alt tells screen readers to skip it.' },
    { q: 'What does aria-live="polite" do?', options: ['Makes text bigger', 'Announces changes to that region to screen readers', 'Hides it', 'Adds a tooltip'], answer: 1, explain: 'Good for status messages.' },
    { q: 'Minimum contrast for normal text (WCAG AA)?', options: ['2:1', '3:1', '4.5:1', '10:1'], answer: 2, explain: '4.5 : 1 for normal-sized text.' }
  ]
});
