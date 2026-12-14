(function () {
  window.LESSONS.push({
    id: 'concept-questions',
    title: 'Concept Questions',
    summary: 'Answering the "explain X" questions in AI engineering interviews: what interviewers listen for, a four-part answer shape, the core topics that come up again and again, worked strong and weak answers, and how to practise so the answers stick.',
    sections: [
      {
        heading: 'What interviewers are listening for',
        html: `
          <figure class="ai-cover"><img src="images/oak-capstone.jpg" alt="A model house of pale stone and oak on an oak board, with stone panels, wooden blocks and a small green radio laid out beside it."><figcaption>Know each block, then show how they fit together.</figcaption></figure>
          <p>AI engineering interviews usually mix four kinds of question: <b>concepts</b> (this lesson), <b>system design</b> (14.2), <b>debugging</b> (14.3) and <b>coding</b>, often with a behavioural round. Concept questions sound simple ("What is an embedding?") but they test three things:</p>
          <ul>
            <li><b>Accuracy</b>: is what you say true, without hand-waving?</li>
            <li><b>Depth on demand</b>: can you go one level deeper when asked "and how does that work?"</li>
            <li><b>Engineering judgement</b>: do you know when it matters, what it costs, and what goes wrong?</li>
          </ul>
          <p>Reciting a definition shows the first. The second and third are what separate candidates.</p>`
      },
      {
        heading: 'A four-part answer shape',
        html: `
          <p>A reliable shape for any concept question, in about a minute:</p>
          <ol>
            <li><b>Define</b> it in one plain sentence.</li>
            <li><b>Mechanism</b>: how it works, one level down.</li>
            <li><b>Trade-off</b>: when to use it, what it costs, what goes wrong.</li>
            <li><b>Example</b> from something you built or would build.</li>
          </ol>
          <p>Example: "What is a context window?"</p>
          <p class="nt"><i>Define</i>: the maximum number of tokens the model can attend to in one request, input and output together. <i>Mechanism</i>: attention compares every token with the others, so cost and latency grow with length, and models use information in the middle of long contexts less reliably. <i>Trade-off</i>: a bigger window lets you send more documents, but costs more per call and does not replace good retrieval. <i>Example</i>: in our support bot we retrieve the five best chunks rather than the whole policy manual, which kept latency under two seconds and improved accuracy.</p>
          <p>Then stop, and let the interviewer pick where to go deeper.</p>`
      },
      {
        heading: 'The core topics',
        html: `
          <p>These come up again and again. For each, prepare the four-part answer and one follow-up level:</p>
          <table class="tbl">
            <tr><th>Area</th><th>Questions to be ready for</th><th>Course</th></tr>
            <tr><td>Models</td><td>Tokens and BPE; embeddings; attention; training stages; temperature and top-p; why models hallucinate</td><td>Ch 2</td></tr>
            <tr><td>APIs</td><td>Streaming; retries and backoff; token counting and cost; structured output</td><td>Ch 3–4</td></tr>
            <tr><td>Retrieval</td><td>Cosine similarity; HNSW; hybrid search; chunking; reranking; RAG failure modes</td><td>Ch 5–6</td></tr>
            <tr><td>Tools and agents</td><td>The tool loop; idempotency and approval; MCP; when not to build an agent</td><td>Ch 7–8</td></tr>
            <tr><td>Quality</td><td>Golden sets; LLM-as-judge and its biases; evals in CI; slices</td><td>Ch 9</td></tr>
            <tr><td>Safety</td><td>Prompt injection; guardrails; PII; release gates</td><td>Ch 10</td></tr>
            <tr><td>Production</td><td>Caching; latency; cost levers; tracing; canaries; self-hosting</td><td>Ch 11</td></tr>
            <tr><td>Customising</td><td>Prompting vs RAG vs fine-tuning; LoRA; distillation</td><td>Ch 13</td></tr>
          </table>`
      },
      {
        heading: 'Strong and weak answers',
        html: `
          <p>"How would you reduce hallucinations in a RAG system?"</p>
          <p><b>Weak</b>: "Use a better model and tell it not to hallucinate." True-ish, no mechanism, no measurement.</p>
          <p><b>Strong</b>: "First I would find out where it fails: is the right passage retrieved? If not, it is a retrieval problem: hybrid search, better chunking, a reranker. If it is retrieved but ignored, I would ground the prompt: answer only from the sources, cite each claim, and allow 'I don\'t know'. Then I would check citations in code and measure faithfulness on a golden set, so I know whether each change helped."</p>
          <p>The strong answer <b>diagnoses before fixing</b>, names <b>concrete techniques</b> tied to causes, and ends with <b>measurement</b>. That pattern works for most "how would you improve X" questions.</p>
          <p>Practise with the flashcards below: say your answer out loud before revealing the outline.</p>`,
        tip: 'If you do not know, say what you do know and how you would find out: "I have not used X, but it sounds like Y, which works by…". Honest reasoning scores better than confident guessing.'
      },
      {
        heading: 'Practising so it sticks',
        html: `
          <ul>
            <li><b>Say answers out loud</b>, timed, ideally recorded. Writing them is not the same skill.</li>
            <li><b>Spaced repetition</b>: review cards you miss often and cards you know rarely. A simple Leitner system works: a card moves up a box when you get it right and back to box 1 when you miss it; higher boxes are reviewed less often.</li>
            <li><b>Build small things</b>: a 50-line RAG demo or an eval script gives you real examples for step 4 of every answer.</li>
            <li><b>Follow-ups</b>: for each card, write the question an interviewer would ask next.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Reciting a definition and stopping, with no mechanism or trade-off.',
      'Rambling for five minutes instead of answering and letting the interviewer steer.',
      'Proposing fixes before diagnosing the cause.',
      'Never mentioning how you would measure the result.',
      'Bluffing about tools you have not used.',
      'Practising only by reading, never saying answers out loud.'
    ],
    recap: [
      'Concept questions test accuracy, depth on demand and engineering judgement.',
      'Answer in four parts: define, mechanism, trade-off, example; then stop.',
      'Prepare the core topics from every chapter with one follow-up level.',
      'Strong answers diagnose, name techniques tied to causes, and measure.',
      'Practise out loud with spaced repetition and real examples you built.'
    ],
    exercises: [
      {
        id: 'ivq-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick the strongest answer',
        instructions: '<p>"Why might you add a reranker to a RAG pipeline?" Which answer is strongest?</p>',
        options: [
          { text: 'Rerankers make retrieval better.', why: 'True but says nothing about how or when.' },
          { text: 'A reranker is a cross-encoder that scores each query–passage pair together, which is more accurate than comparing separate embeddings but too slow for the whole corpus. So you retrieve 50 candidates cheaply, rerank to the best 5, and check on a golden set that answer accuracy improves enough to justify the extra 100–200 ms.', why: 'Definition, mechanism, trade-off and measurement.' },
          { text: 'Because the documentation of our vector database recommends it.', why: 'An appeal to authority, not understanding.' },
          { text: 'Rerankers use attention, transformers, embeddings and neural networks to rank things using AI.', why: 'Buzzwords without a mechanism.' }
        ],
        answer: 1,
        hint: 'Look for mechanism, trade-off and measurement.'
      },
      {
        id: 'ivq-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Strong or weak habit?',
        instructions: '<p>Sort these interview habits.</p>',
        buckets: ['Strong', 'Weak'],
        items: [
          { text: 'Giving a one-sentence definition first', bucket: 'Strong', why: 'Shows you know what it is.' },
          { text: 'Naming the cost and latency of a technique', bucket: 'Strong', why: 'Engineering judgement.' },
          { text: 'Listing every related buzzword you know', bucket: 'Weak', why: 'Breadth without depth.' },
          { text: 'Saying how you would measure whether a fix worked', bucket: 'Strong', why: 'Evals are the core skill.' },
          { text: 'Talking for five minutes without pausing', bucket: 'Weak', why: 'Let the interviewer steer.' },
          { text: 'Claiming experience with a tool you have only read about', bucket: 'Weak', why: 'Follow-ups expose it.' }
        ],
        hint: 'Would a senior engineer want to work with this person?'
      },
      {
        id: 'ivq-leitner',
        title: 'A Leitner review scheduler',
        instructions: `<p>Write <code>review(cards, results, { boxes = 5, every = [1, 2, 4, 8, 16] })</code>. Each card is <code>{ id, box, last }</code> (box 1 to <code>boxes</code>, <code>last</code> is the day it was last reviewed). <code>results</code> is <code>{ day, answers: { id: true | false } }</code> for the cards reviewed today.</p>
          <ul>
            <li>A card answered <code>true</code> moves up one box (at most <code>boxes</code>); <code>false</code> goes back to box 1. Both set <code>last</code> to the day.</li>
            <li>Cards not answered keep their box and <code>last</code>.</li>
          </ul>
          <p>Return <code>{ cards, due }</code>: the updated cards (new objects, same order), and the ids of cards due <b>tomorrow</b> (day + 1), meaning <code>last + every[box − 1] ≤ day + 1</code>, in card order.</p>`,
        starter: `function review(cards, results, { boxes = 5, every = [1, 2, 4, 8, 16] } = {}) {
}
`,
        solution: `function review(cards, results, { boxes = 5, every = [1, 2, 4, 8, 16] } = {}) {
  const { day, answers } = results;
  const out = cards.map((c) => {
    if (!(c.id in answers)) return { ...c };
    return { ...c, box: answers[c.id] ? Math.min(boxes, c.box + 1) : 1, last: day };
  });
  const due = out.filter((c) => c.last + every[c.box - 1] <= day + 1).map((c) => c.id);
  return { cards: out, due };
}
`,
        tests: `
          const cards = [{ id: 'rag', box: 1, last: 9 }, { id: 'hnsw', box: 2, last: 9 }, { id: 'lora', box: 5, last: 2 }, { id: 'mcp', box: 3, last: 8 }];
          const r = review(cards, { day: 10, answers: { rag: true, hnsw: false, lora: true } });
          test('boxes move', () => assertEqual(r.cards.map((c) => c.box), [2, 1, 5, 3]));
          test('last updated only when answered', () => assertEqual(r.cards.map((c) => c.last), [10, 10, 10, 8]));
          test('due tomorrow', () => assertEqual(r.due, ['hnsw']));
          test('input not changed', () => assertEqual(cards[0].box, 1));
        `,
        hint: 'Map the cards, then filter by the next review day.'
      }
    ],
    quiz: [
      { q: 'What do concept questions test beyond the definition?', options: ['Typing speed', 'Depth on demand and engineering judgement', 'Memory of paper titles', 'Nothing else'], answer: 1, explain: 'Mechanism and trade-offs.' },
      { q: 'What is the four-part answer shape?', options: ['Define, mechanism, trade-off, example', 'Story, joke, fact, question', 'History, maths, code, summary', 'Yes, no, maybe, ask'], answer: 0, explain: 'Then stop and let them steer.' },
      { q: '"How would you improve X?" What should a strong answer start with?', options: ['A list of tools', 'Diagnosing where it fails', 'A bigger model', 'Fine-tuning'], answer: 1, explain: 'Diagnose before fixing.' },
      { q: 'You have not used a tool the interviewer mentions. Best response?', options: ['Pretend you have', 'Say so, then reason from what you know about similar tools', 'Change the subject', 'Stay silent'], answer: 1, explain: 'Honest reasoning wins.' },
      { q: 'In a Leitner system, what happens to a card you miss?', options: ['It moves up a box', 'It goes back to box 1 and is reviewed often', 'It is deleted', 'Nothing'], answer: 1, explain: 'Missed cards come back soon.' },
      { q: 'What ending makes most "improve X" answers stronger?', options: ['A summary of the question', 'How you would measure whether it worked', 'A joke', 'A list of papers'], answer: 1, explain: 'Measurement shows engineering maturity.' }
    ],
    project: {
      id: 'ivq-project',
      title: 'Check an answer against a rubric',
      instructions: `<p>Write <code>gradeAnswer(answer, rubric)</code> to self-check practice answers. <code>rubric</code> is a list of <code>{ part, any: [phrases], weight }</code>, where a part is covered if the answer contains <b>any</b> of its phrases (case-insensitive, as whole words or phrases: the phrase must not be part of a longer word).</p>
        <p>Also apply penalties: if the answer has more than 180 words, add the note <code>'too long'</code>; if it contains any of the words <code>basically</code>, <code>obviously</code> or <code>magic</code>, add <code>'vague words'</code>. Each note subtracts 0.1 from the score.</p>
        <p>Return <code>{ score, covered, missing, notes }</code>: <code>score</code> is the sum of covered weights ÷ total weight, minus penalties, not below 0, rounded to 2 decimals; <code>covered</code> and <code>missing</code> list parts in rubric order.</p>`,
      starter: `function gradeAnswer(answer, rubric) {
}
`,
      solution: `function gradeAnswer(answer, rubric) {
  const text = ' ' + answer.toLowerCase().replace(/[^a-z0-9\\s-]/g, ' ').replace(/\\s+/g, ' ') + ' ';
  const has = (p) => text.includes(' ' + p.toLowerCase() + ' ');
  const covered = [], missing = [];
  let got = 0, total = 0;
  for (const r of rubric) {
    total += r.weight;
    if (r.any.some(has)) { covered.push(r.part); got += r.weight; } else missing.push(r.part);
  }
  const notes = [];
  if (answer.trim().split(/\\s+/).length > 180) notes.push('too long');
  if (['basically', 'obviously', 'magic'].some(has)) notes.push('vague words');
  const score = Math.max(0, +(got / total - 0.1 * notes.length).toFixed(2));
  return { score, covered, missing, notes };
}
`,
      tests: `
        const rubric = [
          { part: 'definition', any: ['cross-encoder', 'scores each pair'], weight: 1 },
          { part: 'trade-off', any: ['slower', 'latency', 'too slow'], weight: 1 },
          { part: 'pipeline', any: ['candidates', 'top 50', 'rerank'], weight: 1 },
          { part: 'measurement', any: ['golden set', 'eval', 'measure'], weight: 2 }
        ];
        test('strong answer', () => assertEqual(gradeAnswer('A reranker is a cross-encoder. It is slower, so we take 50 candidates and measure on a golden set.', rubric), { score: 1, covered: ['definition', 'trade-off', 'pipeline', 'measurement'], missing: [], notes: [] }));
        test('weak answer with vague words', () => assertEqual(gradeAnswer('It basically makes results better, like magic.', rubric), { score: 0, covered: [], missing: ['definition', 'trade-off', 'pipeline', 'measurement'], notes: ['vague words'] }));
        test('whole words only', () => assertEqual(gradeAnswer('We evaluate latency.', rubric).covered, ['trade-off']));
        test('partial', () => assertEqual(gradeAnswer('Rerank the candidates; evals tell you if it helped. Obviously.', rubric).score, 0.1));
      `,
      hint: 'Pad the normalised text with spaces so whole-word matching is a simple includes.'
    }
  });
})();
