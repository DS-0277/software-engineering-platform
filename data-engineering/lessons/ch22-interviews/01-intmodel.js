// Data Engineering · Chapter 22 · The data modelling interview
window.LESSONS.push({
  id: "intmodel",
  title: "The data modelling interview",
  summary: "How data modelling interviews work and how to do well: clarifying requirements, choosing and stating the grain, facts and dimensions, history, trade-offs, and common prompts to practise.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Data engineering interviews usually include a modelling round: "Design the analytics model for a ride-hailing app" or "for Spotify listening data". Candidates who know star schemas well still struggle, because they start drawing tables before understanding the questions, never say what one row means, and keep their reasoning in their heads. The interviewer scores the process as much as the result.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A structure that works:</p><ol><li><b>Clarify</b> (5 minutes): which business questions, who uses it, freshness, history, scale, sources.</li><li><b>Identify processes and grain</b>: list business events (trip requested, trip completed, payment) and state the grain of each fact table out loud.</li><li><b>Dimensions</b>: who, what, where, when; conformed across facts; which attributes change and need SCD Type 2 (chapter 9).</li><li><b>Measures</b>: additive, semi-additive and derived; where they are computed.</li><li><b>Walk through queries</b>: show how two or three key questions are answered.</li><li><b>Trade-offs and extensions</b>: wide tables vs star, late data, scale, privacy.</li></ol><p>In the diorama, see how choices change the rubric.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Interviewers look for: requirement gathering, correct grain (especially including "negative" events such as cancellations), sensible keys (surrogate keys, natural keys kept as attributes), history handling, and awareness of how the model is loaded and queried.</p><p>Common prompts to practise: e-commerce orders and returns; ride-hailing trips; music streaming plays and subscriptions; social media posts, likes and follows (bridge tables for many-to-many); a SaaS product's events and subscriptions (accumulating snapshots for funnels); hotel bookings (date ranges and occupancy snapshots).</p><p>Bring vocabulary from chapters 8–9: transaction, periodic and accumulating snapshot facts; factless facts; junk and role-playing dimensions; bridge tables; slowly changing dimensions.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Completed trips only, no questions, no SCD, silent: no hire.</li><li>Trip-request grain with cancellations, clarifying questions, SCD2 drivers: lean hire.</li><li>Plus explaining trade-offs aloud: strong hire.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Check a fact table's grain with a query.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Practise on paper or a whiteboard tool (Excalidraw, Miro); sketch ER diagrams with dbdiagram.io; read Kimball's "The Data Warehouse Toolkit" case studies; mock interviews with peers.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Not asking questions.</b></li><li><b>No stated grain.</b></li><li><b>Dropping cancellations and other negative events.</b></li><li><b>Ignoring history.</b></li><li><b>Silent thinking.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Spend the first minutes clarifying.</li><li>Say the grain of every fact table.</li><li>Model business processes, not screens.</li><li>Show queries against your model.</li><li>Narrate trade-offs as you go.</li></ol>`
    }
  ],
  recap: [
    "Clarify requirements first.",
    "State the grain of each fact.",
    "Include negative events like cancellations.",
    "Handle changing attributes with SCD2.",
    "Interviewers score reasoning you say aloud."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "intmodel-time",
      title: "Budget the interview",
      instructions: "<p>In a 45-minute round you plan 10% for clarifying, 40% for facts and dimensions, 25% for queries, and the rest for trade-offs. How many minutes are left for trade-offs?</p>",
      unit: "minutes",
      answer: 11.25,
      range: [11, 11.5],
      steps: "100 − 10 − 40 − 25 = 25% of 45 = 11.25 minutes.",
      hint: "Remaining share × 45."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "intmodel-fact",
      title: "Which fact type?",
      instructions: "<p>Choose the fact table type.</p>",
      buckets: ["Transaction", "Periodic snapshot", "Accumulating snapshot"],
      items: [
        { text: "Every song play", bucket: "Transaction", why: "One row per event." },
        { text: "Subscribers on each day", bucket: "Periodic snapshot", why: "State at intervals." },
        { text: "Order from placed to delivered with milestone dates", bucket: "Accumulating snapshot", why: "Process lifecycle." },
        { text: "Each payment attempt", bucket: "Transaction", why: "Events." }
      ],
      hint: "Event, state, or lifecycle?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "intmodel-follow",
      title: "Followers",
      instructions: "<p>In a social media model, users follow many users. How do you model follows?</p>",
      options: [
        { text: "A fact (or bridge) table with one row per follower–followee pair and follow date", why: "Correct. Many-to-many with its own grain." },
        { text: "A comma-separated list column in dim_user", why: "Unqueryable." },
        { text: "Ignore follows", why: "Core to the product." }
      ],
      answer: 0,
      hint: "Many-to-many."
    }
  ],
  quiz: [
    { q: "The first step in a modelling interview:", options: ["Draw tables", "Write SQL", "Clarify requirements"], answer: 2, explain: "Questions first." },
    { q: "Why include cancelled trips?", options: ["To make tables bigger", "Cancellation is a key metric", "It is required by SQL"], answer: 1, explain: "Negative events." },
    { q: "Grain means:", options: ["The number of columns", "The index type", "What one row represents"], answer: 2, explain: "State it." },
    { q: "Driver moves city: past trips should show:", options: ["Today's city", "No city", "The city at trip time (SCD2)"], answer: 2, explain: "History." },
    { q: "Many-to-many relationships use:", options: ["Arrays only", "Nothing", "Bridge or factless fact tables"], answer: 2, explain: "Own grain." },
    { q: "What do interviewers score?", options: ["Only the final diagram", "Typing speed", "Process and reasoning as well as result"], answer: 2, explain: "Think aloud." }
  ],
  project: {
    id: "intmodel-project",
    title: "Practice: a music streaming model",
    kind: "decision",
    instructions: "<p>Answer the prompt as in an interview: \"Design the analytics model for a music streaming service. Product wants daily active listeners, top songs by country, skips, and subscription churn.\"</p>",
    prompts: [
      { label: "Clarifying questions and facts with grains.", rows: 5 },
      { label: "Dimensions, history and sample queries.", rows: 5 }
    ],
    checklist: ["Questions asked.", "fct_plays grain stated (incl. skips).", "Subscription snapshot or events.", "SCD2 for user country/plan.", "Queries for DAU, top songs, churn."],
    model: "<p>Questions: definition of active and skip (< 30 s), freshness (daily), history (2 years), scale (billions of plays). Facts: fct_plays (one row per play start: ms_played, skipped flag, device, context); fct_subscription_events (start, upgrade, cancel); fct_subscriptions_daily (snapshot of plan per user per day) for churn. Dimensions: dim_user (SCD2 country, plan), dim_track, dim_artist (bridge for multiple artists), dim_date, dim_device. Queries: DAU = COUNT(DISTINCT user_key) by date; top songs by country via dim_user's country at play time; churn from the daily snapshot.</p>",
    hint: "Plays, subscriptions, users.",
    stretch: ["How would you model playlists?"]
  }
});
