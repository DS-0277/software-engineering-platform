window.LESSONS.push({
  id: 'everyone-can-use-it',
  title: 'Everyone can use it',
  summary: 'Keyboard, contrast, labels, checked automatically.',
  sections: [
    {
      heading: 'Bea\'s page',
      html: `
<p>Bea is 71 and enlarges the writing. One of the customers uses a screen reader because they can't see. Ben has a broken arm and only the keyboard. <i>Accessibility</i> isn't an extra for a few. In many places, it's also the law (in the EU since June 2025 for many shops).</p>
<p>Agents know the rules well. They only often forget them, because the page looks right without them. Four things account for most of it:</p>
<div class="tbl"><table><tr><th></th><th>Often wrong</th><th>Right</th></tr><tr><td><b>Labels</b></td><td>an input with only grey text in it</td><td><code>&lt;label for="phone"&gt;Phone&lt;/label&gt;</code></td></tr><tr><td><b>Buttons</b></td><td><code>&lt;div onclick&gt;</code></td><td><code>&lt;button&gt;</code>: works with the keyboard, too</td></tr><tr><td><b>Contrast</b></td><td>light grey on cream</td><td>at least 4.5 to 1</td></tr><tr><td><b>Pictures</b></td><td>without a text, or "image1.jpg"</td><td><code>alt="Rye loaves on a wooden board"</code></td></tr></table></div>
`
    },
    {
      heading: 'Check it automatically',
      html: `
<p>A tool like <b>axe</b> finds about a third to a half of the mistakes, in seconds, and an agent can repair them by itself. So: into <code>npm run check</code>. The rest needs a person: Does the tab key go through in a sensible order? Can you order with your eyes closed, with the screen reader?</p>
`
    }
  ],
  exercises: [
    {
      id: 'everyone-can-use-it-1',
      title: 'The form for everybody',
      instructions: `<p>The agent built the field for the phone number. It looks good. Bea's screen reader says: "Edit. Blank." Repair it.</p>`,
      kind: 'code',
      files: {
      'field.js': `// a field with a label, a hint and an error message, as HTML
function field(f) {
  return \`<div>\${f.label}</div>
<input placeholder="\${f.hint}" style="outline: none">
<div style="color: red">\${f.error || ''}</div>
<div class="btn" onclick="send()">Send</div>\`;
}

console.log(field({ id: 'phone', label: 'Phone', hint: 'With the zero in front', error: '' }));`
    },
      goals: [
      { t: 'The label belongs to the field: <code>&lt;label for="..."&gt;</code> and the same <code>id</code> on the input', js: `const h = field({ id: 'phone', label: 'Phone', hint: 'x' }); return /<label[^>]*for="phone"[^>]*>\\s*Phone/.test(h) && /<input[^>]*id="phone"/.test(h);` },
      { t: 'A real button that the keyboard can reach', js: `const h = field({ id: 'a', label: 'A', hint: 'x' }); return /<button[^>]*>\\s*Send/.test(h) && !/<div[^>]*onclick/.test(h);` },
      { t: 'The frame that shows where you are stays visible', js: `return !/outline:\\s*(none|0)/.test(field({ id: 'a', label: 'A', hint: 'x' }));` },
      { t: 'The error is connected to the field (<code>aria-describedby</code>) and is only there when there is one', js: `const e = field({ id: 'phone', label: 'Phone', hint: 'x', error: 'Too short' }), n = field({ id: 'phone', label: 'Phone', hint: 'x', error: '' }); const m = /<input[^>]*aria-describedby="([^"]+)"/.exec(e); return !!m && m[1].split(' ').some(i => new RegExp('id="' + i + '"[^>]*>[^<]*Too short').test(e)) && !/color:\\s*red/.test(n);` }
    ],
      done: 'Now it says: "Phone. Edit. With the zero in front." And Ben gets to the button with the tab key.',
      hint: '<code>&lt;p id="phone-error"&gt;</code> and in the input <code>aria-describedby="phone-error"</code>. Without an error, leave out both.',
      solution: `=== field.js
// a field with a label, a hint and an error message, as HTML
function field(f) {
  const hint = \`\${f.id}-hint\`;
  const err = \`\${f.id}-error\`;
  return \`<label for="\${f.id}">\${f.label}</label>
<p id="\${hint}">\${f.hint}</p>
<input id="\${f.id}" aria-describedby="\${f.error ? \`\${err} \${hint}\` : hint}"\${f.error ? ' aria-invalid="true"' : ''}>
\${f.error ? \`<p id="\${err}" class="error">\${f.error}</p>\` : ''}
<button type="submit">Send</button>\`;
}

console.log(field({ id: 'phone', label: 'Phone', hint: 'With the zero in front', error: '' }));`
    }
  ],
  quiz: [
    { q: 'Why <code>&lt;button&gt;</code> instead of a <code>&lt;div&gt;</code> with a click?', options: ['The keyboard and screen reader know it, without any extra work', 'It looks prettier, and it has the right colour in every browser by itself', 'It\'s shorter'], answer: 0, explain: 'A div only works with a mouse.' },
    { q: 'How much does an automatic check find?', options: ['Nearly everything, as long as the page has no pictures', 'Around a third to a half. The rest needs a person', 'Nothing'], answer: 1, explain: 'But that part in seconds, for every change.' },
    { q: 'An input has grey text in it: "Phone". Is that enough?', options: ['Yes', 'Yes, except on older phones, where grey is hard to read', 'No. It vanishes when typing, and it isn\'t a label'], answer: 2, explain: '<code>&lt;label for="..."&gt;</code>.' }
  ],
  project:
  {
    id: 'everyone-can-use-it-p',
    title: 'With your eyes closed',
    instructions: `<p>Test one of your pages without a mouse and without a screen.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. With the tab key only: how far do you get?', placeholder: '...', rows: 4 }, { label: '2. With the screen reader (VoiceOver, NVDA, TalkBack): what does it say about the most important button?', placeholder: '...', rows: 4 }, { label: '3. What does an automatic check find?', placeholder: '...', rows: 4 }, { label: '4. What did only you find?', placeholder: '...', rows: 4 }, { label: '5. The line for your instructions', placeholder: '...', rows: 4 }],
    checklist: ['The most important path works without a mouse', 'The automatic check runs with every change'],
    model: `<p><b>Tab:</b> as far as the menu, then I was stuck in it.</p>
<p><b>Reader:</b> "Button". Which one?</p>
<p><b>Automatic:</b> 11 pictures without a text, two contrasts.</p>
<p><b>Only me:</b> the order: first the footer, then the content.</p>
<p><b>Line:</b> "Every control is a button or a link with a name. Test with Tab."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
