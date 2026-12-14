(function () {
  window.LESSONS.push({
    id: 'human-review',
    title: 'Human Review and Slices',
    summary: 'Where people fit in evaluation: error analysis that turns raw failures into named categories, review queues sampled from production, feedback signals from users, and slicing results by language, customer type or topic so an improving average cannot hide a group that got worse.',
    sections: [
      {
        heading: 'Error analysis: read, then name',
        html: `
          <p>The most valuable eval activity is also the least glamorous: a person reading outputs. <b>Error analysis</b> turns a pile of failures into a short list of named problems you can fix and measure:</p>
          <ol>
            <li><b>Sample</b> 50 to 100 traces, mostly failures or low-rated ones, plus some random ones.</li>
            <li><b>Write a note</b> on each: what went wrong, in your own words ("told customer returns are 14 days; policy says 30").</li>
            <li><b>Group the notes</b> into categories: "outdated policy passage retrieved", "ignored the order id", "answered in English to an Irish question".</li>
            <li><b>Count</b> each category and fix the biggest first.</li>
            <li><b>Turn each category into a scorer</b> and cases, so it is measured from now on.</li>
          </ol>
          <p>The categories are specific to your product. Generic labels like "hallucination" hide the cause; "invented a returns window when no passage was retrieved" points straight at the fix.</p>`
      },
      {
        heading: 'Review queues and sampling',
        html: `
          <p>After launch, keep people looking at production. A <b>review queue</b> is a steady stream of outputs for trained reviewers to grade with the same guidelines as your golden set (Lesson 9.2). Fill it with:</p>
          <ul>
            <li>a small <b>random sample</b> (say 1%), to estimate overall quality honestly;</li>
            <li><b>flagged</b> items: thumbs down, escalations, low judge scores, guard trips;</li>
            <li><b>new territory</b>: new languages, new product lines, queries far from anything in the eval set.</li>
          </ul>
          <p>Keep random and flagged samples apart when reporting. Flagged items are mostly bad by design, so mixing them in makes quality look worse than it is.</p>`
      },
      {
        heading: 'Signals from users',
        html: `
          <p>Users grade your product all the time, if you listen:</p>
          <table class="tbl">
            <tr><th>Signal</th><th>Strength</th><th>Caveat</th></tr>
            <tr><td>Thumbs up/down</td><td>Direct</td><td>Few people click; unhappy users click more</td></tr>
            <tr><td>Edits to a draft before sending</td><td>Strong: shows exactly what was wrong</td><td>Needs the before and after stored</td></tr>
            <tr><td>Escalation to a person, repeat contact</td><td>Strong for failure</td><td>Some escalations are policy, not quality</td></tr>
            <tr><td>Copy, accept, follow a citation</td><td>Weak but plentiful</td><td>Habit, not judgement</td></tr>
          </table>
          <p>Feed signals into the review queue and the golden set. Never use them alone as a quality score: they are biased towards whoever chooses to react.</p>`
      },
      {
        heading: 'Slices: averages hide groups',
        html: `
          <p>A <b>slice</b> is a subset of cases sharing a property: language, customer tier, product line, question type, input length, channel. Report every important metric per slice as well as overall, because an average can improve while a group gets worse.</p>
          <p>Example: 900 English cases go from 90% to 93% and 100 Irish cases fall from 80% to 60%. Overall rises from 89% to 89.7%, so the headline looks like progress while Irish-speaking customers just got a much worse product. The widget below lets you find a hidden drop like this.</p>
          <ul>
            <li>Choose slices <b>in advance</b> from what matters to users and the business, not after looking for good news.</li>
            <li>Give each slice <b>enough cases</b> to measure (Lesson 9.2), and show counts beside each rate.</li>
            <li>Set <b>per-slice thresholds</b> for the ones that matter most: no slice may drop more than 3 points.</li>
          </ul>`,
        examples: [
          {
            code: `const results = [
  ...Array.from({ length: 900 }, (_, i) => ({ lang: 'en', before: i < 810, after: i < 837 })),
  ...Array.from({ length: 100 }, (_, i) => ({ lang: 'ga', before: i < 80, after: i < 60 }))
];
const rate = (rows, key) => (100 * rows.filter((r) => r[key]).length / rows.length).toFixed(1) + '%';
console.log('overall', rate(results, 'before'), '→', rate(results, 'after'));
for (const lang of ['en', 'ga']) {
  const rows = results.filter((r) => r.lang === lang);
  console.log(lang, rate(rows, 'before'), '→', rate(rows, 'after'), '(' + rows.length + ' cases)');
}`
          }
        ]
      },
      {
        heading: 'Making review sustainable',
        html: `
          <ul>
            <li><b>Use experts where it matters</b>: support agents for support quality, clinicians for medical wording. General annotators miss domain errors.</li>
            <li><b>Make review fast</b>: show the input, the retrieved passages, the output and the rubric on one screen, with one-key verdicts.</li>
            <li><b>Calibrate reviewers</b>: a shared set graded by everyone each month keeps them consistent with each other and with the judge (Lesson 9.4).</li>
            <li><b>Protect privacy</b>: reviewers see masked data and only what they need (Chapter 10).</li>
          </ul>`,
        tip: 'Put a weekly 30-minute "read the failures" session on the team calendar. It finds more than any dashboard.'
      }
    ],
    mistakes: [
      'Never reading outputs, and relying only on scores.',
      'Vague failure labels like "hallucination" that do not point to a cause.',
      'Mixing flagged and random samples into one quality estimate.',
      'Treating thumbs-up rate as the quality score.',
      'Reporting only the overall average, so a slice can collapse unseen.',
      'Choosing slices after the fact to tell a good story.'
    ],
    recap: [
      'Error analysis: sample traces, note what went wrong, group into named categories, count, fix the biggest, and measure it from then on.',
      'Review queues mix a random sample, flagged items and new territory, reported separately.',
      'User signals (thumbs, edits, escalations) feed review and the golden set but are biased on their own.',
      'Report metrics per slice with counts; an improving average can hide a group that got worse.',
      'Use experts, fast review tools, calibration and masked data.'
    ],
    exercises: [
      {
        id: 'hr-order',
        kind: 'scenario',
        type: 'order',
        title: 'An error analysis session',
        instructions: '<p>Put the steps of an error analysis in order.</p>',
        items: ['Sample 60 traces, mostly low-rated, some random', 'Write a short note on what went wrong in each', 'Group the notes into named failure categories', 'Count the cases in each category', 'Fix the largest category first', 'Add cases and a scorer so the category is measured from now on'],
        hint: 'Read before you categorise; measure after you fix.'
      },
      {
        id: 'hr-overall',
        kind: 'estimate',
        title: 'The average that hides a drop',
        instructions: '<p>English: 900 cases, pass rate goes from 90% to 93%. Irish: 100 cases, from 80% to 60%. What is the new overall pass rate, in percent?</p>',
        answer: 89.7,
        range: [89.5, 89.9],
        unit: '%',
        steps: ['English passes: 0.93 × 900 = 837', 'Irish passes: 0.60 × 100 = 60', '(837 + 60) / 1,000 = 89.7%', 'Before it was (810 + 80) / 1,000 = 89%, so the headline rises'],
        hint: 'Add the passes from each slice, then divide by 1,000.'
      },
      {
        id: 'hr-slices',
        title: 'Results by slice',
        instructions: `<p>Write <code>bySlice(results, key)</code>. Each result is an object with a <code>pass</code> boolean and other fields. Group by <code>result[key]</code> (a missing value counts as <code>'unknown'</code>) and return a list of <code>{ slice, n, passed, rate }</code> sorted by <code>rate</code> ascending (ties by slice name, alphabetically), with <code>rate</code> as a percentage rounded to 1 decimal.</p>`,
        starter: `function bySlice(results, key) {
}

console.log(bySlice([{ lang: 'en', pass: true }, { lang: 'ga', pass: false }, { lang: 'en', pass: false }], 'lang'));`,
        solution: `function bySlice(results, key) {
  const groups = new Map();
  for (const r of results) {
    const k = r[key] == null ? 'unknown' : String(r[key]);
    const g = groups.get(k) || { slice: k, n: 0, passed: 0 };
    g.n++; if (r.pass) g.passed++;
    groups.set(k, g);
  }
  return [...groups.values()]
    .map((g) => ({ ...g, rate: Math.round(g.passed / g.n * 1000) / 10 }))
    .sort((a, b) => a.rate - b.rate || (a.slice < b.slice ? -1 : a.slice > b.slice ? 1 : 0));
}

console.log(bySlice([{ lang: 'en', pass: true }, { lang: 'ga', pass: false }, { lang: 'en', pass: false }], 'lang'));`,
        tests: `
          const RES = [{ lang: 'en', pass: true }, { lang: 'ga', pass: false }, { lang: 'en', pass: false }, { lang: 'fr', pass: true }, { pass: true }, { lang: 'en', pass: true }];
          test('groups and sorts', () => assertEqual(bySlice(RES, 'lang'), [{ slice: 'ga', n: 1, passed: 0, rate: 0 }, { slice: 'en', n: 3, passed: 2, rate: 66.7 }, { slice: 'fr', n: 1, passed: 1, rate: 100 }, { slice: 'unknown', n: 1, passed: 1, rate: 100 }]));
          test('numbers as keys', () => assertEqual(bySlice([{ tier: 1, pass: true }, { tier: 2, pass: true }], 'tier').map((s) => s.slice), ['1', '2']));
          test('empty', () => assertEqual(bySlice([], 'x'), []));
        `,
        hint: 'A Map from slice name to running counts, then compute rates and sort.'
      }
    ],
    quiz: [
      { q: 'Which failure label is most useful?', options: ['"Hallucination"', '"Invented a returns window when no passage was retrieved"', '"Bad answer"', '"Model error"'], answer: 1, explain: 'Specific labels point to fixes.' },
      { q: 'Why keep random and flagged review samples apart?', options: ['They use different tools', 'Flagged items are mostly bad by design, so mixing them distorts the quality estimate', 'Privacy law', 'They are the same'], answer: 1, explain: 'Random estimates; flagged finds problems.' },
      { q: 'Which user signal shows exactly what was wrong?', options: ['Thumbs up', 'Edits made to a draft before sending', 'Page views', 'Time on page'], answer: 1, explain: 'The diff is the correction.' },
      { q: 'Overall quality went up 0.7 points. What must you check before celebrating?', options: ['Nothing', 'Each important slice, with counts', 'The model\'s name', 'The font'], answer: 1, explain: 'A slice may have dropped.' },
      { q: 'When should slices be chosen?', options: ['After seeing results, to find good news', 'In advance, from what matters to users and the business', 'Never', 'Randomly'], answer: 1, explain: 'Avoid cherry-picking.' },
      { q: 'Who should review medical wording?', options: ['Any annotator', 'Clinicians or other domain experts', 'The model itself', 'Nobody'], answer: 1, explain: 'Experts catch domain errors.' }
    ],
    project: {
      id: 'hr-project',
      title: 'Find slice regressions',
      instructions: `<p>Write <code>sliceRegressions(before, after, key, { maxDrop = 3, minCases = 20 } = {})</code>. Both runs are lists of results with an <code>id</code>, a <code>pass</code> boolean and slice fields; match cases by <code>id</code> and take the slice value from <code>before</code>. For each slice compute the pass rate (percent) before and after over the matched cases, and return:</p>
        <ul>
          <li><code>overall</code>: <code>{ before, after }</code> rates, rounded to 1 decimal;</li>
          <li><code>regressions</code>: slices whose rate dropped by more than <code>maxDrop</code> points, each <code>{ slice, n, before, after, drop }</code> (all rates and drop rounded to 1 decimal), sorted by drop, largest first;</li>
          <li><code>tooSmall</code>: names of slices with fewer than <code>minCases</code> matched cases, alphabetically. These are left out of <code>regressions</code>, because their rates are too noisy to judge.</li>
        </ul>`,
      starter: `function sliceRegressions(before, after, key, { maxDrop = 3, minCases = 20 } = {}) {
}
`,
      solution: `function sliceRegressions(before, after, key, { maxDrop = 3, minCases = 20 } = {}) {
  const now = new Map(after.map((r) => [r.id, r.pass]));
  const rows = before.filter((r) => now.has(r.id)).map((r) => ({ slice: String(r[key] ?? 'unknown'), b: r.pass, a: now.get(r.id) }));
  const r1 = (x) => Math.round(x * 10) / 10;
  const pct = (list, f) => list.length ? 100 * list.filter(f).length / list.length : 0;
  const slices = [...new Set(rows.map((r) => r.slice))];
  const regressions = [], tooSmall = [];
  for (const s of slices) {
    const list = rows.filter((r) => r.slice === s);
    if (list.length < minCases) { tooSmall.push(s); continue; }
    const b = pct(list, (r) => r.b), a = pct(list, (r) => r.a);
    if (b - a > maxDrop) regressions.push({ slice: s, n: list.length, before: r1(b), after: r1(a), drop: r1(b - a) });
  }
  regressions.sort((x, y) => y.drop - x.drop);
  return { overall: { before: r1(pct(rows, (r) => r.b)), after: r1(pct(rows, (r) => r.a)) }, regressions, tooSmall: tooSmall.sort() };
}
`,
      tests: `
        const mk = (lang, n, nb, na, start) => Array.from({ length: n }, (_, i) => ({ id: start + i, lang, b: i < nb, a: i < na }));
        const all = [...mk('en', 900, 810, 837, 0), ...mk('ga', 100, 80, 60, 1000), ...mk('fr', 40, 36, 34, 2000), ...mk('de', 10, 9, 2, 3000)];
        const before = all.map((r) => ({ id: r.id, lang: r.lang, pass: r.b }));
        const after = all.map((r) => ({ id: r.id, pass: r.a })).reverse();
        test('overall rates', () => assertEqual(sliceRegressions(before, after, 'lang').overall, { before: 89, after: 88.9 }));
        test('finds the hidden drops', () => assertEqual(sliceRegressions(before, after, 'lang').regressions, [{ slice: 'ga', n: 100, before: 80, after: 60, drop: 20 }, { slice: 'fr', n: 40, before: 90, after: 85, drop: 5 }]));
        test('maxDrop option', () => assertEqual(sliceRegressions(before, after, 'lang', { maxDrop: 10 }).regressions.map((r) => r.slice), ['ga']));
        test('small slices are reported, not judged', () => assertEqual(sliceRegressions(before, after, 'lang').tooSmall, ['de']));
      `,
      hint: 'Join by id first, then group by slice and compare the two rates.'
    }
  });
})();
