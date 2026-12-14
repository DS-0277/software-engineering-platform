(function () {
  window.LESSONS.push({
    id: 'vector-indexes',
    title: 'Vector Indexes: Flat, IVF and HNSW',
    summary: 'Why comparing a query against every vector stops working at scale, how approximate nearest-neighbour indexes trade a little recall for a lot of speed, how IVF clusters and HNSW graphs work inside, the settings that tune them, and how to check what they cost you in accuracy.',
    sections: [
      {
        heading: 'Why exact search gets slow',
        html: `
          <p>Flat search compares the query with every vector. The work is:</p>
          <p class="w-formula">multiply-adds per query = vectors × dimensions</p>
          <p>For 10 million vectors of 1,024 dimensions that is about 10 billion multiply-adds for <b>one</b> query. Even on fast hardware that is tens of milliseconds to seconds, and you may have hundreds of queries a second.</p>
          <p>The answer is an <b>approximate nearest neighbour</b> (ANN) index. It looks at only a small part of the data and returns the true nearest neighbours <b>most</b> of the time. "Most" is measured as <b>recall</b>: the share of the true top-k that the index returned. Good indexes reach 95 to 99% recall while checking well under 1% of the vectors.</p>`
      },
      {
        heading: 'IVF: search a few clusters',
        html: `
          <p>An <b>inverted file index</b> (IVF) works like a library with sections:</p>
          <ol>
            <li><b>Build</b>: group the vectors into, say, 1,000 clusters with k-means. Each cluster has a centre point (a <b>centroid</b>). Every vector is filed under its nearest centroid.</li>
            <li><b>Search</b>: compare the query with the 1,000 centroids, pick the closest few (the <b>nprobe</b> setting), and run a flat search only inside those clusters.</li>
          </ol>
          <p>With nprobe = 10 of 1,000 clusters you check about 1% of the vectors. The risk: a true neighbour sitting just over a cluster's border, in a cluster you did not probe. Raising nprobe finds more of them and costs more time. IVF is simple, uses little extra memory, and combines well with compression (below), but it needs training data for the clusters and gets worse if the data drifts away from them.</p>`,
        tip: 'A common starting point is about √N clusters (1,000 for a million vectors), then tune nprobe until recall is high enough.'
      },
      {
        heading: 'HNSW: a graph with express lanes',
        html: `
          <p><b>HNSW</b> (hierarchical navigable small world) is the most widely used index today. It links every vector to a handful of its nearest neighbours, forming a graph, and stacks several such graphs in layers:</p>
          <ul>
            <li>The <b>bottom layer</b> holds every vector, each linked to its close neighbours.</li>
            <li>Each layer above holds a random, smaller sample (roughly 1 in 16 of the layer below), with longer links. They are the express lanes.</li>
          </ul>
          <p>Search starts at a fixed entry point at the top. On each layer it walks <b>greedily</b>: move to whichever neighbour is closer to the query, until no neighbour is closer. Then it drops a layer and continues from there. At the bottom it keeps a short list of the best candidates found (the <b>ef</b> setting) and returns the best k.</p>
          <p>The 3D scene shows this: watch the query hop across the sparse top layer, then refine on the dense layers below.</p>`
      },
      {
        heading: 'The settings that matter',
        html: `
          <table class="tbl">
            <tr><th>Setting</th><th>What it controls</th><th>Turn it up and…</th></tr>
            <tr><td><b>M</b> (HNSW)</td><td>Links per vector</td><td>Better recall, more memory, slower building</td></tr>
            <tr><td><b>efConstruction</b> (HNSW)</td><td>How hard the builder looks for good links</td><td>Better graph, slower building; search speed unchanged</td></tr>
            <tr><td><b>efSearch</b> (HNSW)</td><td>Candidates kept while searching</td><td>Better recall, slower queries. Can change per query.</td></tr>
            <tr><td><b>nlist</b> (IVF)</td><td>Number of clusters</td><td>Smaller clusters, each search checks less</td></tr>
            <tr><td><b>nprobe</b> (IVF)</td><td>Clusters checked per query</td><td>Better recall, slower queries</td></tr>
          </table>
          <p>Indexes are often combined with <b>product quantization</b> (PQ), which splits each vector into pieces and stores each piece as a 1-byte code. It shrinks memory 10 to 50 times, at a cost in accuracy, so top results are usually re-scored with the full vectors.</p>`
      },
      {
        heading: 'Choosing an index, and checking it',
        html: `
          <table class="tbl">
            <tr><th>Situation</th><th>Good choice</th></tr>
            <tr><td>Under ~100k vectors, or strict exactness needed</td><td><b>Flat</b>. Simple and exact.</td></tr>
            <tr><td>Millions of vectors, memory available, low latency needed</td><td><b>HNSW</b>. Fast and accurate; uses the most memory; deleting is awkward.</td></tr>
            <tr><td>Hundreds of millions, memory is tight</td><td><b>IVF + PQ</b>, or disk-based indexes. Smaller, a little less accurate.</td></tr>
            <tr><td>Data changes all the time</td><td>HNSW handles inserts well; plan for periodic rebuilds after many deletes.</td></tr>
          </table>
          <p>To check an index, take a few hundred real queries, run them through both the index and flat search, and compute <b>recall@k</b> of the index against the exact results. Then tune ef or nprobe to the lowest value that meets your target (say 95%), and measure latency at that setting.</p>`,
        tip: 'ANN recall and retrieval recall are different. The first asks "did the index find the true nearest vectors?"; the second asks "was the right document among them?". You need both.'
      }
    ],
    mistakes: [
      'Building an ANN index for 20,000 vectors, where flat search is exact and fast enough.',
      'Never measuring the index\'s recall against flat search.',
      'Raising efSearch or nprobe to fix a problem that is really a bad embedding model or bad chunks.',
      'Forgetting that HNSW keeps the whole graph in memory.',
      'Deleting many vectors from HNSW without ever rebuilding.'
    ],
    recap: [
      'Flat search costs vectors × dimensions per query, too slow at tens of millions.',
      'ANN indexes check a small part of the data and trade a little recall for speed.',
      'IVF clusters the vectors and searches the nprobe closest clusters.',
      'HNSW walks greedily through layered neighbour graphs; M, efConstruction and efSearch tune it.',
      'Measure index recall against flat search, then pick the cheapest setting that meets the target.'
    ],
    exercises: [
      {
        id: 'vi-ops',
        kind: 'estimate',
        title: 'The cost of flat search',
        instructions: '<p>A product catalogue has <b>5 million</b> vectors of <b>768</b> dimensions. How many <b>billion</b> multiply-adds does one flat search take?</p>',
        answer: 3.84,
        range: [3.8, 3.9],
        unit: 'billion',
        steps: '5,000,000 × 768 = 3,840,000,000, about <b>3.84 billion</b> per query. At 200 queries a second that is 768 billion a second, which is why large systems use an ANN index.',
        hint: 'Vectors × dimensions.'
      },
      {
        id: 'vi-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick the index',
        instructions: '<p>Which index fits each case best?</p>',
        buckets: ['Flat', 'HNSW', 'IVF + PQ'],
        items: [
          { text: 'A team wiki with 8,000 chunks', bucket: 'Flat', why: 'Small enough for exact search in milliseconds.' },
          { text: 'A legal tool that must never miss the true nearest clause, 50,000 chunks', bucket: 'Flat', why: 'Exactness required and the size allows it.' },
          { text: 'A shopping search over 20 million products, results in under 20 ms', bucket: 'HNSW', why: 'Low latency at scale, with memory to spare.' },
          { text: 'A chat app\'s semantic memory with constant inserts, 3 million vectors', bucket: 'HNSW', why: 'Handles inserts well and is fast.' },
          { text: 'An image archive of 800 million vectors on limited RAM', bucket: 'IVF + PQ', why: 'Compression is the only way to fit it.' }
        ],
        hint: 'Size first, then latency and memory.'
      },
      {
        id: 'vi-greedy',
        title: 'One layer of a greedy walk',
        instructions: `<p>Write <code>greedySearch(graph, vectors, entry, query)</code>. <code>graph</code> maps each node id to an array of neighbour ids; <code>vectors</code> maps each id to its vector. Start at <code>entry</code>. At each step look at all neighbours of the current node and move to the one with the <b>highest cosine similarity</b> to <code>query</code>, but only if it is higher than the current node's. Stop when no neighbour is better.</p>
          <p>Return <code>{ node, path }</code>: the node you stopped at, and every node visited in order (starting with <code>entry</code>).</p>`,
        starter: `function greedySearch(graph, vectors, entry, query) {
}

const vectors = { a: [1, 0], b: [0.8, 0.6], c: [0.3, 0.95], d: [0, 1], e: [-1, 0] };
const graph = { a: ['b', 'e'], b: ['a', 'c'], c: ['b', 'd'], d: ['c'], e: ['a'] };
console.log(greedySearch(graph, vectors, 'a', [0.1, 1]));`,
        solution: `function greedySearch(graph, vectors, entry, query) {
  let node = entry;
  const path = [entry];
  let best = AI.cosine(vectors[node], query);
  while (true) {
    let next = null, nextScore = best;
    for (const n of graph[node] || []) {
      const s = AI.cosine(vectors[n], query);
      if (s > nextScore) { next = n; nextScore = s; }
    }
    if (next === null) return { node, path };
    node = next; best = nextScore; path.push(node);
  }
}

const vectors = { a: [1, 0], b: [0.8, 0.6], c: [0.3, 0.95], d: [0, 1], e: [-1, 0] };
const graph = { a: ['b', 'e'], b: ['a', 'c'], c: ['b', 'd'], d: ['c'], e: ['a'] };
console.log(greedySearch(graph, vectors, 'a', [0.1, 1]));`,
        tests: `
          const vectors = { a: [1, 0], b: [0.8, 0.6], c: [0.3, 0.95], d: [0, 1], e: [-1, 0] };
          const graph = { a: ['b', 'e'], b: ['a', 'c'], c: ['b', 'd'], d: ['c'], e: ['a'] };
          test('walks to the closest node', () => assertEqual(greedySearch(graph, vectors, 'a', [0.1, 1]), { node: 'd', path: ['a', 'b', 'c', 'd'] }));
          test('stops at once when the entry is best', () => assertEqual(greedySearch(graph, vectors, 'a', [1, 0.05]), { node: 'a', path: ['a'] }));
          test('can get stuck in a local best', () => { const g = { a: ['e'], e: ['a'], d: [] }; assertEqual(greedySearch(g, vectors, 'a', [0, 1]).node, 'a'); });
          test('picks the best neighbour, not the first better one', () => assertEqual(greedySearch({ a: ['b', 'c'], b: [], c: [] }, vectors, 'a', [0.3, 0.95]).path, ['a', 'c']));
        `,
        hint: 'Loop: find the best neighbour; if it is not better than the current node, stop.'
      }
    ],
    quiz: [
      { q: 'What does an ANN index give up?', options: ['A little recall, in exchange for speed', 'All accuracy', 'The ability to add vectors', 'Nothing at all'], answer: 0, explain: 'It usually, not always, returns the true nearest neighbours.' },
      { q: 'In IVF, raising nprobe…', options: ['Checks more clusters: better recall, slower', 'Makes building faster', 'Reduces memory', 'Changes the embedding model'], answer: 0, explain: 'More clusters probed, fewer neighbours missed at borders.' },
      { q: 'The upper layers of HNSW are…', options: ['Sparse samples with long links, used as express lanes', 'Backups', 'Compressed copies', 'Only for deletes'], answer: 0, explain: 'Search hops far on top, then refines below.' },
      { q: 'Which HNSW setting can you change per query?', options: ['efSearch', 'M', 'efConstruction', 'The number of layers'], answer: 0, explain: 'The others are fixed when the graph is built.' },
      { q: 'Product quantization mainly saves…', options: ['Memory', 'Embedding cost', 'Network traffic', 'Labelling time'], answer: 0, explain: 'Each piece of a vector becomes a 1-byte code.' },
      { q: 'How do you measure an ANN index\'s accuracy?', options: ['Compare its results with flat search on real queries (recall@k)', 'Count its layers', 'Check its memory use', 'Trust the default settings'], answer: 0, explain: 'Flat search is the exact answer key.' }
    ],
    project: {
      id: 'vi-project',
      title: 'A tiny IVF index',
      instructions: `<p>Build an IVF index with fixed centroids.</p>
        <ul>
          <li><code>buildIVF(items, centroids)</code>: <code>items</code> is <code>[{ id, vector }]</code>, <code>centroids</code> is an array of vectors. File each item under the centroid with the highest cosine similarity (ties: the lower index). Return <code>{ centroids, lists }</code>, where <code>lists[i]</code> is the array of items filed under centroid <code>i</code>.</li>
          <li><code>searchIVF(index, query, { nprobe, k })</code>: rank the centroids by cosine to the query, take the best <code>nprobe</code>, flat-search only their items, and return the top <code>k</code> as <code>{ id, score }</code> (score rounded to 3 decimals, highest first, ties by id). Also return how many items were checked: <code>{ results, checked }</code>.</li>
        </ul>`,
      starter: `function buildIVF(items, centroids) {
}

function searchIVF(index, query, { nprobe = 1, k = 3 } = {}) {
}

const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
const centroids = ['returns refund', 'delivery parcel', 'payment card', 'account password', 'sofa table care', 'broken warranty'].map(AI.embedText);
const index = buildIVF(items, centroids);
console.log(searchIVF(index, AI.embedText('my parcel is late'), { nprobe: 1, k: 3 }));`,
      solution: `function buildIVF(items, centroids) {
  const lists = centroids.map(() => []);
  for (const it of items) {
    let best = 0, bestScore = -Infinity;
    centroids.forEach((c, i) => { const s = AI.cosine(c, it.vector); if (s > bestScore) { best = i; bestScore = s; } });
    lists[best].push(it);
  }
  return { centroids, lists };
}

function searchIVF(index, query, { nprobe = 1, k = 3 } = {}) {
  const probe = index.centroids
    .map((c, i) => ({ i, s: AI.cosine(c, query) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, nprobe);
  const pool = probe.flatMap((p) => index.lists[p.i]);
  const results = pool
    .map((it) => ({ id: it.id, score: Math.round(AI.cosine(query, it.vector) * 1000) / 1000 }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .slice(0, k);
  return { results, checked: pool.length };
}

const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
const centroids = ['returns refund', 'delivery parcel', 'payment card', 'account password', 'sofa table care', 'broken warranty'].map(AI.embedText);
const index = buildIVF(items, centroids);
console.log(searchIVF(index, AI.embedText('my parcel is late'), { nprobe: 1, k: 3 }));`,
      tests: `
        const items = AI.docs.map((d) => ({ id: d.id, vector: AI.embedText(d.title + ' ' + d.text) }));
        const centroids = ['returns refund', 'delivery parcel', 'payment card', 'account password', 'sofa table care', 'broken warranty'].map(AI.embedText);
        test('every item is filed exactly once', () => { const ix = buildIVF(items, centroids); assertEqual(ix.lists.reduce((s, l) => s + l.length, 0), items.length); });
        test('password articles share a cluster', () => { const ix = buildIVF(items, centroids); const l = ix.lists[3].map((x) => x.id); assert(l.includes('ACC-01') && l.includes('ACC-02'), 'got ' + l); });
        test('nprobe 1 checks only one cluster', () => { const ix = buildIVF(items, centroids); const r = searchIVF(ix, AI.embedText('my parcel is late'), { nprobe: 1, k: 3 }); assert(r.checked < items.length, 'checked everything'); assertEqual(r.results[0].id.slice(0, 3), 'SHP'); });
        test('nprobe = all clusters equals flat search', () => { const ix = buildIVF(items, centroids); const q = AI.embedText('stain on my linen sofa'); const r = searchIVF(ix, q, { nprobe: 6, k: 3 }); assertEqual(r.checked, items.length); const flat = items.map((it) => ({ id: it.id, score: Math.round(AI.cosine(q, it.vector) * 1000) / 1000 })).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1)).slice(0, 3); assertEqual(r.results, flat); });
      `,
      hint: 'Building: for each item, find the closest centroid. Searching: sort centroids, take nprobe, flatten their lists, flat-search them.'
    }
  });
})();
