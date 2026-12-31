window.LESSONS.push({
  id: 'repair-everyone',
  title: 'Repair for everyone',
  summary: 'Finding and fixing the accessibility problems of a live page.',
  sections: [
    {
      heading: 'Amara is coming on Thursday',
      html: `
<p>The old page "Lost property" was built in 2021, and never tested by anybody. Amara tests it on Thursday at 10. Before that, you want to find what you can find yourself. <b>It looks quite nice. That's the dangerous thing about it.</b> Part 1 is here, parts 2 and 3 are under <b>Practice</b>.</p>
`
    },
    {
      heading: 'Part 2: the styles',
      html: `
<p>The structure's right now. But Henrik still can't read it, Marek can't hit it, and whoever uses the keyboard gets lost.</p>
`
    },
    {
      heading: 'Part 3: the report',
      html: `
<p>Theo has to repair eleven other old pages as well. Write for each find in such a way that it can be used: <b>place, problem, for whom, what the rule says, solution.</b></p>
`
    },
    {
      heading: 'Thursday, 10 o\'clock',
      html: `
<p>Amara needs 50 seconds. Then: "Good. The error is read out. But after reporting, nothing happens. Did it work?" You hadn't tested that: <b>the success message appears, and is never read out.</b> That's what <code>role="status"</code> is for. Your own check finds a lot. <b>Amara finds what's missing.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'repair-everyone-1',
      title: 'See it, hit it, find it',
      instructions: `<p>Repair the CSS. The HTML is finished.</p>`,
      kind: 'live',
      files: {
      'index.html': `<h1>Lost property</h1>
<p class="hint">We keep things for 90 days at window 1.</p>
<form>
  <label for="what">What did you lose?</label>
  <input id="what">
  <label for="mail">Your email address</label>
  <input id="mail" type="email" aria-describedby="err" aria-invalid="true" value="leila@">
  <p class="err" id="err">Something's missing after the @.</p>
  <button>Report</button>
</form>`,
      'style.css': `* { box-sizing: border-box; }
body { font-size: 15px; }
h1 { font-size: 26px; }
.hint { color: #cdb78f; font-size: 12px; }
label { display: block; margin-top: 12px; }
input { width: 420px; font-size: 13px; padding: 4px; border: 1px solid #e8d9ba; }
input:focus, button:focus { outline: none; }
.err { color: #e79a86; margin: 4px 0; }
button { background: #e8d9ba; color: #cdb78f; border: 0; padding: 4px 10px; margin-top: 12px; transition: all 2s; }`
    },
      show: ['style.css'], lock: ['index.html'], widths: [300, 700], w: 360, h: 380, eyes: true,
      goals: [
      { t: 'All text has a contrast of at least 4.5', js: `return ['h1', '.hint', 'label', '.err', 'button'].every(function (s) { return con(s) >= 4.5; });` },
      { t: 'No text is smaller than 16', js: `return ['.hint', 'label', 'input', '.err', 'button'].every(function (s) { return num(s, 'font-size') >= 16; });` },
      { t: 'Fields and button are at least 44 high', js: `return all('input').every(function (e) { return box(e).h >= 44; }) && box('button').h >= 44;` },
      { t: 'The edge of the fields can be seen: at least 1 thick, clearly darker', js: `var c = css('input', 'border-top-color').match(/\\d+/g).map(Number); return num('input', 'border-top-width') >= 1 && c[0] + c[1] + c[2] < 420;` },
      { t: 'The focus can be seen with the keyboard, for fields and for the button', js: `return parseFloat(focus('button', 'outline-width')) >= 2 && focus('button', 'outline-style') !== 'none' && parseFloat(focus('input', 'outline-width')) >= 2 && focus('input', 'outline-style') !== 'none';` },
      { t: 'Nothing sticks out at 320', js: `return at(320, function () { return !wide(); });` },
      { t: 'Whoever wants little motion gets none', js: `return calm(function () { return num('button', 'transition-duration') < .02; }) && !has(/transition:\\s*all 2s/);` }
    ],
      hint: '<code>input { width: 100%; font: inherit; padding: 12px; border: 2px solid #6a5642; }</code>, <code>:focus-visible { outline: 3px solid #17695f; outline-offset: 2px; }</code>, colours: #5a4a38 for the hint, #a5321f for the error.',
      solution: `=== style.css
* { box-sizing: border-box; }
body { font-size: 1.0625rem; }
h1 { font-size: 1.75rem; }
.hint { color: #5a4a38; font-size: 1rem; }
label { display: block; margin-top: 12px; font-weight: 600; }
input { width: 100%; font: inherit; padding: 11px; border: 2px solid #6a5642; border-radius: 8px; }
:focus-visible { outline: 3px solid #17695f; outline-offset: 2px; }
.err { color: #a5321f; font-weight: 600; margin: 4px 0; }
button { font: inherit; font-weight: 700; background: #17695f; color: white; border: 0; border-radius: 10px; padding: 13px 20px; margin-top: 16px; transition: background .15s; }
@media (prefers-reduced-motion: reduce) { button { transition: none; } }`
    },
    {
      id: 'repair-everyone-2',
      title: 'The report',
      instructions: `<p>Three of the finds, and a plan.</p>`,
      kind: 'doc',
      title: 'Report: Lost property', facts: '<b>Finds:</b> "Report" was a div; focus invisible; hint 12 px with a contrast of 1.7; fields without a label; error only in light red. <b>WCAG:</b> 1.4.3 contrast (AA, 4.5:1); 2.1.1 keyboard (A); 2.4.7 focus visible (AA); 1.3.1 and 4.1.2 names (A). <b>Theo\'s time:</b> 1 day.',
parts: [
  { id: 'one', label: 'Find 1: the button', hint: 'Problem, for whom, solution.', rows: 3, need: [[['keyboard', 'screen reader', 'tab'], 'for whom, or with what'], [['button'], 'the solution']] },
  { id: 'two', label: 'Find 2: the hint text', hint: 'With the measured value and the rule.', rows: 3, need: [[{ number: true }, 'a value'], [['4.5', '1.4.3'], 'the rule']] },
  { id: 'three', label: 'Find 3: the focus', hint: 'What happens to people?', rows: 3, need: [[['where', 'see', 'visible'], 'what\'s missing']] },
  { id: 'order', label: 'What first, and why?', hint: 'What locks people out completely?', rows: 2, need: [[['first'], 'first'], [['because', 'otherwise', 'since'], 'a reason']] },
  { id: 'never', label: 'How does it not happen again?', hint: 'Process, not only repair.', rows: 2, need: [[{ min: 6 }, 'at least 6 words']] }
],
check: ['There\'s nothing in it like "not nice".', 'Theo can start straight away.'],
      solution: `one: "Report" can't be reached with the keyboard or a screen reader, because it's a div. Make it a real button.
two: The hint has a contrast of 1.7 to 1 and 12 px. The rule (1.4.3) asks for 4.5 to 1. Use #5a4a38 and 16 px.
three: Keyboard users can't see where they are, because the outline was removed. Use :focus-visible with 3 px.
order: First the button and the labels, because without them some people can't report anything at all.
never: Check with keyboard and tool before every launch, use only finished components, and Amara tests twice a year.`
    },
    {
      id: 'repair-everyone-3',
      title: 'What would a tool have found?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The tool', 'Only people'],
      items: [
      { text: 'Contrast 1.7 to 1', bucket: 'The tool', why: 'Can be measured.' },
      { text: 'The success isn\'t noticed', bucket: 'Only people', why: 'Meaning.' },
      { text: 'Field without a label', bucket: 'The tool', why: 'Can be measured.' },
      { text: '"Report" sounds like the police', bucket: 'Only people', why: 'Words.' },
      { text: 'Picture without an alt', bucket: 'The tool', why: 'Can be measured.' },
      { text: 'The order makes no sense when it\'s read aloud', bucket: 'Only people', why: 'Has to be listened to.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you repair first?', options: ['What\'s quickest', 'What stands at the top of the page, and then everything else in the order from top to bottom', 'What locks people out completely'], answer: 2, explain: 'Button and labels before colours.' },
    { q: 'Why isn\'t an automatic check enough?', options: ['It finds only what can be measured, not whether it can be understood and used', 'It\'s too expensive', 'It can only be used for pages that were published less than one year ago'], answer: 0, explain: 'Amara found the silent success.' },
    { q: 'How do you prevent the same faults on the next page?', options: ['With a strict email to everybody', 'Finished accessible components, a fixed check before launch, and tests with people', 'By repairing all of the pages once more every spring, before the season begins'], answer: 1, explain: 'Change the process, not only the page.' }
  ],
  project:
  {
    id: 'repair-everyone-p',
    title: 'Check a real page',
    instructions: `<p>Choose a page of a town, a club or a shop, and write a report that helps.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Page and task', placeholder: '...', rows: 4 }, { label: 'Keyboard: what happened?', placeholder: '...', rows: 4 }, { label: 'Contrast, sizes, 200% zoom', placeholder: '...', rows: 4 }, { label: 'Names, headings, screen reader (or the inspector)', placeholder: '...', rows: 4 }, { label: 'The three most important finds, with solutions', placeholder: '...', rows: 4 }, { label: 'How would you tell the people about it in a friendly way?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really done the task with the keyboard, from beginning to end'],
    model: `<p><b>Sports club, registration.</b> Keyboard: date field can't be left. Stuck.</p>
<p><b>Contrast:</b> yellow on white 1.3. <b>200%:</b> menu covers the form.</p>
<p><b>Names:</b> 4 of 9 fields without a label.</p>
<p><b>Three:</b> date field (locks out), labels, yellow.</p>
<p><b>Letter:</b> "I wanted to register with the keyboard and got stuck at the date. If you like, I'll show you in ten minutes what helps."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
