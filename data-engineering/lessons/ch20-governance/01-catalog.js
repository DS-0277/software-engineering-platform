// Data Engineering · Chapter 20 · Catalogs, lineage and contracts
window.LESSONS.push({
  id: "catalog",
  title: "Catalogs, lineage and data contracts",
  summary: "Make data findable, understandable and safe to change: data catalogs and metadata, ownership, table- and column-level lineage, impact analysis, and enforcing data contracts in CI.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A platform has 6,000 tables. New analysts cannot tell which "customers" table is the right one. A source team renames a column and five downstream jobs, one ML model and an analyst's notebook break; it takes two days to work out why. Nobody knows who owns half the tables. Governance is the set of tools and habits that make data findable, trusted and safe to change.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>data catalog</b> collects metadata from databases, warehouses, lakes, pipelines and BI tools: schemas, descriptions, owners, tags (PII, certified), usage and freshness, with search on top.</p><p><b>Lineage</b> records how data flows: which job reads which tables and writes which others.</p><ul><li><b>Table-level</b> lineage shows dependencies between datasets.</li><li><b>Column-level</b> lineage traces individual fields through transformations, so impact analysis names exactly who uses a column.</li></ul><p>Lineage is harvested from SQL parsing (dbt manifests, query logs), orchestrators (OpenLineage events from Airflow, Spark, dbt) and BI tools.</p><p>A <b>data contract</b> (chapter 1) is the producer's published promise: schema, semantics, freshness. Checking contracts in CI stops breaking changes before they ship.</p><p>In the diorama, rename a column safely.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Catalogs need <b>ownership</b> to stay useful: every dataset has an owning team, and certified datasets are distinguished from scratch tables. Metadata should be collected automatically; hand-written wikis go stale.</p><p>Impact analysis walks lineage downstream (a recursive query over edges, chapter 10). Query logs reveal ad hoc consumers missing from pipeline lineage. Breaking changes follow expand and contract (chapter 16): add the new column, deprecate the old one with a date, notify consumers found by lineage, then remove.</p><p>Governance frameworks add policies on top: classification tags drive masking (chapter 16), access requests and approvals, and audit reports. Data mesh organisations treat datasets as products owned by domain teams, with the catalog as the marketplace.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No catalog: 5 consumers break; users report it over 2 days.</li><li>Table lineage: cause found in 3 hours; dashboard over-warned; notebook missed.</li><li>Column lineage: exactly 5 consumers named, in 10 minutes.</li><li>Column lineage + contract check: the rename is blocked and done as a deprecation; nobody breaks.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Walk lineage upstream with a recursive query.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Catalogs: DataHub, OpenMetadata, Amundsen, Atlan, Alation, Collibra, Unity Catalog, AWS Glue Data Catalog and DataZone, Google Dataplex, Microsoft Purview. Lineage: OpenLineage/Marquez, dbt docs and manifests. Contracts: dbt model contracts, Data Contract CLI, schema registries (chapter 2).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Hand-maintained catalogs</b> that go stale.</li><li><b>No owners</b> for datasets.</li><li><b>Table-level lineage only</b>, causing noise and blind spots.</li><li><b>Breaking changes without deprecation.</b></li><li><b>Governance as gatekeeping</b> that slows everyone instead of automating checks.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Harvest metadata and lineage automatically.</li><li>Assign an owner to every dataset; certify trusted ones.</li><li>Use column-level lineage and query logs for impact analysis.</li><li>Enforce contracts in CI.</li><li>Change schemas by deprecation, not surprise.</li></ol>`
    }
  ],
  recap: [
    "Catalogs make data findable with metadata, owners and tags.",
    "Lineage shows how data flows between datasets and columns.",
    "Column-level lineage gives precise impact analysis.",
    "Contracts checked in CI stop breaking changes.",
    "Ownership keeps governance alive."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "catalog-owners",
      title: "Orphaned tables",
      instructions: "<p>A warehouse has 6,000 tables; 35% have no owner and 60% of those were not queried in 90 days. How many unowned, unused tables are candidates for archiving?</p>",
      unit: "tables",
      answer: 1260,
      range: [1260, 1260],
      steps: "6,000 × 0.35 = 2,100 unowned; × 0.6 = 1,260 unused.",
      hint: "Multiply the shares."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "catalog-meta",
      title: "Which metadata?",
      instructions: "<p>Classify each item.</p>",
      buckets: ["Technical metadata", "Business metadata", "Operational metadata"],
      items: [
        { text: "Column types and partition keys", bucket: "Technical metadata", why: "Structure." },
        { text: "Definition of 'active customer'", bucket: "Business metadata", why: "Meaning." },
        { text: "Last successful load and row count", bucket: "Operational metadata", why: "Runs." },
        { text: "Owning team and certification", bucket: "Business metadata", why: "Accountability." }
      ],
      hint: "Structure, meaning, or runs?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "catalog-rename",
      title: "A needed rename",
      instructions: "<p>A column truly needs renaming. What is the safest process?</p>",
      options: [
        { text: "Rename it and post in a chat channel", why: "Consumers break." },
        { text: "Never rename anything", why: "Too rigid." },
        { text: "Add the new column, mark the old one deprecated with a date, notify consumers found by lineage, then remove it", why: "Correct. Expand and contract." }
      ],
      answer: 2,
      hint: "Deprecate first."
    }
  ],
  quiz: [
    { q: "A data catalog provides:", options: ["Searchable metadata, owners and tags", "Faster queries", "Backups"], answer: 0, explain: "Discovery." },
    { q: "Column-level lineage helps:", options: ["Precise impact analysis", "Compression", "Sharding"], answer: 0, explain: "Who uses a field." },
    { q: "OpenLineage is:", options: ["An open standard for lineage events", "A database", "A BI tool"], answer: 0, explain: "Airflow, Spark, dbt." },
    { q: "Where do ad hoc consumers show up?", options: ["Query logs", "Backups", "DDL"], answer: 0, explain: "Not in pipelines." },
    { q: "Contracts in CI:", options: ["Speed up loads", "Block breaking changes before shipping", "Replace lineage"], answer: 1, explain: "Shift left." },
    { q: "Why assign owners?", options: ["Someone is accountable for quality and changes", "It is required by SQL", "It saves storage"], answer: 0, explain: "Accountability." }
  ],
  project: {
    id: "catalog-project",
    title: "Roll out a catalog in a messy platform",
    kind: "decision",
    instructions: "<p>A company has Postgres, Snowflake, S3, dbt, Airflow and Looker, no catalog, and frequent breakages from schema changes. Plan a 3-month catalog and lineage rollout that people will actually use.</p>",
    prompts: [
      { label: "Tool choice, sources to connect and order.", rows: 4 },
      { label: "Ownership, contracts and adoption.", rows: 4 }
    ],
    checklist: ["Automated ingestion from all sources.", "Column-level lineage incl. BI.", "Owners for top datasets.", "Contracts on critical sources.", "Adoption: search, certification, Slack alerts."],
    model: "<p>Choose DataHub or OpenMetadata (or a SaaS like Atlan). Month 1: ingest Snowflake, dbt (manifests give column lineage), Airflow (OpenLineage), Looker; harvest query logs. Month 2: assign owners to the 200 most-used datasets; certify gold models; tag PII automatically. Month 3: contracts on the 20 critical sources with CI checks; lineage-based impact comments on schema-change PRs; Slack alerts to owners. Measure: weekly active users, share of top datasets owned, breakages per month.</p>",
    hint: "Automate ingestion; focus ownership on what is used.",
    stretch: ["How would a data mesh change ownership?"]
  }
});
