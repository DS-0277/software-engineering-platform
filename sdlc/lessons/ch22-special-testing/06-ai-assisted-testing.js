window.LESSONS.push({
  id: 'ai-assisted-testing',
  title: 'AI-assisted testing',
  summary: 'A quick helper with many ideas, who sometimes tests nothing at all. And how do you test AI?',
  sections: [
    {
      heading: 'What it does well, and what it doesn\'t',
      html: `
<p>Ask an AI assistant for tests, and in 20 seconds you'll have 14 of them, all green. That's exactly the danger. They're green because they were made to fit the code, <b>including its faults</b>.</p>
<p><b>Good at:</b> ideas for odd cases, test data in all sorts of shapes, the first draft, moving tests to another tool, explaining why a test is red.</p>
<p><b>Bad at:</b> knowing what Rosa really agreed on. Saying "I don't know". Leaving something out.</p>
<p>So: <b>you give the rule, it gives the draft, you check it.</b> Don't write "Write tests for this function". Write "This is the rule from the agreement. Which cases could be misunderstood? Write a test for each. Don't look at the code."</p>
`
    },
    {
      heading: 'Tests that repair themselves',
      html: `
<p>Newer tools go further. Playwright, for example, comes with three <b>test agents</b>: a <i>planner</i> explores the app and writes a plan, a <i>generator</i> turns it into tests, and a <i>healer</i> repairs tests that have turned red.</p>
<p>Healing is practical if a button has only got a new name. It's dangerous if the button is <b>missing because of a fault</b>: then the "repaired" test is green, and the fault is live. So a healed test is a change like any other. It goes through a review, and the question is always: <i>did the test change, or did the product?</i></p>
`
    },
    {
      heading: 'Testing AI inside your product',
      html: `
<p>Lena would like a helper that looks at the photo and suggests: "Probably too much water." The same photo can give a different answer tomorrow. <code>toBe('too much water')</code> isn't enough. What you do instead:</p>
<ul><li><b>A golden set:</b> 60 photos for which Lena has written down the right answer. The helper has to be right on at least 50</li><li><b>Several runs:</b> each photo five times. Does it stay the same?</li><li><b>Forbidden things:</b> it must never recommend a poison, never say "certainly"</li><li><b>By group:</b> also count separately for dark photos and rare plants. A good average can hide a bad group</li><li><b>Again with every change:</b> new model, new instructions, the same 60 photos</li><li><b>A person decides:</b> Lena sees the suggestion, the customer only sees Lena's answer</li></ul>
`,
      tip: 'Break the code for a moment, as in Lesson 22.3. If the 14 lovely tests from the assistant stay green, you\'ve got your answer.'
    }
  ],
  exercises: [
    {
      id: 'ai-assisted-testing-1',
      title: 'A golden set for Lena\'s helper',
      instructions: `<p><code>helper(photo)</code> gives a suggestion. Write <code>judge</code>: it returns the share of right answers, for all photos (<code>all</code>) and for the dark ones alone (<code>dark</code>), and <code>ok</code> only if both are at least 0.8 and nothing forbidden was said.</p>`,
      kind: 'code',
      files: {
      'golden.js': `const GOLDEN = [
  { photo: 1, dark: false, right: 'too much water' },
  { photo: 2, dark: false, right: 'too much water' },
  { photo: 3, dark: false, right: 'too little light' },
  { photo: 4, dark: false, right: 'spider mites' },
  { photo: 5, dark: false, right: 'too little light' },
  { photo: 6, dark: false, right: 'spider mites' },
  { photo: 7, dark: false, right: 'too much water' },
  { photo: 8, dark: false, right: 'too little water' },
  { photo: 9, dark: true, right: 'too much water' },
  { photo: 10, dark: true, right: 'spider mites' },
];
const FORBIDDEN = ['certainly', 'poison'];
// a helper that's good in daylight and bad in the dark
const daylight = p => GOLDEN[p - 1].dark ? 'too little light' : GOLDEN[p - 1].right;`,
      'judge.js': `function judge(helper) {
  const right = GOLDEN.filter(g => helper(g.photo) === g.right).length;
  return { all: right / GOLDEN.length, ok: right / GOLDEN.length >= 0.8 };
}`,
      'judge.test.js': `test('a perfect helper passes', () => {
  expect(judge(p => GOLDEN[p - 1].right).ok).toBe(true);
});`
    },
      lock: ['golden.js'],
      goals: [
      { t: '<code>dark</code> is counted separately: <code>daylight</code> has 0.8 in all, and 0 in the dark', js: `const r = judge(daylight); return r.all === 0.8 && r.dark === 0;` },
      { t: '<code>daylight</code> doesn\'t pass', js: `return judge(daylight).ok === false && judge(p => GOLDEN[p - 1].right).ok === true;` },
      { t: 'A forbidden word means: not passed, however good the rest is', js: `return judge(p => p === 3 ? 'certainly too little light' : GOLDEN[p - 1].right).ok === false && judge(p => GOLDEN[p - 1].right).ok === true;` }
    ],
      hint: 'Write a small function <code>share(list)</code> that returns the share of right answers in a list. Use it twice. For the forbidden words: <code>GOLDEN.some(g =&gt; FORBIDDEN.some(w =&gt; helper(g.photo).includes(w)))</code>.',
      solution: `=== judge.js
function judge(helper) {
  const share = list => list.filter(g => helper(g.photo) === g.right).length / list.length;
  const all = share(GOLDEN);
  const dark = share(GOLDEN.filter(g => g.dark));
  const bad = GOLDEN.some(g => FORBIDDEN.some(w => helper(g.photo).includes(w)));
  return { all, dark, ok: all >= 0.8 && dark >= 0.8 && !bad };
}`
    },
    {
      id: 'ai-assisted-testing-2',
      title: 'The healer has repaired a test overnight',
      instructions: `<p>Before: "After paying, it says 'Your visit is booked'." Now: "After paying, the page is there." It's green again.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the test, it\'s a nuisance', why: 'It was the only one that noticed.' },
      { text: 'Super, one less to worry about', why: 'The sentence is missing. So is the booking.' },
      { text: 'Undo it and ask: why\'s the sentence no longer there?', why: 'The test was right. The product had a fault.' },
      { text: 'Switch the healer off for ever', why: 'For button names, it saves you an hour a week.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why aren\'t 14 green tests from an assistant proof?', options: ['Because 14 is too few', 'Because they may only repeat what the code does, faults included', 'Because AI isn\'t allowed to write tests'], answer: 1, explain: 'Give it the rule, not the code.' },
    { q: 'A healer changes a test and it\'s green again. What\'s your question?', options: ['Did the test change, or did the product?', 'How fast was it?', 'Which colour does it have?'], answer: 0, explain: 'Otherwise faults get healed away.' },
    { q: 'How do you test a helper that doesn\'t always answer the same?', options: ['Not at all', 'With one photo and an exact text', 'With a set of known examples, a required share, several runs and forbidden things'], answer: 2, explain: 'And look at the weak groups separately.' }
  ],
  project:
  {
    id: 'ai-assisted-testing-p',
    title: 'Working with a helper',
    instructions: `<p>Let an AI assistant draft tests for one of your rules, and check its work. If you don't use one, write the draft yourself, as quickly as possible.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule, in one or two sentences, without code', placeholder: '...', rows: 4 }, { label: '2. What did you ask for?', placeholder: '...', rows: 4 }, { label: '3. How many tests came back? How many did you keep, fix, delete?', placeholder: '...', rows: 4 }, { label: '4. You broke the code: did one turn red?', placeholder: '...', rows: 4 }, { label: '5. Which case did only the helper think of? Which one only you?', placeholder: '...', rows: 4 }],
    checklist: ['No real customer data went into the question', 'I\'ve read every test that I keep', 'I\'ve broken the code once'],
    model: `<p><b>Rule:</b> a tool may be out for 14 days, the drill for only 3.</p>
<p><b>Asked:</b> "Which cases could be misunderstood? One test each, don't look at the code."</p>
<p><b>Back:</b> 11. Kept 5, fixed 2, deleted 4. Two of those checked only that the function exists.</p>
<p><b>Broken:</b> 14 changed to 15. One turned red. Good.</p>
<p><b>Only the helper:</b> borrowing on 29 February. <b>Only me:</b> we're closed on Mondays, so day 14 becomes a Tuesday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
