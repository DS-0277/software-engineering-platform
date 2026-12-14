(function () {
  window.LESSONS.push({
    id: 'vector-databases',
    title: 'Vector Databases and Metadata Filters',
    summary: 'What a vector database adds on top of an index, the main kinds to choose from, what to store with each vector, filtering by metadata before or after the search, keeping one customer\'s data away from another\'s, and keeping the index in step with the source documents.',
    sections: [
      {
        heading: 'More than an index',
        html: `
          <p>An index answers one question: "which vectors are nearest?". A product needs much more around it:</p>
          <ul>
            <li><b>Storage that survives restarts</b>, with backups and replicas.</li>
            <li><b>Inserts, updates and deletes</b> while queries keep running.</li>
            <li><b>Metadata</b> stored with each vector, and <b>filters</b> on it ("only returns articles", "only this customer\'s files").</li>
            <li><b>Access control</b>, monitoring and scaling across machines.</li>
          </ul>
          <p>That bundle is a <b>vector database</b>. There are four common kinds:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>Examples of the idea</th><th>Good when</th></tr>
            <tr><td><b>Vectors in your existing database</b></td><td>Postgres with the pgvector extension; vector columns in other SQL and document databases</td><td>You already run that database, and have up to tens of millions of vectors. One system, real joins and transactions.</td></tr>
            <tr><td><b>A dedicated vector database</b></td><td>Hosted or open-source products built only for vectors</td><td>Very large collections, heavy query load, advanced filtering and scaling.</td></tr>
            <tr><td><b>A search engine with vector support</b></td><td>Full-text search engines that added vector fields</td><td>You need keyword and vector search together (Lesson 5.5).</td></tr>
            <tr><td><b>An in-process library</b></td><td>Index libraries such as FAISS, or a simple array</td><td>Prototypes, offline jobs, small fixed corpora.</td></tr>
          </table>
          <p>Start with the simplest one that handles your size. Many teams never outgrow vectors in Postgres.</p>`
      },
      {
        heading: 'What to store with each vector',
        html: `
          <p>A good record carries everything needed to filter, cite, update and debug:</p>
          <pre class="w-code">{
  id: 'RET-05#0',              // stable: source id + chunk number
  vector: [0.12, -0.03, ...],
  text: 'Customers in Ireland have 45 days...',
  source: 'help/returns-ireland', title: 'Returns in Ireland',
  category: 'returns', region: 'ie', language: 'en',
  tenant: 'oak-and-linen',     // whose data this is
  updated: '2026-11-20', contentHash: '9f2c...',
  embeddingModel: 'toy-embed-v1'
}</pre>
          <p><b>Stable ids</b> make citations and updates possible. <b>Text</b> stored next to the vector saves a second lookup when building the prompt. A <b>content hash</b> tells ingestion whether a chunk changed and needs re-embedding.</p>`
      },
      {
        heading: 'Filtering: before or after the search',
        html: `
          <p>A customer in Ireland asks about returns. You want the nearest chunks <b>where region is "ie" or "all"</b>. There are two ways to apply that condition:</p>
          <ul>
            <li><b>Post-filter</b>: find the top k nearest, then remove those that fail the filter. Simple, but if the filter is strict you can end up with very few results, or none, even though matching documents exist further down.</li>
            <li><b>Pre-filter</b>: restrict the search to matching vectors first, then find the nearest among them. Always returns k results when k exist. With ANN indexes this is harder to do efficiently, and good vector databases have special support for it (filtered HNSW, partitions per value).</li>
          </ul>
          <p>The widget lets you compare them. Choose a strict filter and watch post-filtering come back half empty.</p>`,
        tip: 'If your database only post-filters, fetch more candidates (say 10 × k) before filtering, and check how often you still get fewer than k.'
      },
      {
        heading: 'One customer must never see another\'s data',
        html: `
          <p>Most AI products serve many customers (<b>tenants</b>) from one system. A search that leaks another tenant\'s document into the prompt leaks it into the answer. Common designs:</p>
          <ul>
            <li><b>A tenant field on every record</b>, and a filter on it in <b>every</b> query, added by your server code from the signed-in user, never from the model or the request body.</li>
            <li><b>A separate collection or namespace per tenant</b>. Stronger isolation, easy deletion of a whole tenant; more to manage with thousands of tenants.</li>
            <li><b>Document-level permissions</b> inside a tenant (this file is HR-only): store allowed groups with each chunk and filter on the user\'s groups.</li>
          </ul>
          <p>Make the safe path the only path: a search function that <b>throws</b> without a tenant is better than one that quietly searches everything.</p>`
      },
      {
        heading: 'Keeping the index in step with the source',
        html: `
          <p>Documents change. If the index does not follow, the assistant confidently quotes last year\'s policy.</p>
          <ul>
            <li><b>Upsert</b> by stable id when a document changes: delete its old chunks, insert the new ones.</li>
            <li><b>Delete</b> chunks when the source is removed. Forgotten deletions are a privacy problem as well as a quality one.</li>
            <li><b>Skip unchanged chunks</b> by comparing content hashes, so a nightly sync only pays for what changed.</li>
            <li><b>Show freshness</b>: store the source\'s updated date, show it with citations, and alert when the sync job fails.</li>
            <li><b>Rebuild</b> occasionally, and whenever the embedding model changes.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Adding a dedicated vector database for 30,000 chunks that fit in the database you already run.',
      'Storing vectors without stable ids, sources and dates, so nothing can be cited or updated.',
      'Post-filtering with a strict filter and getting empty results.',
      'Letting the request body or the model choose the tenant filter.',
      'Updating source documents without deleting their old chunks.'
    ],
    recap: [
      'A vector database adds storage, updates, metadata filters, access control and scaling around an index.',
      'Choose between vectors in your current database, a dedicated vector database, a search engine, or a library.',
      'Store a stable id, text, source, metadata, date, content hash and embedding model with each vector.',
      'Pre-filtering always returns k matches; post-filtering can return fewer.',
      'Enforce tenant filters in server code, and keep the index in sync with upserts, deletes and hashes.'
    ],
    exercises: [
      {
        id: 'vd-schema',
        kind: 'scenario',
        type: 'sort',
        title: 'Where does it belong?',
        instructions: '<p>For a help-centre search, should each item be part of the <b>text that is embedded</b>, or stored as <b>metadata</b> for filtering and display?</p>',
        buckets: ['Embedded text', 'Metadata'],
        items: [
          { text: 'The paragraph explaining the returns window', bucket: 'Embedded text', why: 'Its meaning is what search should match.' },
          { text: 'The article title', bucket: 'Embedded text', why: 'Titles carry strong meaning; many teams embed them with the text (and also keep them as metadata).' },
          { text: 'The tenant id', bucket: 'Metadata', why: 'Used for an exact filter, never for similarity.' },
          { text: 'The last-updated date', bucket: 'Metadata', why: 'For filtering, sorting and showing freshness.' },
          { text: 'The region the policy applies to', bucket: 'Metadata', why: 'An exact filter (ie, uk, all).' },
          { text: 'The content hash', bucket: 'Metadata', why: 'Only for change detection.' }
        ],
        hint: 'Would you ever want "similar to" on it, or only "equal to"?'
      },
      {
        id: 'vd-candidates',
        kind: 'estimate',
        title: 'How many to fetch before filtering?',
        instructions: '<p>Your database only post-filters. About <b>4%</b> of chunks match a typical customer\'s filter, and you need <b>10</b> results after filtering. Roughly how many candidates should you fetch so that, on average, 10 survive?</p>',
        answer: 250,
        range: [240, 260],
        unit: 'candidates',
        steps: '10 ÷ 0.04 = <b>250</b>. In practice fetch more for safety, which shows why real pre-filtering matters for selective filters.',
        hint: 'Results needed ÷ share that passes.'
      },
      {
        id: 'vd-filter',
        title: 'Pre-filtered search',
        instructions: `<p>Write <code>matches(doc, filter)</code> and <code>filteredSearch(docs, query, filter, k)</code>.</p>
          <ul>
            <li>A <code>filter</code> is an object of field → condition. A condition is either a single value (the field must equal it) or an array (the field must equal one of them). An empty filter matches everything.</li>
            <li><code>filteredSearch</code> keeps only matching docs <b>first</b>, then ranks them by cosine between <code>AI.embedText(query)</code> and <code>AI.embedText(title + ' ' + text)</code>, and returns the top <code>k</code> ids, highest first, ties by id.</li>
          </ul>`,
        starter: `function matches(doc, filter) {
}

function filteredSearch(docs, query, filter, k) {
}

console.log(filteredSearch(AI.docs, 'how long do I have to send it back', { category: 'returns', region: ['ie', 'all'] }, 3));`,
        solution: `function matches(doc, filter) {
  return Object.keys(filter).every((f) => {
    const want = filter[f];
    return Array.isArray(want) ? want.includes(doc[f]) : doc[f] === want;
  });
}

function filteredSearch(docs, query, filter, k) {
  const q = AI.embedText(query);
  return docs
    .filter((d) => matches(d, filter))
    .map((d) => ({ id: d.id, s: AI.cosine(q, AI.embedText(d.title + ' ' + d.text)) }))
    .sort((a, b) => b.s - a.s || (a.id < b.id ? -1 : 1))
    .slice(0, k)
    .map((r) => r.id);
}

console.log(filteredSearch(AI.docs, 'how long do I have to send it back', { category: 'returns', region: ['ie', 'all'] }, 3));`,
        tests: `
          const d = { id: 'X', category: 'returns', region: 'ie' };
          test('equal value', () => { assertEqual(matches(d, { category: 'returns' }), true); assertEqual(matches(d, { category: 'delivery' }), false); });
          test('one of several values', () => { assertEqual(matches(d, { region: ['ie', 'all'] }), true); assertEqual(matches(d, { region: ['uk', 'all'] }), false); });
          test('every condition must hold', () => assertEqual(matches(d, { category: 'returns', region: 'uk' }), false));
          test('empty filter matches', () => assertEqual(matches(d, {}), true));
          test('only matching docs come back', () => { const r = filteredSearch(AI.docs, 'refund', { category: 'payment' }, 5); assert(r.length === 3 && r.every((id) => id.startsWith('PAY')), 'got ' + r); });
          test('UK customers never see the Ireland policy', () => assert(!filteredSearch(AI.docs, 'how many days to return', { category: 'returns', region: ['uk', 'all'] }, 5).includes('RET-05'), 'leaked RET-05'));
          test('returns k when enough match', () => assertEqual(filteredSearch(AI.docs, 'refund', { region: 'all' }, 4).length, 4));
        `,
        hint: 'Array.isArray(want) ? want.includes(value) : value === want.'
      }
    ],
    quiz: [
      { q: 'What does a vector database add beyond an index?', options: ['Persistence, updates, metadata filters and access control', 'Better embeddings', 'A language model', 'Nothing'], answer: 0, explain: 'The index is one part of it.' },
      { q: 'Post-filtering with a very strict filter can…', options: ['Return fewer than k results, or none', 'Return other tenants\' data', 'Slow the embedding model', 'Change the vectors'], answer: 0, explain: 'Matches further down the list are never seen.' },
      { q: 'Who should set the tenant filter on a search?', options: ['Your server code, from the signed-in user', 'The model', 'The request body', 'Nobody'], answer: 0, explain: 'Never trust a filter that the user or the model can change.' },
      { q: 'Why store a content hash with each chunk?', options: ['To skip re-embedding chunks that have not changed', 'For security', 'To improve recall', 'It is required by HNSW'], answer: 0, explain: 'Cheap change detection during sync.' },
      { q: 'A policy page is deleted from the help centre. What must happen?', options: ['Its chunks must be deleted from the index', 'Nothing; old chunks are harmless', 'Re-train the model', 'Lower the threshold'], answer: 0, explain: 'Otherwise the assistant keeps quoting it.' },
      { q: 'A sensible first choice for 200,000 chunks, when you already run Postgres?', options: ['pgvector in that database', 'A cluster of dedicated vector databases', 'A custom index written from scratch', 'Fine-tuning'], answer: 0, explain: 'Start simple; one system to run.' }
    ],
    project: {
      id: 'vd-project',
      title: 'A safe little vector store',
      instructions: `<p>Write <code>createVectorStore()</code> returning:</p>
        <ul>
          <li><code>upsert(doc)</code>: <code>doc</code> is <code>{ id, tenant, text, ...metadata }</code>. Store it with <code>vector: AI.embedText(doc.text)</code>, replacing any record with the same id. Throw if <code>tenant</code> is missing.</li>
          <li><code>remove(id)</code>: delete it; return <code>true</code> if it existed, else <code>false</code>.</li>
          <li><code>search(query, { tenant, k = 3, filter = {} })</code>: throw if <code>tenant</code> is missing. Only consider records of that tenant that also match <code>filter</code> (exact values or arrays, as in the exercise). Rank by cosine to <code>AI.embedText(query)</code> and return the top <code>k</code> as <code>{ id, score }</code> (score rounded to 3 decimals, ties by id).</li>
          <li><code>size()</code>: the number of records.</li>
        </ul>`,
      starter: `function createVectorStore() {
}

const store = createVectorStore();
store.upsert({ id: 'a1', tenant: 'acme', text: 'Refunds take 5 days', category: 'returns' });
store.upsert({ id: 'b1', tenant: 'bolt', text: 'Refunds take 10 days', category: 'returns' });
console.log(store.search('how long for my refund', { tenant: 'acme' }));`,
      solution: `function createVectorStore() {
  const records = new Map();
  const matches = (r, filter) => Object.keys(filter).every((f) => Array.isArray(filter[f]) ? filter[f].includes(r[f]) : r[f] === filter[f]);
  return {
    upsert(doc) {
      if (!doc || !doc.tenant) throw new Error('tenant is required');
      records.set(doc.id, { ...doc, vector: AI.embedText(doc.text) });
    },
    remove(id) { return records.delete(id); },
    search(query, { tenant, k = 3, filter = {} } = {}) {
      if (!tenant) throw new Error('tenant is required');
      const q = AI.embedText(query);
      return [...records.values()]
        .filter((r) => r.tenant === tenant && matches(r, filter))
        .map((r) => ({ id: r.id, score: Math.round(AI.cosine(q, r.vector) * 1000) / 1000 }))
        .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
        .slice(0, k);
    },
    size() { return records.size; }
  };
}

const store = createVectorStore();
store.upsert({ id: 'a1', tenant: 'acme', text: 'Refunds take 5 days', category: 'returns' });
store.upsert({ id: 'b1', tenant: 'bolt', text: 'Refunds take 10 days', category: 'returns' });
console.log(store.search('how long for my refund', { tenant: 'acme' }));`,
      tests: `
        function fill() { const s = createVectorStore(); AI.docs.forEach((d) => s.upsert({ ...d, tenant: 'oak' })); s.upsert({ id: 'X-1', tenant: 'other', text: 'Secret: refunds for VIPs take 1 day', category: 'returns' }); return s; }
        test('stores and counts', () => assertEqual(fill().size(), 21));
        test('tenant is required to write', () => assertThrows(() => createVectorStore().upsert({ id: 'x', text: 'hi' })));
        test('tenant is required to search', () => assertThrows(() => fill().search('refund', {})));
        test('never returns another tenant\\'s records', () => assert(!fill().search('refund VIP secret', { tenant: 'oak', k: 21 }).some((r) => r.id === 'X-1'), 'leaked'));
        test('filters by metadata', () => assert(fill().search('refund', { tenant: 'oak', k: 10, filter: { category: 'delivery' } }).every((r) => r.id.startsWith('SHP')), 'wrong category'));
        test('upsert replaces by id', () => { const s = fill(); s.upsert({ id: 'ACC-01', tenant: 'oak', text: 'Passwords are reset by phoning us', category: 'moved' }); assertEqual(s.size(), 21); assertEqual(s.search('password', { tenant: 'oak', k: 5, filter: { category: 'moved' } }).map((r) => r.id), ['ACC-01']); });
        test('remove', () => { const s = fill(); assertEqual(s.remove('ACC-01'), true); assertEqual(s.remove('ACC-01'), false); assertEqual(s.size(), 20); });
      `,
      hint: 'Keep a Map by id. Filter by tenant and metadata before scoring.'
    }
  });
})();
