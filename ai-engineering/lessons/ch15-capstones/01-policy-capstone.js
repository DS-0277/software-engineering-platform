(function () {
  window.LESSONS.push({
    id: 'policy-capstone',
    title: 'Capstone: A Policy Assistant',
    summary: 'Build the whole Oak & Linen policy assistant end to end: a written brief, retrieval with a relevance bar, region-aware answers with citations, abstention when the help centre has no answer, and a frozen evaluation that tells you whether a change made it better or worse.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <figure class="ai-cover"><img src="images/oak-shipping.jpg" alt="An oak board holding a wooden device with a screen, a dashboard of small charts, a row of round tokens for code, layers, settings, a shield and a rocket, and a browser window."><figcaption>Code, checks, safety and launch, joined on one board.</figcaption></figure>
          <p>This chapter puts the course together in three builds, then reviews everything before the final exam. The first build is the one most teams start with: a <b>policy assistant</b> that answers customer questions from the Oak &amp; Linen help centre (<code>AI.docs</code>, 20 articles).</p>
          <p>Write the brief before any code. A good brief is short and testable:</p>
          <ul>
            <li><b>Users and tasks</b>: shoppers asking about returns, delivery, payment, care and warranty, in the UK and Ireland.</li>
            <li><b>Must</b>: answer only from the help centre, cite the article id for every answer, and never quote another region\'s policy.</li>
            <li><b>Must never</b>: invent a policy, or answer when no article supports it. Say so and offer a person instead.</li>
            <li><b>Good looks like</b>: on a frozen set of questions, at least 90% cite the right article and every out-of-scope question abstains.</li>
          </ul>
          <p>Every later decision (threshold, prompt, model) is checked against that last line.</p>`
      },
      {
        heading: 'The pipeline',
        html: `
          <p>The assistant is the RAG pipeline from Chapter 6, with the checks from Chapters 9 and 10 around it:</p>
          <ol>
            <li><b>Ingest</b>: one article per chunk here (they are short), with id, title, region and updated date as metadata.</li>
            <li><b>Retrieve</b>: vector search for meaning, so "money back" finds the refund article. Keep hits above a <b>relevance bar</b>: below it, nothing is a match.</li>
            <li><b>Filter</b>: drop articles meant for other regions, so a UK customer never gets an Ireland-only rule.</li>
            <li><b>Answer or abstain</b>: with no article left, abstain. Otherwise answer from the top article and cite it.</li>
            <li><b>Check</b>: in code, confirm every cited id was in the retrieved set before the answer is shown.</li>
          </ol>
          <p>Try it below: move the relevance bar and watch which questions get answered, which abstain, and what the frozen evaluation says.</p>`
      },
      {
        heading: 'Building it',
        html: `
          <p>Here is a first version. A real build would pass the top articles to a model with an instruction to answer only from them (Lesson 6.4). Quoting the top article directly keeps this one deterministic, so its evaluation is easy to read.</p>`,
        examples: [
          {
            code: `function answerPolicy(question, region) {
  const hits = AI.vectorSearch(AI.docs, question, 5).filter((h) => h.score >= 0.5);
  const docs = hits.map((h) => AI.docs.find((d) => d.id === h.id))
    .filter((d) => d.region === 'all' || d.region === region);
  if (!docs.length) return { status: 'abstained', answer: 'I could not find that in our help centre. I can pass you to a person.', citations: [] };
  return { status: 'answered', answer: docs[0].text + ' [' + docs[0].id + ']', citations: docs.slice(0, 2).map((d) => d.id) };
}
console.log(answerPolicy('How many days do I have to return in Ireland?', 'ie'));
console.log(answerPolicy('What are your store opening hours?', 'uk'));`
          }
        ]
      },
      {
        heading: 'The frozen evaluation',
        html: `
          <p>A <b>frozen evaluation</b> is a fixed list of questions with the expected article (or <code>null</code> for "should abstain"). It never changes during an experiment, so two runs can be compared fairly. Keep both kinds of case:</p>
          <table class="tbl">
            <tr><th>Question</th><th>Region</th><th>Expected</th></tr>
            <tr><td>How do I clean my linen cover?</td><td>uk</td><td>PRD-02</td></tr>
            <tr><td>How many days do I have to return in Ireland?</td><td>ie</td><td>RET-05</td></tr>
            <tr><td>I was charged twice</td><td>uk</td><td>PAY-02</td></tr>
            <tr><td>Do you sell gift wrapping?</td><td>uk</td><td>abstain</td></tr>
            <tr><td>What are your store opening hours?</td><td>ie</td><td>abstain</td></tr>
          </table>
          <p>Report more than one number. <b>Citation hit rate</b> (answered questions whose citations include the expected article), <b>abstention accuracy</b> (out-of-scope questions that abstained) and <b>false abstentions</b> (answerable questions it refused) pull against each other. Raising the relevance bar improves abstention and hurts the hit rate.</p>
          <p>Every failure you find in testing or production becomes a new row (Lesson 9.2). The version above fails two answerable questions: "I was charged twice" (vector search ranks the general payment articles first) and "How long does delivery take?" (the express article outranks the standard one). Keyword search ranks the right article first for both, so a hybrid of keyword and vector search (Lesson 5.5) is the next experiment, and the eval tells you whether it worked.</p>`
      },
      {
        heading: 'Ready to show',
        html: `
          <ul>
            <li>A README with the brief, the pipeline diagram and how to run it.</li>
            <li>The frozen eval and its latest results, with the failures listed, not hidden.</li>
            <li>A cost and latency estimate per question (Lesson 1.5).</li>
            <li>Known limits: stale articles, questions that need an order lookup (the next capstone), languages you have not tested.</li>
          </ul>`,
        tip: 'Show the failures in your write-up. "It cites the right article 92% of the time; here are the 8% and what I would try next" is far more convincing than "it works".'
      }
    ],
    mistakes: [
      'Starting with a prompt instead of a brief and a frozen evaluation.',
      'No relevance bar, so out-of-scope questions get a confident wrong answer.',
      'Ignoring region metadata, so UK customers are quoted Ireland\'s 45-day return window.',
      'Trusting citations without checking the ids were in the retrieved set.',
      'Changing the eval set during an experiment, so results cannot be compared.',
      'Reporting one number and hiding the trade-off between answering and abstaining.'
    ],
    recap: [
      'Write a short, testable brief: users, musts, must-nevers and what good looks like.',
      'Retrieve, filter by region, then answer with a citation or abstain.',
      'A relevance bar is what makes abstention possible.',
      'A frozen evaluation with answerable and out-of-scope questions measures every change.',
      'Report hit rate, abstention accuracy and false abstentions together.'
    ],
    exercises: [
      {
        id: 'pol-order',
        kind: 'scenario',
        type: 'order',
        title: 'Build in order',
        instructions: '<p>Order the steps for building the policy assistant.</p>',
        items: ['Write the brief with must-nevers', 'Freeze an evaluation set', 'Build retrieval with a relevance bar', 'Add region filtering and citations', 'Run the evaluation and read the failures', 'Fix one thing and run it again'],
        hint: 'Decide what good means before you build.'
      },
      {
        id: 'pol-answer',
        title: 'Answer or abstain',
        instructions: `<p>Write <code>answerPolicy(question, region, bar = 0.5)</code>:</p>
          <ol>
            <li>Take <code>AI.vectorSearch(AI.docs, question, 5)</code> and keep hits with <code>score >= bar</code>.</li>
            <li>Look up each article in <code>AI.docs</code>; keep those whose <code>region</code> is <code>'all'</code> or the given region.</li>
            <li>If none are left, return <code>{ status: 'abstained', citations: [] }</code>.</li>
            <li>Otherwise return <code>{ status: 'answered', answer, citations }</code>, where <code>answer</code> is the first article\'s text followed by <code>' [ID]'</code>, and <code>citations</code> are the ids of the first two articles.</li>
          </ol>`,
        starter: `function answerPolicy(question, region, bar = 0.5) {
}
`,
        solution: `function answerPolicy(question, region, bar = 0.5) {
  const docs = AI.vectorSearch(AI.docs, question, 5)
    .filter((h) => h.score >= bar)
    .map((h) => AI.docs.find((d) => d.id === h.id))
    .filter((d) => d.region === 'all' || d.region === region);
  if (!docs.length) return { status: 'abstained', citations: [] };
  return { status: 'answered', answer: docs[0].text + ' [' + docs[0].id + ']', citations: docs.slice(0, 2).map((d) => d.id) };
}
`,
        tests: `
          test('Irish return window comes first', () => assertEqual(answerPolicy('How many days do I have to return in Ireland?', 'ie').citations[0], 'RET-05'));
          test('UK customers never see the Irish article', () => assert(!answerPolicy('How many days do I have to return in Ireland?', 'uk').citations.includes('RET-05')));
          test('answer quotes and cites', () => assertEqual(answerPolicy('How do I clean my linen cover?', 'uk').answer, AI.docs.find((d) => d.id === 'PRD-02').text + ' [PRD-02]'));
          test('out of scope abstains', () => assertEqual(answerPolicy('What are your store opening hours?', 'uk'), { status: 'abstained', citations: [] }));
          test('bar is respected', () => assertEqual(answerPolicy('Can I get my money back?', 'uk', 0.99).status, 'abstained'));
        `,
        hint: 'Chain filter, map, filter; then check whether anything is left.'
      },
      {
        id: 'pol-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which number moved?',
        instructions: '<p>Sort each result change into the metric it mainly affects.</p>',
        buckets: ['Citation hit rate', 'Abstention accuracy', 'False abstentions'],
        items: [
          { text: 'The bot now refuses "how long is delivery?"', bucket: 'False abstentions', why: 'An answerable question was refused.' },
          { text: '"Do you sell gift wrapping?" now gets a made-up answer', bucket: 'Abstention accuracy', why: 'An out-of-scope question was answered.' },
          { text: '"Charged twice" now cites the double-charge article', bucket: 'Citation hit rate', why: 'The right article is cited.' },
          { text: 'Store opening hours now returns "I could not find that"', bucket: 'Abstention accuracy', why: 'Correctly abstained.' },
          { text: 'Raising the bar to 0.98 stops it answering refund questions', bucket: 'False abstentions', why: 'Too strict a bar refuses good questions.' }
        ],
        hint: 'Was the question answerable or not?'
      }
    ],
    quiz: [
      { q: 'What should exist before the first prompt is written?', options: ['A fine-tuned model', 'A short brief and a frozen evaluation set', 'A dashboard', 'A logo'], answer: 1, explain: 'They define what good means and how you will know.' },
      { q: 'What makes abstention possible in retrieval?', options: ['A higher temperature', 'A relevance bar: below it, nothing counts as a match', 'More chunks', 'A longer prompt'], answer: 1, explain: 'Without a bar there is always a "best" match.' },
      { q: 'A UK customer is quoted Ireland\'s 45-day return window. What is missing?', options: ['A bigger model', 'Region filtering on article metadata', 'Streaming', 'Caching'], answer: 1, explain: 'Use article metadata to filter out other regions.' },
      { q: 'Why must the eval set stay frozen during an experiment?', options: ['It is faster', 'So runs before and after a change can be compared fairly', 'Licences require it', 'It never matters'], answer: 1, explain: 'Change one thing at a time.' },
      { q: 'You raise the relevance bar. What usually happens?', options: ['Everything improves', 'Abstention accuracy rises and false abstentions rise too', 'Nothing', 'Cost doubles'], answer: 1, explain: 'It is a trade-off, so report both.' },
      { q: 'How should cited ids be checked?', options: ['Trust the model', 'In code: every cited id must be in the retrieved set', 'By the user', 'They cannot be'], answer: 1, explain: 'A cheap check that catches invented citations.' }
    ],
    project: {
      id: 'pol-project',
      title: 'Score the frozen evaluation',
      instructions: `<p>Write <code>runEval(answerFn, golden)</code>. Each golden case is <code>{ q, region, expected }</code>, where <code>expected</code> is an article id or <code>null</code> (should abstain). <code>answerFn(q, region)</code> returns <code>{ status, citations }</code>.</p>
        <p>Return <code>{ hitRate, abstainAccuracy, falseAbstentions, failures }</code>:</p>
        <ul>
          <li><code>hitRate</code>: among cases with an expected id, the share that were answered and include the expected id in <code>citations</code>, rounded to 2 decimals.</li>
          <li><code>abstainAccuracy</code>: among cases expecting <code>null</code>, the share with <code>status 'abstained'</code>, rounded to 2 decimals.</li>
          <li><code>falseAbstentions</code>: how many cases with an expected id abstained.</li>
          <li><code>failures</code>: the questions of every failing case, in order.</li>
        </ul>
        <p>If a group is empty, its rate is <code>null</code>.</p>`,
      starter: `function runEval(answerFn, golden) {
}
`,
      solution: `function runEval(answerFn, golden) {
  const r2 = (x) => Math.round(x * 100) / 100;
  let hits = 0, answerable = 0, abstainOk = 0, outOfScope = 0, falseAbstentions = 0;
  const failures = [];
  for (const c of golden) {
    const res = answerFn(c.q, c.region);
    if (c.expected === null) {
      outOfScope++;
      if (res.status === 'abstained') abstainOk++; else failures.push(c.q);
    } else {
      answerable++;
      if (res.status === 'abstained') falseAbstentions++;
      if (res.status === 'answered' && res.citations.includes(c.expected)) hits++; else failures.push(c.q);
    }
  }
  return {
    hitRate: answerable ? r2(hits / answerable) : null,
    abstainAccuracy: outOfScope ? r2(abstainOk / outOfScope) : null,
    falseAbstentions,
    failures
  };
}
`,
      tests: `
        const fake = (table) => (q) => table[q] || { status: 'abstained', citations: [] };
        const golden = [
          { q: 'clean linen', region: 'uk', expected: 'PRD-02' },
          { q: 'return ireland', region: 'ie', expected: 'RET-05' },
          { q: 'charged twice', region: 'uk', expected: 'PAY-02' },
          { q: 'gift wrap', region: 'uk', expected: null },
          { q: 'opening hours', region: 'ie', expected: null }
        ];
        const fn = fake({
          'clean linen': { status: 'answered', citations: ['PRD-02', 'PRD-03'] },
          'return ireland': { status: 'answered', citations: ['RET-05'] },
          'charged twice': { status: 'answered', citations: ['PAY-01', 'PAY-03'] },
          'opening hours': { status: 'answered', citations: ['RET-02'] }
        });
        test('mixed results', () => assertEqual(runEval(fn, golden), { hitRate: 0.67, abstainAccuracy: 0.5, falseAbstentions: 0, failures: ['charged twice', 'opening hours'] }));
        test('refuses everything', () => assertEqual(runEval(fake({}), golden), { hitRate: 0, abstainAccuracy: 1, falseAbstentions: 3, failures: ['clean linen', 'return ireland', 'charged twice'] }));
        test('empty groups are null', () => assertEqual(runEval(fake({}), [{ q: 'x', region: 'uk', expected: null }]), { hitRate: null, abstainAccuracy: 1, falseAbstentions: 0, failures: [] }));
        test('works with the real assistant', () => {
          const answer = (q, region) => {
            const docs = AI.vectorSearch(AI.docs, q, 5).filter((h) => h.score >= 0.5).map((h) => AI.docs.find((d) => d.id === h.id)).filter((d) => d.region === 'all' || d.region === region);
            return docs.length ? { status: 'answered', citations: docs.slice(0, 2).map((d) => d.id) } : { status: 'abstained', citations: [] };
          };
          assertEqual(runEval(answer, [{ q: 'How do I clean my linen cover?', region: 'uk', expected: 'PRD-02' }, { q: 'Do you sell gift wrapping?', region: 'uk', expected: null }]).failures, []);
        });
      `,
      hint: 'Count the two groups separately; a case fails if it is not a hit (answerable) or not an abstention (out of scope).'
    }
  });
})();
