(function () {
  window.LESSONS.push({
    id: 'mock-interview',
    title: 'A Mock Interview',
    summary: 'Putting it together: how AI engineering interview loops are usually structured, running a timed mock round on your own, behavioural answers with the STAR shape, coding and take-home tasks, questions to ask the interviewer, and turning a self-review into a study plan.',
    sections: [
      {
        heading: 'The usual interview loop',
        html: `
          <p>Loops differ between companies, but AI engineering roles often include:</p>
          <table class="tbl">
            <tr><th>Round</th><th>What it checks</th><th>Prepare with</th></tr>
            <tr><td><b>Screen</b> (30 min)</td><td>Background, motivation, a few concept questions</td><td>Lesson 14.1</td></tr>
            <tr><td><b>Coding</b> (45–60 min)</td><td>Everyday code: parsing, data handling, calling an API, sometimes a small RAG or eval script</td><td>The code tasks in this course</td></tr>
            <tr><td><b>AI system design</b> (45–60 min)</td><td>Designing an end-to-end AI feature</td><td>Lesson 14.2</td></tr>
            <tr><td><b>Debugging or practical</b> (45 min)</td><td>Diagnosing a broken pipeline or improving a prompt with evals</td><td>Lesson 14.3</td></tr>
            <tr><td><b>Behavioural</b> (45 min)</td><td>Collaboration, ownership, judgement, learning</td><td>This lesson</td></tr>
          </table>
          <p>Some companies replace a live round with a <b>take-home</b>: build a small feature in a few hours. Read the brief carefully, keep scope small, include a README with decisions and an eval, and stay within the suggested time.</p>`
      },
      {
        heading: 'Running a mock round',
        html: `
          <p>A mock only helps if it feels real:</p>
          <ul>
            <li><b>Time-box it</b>: 45 minutes, with a visible timer. Use the widget below.</li>
            <li><b>Speak and draw</b> as you would in the room; record yourself.</li>
            <li><b>Use a fresh question</b> you have not prepared.</li>
            <li><b>Score yourself straight after</b> against a rubric, while you remember what you skipped.</li>
            <li>Better still, swap mocks with a friend and give each other the rubric.</li>
          </ul>`
      },
      {
        heading: 'Behavioural answers with STAR',
        html: `
          <p>Behavioural questions ("Tell me about a time a launch went wrong") check how you work with people and handle problems. The <b>STAR</b> shape keeps answers focused:</p>
          <ul>
            <li><b>Situation</b>: one or two sentences of context.</li>
            <li><b>Task</b>: what you were responsible for.</li>
            <li><b>Action</b>: what <i>you</i> did, specifically. Most of the answer goes here.</li>
            <li><b>Result</b>: what happened, with numbers if you have them, and what you learned.</li>
          </ul>
          <p>Prepare five or six stories that you can adapt: a hard bug, a disagreement, a project you led, a mistake you made and fixed, a time you used data to change a decision, a time you said no. AI-specific favourites: "a model behaved badly in production", "you had to explain an AI limitation to a stakeholder", "you chose not to use AI".</p>`
      },
      {
        heading: 'Questions to ask them',
        html: `
          <p>The end of each round usually has time for your questions. Good ones show judgement and help you decide:</p>
          <ul>
            <li>"How do you evaluate changes to prompts or models before they ship?"</li>
            <li>"What does an AI incident look like here, and how was the last one handled?"</li>
            <li>"How do you decide between building a feature with an LLM and without one?"</li>
            <li>"Who owns the eval sets, and how often are they updated?"</li>
          </ul>
          <p>The answers tell you a lot about how mature the team\'s AI practice is.</p>`
      },
      {
        heading: 'From self-review to study plan',
        html: `
          <p>After each mock, score each rubric area from 1 to 4, then put the next week\'s practice where it moves the needle most: low scores in areas that carry a lot of weight in the loop you are facing. Repeat the mock a week later with a new question and compare scores.</p>
          <p>The project below builds exactly that planner.</p>`,
        tip: 'Before the real interview, do one full mock day with all the rounds back to back. Stamina is a skill too.'
      }
    ],
    mistakes: [
      'Practising only by reading, never with a timer and out loud.',
      'Behavioural stories that say "we" throughout and never what you did.',
      'Overbuilding a take-home and blowing past the suggested time.',
      'Having no questions for the interviewer.',
      'Repeating the same mock question until it is memorised.',
      'Studying evenly instead of on the weakest, highest-weight areas.'
    ],
    recap: [
      'Loops usually combine screen, coding, AI system design, debugging and behavioural rounds.',
      'Mocks should be timed, spoken, recorded and scored straight after.',
      'Use STAR, with most of the answer on what you did; prepare five or six adaptable stories.',
      'Ask questions about evals, incidents and when not to use AI.',
      'Turn rubric scores into a weighted study plan and re-test weekly.'
    ],
    exercises: [
      {
        id: 'mock-order',
        kind: 'scenario',
        type: 'order',
        title: 'Plan a 45-minute design round',
        instructions: '<p>Order the parts of a 45-minute AI system design round.</p>',
        items: ['Clarify requirements and constraints (5 min)', 'Estimate load and cost (3 min)', 'Draw the core path (10 min)', 'Add retrieval, tools and approval (10 min)', 'Cover evals, safety and operations (10 min)', 'Trade-offs, then your questions (7 min)'],
        hint: 'Understand, size, build up, then reflect.'
      },
      {
        id: 'mock-star',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part of STAR?',
        instructions: '<p>Sort each sentence of a behavioural answer into its STAR part.</p>',
        buckets: ['Situation', 'Task', 'Action', 'Result'],
        items: [
          { text: 'Our support bot started giving wrong delivery dates during the December sale.', bucket: 'Situation', why: 'Context.' },
          { text: 'I was on call and owned the retrieval pipeline.', bucket: 'Task', why: 'Your responsibility.' },
          { text: 'I compared failing traces with good ones and found the delivery table had not been re-indexed.', bucket: 'Action', why: 'What you did.' },
          { text: 'I re-ran ingestion, added an alert for failed ingestion jobs, and added 20 cases to the eval set.', bucket: 'Action', why: 'More of what you did.' },
          { text: 'Wrong-date complaints dropped to zero within an hour, and the alert caught a failure two weeks later.', bucket: 'Result', why: 'Outcome with evidence.' },
          { text: 'I learned to check data freshness before suspecting the model.', bucket: 'Result', why: 'What you learned.' }
        ],
        hint: 'Context, responsibility, your actions, outcome.'
      },
      {
        id: 'mock-score',
        title: 'Score a mock round',
        instructions: `<p>Write <code>scoreMock(scores, weights)</code>. <code>scores</code> maps rubric areas to a self-score from 1 to 4; <code>weights</code> maps the same areas to weights. Areas in weights but missing from scores count as 1.</p>
          <p>Return <code>{ total, level, weakest }</code>: <code>total</code> is the weighted average (rounded to 2 decimals); <code>level</code> is <code>'ready'</code> if total ≥ 3.2 and no area is below 2, <code>'close'</code> if total ≥ 2.5, else <code>'keep practising'</code>; <code>weakest</code> lists the areas with the lowest score, in weights order.</p>`,
        starter: `function scoreMock(scores, weights) {
}
`,
        solution: `function scoreMock(scores, weights) {
  const areas = Object.keys(weights);
  const s = (a) => (scores[a] === undefined ? 1 : scores[a]);
  const wsum = areas.reduce((t, a) => t + weights[a], 0);
  const total = +(areas.reduce((t, a) => t + s(a) * weights[a], 0) / wsum).toFixed(2);
  const min = Math.min(...areas.map(s));
  const level = total >= 3.2 && min >= 2 ? 'ready' : total >= 2.5 ? 'close' : 'keep practising';
  return { total, level, weakest: areas.filter((a) => s(a) === min) };
}
`,
        tests: `
          const w = { clarify: 1, estimate: 1, design: 3, evals: 2, safety: 2, communication: 1 };
          test('close', () => assertEqual(scoreMock({ clarify: 4, estimate: 2, design: 3, evals: 2, safety: 3, communication: 4 }, w), { total: 2.9, level: 'close', weakest: ['estimate', 'evals'] }));
          test('ready', () => assertEqual(scoreMock({ clarify: 4, estimate: 3, design: 4, evals: 3, safety: 3, communication: 4 }, w).level, 'ready'));
          test('one very weak area blocks ready', () => assertEqual(scoreMock({ clarify: 4, estimate: 1, design: 4, evals: 4, safety: 4, communication: 4 }, w).level, 'close'));
          test('missing counts as 1', () => assertEqual(scoreMock({}, { a: 1, b: 1 }), { total: 1, level: 'keep practising', weakest: ['a', 'b'] }));
        `,
        hint: 'Default missing scores to 1 with a small helper.'
      }
    ],
    quiz: [
      { q: 'What does a behavioural round check?', options: ['Typing speed', 'Collaboration, ownership, judgement and learning', 'Knowledge of model internals', 'Maths'], answer: 1, explain: 'How you work with people and problems.' },
      { q: 'In a STAR answer, where should most of the time go?', options: ['Situation', 'Task', 'Action: what you did', 'Result'], answer: 2, explain: 'Specific actions are what interviewers assess.' },
      { q: 'What makes a take-home stand out?', options: ['Maximum features', 'Small scope, clear README with decisions and an eval, within the time', 'No tests', 'A long video'], answer: 1, explain: 'Judgement over volume.' },
      { q: 'Which is a good question to ask an AI team?', options: ['What is the salary of the CEO?', 'How do you evaluate prompt or model changes before they ship?', 'Can I skip code review?', 'None'], answer: 1, explain: 'It reveals their practice.' },
      { q: 'Why score yourself right after a mock?', options: ['To feel good', 'You still remember what you skipped', 'It is required', 'Scores expire'], answer: 1, explain: 'Honest, fresh feedback.' },
      { q: 'Where should next week\'s practice go?', options: ['Evenly everywhere', 'Weak areas with high weight in the loop', 'Your strongest area', 'Only behavioural'], answer: 1, explain: 'Biggest gain per hour.' }
    ],
    project: {
      id: 'mock-project',
      title: 'A weighted study plan',
      instructions: `<p>Write <code>studyPlan(scores, weights, hours, { minBlock = 1 } = {})</code>. For each area, its <b>need</b> is <code>(4 − score) × weight</code> (missing scores count as 1). Areas with need 0 get no hours.</p>
        <ul>
          <li>Share <code>hours</code> in proportion to need, in whole blocks of <code>minBlock</code> hours: first give each area <code>Math.floor(hours × need ÷ totalNeed ÷ minBlock) × minBlock</code>.</li>
          <li>Hand out the remaining blocks one at a time to the areas with the largest leftover fraction (the part lost by rounding down), largest first, ties by higher need, then by weights order.</li>
        </ul>
        <p>Return <code>[{ area, hours }]</code> for areas with hours &gt; 0, sorted by hours (most first), ties in weights order. If total need is 0, return <code>[]</code>.</p>`,
      starter: `function studyPlan(scores, weights, hours, { minBlock = 1 } = {}) {
}
`,
      solution: `function studyPlan(scores, weights, hours, { minBlock = 1 } = {}) {
  const areas = Object.keys(weights);
  const need = areas.map((a) => (4 - (scores[a] === undefined ? 1 : scores[a])) * weights[a]);
  const totalNeed = need.reduce((t, n) => t + n, 0);
  if (totalNeed <= 0) return [];
  const exact = need.map((n) => hours * n / totalNeed / minBlock);
  const blocks = exact.map((e) => Math.floor(e));
  let left = Math.floor(hours / minBlock) - blocks.reduce((t, b) => t + b, 0);
  const order = areas.map((a, i) => i).filter((i) => need[i] > 0)
    .sort((i, j) => (exact[j] - blocks[j]) - (exact[i] - blocks[i]) || need[j] - need[i] || i - j);
  for (let k = 0; left > 0 && order.length; k = (k + 1) % order.length, left--) blocks[order[k]]++;
  return areas.map((a, i) => ({ area: a, hours: blocks[i] * minBlock, i }))
    .filter((r) => r.hours > 0)
    .sort((x, y) => y.hours - x.hours || x.i - y.i)
    .map(({ area, hours }) => ({ area, hours }));
}
`,
      tests: `
        const w = { concepts: 1, design: 3, debugging: 2, behavioural: 1 };
        test('weighted plan', () => assertEqual(studyPlan({ concepts: 3, design: 2, debugging: 2, behavioural: 4 }, w, 10), [{ area: 'design', hours: 5 }, { area: 'debugging', hours: 4 }, { area: 'concepts', hours: 1 }]));
        test('two-hour blocks', () => assertEqual(studyPlan({ concepts: 3, design: 2, debugging: 2, behavioural: 4 }, w, 10, { minBlock: 2 }), [{ area: 'design', hours: 6 }, { area: 'debugging', hours: 4 }]));
        test('all strong', () => assertEqual(studyPlan({ concepts: 4, design: 4, debugging: 4, behavioural: 4 }, w, 10), []));
        test('missing scores count as 1', () => assertEqual(studyPlan({}, { a: 1, b: 2 }, 6), [{ area: 'b', hours: 4 }, { area: 'a', hours: 2 }]));
      `,
      hint: 'This is the largest-remainder method: floor first, then hand out what is left.'
    }
  });
})();
