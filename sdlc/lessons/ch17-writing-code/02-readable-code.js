window.LESSONS.push({
  id: 'readable-code',
  title: 'Code others can read',
  summary: 'Names, size, comments and standards.',
  sections: [
    {
      heading: 'Read ten times, written once',
      html: `
<p>Code is read far more often than it's written: in the review, when looking for a fault, when extending it, by you in half a year. So don't write for the computer. It understands everything. Write for <b>Jonas on a Monday morning</b>.</p>
<p>Four habits do most of the work:</p>
<ol><li><b>Names that say what it is.</b> <code>hoursBefore</code> instead of <code>x</code>. <code>isPaid</code> instead of <code>flag</code>.</li><li><b>Numbers get names.</b> <code>24</code> could be anything. <code>FREE_UNTIL_HOURS</code> is a rule.</li><li><b>Small functions, one task each.</b> If you need "and" when explaining it, there are two in there.</li><li><b>Exceptions first.</b> Deal with the special cases at the top and leave. Then the main way doesn't sit five levels deep.</li></ol>
`
    },
    {
      heading: 'Comments say why',
      html: `
<p>The code says <b>what</b> happens. A comment is for what the code can't say: <b>why</b> it's like that.</p>
<div class="tbl"><table><tr><th>Superfluous</th><th>Valuable</th></tr><tr><td><code>// add 1 to i</code></td><td><code>// The printer counts from 1</code></td></tr><tr><td><code>// calc</code></td><td><code>// Agreed with Rosa: decision 14</code></td></tr><tr><td><code>// loop over photos</code></td><td><code>// Not in parallel: the old PC only has 4 GB</code></td></tr></table></div>
<p>If a comment explains what a line does, the line usually needs a better name.</p>
`
    },
    {
      heading: 'Leave taste to the machine',
      html: `
<p>Two spaces or four? Quotation marks like this or like that? Nobody should discuss it. A <b>formatter</b> does it the same for everybody on every save. A <b>linter</b> finds suspicious places. Then people have time in the review for what machines can't do (Lesson 18.4).</p>
`,
      tip: 'Read your own change aloud before you ask for a review. Where you stumble, others will too.'
    }
  ],
  exercises: [
    {
      id: 'readable-code-1',
      title: 'Which name is better?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Unclear'],
      items: [
      { text: 'isOverdue', bucket: 'Good', why: 'Reads like a question with yes or no.' },
      { text: 'data2', bucket: 'Unclear', why: 'And what\'s in <code>data1</code>?' },
      { text: 'freeTimesOn(day)', bucket: 'Good', why: 'Says what comes out.' },
      { text: 'handleStuff', bucket: 'Unclear', why: 'Everything and nothing.' },
      { text: 'temp', bucket: 'Unclear', why: 'Temporary for how long?' },
      { text: 'photoSizeBytes', bucket: 'Good', why: 'With a unit.' },
      { text: 'processPhotoAndSendMailAndLog', bucket: 'Unclear', why: 'Three tasks in one function. The name is honest, at least.' }
    ]
    }
  ],
  quiz: [
    { q: 'Who are you writing code for?', options: ['For the computer', 'For the people who read it later', 'For the boss'], answer: 1, explain: 'The computer understands everything. Jonas on Monday morning doesn\'t.' },
    { q: 'What belongs in a comment?', options: ['What every line does', 'Why something is as it is', 'The date and your name'], answer: 1, explain: 'The what is in the code. Git knows date and name.' },
    { q: 'The team argues about spaces. What\'s the best solution?', options: ['A formatter that does it the same for everybody', 'A vote every month', 'Everybody as they like'], answer: 0, explain: 'The time for it is better spent on real questions.' }
  ],
  project:
  {
    id: 'readable-code-p',
    title: 'Rename and shorten',
    instructions: `<p>Look for a function of your own (or an old text, a form, a recipe) that nobody understands at once.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The original', placeholder: '...', rows: 4 }, { label: '2. What does it do, in one sentence? If there\'s an "and" in it: what are the two tasks?', placeholder: '...', rows: 4 }, { label: '3. New names', placeholder: '...', rows: 4 }, { label: '4. Which number or special case needs a name?', placeholder: '...', rows: 4 }, { label: '5. The new version. Which comment says why?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else has understood it without asking', 'It still does the same thing', 'It has got shorter or clearer, not cleverer'],
    model: `<p><b>Original:</b> <code>def chk(l, n): return (n - l).days &gt; 14</code></p>
<p><b>One sentence:</b> is this loan overdue?</p>
<p><b>Names:</b> <code>is_overdue(loaned_on, today)</code></p>
<p><b>Number:</b> 14 becomes <code>LOAN_DAYS</code>.</p>
<p><b>Comment:</b> "14 days since the members' meeting 2025, before that 7."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
