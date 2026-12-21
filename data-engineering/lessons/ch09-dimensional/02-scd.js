// Data Engineering · Chapter 9 · Slowly changing dimensions
window.LESSONS.push({
  id: "scd",
  title: "Slowly changing dimensions",
  summary: "Keep dimension history correct: SCD types 0, 1, 2 and 3, surrogate keys and validity ranges, loading type 2 with MERGE or dbt snapshots.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A customer moves from Lyon to Paris. The warehouse updates their city. The next morning, last year's Lyon sales report shows less revenue than it did yesterday, because all of that customer's old orders are now reported under Paris. Nobody changed an order; the dimension changed underneath them.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Dimension attributes change slowly and unpredictably: addresses, segments, managers, product categories. A <b>slowly changing dimension (SCD)</b> type says what to do with each change:</p><ul><li><b>Type 0</b>: never change (original values, such as the sign-up date).</li><li><b>Type 1</b>: overwrite. Simple, no history; old facts are reported with the new value.</li><li><b>Type 2</b>: add a new row for each version, with its own <b>surrogate key</b>, plus <code>valid_from</code>, <code>valid_to</code> and an <code>is_current</code> flag. Facts store the surrogate key of the version current when they happened.</li><li><b>Type 3</b>: add a column for the previous value. Keeps exactly one step of history.</li></ul><p>Types can be mixed per column: type 1 for a typo-fixed name, type 2 for the city.</p><p>In the diorama, choose the SCD type, move Ana twice, and try joining on the wrong key.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Loading a type 2 dimension: compare incoming rows with current versions (often by a hash of the tracked columns). For changed customers, close the current row (<code>valid_to = load time</code>, <code>is_current = false</code>) and insert a new row. New customers get a first row. This is usually one <code>MERGE</code> plus an <code>INSERT</code>, or a dbt <b>snapshot</b>, which does it for you.</p><p>When loading facts, look up the surrogate key with the natural key <b>and</b> the event time: <code>event_time &gt;= valid_from AND event_time &lt; valid_to</code>. Late-arriving facts still find the right version; late-arriving dimension changes may require correcting facts.</p><p>Joining facts to a type 2 dimension on the natural key (customer_id) matches every version and multiplies the facts: a classic double-counting bug. For "current" reporting, join through the surrogate key to get the historical row, then to the current row by natural key, or keep a type 1 current-value column on every version (sometimes called type 6).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Type 1: all three orders report Paris (1 of 3 right).</li><li>Type 3: right after one move; after a second move to Rome, Lyon is forgotten (2 of 4 right).</li><li>Type 2 with surrogate keys: every order right, after any number of moves.</li><li>Type 2 joined on customer_id: 6 orders counted instead of 3.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>In a type 2 table the current version is open-ended. Return each customer's current region.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>dbt snapshots</b> (timestamp or check strategy) build type 2 tables with <code>dbt_valid_from</code> and <code>dbt_valid_to</code>. Warehouses: <code>MERGE</code> in Snowflake, BigQuery, Databricks and PostgreSQL 15+. Delta Live Tables and Databricks offer <code>APPLY CHANGES … STORED AS SCD TYPE 2</code>. Many ETL tools (Informatica, Matillion, Fivetran's history mode) produce type 2 history.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Type 1 by default</b>, discovering the need for history too late.</li><li><b>Joining on the natural key</b> to a type 2 dimension.</li><li><b>Overlapping or gapped validity ranges.</b></li><li><b>Tracking every column</b> as type 2, so trivial changes create versions.</li><li><b>Using load time</b> when the business needs the effective date.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Decide the SCD type per attribute with the business.</li><li>Use surrogate keys and half-open validity ranges.</li><li>Test that each natural key has exactly one current row and no overlaps.</li><li>Look up surrogate keys by event time when loading facts.</li><li>Keep raw change history so dimensions can be rebuilt.</li></ol>`
    }
  ],
  recap: [
    "Type 1 overwrites; type 2 adds versions; type 3 keeps one previous value.",
    "Type 2 needs surrogate keys and validity ranges.",
    "Facts store the surrogate key valid at event time.",
    "Joining on the natural key multiplies facts.",
    "Test for one current row and no overlaps."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "scd-rows",
      title: "Type 2 growth",
      instructions: "<p>A customer dimension has 2 million customers. Each year, 15% change a tracked attribute once. How many rows does the type 2 table have after 4 years?</p>",
      unit: "million rows",
      answer: 3.2,
      range: [3.2, 3.2],
      steps: "Each year adds 2,000,000 × 0.15 = 300,000 versions. 4 years: 1.2 million. Total 2 + 1.2 = 3.2 million.",
      hint: "Start rows plus one new row per change."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "scd-type",
      title: "Pick the SCD type",
      instructions: "<p>Choose a type for each attribute.</p>",
      buckets: ["Type 0", "Type 1", "Type 2"],
      items: [
        { text: "Original sign-up channel", bucket: "Type 0", why: "Must never change." },
        { text: "Spelling correction of a name", bucket: "Type 1", why: "The old value was wrong." },
        { text: "Sales region used in historical reports", bucket: "Type 2", why: "History matters." },
        { text: "Loyalty tier for analysing past behaviour", bucket: "Type 2", why: "Tier at the time matters." },
        { text: "Customer's preferred language for emails", bucket: "Type 1", why: "Only the current value is used." }
      ],
      hint: "Fixed, correct-in-place, or history?"
    },
    {
      kind: "scenario",
      type: "order",
      id: "scd-load",
      title: "Load a type 2 change",
      instructions: "<p>Order the steps to load a changed customer.</p>",
      items: ["Detect the change by comparing a hash of tracked columns", "Close the current row with valid_to and is_current = false", "Insert a new row with a new surrogate key and valid_from", "Load new facts with the surrogate key valid at their event time"],
      hint: "Detect, close, insert, then facts.",
      explain: "Facts come last so they can find the new version."
    }
  ],
  quiz: [
    { q: "What does SCD type 1 do?", options: ["Adds a row", "Adds a column", "Overwrites the value; no history"], answer: 2, explain: "Simple, history lost." },
    { q: "What does type 2 add for each change?", options: ["A new table", "Nothing", "A new row with its own surrogate key"], answer: 2, explain: "Versions." },
    { q: "Why do facts store the surrogate key?", options: ["To point at the version valid when they happened", "To save space", "Because natural keys are illegal"], answer: 0, explain: "History stays correct." },
    { q: "What goes wrong joining facts to type 2 on the natural key?", options: ["Nothing", "It is faster", "Each fact matches every version and is multiplied"], answer: 2, explain: "Double counting." },
    { q: "Type 3 keeps:", options: ["All history", "One previous value", "No history"], answer: 1, explain: "A previous-value column." },
    { q: "Which dbt feature builds type 2 history?", options: ["Seeds", "Macros", "Snapshots"], answer: 2, explain: "dbt snapshot." }
  ],
  project: {
    id: "scd-project",
    title: "History for a product dimension",
    kind: "decision",
    instructions: "<p>Products change name, price, category and supplier. Finance wants past sales by the category at the time of sale; merchandising wants all sales by today's category; name typos must be fixed everywhere. Design dim_product.</p>",
    prompts: [
      { label: "SCD type per attribute, and why.", rows: 4 },
      { label: "Columns, keys, how facts join, and tests.", rows: 4 }
    ],
    checklist: ["Category as type 2.", "Name typos as type 1.", "A current-category column for today's view.", "Facts join on the surrogate key.", "Tests for one current row and no overlaps."],
    model: "<p>dim_product(product_key PK, product_id, name [type 1, overwritten on all versions], category [type 2], current_category [type 1 copy on all versions], supplier [type 2], list_price [not tracked: prices live on facts], valid_from, valid_to, is_current). Facts store product_key looked up by sale time. Finance groups by category; merchandising groups by current_category. dbt tests: unique product_key; one is_current row per product_id; no overlapping ranges.</p>",
    hint: "Two needs, two columns.",
    stretch: ["How would you fix facts if a category change arrives a week late?"]
  }
});
