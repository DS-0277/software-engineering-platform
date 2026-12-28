(function () {
  window.LESSONS.push({
    id: 'advanced-rag',
    title: 'Advanced RAG',
    summary: 'Techniques for questions plain retrieval cannot handle: rewriting follow-up questions so they stand alone, expanding and rewriting queries, turning parts of a question into metadata filters, breaking multi-hop questions into steps, graph-based retrieval, and letting an agent decide when to search, plus how to tell when the extra complexity is worth it.',
    sections: [
      {
        heading: 'Earn the complexity',
        html: `
          <p>Every technique in this lesson adds model calls, latency and things that can break. Add one only when your test set (Lesson 6.6) shows a specific failure it fixes:</p>
          <table class="tbl">
            <tr><th>Failure you measured</th><th>Technique</th></tr>
            <tr><td>Follow-up questions retrieve nothing useful</td><td>Conversational rewriting</td></tr>
            <tr><td>Users phrase things very differently from the documents</td><td>Query expansion, multi-query, HyDE</td></tr>
            <tr><td>Questions mention a region, product or date that should filter</td><td>Self-query (extract filters)</td></tr>
            <tr><td>The answer needs facts from two or more places</td><td>Decomposition, multi-hop</td></tr>
            <tr><td>Questions about relationships across many documents</td><td>Graph RAG</td></tr>
            <tr><td>Some questions need no search, some need several</td><td>Agentic RAG</td></tr>
          </table>`
      },
      {
        heading: 'Rewriting the question',
        html: `
          <p>In a chat, people ask follow-ups: <i>"How long do I have to return a chair?"</i> … <i>"What about in Ireland?"</i>. Searching for "What about in Ireland?" finds nothing useful. The fix is <b>conversational rewriting</b> (also called <b>query condensing</b>): before retrieval, turn the latest message plus recent history into one standalone question:</p>
          <p class="w-formula">"How long do I have to return a chair in Ireland?"</p>
          <p>A small, fast model does this well with a short prompt. Keep the original message for the final answer; use the rewrite only for search. Try it in the widget: retrieval with and without the rewrite.</p>`,
        tip: 'Log the rewritten query next to the original. When a follow-up goes wrong, the rewrite is the first thing to check.'
      },
      {
        heading: 'Expanding and filtering',
        html: `
          <ul>
            <li><b>Multi-query</b>: ask a model for 3 to 5 rephrasings, search with each, fuse the lists with RRF (Lesson 5.5). Helps when wording varies widely.</li>
            <li><b>HyDE</b> (hypothetical document embeddings): ask a model to write a fake answer, then search with <i>its</i> embedding. An answer looks more like the documents than a question does. Watch for fake details steering search wrong.</li>
            <li><b>Self-query</b>: extract structured filters from the question: <i>"returns policy for Ireland updated this year"</i> → text "returns policy", filter <code>{ region: ['ie', 'all'], updated ≥ 2026-01-01 }</code>. The filter is then applied by your code, so the user still cannot reach data they should not.</li>
            <li><b>Routing</b>: send the question to the right collection or tool (the help centre, the order database, product specs) before searching.</li>
          </ul>`
      },
      {
        heading: 'Multi-hop questions',
        html: `
          <p>Some questions need two facts that live in different places: <i>"My sofa arrived with a torn cover 3 weeks ago. Can I still get it fixed for free?"</i> needs the damaged-on-arrival rule (48 hours) <b>and</b> the warranty (2 years on fabrics). One search for the whole question tends to find only one of them.</p>
          <ol>
            <li><b>Decompose</b>: a model splits the question into sub-questions ("What if an item arrives damaged?", "What does the fabric warranty cover?").</li>
            <li><b>Retrieve</b> for each sub-question, in parallel when they are independent, or one after the other when the second depends on the first answer.</li>
            <li><b>Answer</b> from the combined passages, citing each.</li>
          </ol>
          <p>Step through the scene to see a single search miss, and the decomposed version succeed.</p>`
      },
      {
        heading: 'Worked example: one search or two',
        html: `
          <p>The same torn-cover question, in code. In a real system a small model writes the sub-questions. Here they are typed in, so you can see what the split changes.</p>`,
        examples: [
          {
            code: `const show = (hits) => hits.map((h) => h.id + ' ' + AI.docs.find((d) => d.id === h.id).title);
const needed = ['WAR-01', 'WAR-02'];
const question = 'My sofa arrived with a torn cover 3 weeks ago. Can I still get it fixed for free?';

const single = AI.vectorSearch(AI.docs, question, 2);
console.log('One search:', show(single));
console.log('   needed and found:', needed.filter((id) => single.some((h) => h.id === id)));

const parts = ['What if something arrives damaged or broken?', 'How long is the guarantee on fabric faults?'];
const found = new Set();
for (const part of parts) {
  const hits = AI.vectorSearch(AI.docs, part, 2);
  console.log(part, show(hits));
  hits.forEach((h) => found.add(h.id));
}
console.log('   needed and found:', needed.filter((id) => found.has(id)));`
          }
        ],
        tip: 'Some documents tell you where the second search should go. A law that says "see Article 9" names its own next hop, and following it needs no model at all (Lesson 6.8).'
      },
      {
        heading: 'Graph RAG and agentic RAG',
        html: `
          <p><b>Graph RAG</b> extracts entities and relationships (customer → order → product → supplier) from documents into a knowledge graph, and retrieves by walking it. It helps with questions about connections ("which suppliers are affected by this recall?") and with summaries over a whole collection. It costs a lot of model calls at ingestion and is hard to keep up to date, so use it where relationships are the point.</p>
          <p><b>Agentic RAG</b> gives the model retrieval as a <b>tool</b> (Chapter 7). The model decides whether to search, what to search for, whether the results are enough, and whether to search again. It handles varied questions gracefully and is slower, costlier and less predictable. Put a limit on searches per question, and log every step (Chapter 8).</p>
          <p>A good path is to grow step by step: plain hybrid RAG, then rewriting, then decomposition for the question types that need it, and agents only when a fixed pipeline clearly cannot cope.</p>`
      }
    ],
    mistakes: [
      'Adding advanced techniques without a measured failure they fix.',
      'Searching with a raw follow-up like "what about that one?".',
      'Using the rewritten query for the final answer instead of the user\'s real words.',
      'Letting a self-query extractor set security filters such as the tenant.',
      'An agent with no limit on how many times it may search.'
    ],
    recap: [
      'Add complexity only for a failure your test set shows.',
      'Rewrite follow-ups into standalone questions before searching.',
      'Multi-query, HyDE, self-query filters and routing help with wording gaps and structured hints.',
      'Decompose multi-hop questions into sub-questions, retrieve for each, answer from all.',
      'Graph RAG suits relationship questions; agentic RAG lets the model search as needed, within limits.'
    ],
    exercises: [
      {
        id: 'xr-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which technique?',
        instructions: '<p>Each problem was found on a test set. Which technique fits it best?</p>',
        buckets: ['Rewrite follow-ups', 'Self-query filter', 'Decompose (multi-hop)'],
        items: [
          { text: 'After "How do I return a sofa?", the message "and how long does the refund take?" retrieves delivery articles', bucket: 'Rewrite follow-ups', why: 'The follow-up needs the earlier context.' },
          { text: '"Returns in Ireland" finds the UK policy first', bucket: 'Self-query filter', why: 'The region should become a filter.' },
          { text: '"Is express delivery available for the oak table, and can I pay in instalments?" only finds the delivery article', bucket: 'Decompose (multi-hop)', why: 'Two independent sub-questions.' },
          { text: '"What about the cushions?" retrieves random product care pages', bucket: 'Rewrite follow-ups', why: 'A pronoun-like follow-up.' },
          { text: '"Payment articles updated this year" returns old ones', bucket: 'Self-query filter', why: 'Category and date are filters.' }
        ],
        hint: 'Missing context, structured hints, or two facts?'
      },
      {
        id: 'xr-latency',
        kind: 'estimate',
        title: 'The cost of a smarter pipeline',
        instructions: '<p>A pipeline first rewrites the question (<b>400 ms</b>), then runs <b>3</b> sub-question searches <b>in parallel</b> (each <b>120 ms</b>), reranks (<b>150 ms</b>), and generates the answer (<b>1,500 ms</b>). How many milliseconds until the answer is complete?</p>',
        answer: 2170,
        range: [2170, 2170],
        unit: 'ms',
        steps: '400 + 120 (parallel, so only once) + 150 + 1,500 = <b>2,170 ms</b>. Run the searches one after another and it becomes 2,410 ms.',
        hint: 'Parallel steps count once.'
      },
      {
        id: 'xr-condense',
        title: 'Condense a follow-up',
        instructions: `<p>Write a simple rule-based <code>condenseQuery(history, message)</code>. <code>history</code> is an array of <code>{ role, content }</code>. Let <code>last</code> be the most recent <b>user</b> message in history (trimmed), or <code>null</code>.</p>
          <ul>
            <li>If <code>message</code> matches <i>"what about X"</i> or <i>"how about X"</i> (any case, optional leading "and ", optional trailing "?"), and <code>last</code> exists, return <code>last</code> without its final <code>?</code>, then a space, then <code>X</code>, then <code>?</code>.</li>
            <li>Else if <code>message</code> contains the whole word <i>it</i>, <i>that</i>, <i>this</i> or <i>they</i>, and <code>last</code> exists, return <code>message + ' (context: ' + last + ')'</code>.</li>
            <li>Otherwise return <code>message</code> trimmed.</li>
          </ul>`,
        starter: `function condenseQuery(history, message) {
}

const h = [{ role: 'user', content: 'How long do I have to return a chair?' }, { role: 'assistant', content: '30 days [RET-01].' }];
console.log(condenseQuery(h, 'What about in Ireland?'));`,
        solution: `function condenseQuery(history, message) {
  const users = history.filter((m) => m.role === 'user');
  const last = users.length ? users[users.length - 1].content.trim() : null;
  const msg = message.trim();
  const m = msg.match(/^(?:and\\s+)?(?:what|how)\\s+about\\s+(.+?)\\??$/i);
  if (m && last) return last.replace(/\\?$/, '') + ' ' + m[1] + '?';
  if (last && /\\b(it|that|this|they)\\b/i.test(msg)) return msg + ' (context: ' + last + ')';
  return msg;
}

const h = [{ role: 'user', content: 'How long do I have to return a chair?' }, { role: 'assistant', content: '30 days [RET-01].' }];
console.log(condenseQuery(h, 'What about in Ireland?'));`,
        tests: `
          const h = [{ role: 'user', content: 'How long do I have to return a chair?' }, { role: 'assistant', content: '30 days [RET-01].' }];
          test('what about', () => assertEqual(condenseQuery(h, 'What about in Ireland?'), 'How long do I have to return a chair in Ireland?'));
          test('and how about, no question mark', () => assertEqual(condenseQuery(h, 'and how about a mattress'), 'How long do I have to return a chair a mattress?'));
          test('pronoun adds context', () => assertEqual(condenseQuery(h, 'Can I do it by post?'), 'Can I do it by post? (context: How long do I have to return a chair?)'));
          test('a standalone question is unchanged', () => assertEqual(condenseQuery(h, '  How much is express delivery? '), 'How much is express delivery?'));
          test('no history', () => assertEqual(condenseQuery([], 'What about Ireland?'), 'What about Ireland?'));
          test('whole words only', () => assertEqual(condenseQuery(h, 'Is there a thistle pattern?'), 'Is there a thistle pattern?'));
          test('the rewrite retrieves only returns articles', () => assert(AI.vectorSearch(AI.docs, condenseQuery(h, 'What about in Ireland?'), 4).every((r) => r.id.startsWith('RET')), 'off-topic results'));
        `,
        hint: 'One regular expression for "what/how about", one with \\b for the pronouns.'
      }
    ],
    quiz: [
      { q: 'Why rewrite "What about in Ireland?" before searching?', options: ['On its own it lacks the topic the search needs', 'It is too long', 'It has a typo', 'To save tokens'], answer: 0, explain: 'Condensing adds the missing context.' },
      { q: 'HyDE searches with the embedding of…', options: ['A hypothetical answer written by a model', 'The user\'s question only', 'A random document', 'The title'], answer: 0, explain: 'Answers resemble documents more than questions do.' },
      { q: 'Self-query turns parts of the question into…', options: ['Metadata filters', 'Images', 'Tokens', 'A fine-tuned model'], answer: 0, explain: 'Region, date, category become filters.' },
      { q: 'A question needs two facts from different articles. Try…', options: ['Decomposing it into sub-questions', 'A bigger chunk size only', 'Higher temperature', 'Removing citations'], answer: 0, explain: 'Retrieve for each part.' },
      { q: 'Graph RAG is most useful for…', options: ['Questions about relationships across many documents', 'Single-fact lookups', 'Spelling correction', 'Cutting cost'], answer: 0, explain: 'It walks entity links.' },
      { q: 'When should you add these techniques?', options: ['When a test set shows a failure they fix', 'Always, from day one', 'Never', 'When the model is slow'], answer: 0, explain: 'Earn the complexity.' }
    ],
    project: {
      id: 'xr-project',
      title: 'Self-query search',
      instructions: `<p>Write <code>selfQuery(question)</code> returning <code>{ text, filter }</code>:</p>
        <ul>
          <li><code>text</code> is the question, trimmed.</li>
          <li><code>filter.region</code> is <code>['ie', 'all']</code> if the question mentions <i>Ireland</i> or <i>Irish</i>, <code>['uk', 'all']</code> for <i>UK</i>, <i>Britain</i>, <i>England</i>, <i>Scotland</i> or <i>Wales</i> (whole words, any case). Leave it out otherwise.</li>
          <li><code>filter.category</code> is <code>'returns'</code> if it contains <i>return</i>, <i>refund</i> or <i>send back</i>; else <code>'delivery'</code> for <i>deliver</i>, <i>parcel</i>, <i>courier</i> or <i>shipping</i>; else <code>'payment'</code> for <i>pay</i>, <i>charged</i>, <i>invoice</i> or <i>VAT</i>. Leave it out if none match (these are word starts, so <i>returned</i> and <i>delivery</i> count).</li>
        </ul>
        <p>Then write <code>searchWithSelfQuery(docs, question, k = 3)</code>: keep docs matching every filter field (array = one of, string = equal), rank by <code>AI.vectorSearch</code> over those docs, and return the top <code>k</code> ids.</p>`,
      starter: `function selfQuery(question) {
}

function searchWithSelfQuery(docs, question, k = 3) {
}

console.log(selfQuery('How long do Irish customers have to send back a chair?'));
console.log(searchWithSelfQuery(AI.docs, 'How long do Irish customers have to send back a chair?'));`,
      solution: `function selfQuery(question) {
  const q = question.trim();
  const filter = {};
  if (/\\b(ireland|irish)\\b/i.test(q)) filter.region = ['ie', 'all'];
  else if (/\\b(uk|britain|england|scotland|wales)\\b/i.test(q)) filter.region = ['uk', 'all'];
  if (/\\b(return|refund)|\\bsend back\\b/i.test(q)) filter.category = 'returns';
  else if (/\\b(deliver|parcel|courier|shipping)/i.test(q)) filter.category = 'delivery';
  else if (/\\b(pay|charged|invoice|vat)/i.test(q)) filter.category = 'payment';
  return { text: q, filter };
}

function searchWithSelfQuery(docs, question, k = 3) {
  const { text, filter } = selfQuery(question);
  const ok = (d) => Object.keys(filter).every((f) => Array.isArray(filter[f]) ? filter[f].includes(d[f]) : d[f] === filter[f]);
  return AI.vectorSearch(docs.filter(ok), text, k).map((r) => r.id);
}

console.log(selfQuery('How long do Irish customers have to send back a chair?'));
console.log(searchWithSelfQuery(AI.docs, 'How long do Irish customers have to send back a chair?'));`,
      tests: `
        test('region and category', () => assertEqual(selfQuery('  How long do Irish customers have to send back a chair? '), { text: 'How long do Irish customers have to send back a chair?', filter: { region: ['ie', 'all'], category: 'returns' } }));
        test('UK delivery', () => assertEqual(selfQuery('Express delivery in the UK?').filter, { region: ['uk', 'all'], category: 'delivery' }));
        test('payment', () => assertEqual(selfQuery('Where is my VAT invoice?').filter, { category: 'payment' }));
        test('nothing to extract', () => assertEqual(selfQuery('How do I reset my password?').filter, {}));
        test('word starts count', () => assertEqual(selfQuery('It was returned last week').filter.category, 'returns'));
        test('whole-word regions', () => assertEqual(selfQuery('A ukulele delivery').filter.region, undefined));
        test('Ireland policy comes first', () => assertEqual(searchWithSelfQuery(AI.docs, 'How long do Irish customers have to send back a chair?')[0], 'RET-05'));
        test('UK customers never get the Ireland policy', () => assert(!searchWithSelfQuery(AI.docs, 'How many days do I have to return an item in England?', 5).includes('RET-05'), 'leaked RET-05'));
      `,
      hint: 'Use \\b word boundaries; build the filter object only with the fields you found.'
    }
  });
})();
