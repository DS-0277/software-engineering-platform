// Data Engineering · Chapter 9 · Star schemas and fact tables
window.LESSONS.push({
  id: "star",
  title: "Star schemas and fact tables",
  summary: "Kimball dimensional modelling: facts and dimensions, declaring the grain, additive and non-additive measures, conformed dimensions, and the date dimension.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A sales table stores one row per order with the total amount. It is perfect for "revenue per day". Then marketing asks for revenue by product category, and it cannot be answered: the order rows no longer know which products they contained. Somebody adds a shipping fee to a line-level table, and total shipping doubles overnight. Both problems come from one decision made at the start: the <b>grain</b>.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Dimensional modelling</b> (Ralph Kimball) organises analytical data into:</p><ul><li><b>Fact tables</b>: one row per business event or measurement (an order line, a payment, a page view), holding <b>measures</b> (amount, quantity) and foreign keys to dimensions. Facts are long and narrow.</li><li><b>Dimension tables</b>: the context to filter and group by: who, what, where, when (customer, product, store, date). Dimensions are wide and descriptive.</li></ul><p>Drawn out, a fact table sits in the middle with dimensions around it: a <b>star</b>. If dimensions are normalized into sub-tables (product → category), it becomes a <b>snowflake</b>.</p><p>Kimball's four steps: choose the <b>business process</b>, declare the <b>grain</b> (exactly what one fact row means), identify the <b>dimensions</b>, identify the <b>facts</b>. Choose the most detailed (atomic) grain available: you can always aggregate up, never down.</p><p>In the diorama, pick the grain and see which questions survive.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Measures differ in how they add up:</p><ul><li><b>Additive</b>: summable across all dimensions (sales amount).</li><li><b>Semi-additive</b>: summable across some dimensions but not time (an account balance: sum across accounts, but take the last value across days).</li><li><b>Non-additive</b>: ratios and percentages; store the parts and compute the ratio.</li></ul><p>Fact table types: <b>transaction</b> facts (one row per event), <b>periodic snapshots</b> (one row per entity per period, such as daily inventory), and <b>accumulating snapshots</b> (one row per process instance, updated as it moves through steps, such as order → shipped → delivered).</p><p><b>Conformed dimensions</b> (one dim_customer, one dim_date shared across facts) let you compare processes in one report. The <b>date dimension</b> has a row per day with attributes like weekday, fiscal period and holiday flags. Dimensions use <b>surrogate keys</b>, which also allow history (next lesson).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Order grain: lines per order and shipping are right, revenue by category is impossible (2 of 3).</li><li>Line grain with shipping on each line: shipping sums to $30 instead of $15 (2 of 3). Never mix grains.</li><li>Line grain with shipping in its own order-grain fact: all 3 right.</li><li>Daily product summary: category revenue right; orders and shipping lost (1 of 3).</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Join a line-grain fact to its order to group revenue by the order's day.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Star schemas are built with <b>dbt</b> (models named <code>fct_</code> and <code>dim_</code>), in every warehouse. BI tools such as <b>Power BI</b> (which strongly prefers star schemas), <b>Looker</b> (LookML explores), <b>Tableau</b> and semantic layers (dbt Semantic Layer, Cube, AtScale) sit on top. Kimball's <i>The Data Warehouse Toolkit</i> remains the standard reference.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Not declaring the grain</b> before adding columns.</li><li><b>Mixing grains</b> (order-level fees on line rows).</li><li><b>Summing semi-additive measures</b> across time.</li><li><b>Storing ratios</b> instead of their parts.</li><li><b>Each team building its own customer dimension</b>.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write the grain as one sentence for each fact table.</li><li>Use the most atomic grain available.</li><li>Keep different grains in different fact tables.</li><li>Share conformed dimensions, including one date dimension.</li><li>Document which measures are additive.</li></ol>`
    }
  ],
  recap: [
    "Facts record events and measures; dimensions give context.",
    "The grain says exactly what one fact row means.",
    "Use the most detailed grain; aggregate up later.",
    "Never mix grains in one fact table.",
    "Conformed dimensions let facts be compared."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "star-rows",
      title: "Fact table size",
      instructions: "<p>A shop sells 40,000 orders a day with an average of 2.5 lines each. How many rows does a line-grain fact table gain in a year (365 days)?</p>",
      unit: "million rows",
      answer: 36.5,
      range: [36, 37],
      steps: "40,000 × 2.5 = 100,000 lines a day × 365 = 36.5 million rows.",
      hint: "Lines per day × days."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "star-additive",
      title: "How does it add up?",
      instructions: "<p>Classify each measure.</p>",
      buckets: ["Additive", "Semi-additive", "Non-additive"],
      items: [
        { text: "Sales amount", bucket: "Additive", why: "Sums everywhere." },
        { text: "Account balance at end of day", bucket: "Semi-additive", why: "Not across time." },
        { text: "Profit margin %", bucket: "Non-additive", why: "Ratios do not sum." },
        { text: "Units in stock (daily snapshot)", bucket: "Semi-additive", why: "Last value across days." },
        { text: "Quantity sold", bucket: "Additive", why: "Sums everywhere." }
      ],
      hint: "Can you sum it across days?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "star-type",
      title: "Which fact table type?",
      instructions: "<p>The business wants to track each order through placed, paid, packed, shipped and delivered, and measure the days between steps. Which fact table fits?</p>",
      options: [
        { text: "A periodic snapshot of all orders every day", why: "Huge and awkward for durations." },
        { text: "A transaction fact of sales amounts", why: "It does not track the steps." },
        { text: "An accumulating snapshot: one row per order, with a date column per step", why: "Correct. Updated as the order moves on." }
      ],
      answer: 2,
      hint: "One process with milestones."
    }
  ],
  quiz: [
    { q: "What is the grain of a fact table?", options: ["Its file size", "Its sort order", "What exactly one row represents"], answer: 2, explain: "Declare it first." },
    { q: "Dimensions hold:", options: ["Only numbers", "Descriptive context to filter and group by", "Log files"], answer: 1, explain: "Who, what, where, when." },
    { q: "Why prefer the most atomic grain?", options: ["It is smaller", "BI tools require it", "You can aggregate up but never down"], answer: 2, explain: "Detail keeps options open." },
    { q: "An account balance is:", options: ["Additive", "Semi-additive", "Non-additive"], answer: 1, explain: "Not summable over time." },
    { q: "A snowflake schema:", options: ["Has no facts", "Normalizes dimensions into sub-tables", "Is a Snowflake product"], answer: 1, explain: "More joins." },
    { q: "Conformed dimensions are:", options: ["Deleted nightly", "Only for dates", "Shared by several fact tables"], answer: 2, explain: "One customer dimension for all." }
  ],
  project: {
    id: "star-project",
    title: "Model a cinema chain",
    kind: "decision",
    instructions: "<p>A cinema chain sells tickets (film, screening, seat, price, channel) and snacks (product, quantity, price) at many sites. Managers want revenue by film, site, day and channel, average snacks per ticket, and seat occupancy per screening. Design the star schema.</p>",
    prompts: [
      { label: "Fact tables with their grain.", rows: 4 },
      { label: "Dimensions and key attributes.", rows: 4 }
    ],
    checklist: ["Ticket facts at one row per ticket.", "Snack facts at one row per snack line.", "Occupancy as a screening-grain fact.", "Conformed date, site and channel dimensions.", "Ratios computed from parts."],
    model: "<p>fct_ticket_sales (one row per ticket): date_key, screening_key, film_key, site_key, channel_key, price. fct_snack_sales (one row per snack line): date_key, site_key, product_key, channel_key, transaction_id, quantity, amount. fct_screening_occupancy (one row per screening): screening_key, date_key, site_key, film_key, seats_available, seats_sold. Dimensions: dim_date, dim_site, dim_film, dim_channel, dim_product, dim_screening. Snacks per ticket = SUM(snack quantity) ÷ COUNT(tickets) by site and day; occupancy = SUM(sold) ÷ SUM(available).</p>",
    hint: "One fact table per grain.",
    stretch: ["How would you attribute snack sales to a film?"]
  }
});
