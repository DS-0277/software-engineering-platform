(function () {
  window.LESSONS.push({
    id: 'grounded-answers',
    title: 'Grounded Answers and Citations',
    summary: 'Getting the model to answer only from the retrieved sources, citation formats that can be checked by code, verifying citations before showing them, handling sources that disagree or are out of date, choosing between a refusal and a partial answer, and showing sources to people.',
    sections: [
      {
        heading: 'Grounded means "supported by these sources"',
        html: `
          <p>An answer is <b>grounded</b> (or <b>faithful</b>) when every claim in it is supported by the passages it was given. That is different from <b>correct</b>: a grounded answer from an outdated document is still wrong, and a correct answer from the model\'s memory is still ungrounded.</p>
          <p>Models drift from their sources in a few typical ways:</p>
          <ul>
            <li><b>Filling gaps</b> with plausible knowledge: the passage says "30 days", the answer adds "and you get free return shipping".</li>
            <li><b>Blending</b> two passages into a claim neither makes.</li>
            <li><b>Overriding</b> the source with training data ("most shops allow 14 days").</li>
            <li><b>Citing the wrong passage</b>, or a passage that does not exist.</li>
          </ul>
          <p>The grounding prompt (Lesson 6.1) reduces these. Checking the output catches what is left.</p>`
      },
      {
        heading: 'Citation formats',
        html: `
          <table class="tbl">
            <tr><th>Format</th><th>Example</th><th>Trade-off</th></tr>
            <tr><td><b>Inline ids</b></td><td>"You have 30 days to return it [RET-01]."</td><td>Simple; easy to parse with a regular expression; sentence-level only.</td></tr>
            <tr><td><b>Structured claims</b></td><td><code>{ "claims": [{ "text": "...", "sources": ["RET-01"] }] }</code></td><td>Easy to check claim by claim (Lesson 4.3); a little less natural to read.</td></tr>
            <tr><td><b>Quoted spans</b></td><td>Each claim includes the exact sentence it relies on</td><td>Strongest check (the quote must appear in the source); longer output.</td></tr>
            <tr><td><b>Provider citation features</b></td><td>The API returns citations pointing to character ranges of documents you passed</td><td>Precise and verified by the provider; ties you to that API\'s format.</td></tr>
          </table>
          <p>Use short, stable ids like <code>RET-01</code> rather than long URLs: models copy short ids accurately, and you can map them back to titles and links in your own code.</p>`
      },
      {
        heading: 'Checking citations',
        html: `
          <p>Never show a citation you have not checked. Cheap checks catch most problems:</p>
          <ol>
            <li><b>Every cited id exists</b> among the passages you sent. An unknown id is a fabricated citation.</li>
            <li><b>Every factual sentence has a citation.</b> Uncited sentences are where unsupported claims hide.</li>
            <li><b>The cited passage supports the sentence.</b> Quick version: key words and numbers of the sentence appear in the passage. Stronger version: a second model call (or a small trained checker) judges support, claim by claim.</li>
          </ol>
          <p>When a check fails, choose a policy: drop the unsupported sentence, retry once with feedback, or show the answer with a warning. The widget shows checks flagging three kinds of problem in a draft answer.</p>`,
        tip: 'Numbers are the best smoke test. If the answer says "45 days" and the cited passage says "30 days", something is wrong, whatever the wording.'
      },
      {
        heading: 'Worked example: catching a wrong number',
        html: `
          <p>Each draft below cites a real article, so checking ids alone would pass all three. Comparing the numbers catches the second. The third gets through, because it invents a promise and uses no number at all.</p>`,
        examples: [
          {
            code: `const drafts = [
  'You can return unused items within 30 days [RET-01].',
  'You can return unused items within 60 days [RET-01].',
  'You can return items even after using them [RET-01].'
];

for (const draft of drafts) {
  const id = draft.match(/\\[([A-Z]+-\\d+)\\]/)[1];
  const source = AI.docs.find((d) => d.id === id);
  const claim = draft.replace(/\\[.*?\\]/g, '');
  const inSource = source.text.match(/\\d+/g) || [];
  const wrong = (claim.match(/\\d+/g) || []).filter((n) => !inSource.includes(n));
  console.log(wrong.length ? 'STOP  ' : 'passes', draft, wrong.length ? '(' + wrong + ' is not in ' + id + ')' : '');
}
console.log('Source:', AI.docs.find((d) => d.id === 'RET-01').text);`
          }
        ],
        tip: 'To catch the third kind, ask the model for the exact words it relied on, and check that they appear in the source. Lesson 6.8 does this for law.'
      },
      {
        heading: 'When sources disagree',
        html: `
          <p>Real collections contain conflicts: an old and a new policy, a general rule and a regional exception, a help article and a forum post.</p>
          <ul>
            <li><b>Prevent at ingestion</b>: remove superseded documents; mark the current version.</li>
            <li><b>Pass dates and scope</b> with each passage (<code>[RET-05 · Ireland · updated 2026-11-20]</code>) and tell the model how to choose: the specific beats the general, newer beats older, official beats community.</li>
            <li><b>Filter by the user\'s context</b> before retrieval (their region, their plan), so the wrong policy never arrives.</li>
            <li><b>Say so</b> when a conflict remains: "The general policy is 30 days, but customers in Ireland have 45 days."</li>
          </ul>`
      },
      {
        heading: 'Refuse, answer partly, or hand over',
        html: `
          <p>When the sources do not fully answer the question, there are three honest options:</p>
          <ul>
            <li><b>Decline</b>: "I could not find that in our help centre." Best when nothing relevant was found.</li>
            <li><b>Partial answer</b>: answer the part the sources cover, and say what is missing. Best when half the question is covered.</li>
            <li><b>Hand over</b>: route to a person or a form, with the question and the retrieved passages attached.</li>
          </ul>
          <p>Track the <b>decline rate</b>. Too high means retrieval is failing or content is missing; zero means the model is probably guessing. In the interface, show the sources as links with titles and dates, so people can check and learn to trust the system for the right reasons.</p>`
      }
    ],
    mistakes: [
      'Treating "it cited something" as "it is supported".',
      'Showing citations to ids that were never retrieved.',
      'Leaving superseded documents in the index and hoping the model picks the newer one.',
      'Passing passages without dates or scope, so the model cannot resolve conflicts.',
      'Aiming for a zero decline rate, which rewards guessing.'
    ],
    recap: [
      'Grounded means every claim is supported by the given sources, which is not the same as correct.',
      'Use short stable ids; inline ids are simple, structured claims and quotes are easier to verify.',
      'Check that cited ids exist, every factual sentence is cited, and the cited passage supports it.',
      'Resolve conflicts with dates, scope, filters and clear rules, or state the conflict.',
      'Decline, answer partly, or hand over when sources fall short; show sources to users.'
    ],
    exercises: [
      {
        id: 'ga-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Supported or not?',
        instructions: '<p>The only source is <b>[RET-01]</b> <i>"Unused items in their original packaging can be returned within 30 days of delivery for a full refund."</i> Is each claim in the answer supported?</p>',
        buckets: ['Supported', 'Not supported'],
        items: [
          { text: '"You can return unused items within 30 days of delivery."', bucket: 'Supported', why: 'Stated directly.' },
          { text: '"Items must be in their original packaging."', bucket: 'Supported', why: 'Stated directly.' },
          { text: '"Return shipping is free."', bucket: 'Not supported', why: 'The source says nothing about shipping cost.' },
          { text: '"You will get a full refund."', bucket: 'Supported', why: 'Stated directly.' },
          { text: '"Refunds arrive within 5 days."', bucket: 'Not supported', why: 'True in RET-04, but not in this source.' },
          { text: '"Used items can be returned within 14 days."', bucket: 'Not supported', why: 'Invented; the source only covers unused items.' }
        ],
        hint: 'Only what the passage itself says counts.'
      },
      {
        id: 'ga-conflict',
        kind: 'scenario',
        type: 'choice',
        title: 'Two policies',
        instructions: '<p>A customer in Ireland asks how long they have to return a chair. Retrieval returns <b>[RET-01]</b> (30 days, region: all) and <b>[RET-05]</b> (Ireland: 45 days). What should the system do?</p>',
        options: [
          { text: 'Answer 30 days, because RET-01 ranked first', why: 'Rank is not authority; the regional rule applies to this customer.' },
          { text: 'Answer 45 days citing RET-05, because the specific Ireland rule overrides the general one, ideally after filtering by the customer\'s region', why: 'Yes. Specific beats general, and a region filter would avoid the conflict entirely.' },
          { text: 'Average them to 37 days', why: 'Neither source says that.' },
          { text: 'Refuse to answer because the sources conflict', why: 'The conflict has a clear resolution here.' }
        ],
        answer: 1,
        hint: 'Which rule applies to this customer?'
      },
      {
        id: 'ga-check',
        title: 'Check the citations',
        instructions: `<p>Write <code>checkCitations(answer, sourceIds)</code>. Split the answer into sentences (split after <code>.</code>, <code>!</code> or <code>?</code> followed by whitespace; trim; ignore empty ones). Find citations written like <code>[RET-01]</code> (capital letters, a dash, digits). Return:</p>
          <ul>
            <li><code>cited</code>: every distinct cited id, in order of first appearance,</li>
            <li><code>unknown</code>: cited ids not in <code>sourceIds</code>,</li>
            <li><code>uncited</code>: sentences that contain no citation,</li>
            <li><code>ok</code>: <code>true</code> only if at least one id is cited, none are unknown and no sentence is uncited.</li>
          </ul>`,
        starter: `function checkCitations(answer, sourceIds) {
}

console.log(checkCitations('You have 30 days [RET-01]. Return shipping is free. Refunds take 5 days [RET-09].', ['RET-01', 'RET-04']));`,
        solution: `function checkCitations(answer, sourceIds) {
  const sentences = String(answer).split(/(?<=[.!?])\\s+/).map((s) => s.trim()).filter(Boolean);
  const cited = [], uncited = [];
  for (const s of sentences) {
    const ids = [...s.matchAll(/\\[([A-Z]+-\\d+)\\]/g)].map((m) => m[1]);
    if (!ids.length) uncited.push(s);
    ids.forEach((id) => { if (!cited.includes(id)) cited.push(id); });
  }
  const unknown = cited.filter((id) => !sourceIds.includes(id));
  return { cited, unknown, uncited, ok: cited.length > 0 && !unknown.length && !uncited.length };
}

console.log(checkCitations('You have 30 days [RET-01]. Return shipping is free. Refunds take 5 days [RET-09].', ['RET-01', 'RET-04']));`,
        tests: `
          test('finds all three problems', () => assertEqual(checkCitations('You have 30 days [RET-01]. Return shipping is free. Refunds take 5 days [RET-09].', ['RET-01', 'RET-04']), { cited: ['RET-01', 'RET-09'], unknown: ['RET-09'], uncited: ['Return shipping is free.'], ok: false }));
          test('a clean answer is ok', () => assertEqual(checkCitations('You have 30 days [RET-01]. Refunds take 5 working days [RET-04].', ['RET-01', 'RET-04']).ok, true));
          test('distinct ids in order', () => assertEqual(checkCitations('A [B-2][A-1]. C [A-1]!', ['A-1', 'B-2']).cited, ['B-2', 'A-1']));
          test('no citations at all is not ok', () => assertEqual(checkCitations('I think so.', ['A-1']), { cited: [], unknown: [], uncited: ['I think so.'], ok: false }));
          test('question marks end sentences', () => assertEqual(checkCitations('Is it free? Yes [S-1].', ['S-1']).uncited, ['Is it free?']));
        `,
        hint: 'split(/(?<=[.!?])\\s+/) keeps the punctuation; matchAll finds every id.'
      }
    ],
    quiz: [
      { q: 'A grounded answer is one that…', options: ['Is supported by the passages it was given', 'Is always correct', 'Is short', 'Uses no sources'], answer: 0, explain: 'Grounded and correct are different; an outdated source gives a grounded wrong answer.' },
      { q: 'Why use short ids like RET-01 for citations?', options: ['Models copy them accurately and code can map them to links', 'They are shorter to store', 'URLs are not allowed', 'For security only'], answer: 0, explain: 'Short, stable, checkable.' },
      { q: 'An answer cites [RET-09], which was never retrieved. That is…', options: ['A fabricated citation', 'Fine', 'A cache hit', 'A rerank'], answer: 0, explain: 'Always check cited ids against what you sent.' },
      { q: 'A good smoke test for support is…', options: ['Numbers in the sentence also appear in the cited passage', 'Sentence length', 'The number of commas', 'Temperature'], answer: 0, explain: '"45 days" citing a "30 days" passage is a red flag.' },
      { q: 'A general rule and a regional exception are both retrieved. The best fix is…', options: ['Filter by the user\'s region and pass scope with each passage', 'Pick the first ranked', 'Average them', 'Remove both'], answer: 0, explain: 'Context and metadata resolve it.' },
      { q: 'A decline rate of exactly zero usually means…', options: ['The model is guessing when it should decline', 'Perfect retrieval', 'Perfect content', 'Low cost'], answer: 0, explain: 'Some questions always fall outside your documents.' }
    ],
    project: {
      id: 'ga-project',
      title: 'A checked answer',
      instructions: `<p>Write <code>async groundedAnswer(question, chat = AI.chat)</code>:</p>
        <ol>
          <li>Retrieve with <code>AI.vectorSearch(AI.docs, question, 3)</code>, keeping score ≥ 0.5. If none, return <code>{ status: 'not-found', text: 'I could not find that.', citations: [] }</code>.</li>
          <li>Call <code>chat</code> with a system prompt holding the passages as <code>[id] text</code> lines and the question as the user message.</li>
          <li>If the reply contains <code>could not find</code> (any case), return status <code>'not-found'</code> with the reply text and no citations.</li>
          <li>Otherwise collect the cited ids. If there are none, or any is not among the retrieved ids, return status <code>'unverified'</code>. Else return <code>'answered'</code>.</li>
        </ol>
        <p>Always return <code>{ status, text, citations }</code>, where <code>citations</code> is <code>[{ id, title }]</code> for the cited ids that were retrieved, in order.</p>`,
      starter: `async function groundedAnswer(question, chat = AI.chat) {
}

console.log(await groundedAnswer('Can I return a mattress?'));
console.log(await groundedAnswer('Can I return a mattress?', async () => ({ text: 'Yes, anytime [RET-99].' })));`,
      solution: `async function groundedAnswer(question, chat = AI.chat) {
  const hits = AI.vectorSearch(AI.docs, question, 3).filter((h) => h.score >= 0.5);
  if (!hits.length) return { status: 'not-found', text: 'I could not find that.', citations: [] };
  const docs = hits.map((h) => AI.docs.find((d) => d.id === h.id));
  const system = 'Answer only from the documents and cite ids. If they do not answer it, say you could not find it.\\n' + docs.map((d) => '[' + d.id + '] ' + d.text).join('\\n');
  const reply = await chat({ system, messages: [{ role: 'user', content: question }] });
  if (/could not find/i.test(reply.text)) return { status: 'not-found', text: reply.text, citations: [] };
  const ids = [...new Set([...reply.text.matchAll(/\\[([A-Z]+-\\d+)\\]/g)].map((m) => m[1]))];
  const known = ids.filter((id) => docs.some((d) => d.id === id));
  const citations = known.map((id) => ({ id, title: docs.find((d) => d.id === id).title }));
  const status = ids.length && known.length === ids.length ? 'answered' : 'unverified';
  return { status, text: reply.text, citations };
}

console.log(await groundedAnswer('Can I return a mattress?'));
console.log(await groundedAnswer('Can I return a mattress?', async () => ({ text: 'Yes, anytime [RET-99].' })));`,
      tests: `
        test('a checked answer with titles', async () => { const r = await groundedAnswer('Can I return a mattress?'); assertEqual(r.status, 'answered'); assertEqual(r.citations, [{ id: 'RET-02', title: 'Items that cannot be returned' }]); });
        test('a made-up citation is unverified', async () => { const r = await groundedAnswer('Can I return a mattress?', async () => ({ text: 'Yes, anytime [RET-99].' })); assertEqual(r.status, 'unverified'); assertEqual(r.citations, []); });
        test('no citation is unverified', async () => assertEqual((await groundedAnswer('Can I return a mattress?', async () => ({ text: 'Probably yes.' }))).status, 'unverified'));
        test('the model declining is not-found', async () => assertEqual((await groundedAnswer('Do you sell garden furniture?')).status, 'not-found'));
        test('nothing retrieved is not-found without a call', async () => { let called = false; const r = await groundedAnswer('Who won the football?', async () => { called = true; return { text: '' }; }); assertEqual(r.status, 'not-found'); assertEqual(called, false); });
        test('one bad citation among good ones is unverified', async () => { const r = await groundedAnswer('Can I return a mattress?', async () => ({ text: 'No [RET-02]. Unless faulty [XYZ-1].' })); assertEqual(r.status, 'unverified'); assertEqual(r.citations.map((c) => c.id), ['RET-02']); });
      `,
      hint: 'Retrieve, call, check the decline phrase, then compare cited ids with retrieved ids.'
    }
  });
})();
