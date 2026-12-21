// Data Engineering · Chapter 1 · Types, schemas and contracts
window.LESSONS.push({
  id: "contract",
  title: "Types, schemas and contracts",
  summary: "Agree on what every field means, check incoming rows against that agreement, and let schemas change without breaking the people who read them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Revenue drops 40% overnight. Nothing was sold less. The checkout team changed <code>amount</code> from cents to dollars, so 1299 became 12.99. Another week, a field arrives as the text <code>"12,99"</code> and every sum fails.</p><p>A <b>schema</b> names fields and types. A <b>data contract</b> goes further: it is a written promise from the producer about meaning, units, required fields, allowed values, freshness, ownership and how the schema may change. Checking rows against the contract turns silent breakage into a loud, early error.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A contract answers, for every field:</p><ul><li><b>Type</b>: integer, decimal, text, timestamp, boolean.</li><li><b>Required or nullable</b>, and what NULL means (unknown, not yet set).</li><li><b>Units and format</b>: cents, ISO currency code, UTC timestamp.</li><li><b>Allowed values</b> for codes such as status.</li></ul><p>At the edge of the platform, a <b>contract check</b> compares each row and does one of three things: nothing (no check), logs a warning and loads anyway, or sends the row to a <b>quarantine</b> table with the reason. Only quarantine actually protects downstream tables.</p><p>In the diorama, eight events meet the check. Try each mode, and decide what to do with a new field nobody declared.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Schemas change. The contract says which changes are safe:</p><table class="tbl"><tr><th>Change</th><th>Old readers</th><th>Usually</th></tr><tr><td>Add an optional field</td><td>Keep working</td><td>Safe (backward compatible)</td></tr><tr><td>Add a required field</td><td>Old producers break</td><td>Needs a default or a version</td></tr><tr><td>Remove or rename a field</td><td>Break</td><td>Breaking: new version, migration period</td></tr><tr><td>Change a type or unit</td><td>Silently wrong</td><td>Breaking: new field or version</td></tr></table><p>Schema registries (for Avro, Protobuf or JSON Schema) store each version and reject a producer that publishes an incompatible one. Rows that fail are quarantined with the failing rule, so the producer can fix the source instead of the data team patching the symptom.</p><p>Money deserves special care: store integer minor units (cents) with a currency code, or an exact decimal. Never a floating-point number, because 0.1 + 0.2 is not exactly 0.3 in binary.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>500 rows arrive, and the contract check quarantines 4% of them.</p><p>Accepted rows = 500 × (100 − 4) ÷ 100 = <b>480</b>. The 20 quarantined rows each carry a reason, for example "amount_cents is text". The fix belongs at the producer. Lowering the bar to let them in would push the problem into every report.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A NULL means "unknown", which is different from zero. Find the sample orders whose amount is missing.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Confluent Schema Registry</b> and <b>AWS Glue Schema Registry</b> enforce compatibility rules for event schemas. Table formats such as <b>Apache Iceberg</b> and <b>Delta Lake</b> enforce column types on write. Tests in <b>dbt</b> (<code>not_null</code>, <code>accepted_values</code>) and tools such as <b>Great Expectations</b> or <b>Soda</b> check rows in pipelines. Contract files are often YAML kept in the producer's repository, reviewed like code.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Warning without blocking.</b> Logged warnings are read after the bad data is in every report.</li><li><b>Rejecting every new field.</b> Adding an optional field is safe; rejecting it loses good rows.</li><li><b>Replacing NULL with 0.</b> It hides missing data and changes averages.</li><li><b>Floats for money.</b> Rounding errors appear in totals.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write the contract with the producer and keep it in version control.</li><li>Check at the edge, and quarantine failures with their reason.</li><li>Allow backward-compatible additions; version breaking changes.</li><li>Alert the producing team, not just the data team, when rows fail.</li></ol>`
    }
  ],
  recap: [
    "A schema gives names and types; a contract adds meaning, units, rules and ownership.",
    "Only quarantining bad rows protects downstream tables; warnings do not.",
    "Adding an optional field is backward compatible; renames and type changes are breaking.",
    "NULL means unknown, not zero.",
    "Store money as integer minor units or exact decimals, never floats."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "contract-accept",
      title: "Accepted rows",
      instructions: "<p>1,200 rows arrive and 5% fail the contract check. How many rows are accepted?</p>",
      unit: "rows",
      answer: 1140,
      range: [1139.9, 1140.1],
      steps: "1,200 × (100 − 5) ÷ 100 = 1,140.",
      hint: "Keep the 95% that pass."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "contract-compat",
      title: "Safe or breaking?",
      instructions: "<p>Sort each schema change.</p>",
      buckets: ["Backward compatible", "Breaking"],
      items: [
        { text: "Add an optional coupon field", bucket: "Backward compatible", why: "Old readers ignore it." },
        { text: "Rename customer_id to client_id", bucket: "Breaking", why: "Every reader using customer_id fails." },
        { text: "Change amount from cents to dollars", bucket: "Breaking", why: "Same name, different meaning: silently wrong totals." },
        { text: "Add a new allowed status value that readers can ignore", bucket: "Backward compatible", why: "Readers that handle unknown values keep working." },
        { text: "Remove the currency field", bucket: "Breaking", why: "Readers that need it break." }
      ],
      hint: "Would an old reader still be correct?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "contract-null",
      title: "Missing amounts",
      instructions: "<p>Some pending orders have no amount yet. An analyst wants to replace NULL with 0 so the average order value \"works\". What do you advise?</p>",
      options: [
        { text: "Replace NULL with 0 everywhere", why: "That pulls the average down with orders that have no amount yet." },
        { text: "Delete orders without amounts", why: "They are real orders; deleting them loses information." },
        { text: "Keep NULL, and compute the average over orders whose amount is known", why: "Correct. AVG ignores NULLs, which is what you want here." }
      ],
      answer: 2,
      hint: "Unknown is not zero."
    }
  ],
  quiz: [
    { q: "What does a data contract add to a schema?", options: ["Faster queries", "Meaning, units, rules, ownership and change policy", "Encryption"], answer: 1, explain: "A contract is an agreement about meaning and behavior, not just types." },
    { q: "Which mode actually protects the clean table?", options: ["Quarantine rows that fail", "Log a warning", "No check"], answer: 0, explain: "Only blocking keeps bad rows out." },
    { q: "Adding an optional field is usually…", options: ["Breaking", "Impossible", "Backward compatible"], answer: 2, explain: "Old readers simply ignore it." },
    { q: "Why not store money as a float?", options: ["Floats use too much space", "Binary floats cannot represent most decimal fractions exactly", "SQL does not support floats"], answer: 1, explain: "Use integer cents or exact decimals." },
    { q: "What should a quarantined row carry?", options: ["Nothing", "A random id", "The reason it failed"], answer: 2, explain: "The reason lets the producer fix the source." },
    { q: "What does a schema registry do?", options: ["Runs dashboards", "Backs up databases", "Stores schema versions and rejects incompatible ones"], answer: 2, explain: "It enforces compatibility between producers and readers." }
  ],
  project: {
    id: "contract-project",
    title: "Write a contract for checkout events",
    kind: "decision",
    instructions: "<p>The checkout team publishes order events read by finance, marketing and a fraud model. Draft the contract and the rules for changing it.</p>",
    prompts: [
      { label: "Fields, types, units, required fields and allowed values.", rows: 5 },
      { label: "How changes are proposed, checked and rolled out. What happens to rows that fail?", rows: 4 }
    ],
    checklist: ["I defined units and NULL meaning.", "I separated safe additions from breaking changes.", "I said where failing rows go and who is alerted."],
    model: "<p>event_id (text, required, unique), order_id (integer, required), occurred_at (UTC timestamp, required), status (created | paid | cancelled | refunded), amount_cents (integer, NULL until paid), currency (ISO 4217, upper case). Owner: checkout team; freshness: 99% within 10 minutes. Optional additions are allowed; renames, removals and type or unit changes need a new version published alongside the old one for two releases. A registry checks compatibility in the producer's CI. Failing rows go to quarantine with the rule name, and the checkout team's on-call is alerted.</p>",
    hint: "Think about the three readers and what would break each.",
    stretch: ["How would you test a proposed change against real recent data before it ships?"]
  }
});
