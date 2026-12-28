(function () {
  window.LESSONS.push({
    id: 'course-review',
    title: 'Course Review and Final Exam',
    summary: 'The whole course on one page: what each chapter added, the habits that run through all of them, a self-check that points you to the lessons worth revisiting, how the final exam works, and what to put in your portfolio next.',
    sections: [
      {
        heading: 'The course on one page',
        html: `
          <table class="tbl">
            <tr><th>Chapters</th><th>What you can now do</th></tr>
            <tr><td>1–3 Foundations, how LLMs work, APIs</td><td>Frame a feature, pick a model on quality, latency and cost, and call it with streaming, retries and adapters.</td></tr>
            <tr><td>4 Prompt and context</td><td>Write clear instructions, few-shot examples and structured output, and budget the context window.</td></tr>
            <tr><td>5–6 Vectors and RAG</td><td>Embed, index and search; chunk, rerank, ground answers with citations, diagnose retrieval failures, and build a private legal assistant.</td></tr>
            <tr><td>7–8 Tools and agents</td><td>Design tool contracts, run the tool loop, handle side effects, use MCP, and bound agents with budgets and approval.</td></tr>
            <tr><td>9 Evaluation</td><td>Build golden sets, pick metrics, calibrate LLM judges, involve people, and run evals in CI.</td></tr>
            <tr><td>10 Safety</td><td>Defend against injection, add guardrails, protect personal data, reduce hallucinations and gate releases.</td></tr>
            <tr><td>11 Production</td><td>Serve, stream, cut cost, observe with traces, roll out safely, and decide when to self-host.</td></tr>
            <tr><td>12–13 Multimodal, customising</td><td>Handle images, documents and voice; choose between prompting, RAG and fine-tuning, and evaluate a tuned model.</td></tr>
            <tr><td>14–15 Interviews, capstones</td><td>Explain, design and debug out loud, and ship three working builds.</td></tr>
          </table>`
      },
      {
        heading: 'Five habits that run through everything',
        html: `
          <ol>
            <li><b>Measure first.</b> A frozen evaluation and clear metrics before any change, and after every one.</li>
            <li><b>Ground the model.</b> Give it the facts it needs, ask for citations, and let it abstain.</li>
            <li><b>Constrain in code.</b> Schemas, gates, limits and budgets live in code, not only in the prompt.</li>
            <li><b>Observe.</b> Trace every request with versions, so a bad answer can be explained and fixed.</li>
            <li><b>Keep people in the loop</b> where mistakes are costly: approval for actions, review for risky outputs, an easy way to reach a person.</li>
          </ol>
          <p>Most interview answers and most design reviews come back to these five.</p>`
      },
      {
        heading: 'Check yourself',
        html: `
          <p>Rate yourself honestly in each area from 1 (I could not explain it) to 4 (I could teach it). The chart shows the shape of what you know, and the list suggests lessons to revisit before the exam, weakest first.</p>`
      },
      {
        heading: 'The final exam',
        html: `
          <p>The <a href="#/final">final exam</a> mixes questions from every chapter: ideas, scenarios and quick numbers. You need <b>70%</b> to pass, and you can retake it as often as you like. Each answer explains itself, so a wrong answer is a pointer to a lesson.</p>
          <ul>
            <li>Do the self-check above first and revisit your two weakest areas.</li>
            <li>Take it in one sitting, without notes, the first time. That tells you what you really know.</li>
            <li>Note every question you got wrong, read the lesson it came from, then retake it a day later.</li>
          </ul>`
      },
      {
        heading: 'What to do next',
        html: `
          <ul>
            <li><b>Portfolio</b>: put the three capstones on GitHub, each with a README, evaluation results including failures, a cost estimate, safety notes and a short demo.</li>
            <li><b>Use a real model</b>: swap the toy model for a provider through the adapter pattern from Chapter 3, and rerun your frozen evaluation to compare.</li>
            <li><b>Build one thing of your own</b> on data you know, from brief to rollback drill.</li>
            <li><b>Keep up</b>: models, prices and APIs change every few months. Re-check facts against provider documentation before relying on them.</li>
          </ul>`,
        tip: 'Recruiters and interviewers remember one project explained well, with its numbers and its failures, far more than a list of ten demos.'
      }
    ],
    mistakes: [
      'Taking the exam before revisiting weak areas.',
      'Retaking the exam until you pass without reading why answers were wrong.',
      'A portfolio of demos with no evaluation or cost numbers.',
      'Hiding the failures in a project write-up.',
      'Assuming today\'s model prices and limits will still hold next year.'
    ],
    recap: [
      'The course goes from calling a model to shipping, evaluating and securing AI products.',
      'Five habits: measure first, ground, constrain in code, observe, keep people in the loop.',
      'Self-check, revisit the weakest areas, then take the final exam (70% to pass).',
      'Show your capstones with evaluations, costs, safety notes and failures.',
      'Keep facts fresh: models and prices change quickly.'
    ],
    exercises: [
      {
        id: 'rev-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which habit fixes it?',
        instructions: '<p>Sort each problem into the habit that fixes it.</p>',
        buckets: ['Measure first', 'Ground the model', 'Constrain in code', 'Observe', 'People in the loop'],
        items: [
          { text: 'Nobody can tell if the new prompt is better', bucket: 'Measure first', why: 'Run the frozen eval before and after.' },
          { text: 'The bot invents a returns policy', bucket: 'Ground the model', why: 'Retrieve the policy and require a citation.' },
          { text: 'The agent refunded £900 after a persuasive message', bucket: 'Constrain in code', why: 'A gate with limits and ownership checks.' },
          { text: 'A user reports one bad answer and nobody can find why', bucket: 'Observe', why: 'Traces with versions explain any request.' },
          { text: 'Large account changes happen with no review', bucket: 'People in the loop', why: 'Costly actions need approval.' },
          { text: 'JSON output breaks the app one time in fifty', bucket: 'Constrain in code', why: 'Schemas and validation with a retry.' }
        ],
        hint: 'Ask what would have prevented it.'
      },
      {
        id: 'rev-est',
        kind: 'estimate',
        title: 'Monthly cost of the policy assistant',
        instructions: '<p>The policy assistant gets 30,000 questions a month. Each uses 1,200 input tokens and 150 output tokens. The model costs $1 per million input tokens and $5 per million output tokens. What is the monthly model bill in dollars?</p>',
        answer: 58.5,
        range: [55, 62],
        unit: '$',
        steps: ['Input: 30,000 × 1,200 = 36 million tokens → $36', 'Output: 30,000 × 150 = 4.5 million tokens → $22.50', 'Total: $58.50 a month'],
        hint: 'Work out input and output separately, then add.'
      },
      {
        id: 'rev-plan',
        title: 'A revision plan',
        instructions: `<p>Write <code>revisionPlan(scores, lessonsByArea)</code>. <code>scores</code> maps an area to a self-rating from 1 to 4. <code>lessonsByArea</code> maps each area to lesson ids, and its key order is the course order.</p>
          <p>Return the areas rated below 3 as <code>[{ area, score, lessons }]</code>, weakest first; ties keep course order. An area with no score counts as 1.</p>`,
        starter: `function revisionPlan(scores, lessonsByArea) {
}
`,
        solution: `function revisionPlan(scores, lessonsByArea) {
  return Object.keys(lessonsByArea)
    .map((area, i) => ({ area, score: scores[area] ?? 1, lessons: lessonsByArea[area], i }))
    .filter((a) => a.score < 3)
    .sort((a, b) => a.score - b.score || a.i - b.i)
    .map(({ area, score, lessons }) => ({ area, score, lessons }));
}
`,
        tests: `
          const map = { APIs: ['streaming', 'errors-retries'], RAG: ['grounded-answers', 'rag-failures'], Agents: ['bounding-agents'], Evaluation: ['golden-datasets', 'evals-in-ci'] };
          test('weakest first', () => assertEqual(revisionPlan({ APIs: 2, RAG: 1, Agents: 4, Evaluation: 2 }, map), [{ area: 'RAG', score: 1, lessons: ['grounded-answers', 'rag-failures'] }, { area: 'APIs', score: 2, lessons: ['streaming', 'errors-retries'] }, { area: 'Evaluation', score: 2, lessons: ['golden-datasets', 'evals-in-ci'] }]));
          test('missing counts as 1', () => assertEqual(revisionPlan({ APIs: 3, RAG: 3, Evaluation: 4 }, map), [{ area: 'Agents', score: 1, lessons: ['bounding-agents'] }]));
          test('all strong', () => assertEqual(revisionPlan({ APIs: 3, RAG: 4, Agents: 3, Evaluation: 3 }, map), []));
        `,
        hint: 'Keep each area\'s position so ties can fall back to it.'
      }
    ],
    quiz: [
      { q: 'Which habit comes before changing a prompt?', options: ['Observe', 'Measure first: run the frozen evaluation', 'Add a person', 'Fine-tune'], answer: 1, explain: 'Without a baseline you cannot tell if it helped.' },
      { q: 'Where do refund limits belong?', options: ['In the prompt only', 'In code, in a gate before the tool runs', 'In the README', 'Nowhere'], answer: 1, explain: 'Constrain in code.' },
      { q: 'What score passes the final exam?', options: ['50%', '60%', '70%', '100%'], answer: 2, explain: 'You can retake it as often as you like.' },
      { q: 'What makes a capstone convincing in a portfolio?', options: ['A long list of features', 'Evaluation results including failures, a cost estimate and safety notes', 'A logo', 'Hiding limitations'], answer: 1, explain: 'Numbers and honest failures show judgement.' },
      { q: 'You move from the toy model to a real provider. What do you rerun?', options: ['Nothing', 'The frozen evaluation, to compare', 'Only the unit tests for the UI', 'The final exam'], answer: 1, explain: 'Same eval, new model, fair comparison.' },
      { q: 'Why re-check model prices and limits before relying on them?', options: ['They never change', 'They change every few months', 'Exams require it', 'For fun'], answer: 1, explain: 'Keep facts fresh.' }
    ],
    project: {
      id: 'rev-project',
      title: 'Is the capstone ready to show?',
      instructions: `<p>Write <code>portfolioCheck(project)</code>. Check these in order and list the label of each one that is missing:</p>
        <ol>
          <li><code>'README'</code>: <code>project.readme</code> is a string of at least 200 characters.</li>
          <li><code>'evaluation'</code>: <code>project.eval</code> has <code>cases</code> of at least 20 and a <code>passRate</code> between 0 and 1.</li>
          <li><code>'failures listed'</code>: if <code>passRate</code> is below 1, <code>project.eval.failures</code> is a non-empty array. (Skip this check when the evaluation itself is missing.)</li>
          <li><code>'cost estimate'</code>: <code>project.costPerMonth</code> is a number above 0.</li>
          <li><code>'safety notes'</code>: <code>project.safetyNotes</code> is a non-empty array.</li>
          <li><code>'demo'</code>: <code>project.demoUrl</code> starts with <code>https://</code>.</li>
        </ol>
        <p>Return <code>{ ready, missing }</code>, where <code>ready</code> is true when nothing is missing.</p>`,
      starter: `function portfolioCheck(project) {
}
`,
      solution: `function portfolioCheck(project) {
  const missing = [];
  if (!(typeof project.readme === 'string' && project.readme.length >= 200)) missing.push('README');
  const ev = project.eval;
  const evOk = ev && ev.cases >= 20 && typeof ev.passRate === 'number' && ev.passRate >= 0 && ev.passRate <= 1;
  if (!evOk) missing.push('evaluation');
  else if (ev.passRate < 1 && !(Array.isArray(ev.failures) && ev.failures.length)) missing.push('failures listed');
  if (!(typeof project.costPerMonth === 'number' && project.costPerMonth > 0)) missing.push('cost estimate');
  if (!(Array.isArray(project.safetyNotes) && project.safetyNotes.length)) missing.push('safety notes');
  if (!(typeof project.demoUrl === 'string' && project.demoUrl.startsWith('https://'))) missing.push('demo');
  return { ready: missing.length === 0, missing };
}
`,
      tests: `
        const good = { readme: 'x'.repeat(240), eval: { cases: 40, passRate: 0.92, failures: ['charged twice', 'gift wrap'] }, costPerMonth: 58.5, safetyNotes: ['No refunds above £50 without approval'], demoUrl: 'https://example.com/demo' };
        test('ready', () => assertEqual(portfolioCheck(good), { ready: true, missing: [] }));
        test('hidden failures', () => assertEqual(portfolioCheck({ ...good, eval: { cases: 40, passRate: 0.92 } }), { ready: false, missing: ['failures listed'] }));
        test('perfect score needs no failures', () => assertEqual(portfolioCheck({ ...good, eval: { cases: 25, passRate: 1 } }).ready, true));
        test('small eval', () => assertEqual(portfolioCheck({ ...good, eval: { cases: 8, passRate: 0.9 } }).missing, ['evaluation']));
        test('empty project', () => assertEqual(portfolioCheck({}), { ready: false, missing: ['README', 'evaluation', 'cost estimate', 'safety notes', 'demo'] }));
        test('http demo', () => assertEqual(portfolioCheck({ ...good, demoUrl: 'http://example.com' }).missing, ['demo']));
      `,
      hint: 'One if per rule, pushing the label when the rule fails.'
    }
  });
})();
