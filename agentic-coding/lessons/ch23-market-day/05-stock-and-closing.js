window.LESSONS.push({
  id: 'stock-and-closing',
  title: 'Stock and closing time',
  summary: 'Business rules, tests first, race for the last loaf.',
  sections: [
    {
      heading: 'The two rules that matter',
      html: `
<p>The page is pretty, but these two rules make it useful. And both have an edge at which it hurts:</p>
<ul><li><b>Until Friday, 18:00.</b> What about 18:00:00? What about somebody who's had the page open since 17:50? (The server decides, not the page)</li><li><b>As long as stocks last.</b> 40 rye loaves. What about two people who press at the same moment, with one left?</li></ul>
<p>Rules like that are <b>your job</b>, together with Mara. The agent writes the code. But first come the examples (Lesson 9.2), as a table that Mara can read.</p>
<div class="tbl"><table><tr><th>Situation</th><th>Result</th></tr><tr><td>38 sold, somebody orders 2</td><td>yes, 0 left</td></tr><tr><td>39 sold, somebody orders 2</td><td>no: "Only 1 left"</td></tr><tr><td>39 sold, two people order 1 each, at the same time</td><td><b>one yes, one no</b></td></tr><tr><td>Friday 18:00</td><td>yes</td></tr><tr><td>Friday 18:01</td><td>no</td></tr></table></div>
`
    },
    {
      heading: 'The race for the last loaf',
      html: `
<p>"First look, then sell" has a gap in the middle. Ada looks: 1 left. Ben looks: 1 left. Ada buys. Ben buys. 41 loaves sold out of 40. The solution: <b>checking and selling in one single step</b> that nobody can come between. In a database, that's a line of the kind "lower the stock by one, but only if there's still enough", or a transaction. An agent knows that, if you ask: "What happens if two do this at the same time?"</p>
`
    }
  ],
  exercises: [
    {
      id: 'stock-and-closing-1',
      title: 'Two rules, five examples',
      instructions: `<p>The table is agreed. Write <code>sell()</code> so that all five examples are right. Attention: <code>later()</code> is already in there, it's the moment in which somebody else gets their turn.</p>`,
      kind: 'code',
      files: {
      'shop.js': `const LAST = 114; // Friday 18:00, in hours since Monday 0:00
const stock = { rye: 40 };

// tests hang in here what happens in between
let later = () => {};

// returns { ok: true, left } or { ok: false, reason }
function sell(item, qty, hour) {
  const left = stock[item];
  later();
  stock[item] = left - qty;
  return { ok: true, left: stock[item] };
}`
    },
      goals: [
      { t: '2 loaves out of 2 left: yes, 0 left. 2 out of 1: no, and the reason names the 1', js: `stock.rye = 2; const a = sell('rye', 2, 100); stock.rye = 1; const b = sell('rye', 2, 100); return a.ok && a.left === 0 && !b.ok && /1/.test(b.reason) && stock.rye === 1;` },
      { t: 'Friday 18:00 is still fine, 18:01 isn\'t', js: `stock.rye = 5; return sell('rye', 1, 114).ok === true && sell('rye', 1, 114 + 1 / 60).ok === false && stock.rye === 4;` },
      { t: 'Two at the same time, one loaf: exactly one gets it', js: `stock.rye = 1; let ben = null; later = () => { later = () => {}; ben = sell('rye', 1, 100); }; const ada = sell('rye', 1, 100); later = () => {}; return stock.rye === 0 && ((ada.ok ? 1 : 0) + (ben ? (ben.ok ? 1 : 0) : 0)) === 1;` },
      { t: 'Nonsense is refused: 0, minus 3, half a loaf, something that doesn\'t exist', js: `stock.rye = 5; const bad = [sell('rye', 0, 100), sell('rye', -3, 100), sell('rye', 0.5, 100), sell('cake', 1, 100)]; return bad.every(r => r.ok === false && r.reason) && stock.rye === 5;` }
    ],
      done: '40 loaves, 40 customers. And Mara can check the table without reading any code.',
      hint: 'Between checking and lowering, there mustn\'t be anything. So either <code>later()</code> at the very beginning, or check again after it, directly before lowering the stock.',
      solution: `=== shop.js
const LAST = 114; // Friday 18:00, in hours since Monday 0:00
const stock = { rye: 40 };

// tests hang in here what happens in between
let later = () => {};

// returns { ok: true, left } or { ok: false, reason }
function sell(item, qty, hour) {
  later();
  if (hour > LAST) return { ok: false, reason: 'Orders closed on Friday at 18:00.' };
  if (!(item in stock)) return { ok: false, reason: \`We don't have "\${item}".\` };
  if (!Number.isInteger(qty) || qty < 1) return { ok: false, reason: 'Please order whole pieces, at least one.' };
  if (stock[item] < qty) return { ok: false, reason: \`Only \${stock[item]} left.\` };
  stock[item] -= qty;
  return { ok: true, left: stock[item] };
}`
    }
  ],
  quiz: [
    { q: 'What\'s the problem with "first look, then sell"?', options: ['Something can happen in between, and both get the last loaf', 'It\'s too slow', 'It needs two databases, one for looking and another one for selling'], answer: 0, explain: 'Checking and selling in one single step.' },
    { q: 'Who decides whether 18:00 still counts?', options: ['The agent, because it writes the check for it', 'The database', 'You and Mara, with an example in the table'], answer: 2, explain: 'The agent only writes down what you\'ve agreed.' },
    { q: 'Somebody\'s had the page open since 17:50 and presses at 18:05. Who says no?', options: ['The page', 'The server', 'Nobody'], answer: 1, explain: 'The page can be out of date. The server decides.' }
  ],
  project:
  {
    id: 'stock-and-closing-p',
    title: 'Your two rules',
    instructions: `<p>Find the two most important rules in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rule 1, with four or five examples as a table', placeholder: '...', rows: 4 }, { label: '2. Rule 2', placeholder: '...', rows: 4 }, { label: '3. What happens when two people do it at the same time?', placeholder: '...', rows: 4 }, { label: '4. Who has confirmed the examples?', placeholder: '...', rows: 4 }, { label: '5. Which test was red first?', placeholder: '...', rows: 4 }],
    checklist: ['The table was there before the code', 'Somebody without programming knowledge has confirmed it'],
    model: `<p><b>Rule 1:</b> a key is with exactly one person. Karl passes it on to Anna: Anna. Karl presses twice: still Anna.</p>
<p><b>Rule 2:</b> only whoever has it may pass it on. Except for the caretaker.</p>
<p><b>At the same time:</b> Karl gives it to Anna, the caretaker enters "Ben" at the same moment. The later one counts, and both see it.</p>
<p><b>Confirmed:</b> the caretaker. "And if somebody's lost it?" New line.</p>
<p><b>Red:</b> pressing twice made two entries.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
