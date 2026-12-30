window.LESSONS.push({
  id: 'morning-review',
  title: 'Morning review',
  summary: 'Reading the results of a night.',
  sections: [
    {
      heading: '8:10, coffee',
      html: `
<p>Three jobs ran in the night. In front of you: a report, two pull requests, a red run. Now it's decided whether the night was worth it.</p>
<p><b>In this order:</b></p>
<ol><li><b>How did it end?</b> Goal reached, limit, or aborted? "Finished" without a proof isn't finished</li><li><b>The proof, not the report.</b> Run the check yourself, or look at the pipeline</li><li><b>What was touched?</b> <code>git diff --stat</code>. Files that have nothing to do with the task are a sign</li><li><b>The odd places:</b> changed tests, new packages, rules switched off, "temporarily" (Lesson 11.1)</li><li><b>Only then the content,</b> beginning with the risk (Lesson 10.2)</li></ol>
`
    },
    {
      heading: 'The hard decision',
      html: `
<p>A run has done 80% and got lost in the last 20. The temptation is great to repair it. Ask yourself: would you order this change in this form? If not: take over the good commits (small steps, Lesson 19.2!), throw away the rest, and write a better brief. <b>What was written at night cost three dollars. Your morning is more expensive.</b></p>
`,
      tip: 'Collect your insights right away: What was missing in the brief? What should a check have found? One sentence for the next night is worth more than the pull request.'
    }
  ],
  exercises: [
    {
      id: 'morning-review-1',
      title: 'Good morning',
      instructions: `<p>Three results are waiting. How do you go about it?</p>`,
      kind: 'sim',
      who: 'you',
meters: { time: ['Minutes left', 90, 'min', 0, 90], trust: ['Certainty about the result', 40], good: ['Usable results', 0, 'min', 0, 4] },
scenes: {
  a: { t: '8:10, the first report', p: '"Goal reached! All 34 pages use the new layout, all checks are green."', c: [ { a: 'Great, merge', e: 'time-2 good+1', later: [2, 'trust-35 good-1', 'Three pages with a map were simply left out, and that was in line 40 of the report. Mara noticed it.'], r: 'Done in two minutes.' }, { a: 'Run the check yourself and count the pages', e: 'time-10 trust+20 good+1', r: 'The check is green, but only 31 pages have been changed. Three with a map are in the notes under "ask". Fair enough, 31 merged.', f: 'checked' }, { a: 'Read all 34 pages line by line', e: 'time-60 trust+25 good+1', r: 'Now you\'re quite sure, and it\'s 9:10.' }] },
  b: { t: 'The second one', p: 'Pull request "Update date-tools". The check is green. Changed files: package.json, the lock file, and test/dates.test.js.', c: [ { a: 'Look at why the test was changed', e: 'time-8 trust+20', r: 'The new version counts Sunday as the first day of the week. The agent adapted the test to it. The market calendar would have been wrong. Declined, with a comment.', f: 'caught' }, { a: 'Green is green', e: 'time-1 good+1', later: [1, 'trust-30 good-1', 'Since then, the calendar has shown the market on the wrong day. The changed test had hidden it.'], r: 'Merged.' }] },
  c: { t: 'The third one', p: 'A red run: "Stopped after 40 rounds. 6 of 9 functions have tests. Stuck with the seventh." There are six clean commits.', c: [ { a: 'Repair the seventh yourself, you\'re nearly there', e: 'time-35 good+1', r: 'After 35 minutes, it works. Six would have been there at once.' }, { a: 'Take over the six commits, new brief for the rest', e: 'time-8 good+2 trust+10', r: 'Small commits pay off. And in the notes, there was the reason: the function needs a clock that can be set.', f: 'saved' }, { a: 'Throw everything away', e: 'time-1', r: 'Six good commits in the bin.' }] },
  end: { t: 'Done', p: 'The working day begins.' } },
ends: [[function (m, f) { return f.caught && f.saved && m.time >= 45 && m.trust >= 70; }, 'good', 'A good night, a short morning', 'Proofs instead of reports, a look at the changed tests, and taking over what\'s good.'], [function (m) { return m.trust < 40; }, 'bad', 'Merged quickly, regretted slowly', 'Reports are advertising. The proof is in the files.'], [function () { return true; }, 'mixed', 'All right', 'Where did the time go? And which one did you simply believe?']],
      goals: [
      { t: 'In half the time, with a clear conscience', f: function (s, h) { return (h.end === 'good'); } }
    ],
      hint: 'What\'s the quickest look that would prove the opposite?',
      solution: `2 1 2`
    }
  ],
  quiz: [
    { q: 'What do you look at first in the morning?', options: ['How the run ended, and then the proof', 'The longest pull request', 'The agent\'s praise for itself'], answer: 0, explain: 'The report is a claim. The proof is a fact.' },
    { q: 'An update has also changed a test. What does that mean?', options: ['Nothing', 'Look closely: perhaps the behaviour has changed, and the test was adapted', 'That\'s always wrong: a test must never be changed together with a package, whatever the reason is'], answer: 1, explain: 'Green with a changed test isn\'t the same green as before.' },
    { q: 'The run got stuck, but has six clean commits. What do you do?', options: ['Throw everything away, because a run that gets stuck can\'t be trusted', 'Repair everything yourself', 'Take over the six, and send off the rest with a better brief'], answer: 2, explain: 'That\'s what small commits are for.' }
  ],
  project:
  {
    id: 'morning-review-p',
    title: 'Your morning',
    instructions: `<p>Plan how you'll receive the results of a run.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The first look: how did it end?', placeholder: '...', rows: 4 }, { label: '2. The proof that you check yourself', placeholder: '...', rows: 4 }, { label: '3. Three signs at which you look more closely', placeholder: '...', rows: 4 }, { label: '4. When do you throw it away?', placeholder: '...', rows: 4 }, { label: '5. Where do you write down what was missing in the brief?', placeholder: '...', rows: 4 }],
    checklist: ['I decide by proof, not by report'],
    model: `<p><b>First:</b> "goal", "limit" or "aborted" in the first line of the report.</p>
<p><b>Proof:</b> npm run dates and the number of concerts.</p>
<p><b>Signs:</b> changed tests, new package, more than 20 files.</p>
<p><b>Throw away:</b> if I need longer than 20 minutes to understand it.</p>
<p><b>Write down:</b> in the brief itself, under "learned".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
