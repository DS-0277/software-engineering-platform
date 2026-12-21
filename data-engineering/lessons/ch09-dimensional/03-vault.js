// Data Engineering · Chapter 9 · Data vault and one big table
window.LESSONS.push({
  id: "vault",
  title: "Data vault, one big table and choosing a style",
  summary: "Compare modelling styles: Inmon's normalized warehouse, Kimball stars, Data Vault 2.0 hubs, links and satellites, and wide one-big-table models, and how they layer together.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A bank merges with another bank. Overnight its warehouse has two CRM systems, two definitions of "customer", and auditors asking what each system said on a given date. The star schema that served dashboards well must be redesigned for each new source. Meanwhile, a data science team just wants one wide table they can load into a notebook.</p>`
    },
    {
      heading: "How it works",
      html: `<p>There is no single best model; there are styles suited to different jobs:</p><ul><li><b>Inmon (corporate information factory)</b>: a normalized (3NF) enterprise warehouse first, with marts derived from it.</li><li><b>Kimball</b>: star schemas with conformed dimensions, built per business process. Easy to query.</li><li><b>Data Vault 2.0</b> (Dan Linstedt): built for integration and audit:<ul><li><b>Hubs</b>: unique business keys (customer_id), with load date and record source.</li><li><b>Links</b>: relationships between hubs (customer–order).</li><li><b>Satellites</b>: descriptive attributes with full history, one per source or change rate, insert-only.</li></ul></li><li><b>One big table (OBT)</b>: a wide, denormalized table per subject. Fastest and simplest to query in columnar warehouses, at the cost of redundancy and flexibility.</li></ul><p>In the diorama, pick a core model and see which of four requests it meets.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Data vault tables use <b>hash keys</b> (a hash of the business key) so hubs, links and satellites can be loaded in parallel without lookups. Everything is insert-only, so loads are simple and history is complete. The price is query complexity: a simple question can need many joins, so vaults are almost always followed by <b>information marts</b> (stars or wide tables) for consumers. Tools like dbt packages (AutomateDV, datavault4dbt) generate the repetitive loading code.</p><p>OBTs work well because columnar engines read only the columns used and compress repeated values cheaply. They suffer when attributes change (rewriting many rows) and when many OBTs each redefine the same logic. A common pattern is stars as the governed core, with OBTs generated from them for specific dashboards or ML features.</p><p>A typical layered platform: raw (bronze) → integration layer (vault or normalized) → marts (stars) → wide serving tables.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Star: fast queries and a one-row segment rename; but a new CRM forces redesign, and per-source audit is lost (2 of 4).</li><li>Raw vault: new sources become new satellites, full audit history; analysts need about 7 joins (3 of 4).</li><li>Vault with star marts on top: all 4, analysts back to 2 joins.</li><li>One big table: fastest single-table queries; renames rewrite millions of rows (1 of 4).</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A hub collects every business key seen in any source. List each distinct customer id found in customers or orders.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Data vault: <b>AutomateDV</b> and <b>datavault4dbt</b> for dbt, <b>WhereScape</b>, <b>VaultSpeed</b>. Kimball stars: dbt in any warehouse. OBT: common in BigQuery and Looker setups and for ML feature tables. Semantic layers (dbt Semantic Layer, Cube, LookML) let you define metrics once over stars instead of copying logic into many wide tables.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Exposing a raw vault</b> to analysts.</li><li><b>Building a vault</b> for a small company with one source.</li><li><b>Dozens of OBTs</b> each defining revenue differently.</li><li><b>Choosing a style by fashion</b> instead of by integration, audit and query needs.</li><li><b>No layering</b>: one model forced to do every job.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Pick the core style for your integration and audit needs.</li><li>Always provide consumer-friendly marts.</li><li>Generate repetitive vault code; do not hand-write it.</li><li>Derive wide tables from governed models.</li><li>Define metrics once, in a semantic layer or mart.</li></ol>`
    }
  ],
  recap: [
    "Kimball stars are easy to query and build per process.",
    "Data vault separates keys (hubs), relationships (links) and history (satellites).",
    "Vaults suit many sources and audit; they need marts on top.",
    "One big table is fast and simple, but rigid.",
    "Most platforms layer styles rather than choose one."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "vault-tables",
      title: "Count vault tables",
      instructions: "<p>A vault models 6 business entities (hubs), 5 relationships between them (links), and each hub has satellites from 3 sources. How many tables is that?</p>",
      unit: "tables",
      answer: 29,
      range: [29, 29],
      steps: "6 hubs + 5 links + 6 × 3 satellites = 6 + 5 + 18 = 29 tables.",
      hint: "Hubs + links + satellites."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "vault-part",
      title: "Hub, link or satellite?",
      instructions: "<p>Place each item in a data vault.</p>",
      buckets: ["Hub", "Link", "Satellite"],
      items: [
        { text: "The set of customer numbers", bucket: "Hub", why: "Business keys." },
        { text: "Which customer placed which order", bucket: "Link", why: "A relationship." },
        { text: "Customer name and address history from the CRM", bucket: "Satellite", why: "Descriptive history." },
        { text: "Product codes", bucket: "Hub", why: "Business keys." },
        { text: "Order status changes from the shop system", bucket: "Satellite", why: "Attributes over time." }
      ],
      hint: "Key, relationship, or description?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "vault-pick",
      title: "Which style?",
      instructions: "<p>A 40-person startup has one application database and wants dashboards next month. Which core model?</p>",
      options: [
        { text: "A full Data Vault 2.0", why: "Built for many sources and audit; heavy for one source." },
        { text: "Kimball stars built with dbt", why: "Correct. Simple, fast to deliver, easy to query." },
        { text: "Only raw tables", why: "Every analyst would redo the logic." }
      ],
      answer: 1,
      hint: "Match the style to the size of the problem."
    }
  ],
  quiz: [
    { q: "What does a hub store?", options: ["Unique business keys", "All attributes", "Dashboards"], answer: 0, explain: "With load date and source." },
    { q: "What does a satellite store?", options: ["Relationships", "Descriptive attributes with history", "Only keys"], answer: 1, explain: "Insert-only versions." },
    { q: "Why are vaults followed by marts?", options: ["Vaults cannot store data", "Raw vault queries need many joins", "Marts are required by law"], answer: 1, explain: "Consumer-friendly layer." },
    { q: "An advantage of one big table is:", options: ["Easy attribute changes", "Simple, fast queries in columnar engines", "Small storage"], answer: 1, explain: "No joins." },
    { q: "Inmon's approach builds first:", options: ["A normalized enterprise warehouse", "Star marts", "Data lakes"], answer: 0, explain: "Then marts." },
    { q: "Why do vaults use hash keys?", options: ["Hashes are prettier", "For encryption", "Tables load in parallel without lookups"], answer: 2, explain: "Deterministic keys." }
  ],
  project: {
    id: "vault-project",
    title: "Architecture for a merged bank",
    kind: "decision",
    instructions: "<p>Two banks merge: two CRMs, two core banking systems, one card processor. Regulators require full history of what each system recorded. Risk teams need daily dashboards; data scientists need wide feature tables. Propose the modelling layers.</p>",
    prompts: [
      { label: "Layers from raw to consumers, and the style of each.", rows: 4 },
      { label: "How a new source system would be added.", rows: 3 }
    ],
    checklist: ["Raw layer kept.", "Vault (or normalized) integration layer with per-source satellites.", "Star marts for dashboards.", "Wide tables derived from marts for ML.", "A new source adds satellites, not redesigns."],
    model: "<p>Raw: landed CDC and files per source. Integration: Data Vault 2.0, with hubs for customer, account, card and transaction, links between them, and satellites per source system (CRM A, CRM B, core A, core B, card processor), giving auditable history of what each recorded. Business vault: rules such as matched customer identities. Marts: Kimball stars for risk dashboards with conformed customer and account dimensions. Feature tables: wide OBTs generated from marts. A new source becomes new satellites (and maybe hub keys) plus mart changes only where needed.</p>",
    hint: "Each layer serves a different audience.",
    stretch: ["How do you decide that a customer in CRM A and CRM B is the same person?"]
  }
});
