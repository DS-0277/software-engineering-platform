window.LESSONS.push({
  id: 'too-much-code',
  title: 'Too much code',
  summary: 'Asking for less, and taking away what isn\'t needed.',
  sections: [
    {
      heading: 'Code is not a gain',
      html: `
<p>Writing costs an agent nothing. So it writes a lot: an option for everything, a class where a function would do, checks for cases that can't happen. Every line that's there has to be read, tested and looked after. Not by the agent. By you, and by every later session.</p>
<p>So the best question in a review is often not "Is it right?" but: "<b>Could it be shorter?</b>"</p>
`
    },
    {
      heading: 'What can almost always go',
      html: `
<ul><li><b>Options that nobody uses:</b> <code>{ format, locale, currency, style }</code>, and everywhere it's called without</li><li><b>Layers that only pass things on:</b> a <code>StallManager</code> that calls a <code>StallService</code> that calls a function</li><li><b>Checks against the impossible:</b> <code>if (!stalls)</code> two lines after <code>const stalls = [...]</code></li><li><b>Comments that repeat the line:</b> <code>// add the order</code></li><li><b>"For later":</b> later looks different</li></ul>
<p>But: <b>not</b> everything short is good. A check for input from outside stays, even if it takes four lines.</p>
`
    },
    {
      heading: 'How to say it',
      html: `
<p>Beforehand: "The smallest change that does it. No new options, no new classes." Afterwards: "<b>What can go without the tests turning red?</b> Suggest it, don't do it yet."</p>
`
    }
  ],
  exercises: [
    {
      id: 'too-much-code-1',
      title: 'From 40 lines to a few',
      instructions: `<p>This function works. Shorten it to at most 8 lines, without anything changing. Careful: one of the checks is there for a reason.</p>`,
      kind: 'code',
      files: {
      'src/names.js': `/**
 * Manages the formatting of stall names.
 */
class StallNameFormatter {
  constructor(options = {}) {
    this.options = { separator: ', ', prefix: '', suffix: '', ...options };
  }
  validate(stalls) {
    if (typeof stalls === 'undefined') { return false; }
    if (stalls === null) { return false; }
    if (!Array.isArray(stalls)) { return false; }
    return true;
  }
  extractName(stall) {
    // get the name
    const name = stall.name;
    // return the name
    return name;
  }
  format(stalls) {
    if (!this.validate(stalls)) { return ''; }
    const names = [];
    for (let i = 0; i < stalls.length; i++) {
      const name = this.extractName(stalls[i]);
      if (name) { names.push(name); }
    }
    return this.options.prefix + names.join(this.options.separator) + this.options.suffix;
  }
}

function stallNames(stalls) {
  return new StallNameFormatter().format(stalls);
}`,
      'test/names.test.js': `test('names in a row', () => {
  expect(stallNames([{ name: 'Green Acre' }, { name: 'Hill Cheese' }])).toBe('Green Acre, Hill Cheese');
});

test('a stall without a name yet is left out', () => {
  expect(stallNames([{ name: 'Green Acre' }, {}])).toBe('Green Acre');
});`
    },
      goals: [
      { t: 'At most 8 lines, and no class any more', js: `const s = src('src/names.js').trim().split('\\n').filter(l => l.trim()); return s.length <= 8 && !/class /.test(src('src/names.js'));` },
      { t: 'Shorter, and both tests are still green', js: `return src('src/names.js').length < 500 && T.length === 2 && T.every(t => t.ok);` }
    ],
      done: 'One line. What did the other thirty do?',
      hint: '<code>filter</code> keeps those with a name, <code>map</code> takes the name, <code>join</code> puts them together.',
      solution: `=== src/names.js
function stallNames(stalls) {
  return stalls.map((s) => s.name).filter(Boolean).join(', ');
}`
    }
  ],
  quiz: [
    { q: 'Why isn\'t more code a gain?', options: ['Because of the disk space', 'Every line has to be read, tested and looked after', 'Because agents get paid by the line'], answer: 1, explain: 'Writing is free. Owning isn\'t.' },
    { q: 'What must NOT go, even if it takes four lines?', options: ['The check of input that comes from outside', 'The comment "add the order"', 'The option that nobody uses'], answer: 0, explain: 'Short isn\'t a goal in itself.' },
    { q: 'What\'s a good question after the work is done?', options: ['"Can you add something?"', '"Is it modern?"', '"What can go without the tests turning red?"'], answer: 2, explain: 'And have it suggested first, not done.' }
  ],
  project:
  {
    id: 'too-much-code-p',
    title: 'Weeding',
    instructions: `<p>Find something in your project that can go.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. An option that nobody uses', placeholder: '...', rows: 4 }, { label: '2. A layer that only passes things on', placeholder: '...', rows: 4 }, { label: '3. A comment that repeats the line', placeholder: '...', rows: 4 }, { label: '4. Lines before, lines after', placeholder: '...', rows: 4 }, { label: '5. Something that you deliberately left in although it\'s long', placeholder: '...', rows: 4 }],
    checklist: ['The tests were green before and after', 'It\'s a commit of its own'],
    model: `<p><b>Option:</b> <code>showList(birds, { compact })</code>. Never used.</p>
<p><b>Layer:</b> <code>getBirds()</code> called <code>loadBirds()</code> called <code>readBirds()</code>.</p>
<p><b>Comment:</b> eleven of them.</p>
<p><b>Lines:</b> 212 before, 131 after.</p>
<p><b>Left in:</b> the check of the date in the import. The file comes from outside.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
