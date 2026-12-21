// Data Engineering · Chapter 12 · Search engines and vector databases
window.LESSONS.push({
  id: "searchvec",
  title: "Search engines and vector databases",
  summary: "Inverted indexes and BM25 for keyword search, embeddings and approximate nearest-neighbour indexes for semantic search, hybrid ranking, and the pipelines that keep both in sync.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A shop's search box runs <code>WHERE title LIKE '%…%'</code>. Shoppers who misspell a word get nothing; a shopper typing "something to block noise on a plane" gets nothing; and every search scans five million rows. A team then adds vector search, and suddenly customer service cannot find products by their SKU. Good search usually needs two kinds of index working together.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Search engines</b> (Elasticsearch, OpenSearch, Solr, Typesense, Meilisearch) build an <b>inverted index</b>: for each word (token, after lowercasing, stemming and stop-word removal), the list of documents containing it. Results are ranked by relevance, typically <b>BM25</b> (rare words that appear often in a short document score high). They add fuzzy matching for typos, synonyms, facets and highlighting.</p><p><b>Vector databases</b> (Pinecone, Weaviate, Milvus, Qdrant, Chroma, and pgvector in PostgreSQL; also vector features in Elasticsearch, OpenSearch, MongoDB Atlas and most warehouses) store <b>embeddings</b>: lists of hundreds of numbers produced by a model so that similar meanings land close together. A query is embedded the same way and the nearest vectors are returned (cosine or dot-product similarity).</p><p><b>Hybrid search</b> runs both and fuses the rankings, for example with reciprocal rank fusion.</p><p>In the diorama, choose how four typical searches are answered.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Exact nearest-neighbour search compares the query with every vector. <b>Approximate nearest neighbour</b> (ANN) indexes trade a little recall for huge speed: <b>HNSW</b> (a layered graph you walk toward the query; fast, memory-heavy), <b>IVF</b> (cluster vectors, search only the nearest clusters), and product quantization to compress vectors. Tuning parameters (ef_search, nprobe) move along the recall–latency curve.</p><p>Size: 5 million 1,024-dimension float32 vectors are 5M × 1,024 × 4 bytes ≈ 20 GB before index overhead. Lower precision (float16, int8, binary) shrinks that.</p><p>Data engineering work: chunking documents, generating embeddings in batch and on change, storing the model version with each vector (vectors from different models cannot be compared), re-embedding when the model changes, filtering by metadata (tenant, language) together with similarity, and keeping indexes in sync with the source by CDC. This is the retrieval half of retrieval-augmented generation (RAG).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>LIKE: 2 of 4 found, 2,400 ms (full scan).</li><li>Full-text: 3 of 4 (misses the meaning-only query), 25 ms.</li><li>Vector without an index: 3 of 4 (misses the SKU), 1,200 ms.</li><li>Hybrid with HNSW: 4 of 4 in 35 ms.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Keyword search the simple way, with LIKE, on a small table.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>tsvector</code>/<code>tsquery</code> full-text, <code>pg_trgm</code> for fuzzy matching, <b>pgvector</b> with HNSW and IVFFlat indexes. Elasticsearch/OpenSearch: BM25, kNN vector fields, hybrid queries. Dedicated vector databases: Pinecone, Weaviate, Milvus, Qdrant. Warehouses: BigQuery <code>VECTOR_SEARCH</code>, Snowflake Cortex Search, Databricks Vector Search. Embedding models come from providers such as Voyage AI, OpenAI, Cohere and Google, or open-source sentence-transformer models.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>LIKE '%…%' as search</b> on large tables.</li><li><b>Vector-only search</b> for codes, names and exact terms.</li><li><b>Mixing embeddings</b> from different models.</li><li><b>Dual writes</b> to the search index instead of CDC.</li><li><b>Ignoring metadata filters</b>, leaking other tenants' results.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use inverted indexes for keywords and ANN indexes for meaning.</li><li>Combine them with hybrid ranking.</li><li>Version embeddings with their model.</li><li>Sync indexes from the source of truth by CDC.</li><li>Measure relevance with a labelled test set.</li></ol>`
    }
  ],
  recap: [
    "Inverted indexes map words to documents; BM25 ranks them.",
    "Embeddings place similar meanings close together.",
    "ANN indexes like HNSW make vector search fast.",
    "Hybrid search covers both exact terms and meaning.",
    "Keep indexes in sync and embeddings versioned."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "searchvec-size",
      title: "Vector storage",
      instructions: "<p>10 million documents, each with one 768-dimension float32 embedding (4 bytes per number). About how many GB are the raw vectors?</p>",
      unit: "GB",
      answer: 30.7,
      range: [30, 31.5],
      steps: "10,000,000 × 768 × 4 = 30,720,000,000 bytes ≈ 30.7 GB.",
      hint: "Count × dimensions × bytes."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "searchvec-which",
      title: "Keyword or vector?",
      instructions: "<p>Which index answers each query best?</p>",
      buckets: ["Keyword (inverted index)", "Vector (embeddings)"],
      items: [
        { text: "Error code ERR_CONN_RESET in logs", bucket: "Keyword (inverted index)", why: "An exact token." },
        { text: "\"How do I get my money back?\" in help articles about refunds", bucket: "Vector (embeddings)", why: "Same meaning, different words." },
        { text: "Customer surname 'Okonkwo'", bucket: "Keyword (inverted index)", why: "A name." },
        { text: "Images similar to this photo", bucket: "Vector (embeddings)", why: "Image embeddings." }
      ],
      hint: "Exact token or meaning?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "searchvec-model",
      title: "Changing the embedding model",
      instructions: "<p>A team switches to a better embedding model for new documents only. Search quality drops. Why?</p>",
      options: [
        { text: "The new model is worse", why: "The mix is the problem." },
        { text: "Old and new vectors live in different spaces; queries embedded with the new model do not compare with old vectors", why: "Correct. Re-embed everything, or keep separate indexes." },
        { text: "HNSW needs rebuilding daily", why: "Not the cause." }
      ],
      answer: 1,
      hint: "Can vectors from two models be compared?"
    }
  ],
  quiz: [
    { q: "What does an inverted index map?", options: ["Documents to pages", "Rows to columns", "Words to documents containing them"], answer: 2, explain: "Search engines' core." },
    { q: "BM25 is:", options: ["A vector index", "A relevance ranking function", "A file format"], answer: 1, explain: "Term frequency and rarity." },
    { q: "An embedding is:", options: ["A compressed file", "A vector of numbers representing meaning", "A SQL view"], answer: 1, explain: "From a model." },
    { q: "What does HNSW trade for speed?", options: ["A little recall", "All accuracy", "Durability"], answer: 0, explain: "Approximate." },
    { q: "Why use hybrid search?", options: ["Keywords catch exact terms, vectors catch meaning", "It is cheaper", "It avoids indexes"], answer: 0, explain: "Best of both." },
    { q: "pgvector adds what to PostgreSQL?", options: ["Vector types and ANN indexes", "Full-text search", "Sharding"], answer: 0, explain: "HNSW, IVFFlat." }
  ],
  project: {
    id: "searchvec-project",
    title: "Help-centre search pipeline",
    kind: "decision",
    instructions: "<p>A help centre has 40,000 articles in 6 languages in PostgreSQL, edited daily. Build search that handles product names, error codes and natural questions, and feeds an AI assistant. Design indexing, sync and evaluation.</p>",
    prompts: [
      { label: "Indexes and ranking.", rows: 4 },
      { label: "Pipeline: chunking, embedding, sync, model changes, evaluation.", rows: 5 }
    ],
    checklist: ["Keyword index with language analysers.", "Vector index on chunks.", "Hybrid ranking.", "CDC-driven updates with model version.", "Relevance test set."],
    model: "<p>Chunk articles into ~300-word passages with article id, language and product metadata. Keyword: OpenSearch (or PostgreSQL full-text) with per-language analysers. Vectors: pgvector or OpenSearch kNN with HNSW, storing model_version. Hybrid: reciprocal rank fusion, filtered by language and product. Sync: Debezium CDC on articles → re-chunk and re-embed changed articles; full re-embed into a new index when the model changes, then switch an alias. Evaluate with 200 labelled queries (recall@10, MRR) before each change.</p>",
    hint: "Two indexes, one source of truth.",
    stretch: ["How would you handle access control for internal-only articles?"]
  }
});
