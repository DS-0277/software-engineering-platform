(function () {
  window.LESSONS.push({
    id: 'hallucinations',
    title: 'Reducing Hallucinations',
    summary: 'Practical ways to make confident wrong answers rarer and less harmful: grounding answers in retrieved facts, letting the system say "I don\'t know", checking claims and numbers after generation, sampling for consistency, and designing the product around uncertainty.',
    sections: [
      {
        heading: 'Why confident wrong answers happen',
        html: `
          <p>Lesson 2.6 explained the cause: a model predicts likely text, and a fluent, specific answer is often more "likely" than "I don\'t know", even when the facts are missing. In products, most hallucinations come from a few situations:</p>
          <ul>
            <li>the <b>needed fact was never in the context</b> (retrieval missed it, or it does not exist);</li>
            <li>the context had <b>conflicting or outdated</b> facts;</li>
            <li>the question invited a <b>specific detail</b> (a date, a price, a policy clause) the model filled in from general patterns;</li>
            <li>long, multi-step reasoning where one <b>early slip</b> carries through.</li>
          </ul>
          <p>You cannot remove hallucination entirely, but you can make it rarer, catch more of it, and make the remaining mistakes cheaper.</p>`
      },
      {
        heading: 'Ground the answer',
        html: `
          <p>The most effective step is to <b>give the model the facts</b> and ask it to use only them (Chapter 6):</p>
          <ul>
            <li>retrieve the policy passage, the order record, the product spec, and put them in the prompt;</li>
            <li>instruct: "Answer only from the sources below. If they do not contain the answer, say so.";</li>
            <li>ask for <b>citations</b> to source ids, so claims can be checked (Lesson 6.4);</li>
            <li>prefer <b>tools for live facts</b> (prices, stock, order status) over anything the model might remember (Chapter 7).</li>
          </ul>
          <p>Grounding moves the problem: hallucinations become mostly retrieval failures, which you can measure (Lesson 9.3) and fix.</p>`
      },
      {
        heading: 'Make "I don\'t know" an option',
        html: `
          <p>If the only allowed output is an answer, the model will produce one. Design <b>abstention</b> in:</p>
          <ul>
            <li>a structured field such as <code>{ "answer": ..., "status": "answered" | "not_in_sources" | "needs_human" }</code>;</li>
            <li>examples in the prompt where the correct reply is "I don\'t have that information; here is how to find out";</li>
            <li>a code check: if retrieval scores are all low, skip the model and reply with a handoff;</li>
            <li>evals that <b>reward</b> abstaining on unanswerable cases, so prompt changes do not train it away (Chapter 9).</li>
          </ul>
          <p>Abstaining trades coverage for accuracy. Answering 85% of questions with 2% wrong is usually far better than answering all of them with 8% wrong. The widget below lets you set that trade-off.</p>`
      },
      {
        heading: 'Check after generating',
        html: `
          <p>Verify the draft before showing it:</p>
          <table class="tbl">
            <tr><th>Check</th><th>How</th><th>Catches</th></tr>
            <tr><td><b>Citation check</b></td><td>Every cited id exists and was in the context</td><td>Invented sources</td></tr>
            <tr><td><b>Number and entity check</b></td><td>Every price, date, order id and percentage in the answer appears in the sources</td><td>Made-up specifics</td></tr>
            <tr><td><b>Groundedness judge</b></td><td>A judge checks each claim against the sources (Lesson 9.4)</td><td>Unsupported claims in general</td></tr>
            <tr><td><b>Self-consistency</b></td><td>Sample several answers; if they disagree, the model is unsure</td><td>Guesses</td></tr>
          </table>
          <p>On a failed check: regenerate once with the problem named, fall back to a safe reply, or route to a person.</p>`,
        examples: [
          {
            code: `// Flag numbers in an answer that appear in none of the sources.
function unsupportedNumbers(answer, sources) {
  const nums = (s) => (s.match(/\\d+(?:[.,]\\d+)?/g) || []).map((n) => n.replace(',', ''));
  const known = new Set(sources.flatMap(nums));
  return nums(answer).filter((n) => !known.has(n));
}
const sources = ['Mattresses can be returned within 100 nights. Collection costs 25 euro.'];
console.log(unsupportedNumbers('You have 100 nights to return it, and collection is free within 30 days.', sources));`
          }
        ]
      },
      {
        heading: 'Design for uncertainty',
        html: `
          <ul>
            <li><b>Show sources</b> next to answers, so people can check the important claims.</li>
            <li><b>Match autonomy to stakes</b>: a draft for an agent to edit can tolerate more error than a message sent straight to a customer.</li>
            <li><b>Keep humans on high-stakes facts</b>: legal, medical, financial and safety information is reviewed or comes from fixed, approved text.</li>
            <li><b>Use fixed text where wording matters</b>: the returns policy summary can be a stored, approved paragraph the model selects rather than writes.</li>
            <li><b>Make reporting easy</b>: a "this is wrong" button feeds the review queue and the golden set (Lesson 9.5).</li>
          </ul>`,
        tip: 'Track an "unsupported specifics" metric in your evals: the share of answers containing a number, date or id not found in the sources. It is cheap, exact and catches the most damaging hallucinations.'
      }
    ],
    mistakes: [
      'Asking the model for facts it can only remember, instead of retrieving or looking them up.',
      'Output formats with no way to say "not in the sources".',
      'Evals that punish abstaining, so every prompt tweak makes the model guess more.',
      'Trusting citations without checking that the cited ids exist and were provided.',
      'Letting the model write legal or safety wording that should be fixed, approved text.',
      'No easy way for users to report a wrong answer.'
    ],
    recap: [
      'Hallucinations come mostly from missing, conflicting or outdated context and requests for specifics.',
      'Ground answers in retrieved sources and live tools, with citations.',
      'Design abstention in: a status field, examples, low-score handoffs and evals that reward it.',
      'Check drafts: citations exist, numbers and entities appear in sources, a groundedness judge, self-consistency.',
      'Show sources, match autonomy to stakes, keep people and fixed text for high-stakes facts, and make reporting easy.'
    ],
    exercises: [
      {
        id: 'hl-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which fix?',
        instructions: '<p>Pick the most direct fix for each hallucination.</p>',
        buckets: ['Ground it', 'Let it abstain', 'Check after', 'Fixed text'],
        items: [
          { text: 'The bot quotes last year\'s delivery prices from memory', bucket: 'Ground it', why: 'Look prices up with a tool.' },
          { text: 'Asked about a product you do not sell, it invents specs', bucket: 'Let it abstain', why: 'Allow "not in our catalogue".' },
          { text: 'An answer cites source [7], but only 4 sources were given', bucket: 'Check after', why: 'A citation check catches it.' },
          { text: 'The warranty wording varies from answer to answer and is sometimes wrong', bucket: 'Fixed text', why: 'Use approved wording the model selects.' },
          { text: 'It says "free returns within 30 days" when the sources say 100 nights', bucket: 'Check after', why: 'A number check flags 30.' },
          { text: 'It answers order questions without looking the order up', bucket: 'Ground it', why: 'Require the get_order tool.' }
        ],
        hint: 'Missing facts, no way out, a checkable error, or wording that must not vary?'
      },
      {
        id: 'hl-abstain',
        kind: 'estimate',
        title: 'Fewer answers, fewer mistakes',
        instructions: '<p>On 1,000 questions, the bot answers everything and 8% of answers are wrong. With abstention it answers 85% of questions, and 2% of those answers are wrong. How many wrong answers does it give with abstention?</p>',
        answer: 17,
        range: [16, 18],
        unit: 'answers',
        steps: ['Answered: 85% × 1,000 = 850', 'Wrong: 2% × 850 = 17', 'Without abstention: 80 wrong. The 150 unanswered go to a person or a "how to find out" reply.'],
        hint: 'Answered count first.'
      },
      {
        id: 'hl-cites',
        title: 'Check citations',
        instructions: `<p>An answer cites sources as <code>[1]</code>, <code>[2]</code>… Write <code>checkCitations(answer, sourceCount)</code>. Split the answer into sentences (split after <code>.</code>, <code>!</code> or <code>?</code> followed by a space; trim each). Return:</p>
          <ul>
            <li><code>invalid</code>: cited numbers outside 1…<code>sourceCount</code>, unique, in order of first appearance;</li>
            <li><code>uncited</code>: the sentences that contain a digit but no citation (specific claims need a source);</li>
            <li><code>ok</code>: true if both lists are empty.</li>
          </ul>`,
        starter: `function checkCitations(answer, sourceCount) {
}

console.log(checkCitations('Returns take 100 nights [1]. Collection costs 25 euro. See also [5].', 2));`,
        solution: `function checkCitations(answer, sourceCount) {
  const sentences = answer.split(/(?<=[.!?])\\s+/).map((s) => s.trim()).filter(Boolean);
  const invalid = [], uncited = [];
  for (const s of sentences) {
    const cites = [...s.matchAll(/\\[(\\d+)\\]/g)].map((m) => Number(m[1]));
    for (const c of cites) if ((c < 1 || c > sourceCount) && !invalid.includes(c)) invalid.push(c);
    const withoutCites = s.replace(/\\[\\d+\\]/g, '');
    if (!cites.length && /\\d/.test(withoutCites)) uncited.push(s);
  }
  return { invalid, uncited, ok: !invalid.length && !uncited.length };
}

console.log(checkCitations('Returns take 100 nights [1]. Collection costs 25 euro. See also [5].', 2));`,
        tests: `
          test('example', () => assertEqual(checkCitations('Returns take 100 nights [1]. Collection costs 25 euro. See also [5].', 2), { invalid: [5], uncited: ['Collection costs 25 euro.'], ok: false }));
          test('all good', () => assertEqual(checkCitations('It ships in 3 days [2]. Thanks!', 2).ok, true));
          test('zero is invalid, duplicates once', () => assertEqual(checkCitations('A [0]. B [0] [3].', 2).invalid, [0, 3]));
          test('sentences without numbers need no citation', () => assertEqual(checkCitations('We are sorry. Please wait?', 1).uncited, []));
        `,
        hint: 'Find citations with matchAll; remove them before testing for other digits.'
      }
    ],
    quiz: [
      { q: 'What is the most common cause of hallucination in a RAG product?', options: ['The font', 'The needed fact was not in the context', 'Too many GPUs', 'Short prompts'], answer: 1, explain: 'Then it fills the gap.' },
      { q: 'Why add a "not_in_sources" status to the output format?', options: ['It looks nice', 'Without a way to abstain, the model will produce an answer anyway', 'It saves tokens', 'APIs require it'], answer: 1, explain: 'Give it an honest exit.' },
      { q: 'A cheap, exact check for made-up specifics is…', options: ['BLEU', 'Checking every number and id in the answer appears in the sources', 'Asking the user', 'A longer prompt'], answer: 1, explain: 'Specifics are the most damaging errors.' },
      { q: 'Five sampled answers to the same question disagree. What does that suggest?', options: ['The model is confident', 'The model is unsure; abstain or check', 'Use the longest', 'Nothing'], answer: 1, explain: 'Self-consistency signals uncertainty.' },
      { q: 'Where should the warranty wording come from?', options: ['The model, freshly each time', 'Fixed, approved text the model selects', 'A web search', 'The customer'], answer: 1, explain: 'Wording that matters should not vary.' },
      { q: 'An eval punishes "I don\'t know" as a wrong answer. What happens over time?', options: ['Nothing', 'Prompt changes push the model to guess more', 'Accuracy rises', 'Costs fall'], answer: 1, explain: 'Reward correct abstention.' }
    ],
    project: {
      id: 'hl-project',
      title: 'Answer only when consistent',
      instructions: `<p>Write <code>async consistentAnswer(ask, { n = 5, minAgreement = 0.6, normalise = (s) =&gt; s.trim().toLowerCase() } = {})</code>.</p>
        <ul>
          <li>Call <code>ask(i)</code> for i = 0…n−1 in parallel; each resolves to a string answer, or the string <code>'NOT_IN_SOURCES'</code>.</li>
          <li>Group answers by <code>normalise</code>. The top group is the largest (ties: the group seen first).</li>
          <li><code>agreement</code> = top group size ÷ n, rounded to 2 decimals.</li>
          <li>If the top group is <code>'NOT_IN_SOURCES'</code> (after normalising, compare with <code>normalise('NOT_IN_SOURCES')</code>), return <code>{ status: 'abstain', answer: null, agreement }</code>.</li>
          <li>If <code>agreement &lt; minAgreement</code>, return <code>{ status: 'unsure', answer: null, agreement }</code>.</li>
          <li>Otherwise return <code>{ status: 'answered', answer, agreement }</code>, where <code>answer</code> is the <b>original</b> text of the first answer in the top group.</li>
        </ul>`,
      starter: `async function consistentAnswer(ask, { n = 5, minAgreement = 0.6, normalise = (s) => s.trim().toLowerCase() } = {}) {
}

const replies = ['100 nights', '100 Nights ', '30 days', '100 nights', 'NOT_IN_SOURCES'];
console.log(await consistentAnswer(async (i) => replies[i]));`,
      solution: `async function consistentAnswer(ask, { n = 5, minAgreement = 0.6, normalise = (s) => s.trim().toLowerCase() } = {}) {
  const answers = await Promise.all(Array.from({ length: n }, (_, i) => ask(i)));
  const groups = new Map();
  for (const a of answers) {
    const k = normalise(a);
    if (!groups.has(k)) groups.set(k, { first: a, count: 0 });
    groups.get(k).count++;
  }
  let topKey = null, top = null;
  for (const [k, g] of groups) if (!top || g.count > top.count) { top = g; topKey = k; }
  const agreement = Math.round(top.count / n * 100) / 100;
  if (topKey === normalise('NOT_IN_SOURCES')) return { status: 'abstain', answer: null, agreement };
  if (agreement < minAgreement) return { status: 'unsure', answer: null, agreement };
  return { status: 'answered', answer: top.first, agreement };
}

const replies = ['100 nights', '100 Nights ', '30 days', '100 nights', 'NOT_IN_SOURCES'];
console.log(await consistentAnswer(async (i) => replies[i]));`,
      tests: `
        const from = (xs) => async (i) => xs[i];
        test('answered', async () => assertEqual(await consistentAnswer(from(['100 nights', '100 Nights ', '30 days', '100 nights', 'NOT_IN_SOURCES'])), { status: 'answered', answer: '100 nights', agreement: 0.6 }));
        test('unsure', async () => assertEqual(await consistentAnswer(from(['a', 'b', 'a', 'c', 'd'])), { status: 'unsure', answer: null, agreement: 0.4 }));
        test('abstain wins', async () => assertEqual(await consistentAnswer(from(['NOT_IN_SOURCES', 'x', 'not_in_sources', 'y', 'NOT_IN_SOURCES'])), { status: 'abstain', answer: null, agreement: 0.6 }));
        test('tie goes to the first group', async () => assertEqual(await consistentAnswer(from(['b', 'a', 'a', 'b']), { n: 4, minAgreement: 0.5 }), { status: 'answered', answer: 'b', agreement: 0.5 }));
        test('runs in parallel', async () => { let running = 0, peak = 0; await consistentAnswer(async () => { running++; peak = Math.max(peak, running); await new Promise((r) => setTimeout(r, 20)); running--; return 'x'; }, { n: 3 }); assertEqual(peak, 3); });
      `,
      hint: 'A Map keeps insertion order, which settles ties.'
    }
  });
})();
