// Data Engineering · Chapter 10 · Recursive queries and hierarchies
window.LESSONS.push({
  id: "recursive",
  title: "Recursive queries and hierarchies",
  summary: "Walk trees and graphs in SQL: recursive CTEs, UNION vs UNION ALL, cycles, depth limits and paths, plus alternative designs for hierarchies.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Before dropping a table, a team asks: what depends on it, directly or through other tables? The lineage is stored as edges (source, target). One join finds direct children; two joins find grandchildren; but the depth is unknown. A recursive query can walk any depth, and if the lineage accidentally contains a loop, it can also run forever.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>recursive CTE</b> has two parts joined by UNION or UNION ALL:</p><pre>WITH RECURSIVE down(node) AS (
  SELECT 1                       -- anchor
  UNION ALL
  SELECT e.dst FROM edges e
  JOIN down d ON e.src = d.node  -- recursive step
)
SELECT * FROM down;</pre><p>The database runs the anchor, then repeats the recursive step on the rows produced by the previous step, until a step produces no new rows.</p><ul><li><b>UNION ALL</b> keeps every row, so a node reachable by two paths appears twice, along with everything below it.</li><li><b>UNION</b> discards rows already produced, which also stops cycles, as long as rows contain only the node.</li></ul><p>In the diorama, walk the lineage with UNION ALL and UNION, add a cycle, and add a depth limit.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Carrying extra columns (depth, path) is useful but changes deduplication: (node 1, depth 4) is not equal to (node 1, depth 0), so UNION can no longer stop a cycle. Detect cycles explicitly instead: keep the path as an array and stop when the next node is already in it, or use PostgreSQL 14's <code>CYCLE</code> clause; always add a depth limit as a safety net.</p><p>Common uses: org charts, bill of materials (parts of parts), category trees, lineage graphs, and generating series of dates.</p><p>Alternatives for hierarchies that are read often: a <b>materialized path</b> column (<code>'1/3/4'</code>, or PostgreSQL's <code>ltree</code>), a <b>closure table</b> storing every ancestor–descendant pair, or <b>nested sets</b>. They make reads fast and writes harder. For heavy graph work, a graph database may fit better (chapter 11).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>UNION ALL: 8 rows for 6 tables; table 4 (two paths) and table 6 below it appear twice.</li><li>UNION: 6 rows.</li><li>With a 6 → 1 cycle: UNION ALL never ends; UNION ALL with a depth limit of 10 returns 48 rows; UNION returns 6.</li><li>UNION with a depth column and the cycle: 17 rows, since each depth makes rows look new.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Walk the lineage edges from node 1 with UNION so each node appears once.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><code>WITH RECURSIVE</code> works in PostgreSQL, MySQL 8, SQLite, DuckDB, BigQuery, Snowflake, Databricks and Redshift (SQL Server and Oracle omit the RECURSIVE keyword; Oracle also has <code>CONNECT BY</code>). PostgreSQL 14 adds <code>SEARCH</code> and <code>CYCLE</code> clauses. Limits: Snowflake and BigQuery cap recursion depth; SQL Server's MAXRECURSION defaults to 100.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>UNION ALL on graphs</b> with multiple paths.</li><li><b>No cycle protection.</b></li><li><b>Expecting UNION to stop cycles</b> when rows carry depth or path.</li><li><b>Recomputing big hierarchies</b> on every request instead of a closure table.</li><li><b>Joining the CTE to itself</b> more than once in the recursive part (not allowed in most engines).</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use UNION, or explicit visited checks, for graphs.</li><li>Always add a depth limit as a safety net.</li><li>Carry a path to explain and detect cycles.</li><li>Precompute hierarchies that are read far more than written.</li><li>Test with a deliberately cyclic sample.</li></ol>`
    }
  ],
  recap: [
    "A recursive CTE is an anchor plus a step repeated until no new rows.",
    "UNION ALL repeats nodes reached by several paths.",
    "UNION removes repeats and stops simple cycles.",
    "Extra columns like depth defeat UNION's deduplication.",
    "Closure tables and paths make hierarchy reads fast."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "recursive-closure",
      title: "Closure table size",
      instructions: "<p>A company tree has a CEO, 5 VPs under the CEO, and 10 people under each VP. A closure table stores every (ancestor, descendant) pair, excluding self-pairs. How many rows?</p>",
      unit: "rows",
      answer: 105,
      range: [105, 105],
      steps: "CEO → 5 VPs and 50 staff = 55 pairs. Each VP → 10 staff = 50 pairs. Total 105.",
      hint: "Count descendants of every ancestor."
    },
    {
      kind: "scenario",
      type: "order",
      id: "recursive-run",
      title: "How the engine runs it",
      instructions: "<p>Order what happens.</p>",
      items: ["Run the anchor query", "Run the recursive step on the anchor's rows", "Run the step again on the newest rows only", "Stop when a step returns no new rows"],
      hint: "Anchor, then repeat.",
      explain: "Each iteration feeds on the previous iteration's output."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "recursive-design",
      title: "Read-heavy hierarchy",
      instructions: "<p>A product category tree (5,000 categories, changed weekly) is read millions of times a day to find all subcategories. What design?</p>",
      options: [
        { text: "A recursive CTE on every request", why: "Works, but repeats the walk millions of times." },
        { text: "A closure table or materialized path, rebuilt when the tree changes", why: "Correct. Reads become one indexed lookup." },
        { text: "Store subcategories as a comma list", why: "Breaks first normal form." }
      ],
      answer: 1,
      hint: "Reads vastly outnumber writes."
    }
  ],
  quiz: [
    { q: "What are the two parts of a recursive CTE?", options: ["A view and a table", "An anchor and a recursive step", "Two joins"], answer: 1, explain: "Joined by UNION [ALL]." },
    { q: "When does recursion stop?", options: ["After 3 steps", "When a step returns no new rows", "Never"], answer: 1, explain: "Or at a limit." },
    { q: "Why can UNION ALL loop forever?", options: ["It is slower", "It sorts rows", "It keeps re-adding nodes in a cycle"], answer: 2, explain: "No deduplication." },
    { q: "Why does a depth column break UNION's cycle protection?", options: ["Rows with different depths are not duplicates", "Depth is invalid", "It does not"], answer: 0, explain: "Rows look new." },
    { q: "What does a closure table store?", options: ["Only parents", "Every ancestor–descendant pair", "Only leaves"], answer: 1, explain: "Fast reads." },
    { q: "Which PostgreSQL clause detects cycles?", options: ["CYCLE", "LOOP", "REPEAT"], answer: 0, explain: "Since version 14." }
  ],
  project: {
    id: "recursive-project",
    title: "Impact analysis before a change",
    kind: "decision",
    instructions: "<p>A lineage table has 40,000 edges between 12,000 tables, with a few accidental cycles. Before changing a column, engineers need every downstream table and the shortest path to it. Design the query or data structure.</p>",
    prompts: [
      { label: "Query approach with cycle and depth handling.", rows: 4 },
      { label: "Whether you precompute, and how it stays current.", rows: 3 }
    ],
    checklist: ["Recursive walk with a visited path.", "Depth limit.", "Shortest path by minimum depth.", "Cycles reported, not just survived.", "Precomputation considered."],
    model: "<p>Recursive CTE carrying depth and the path array; the step excludes nodes already in the path and stops at depth 30. Shortest path: GROUP BY node, keep MIN(depth) (with ROW_NUMBER for the path). A separate check reports edges that close a cycle so the lineage owners fix them. Since lineage changes only when pipelines deploy, precompute a closure table (ancestor, descendant, min_depth) after each deploy; impact analysis becomes one indexed query.</p>",
    hint: "Detect cycles explicitly; precompute if reads dominate.",
    stretch: ["Would a graph database be better here? When?"]
  }
});
