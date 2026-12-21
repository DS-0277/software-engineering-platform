// Data Engineering · Chapter 3 · Pulling data from APIs
window.LESSONS.push({
  id: "api",
  title: "Pulling data from APIs",
  summary: "Extract from REST APIs without losing or repeating records: pagination styles, incremental cursors, rate limits, retries and storing raw responses.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A job pulls payments from a vendor API, 100 per page. The totals never quite match the vendor's dashboard: a few payments appear twice, a few never appear. On busy days the job dies halfway with <code>429 Too Many Requests</code>. The API works fine. The job pages through a list that keeps changing under it, and treats a polite "slow down" as a fatal error.</p>`
    },
    {
      heading: "How it works",
      html: `<p>APIs return data in <b>pages</b>. There are three common styles:</p><ul><li><b>Offset</b>: <code>?limit=100&amp;offset=200</code>. Simple, but if rows are inserted or deleted earlier in the list while you page, every later offset shifts. Rows are repeated or skipped.</li><li><b>Cursor (keyset)</b>: <code>?limit=100&amp;after_id=4711</code>, or an opaque <code>next_cursor</code> token. The server continues after a stable key, so inserts elsewhere do not shift your position.</li><li><b>Time window</b>: <code>?updated_since=2025-03-01T10:00Z</code>. Good for incremental pulls; needs care with ties and late updates.</li></ul><p>APIs also protect themselves with <b>rate limits</b>. A <code>429</code> or <code>503</code> answer is a request to wait, often with a <code>Retry-After</code> header. The client should wait and retry with <b>exponential backoff</b>: 1 s, 2 s, 4 s, plus some random <b>jitter</b>.</p><p>In the diorama, ten orders exist and order 11 is created while the job pages. Page 3 is rate limited. Choose offset or cursor paging, and whether to retry.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>For <b>incremental</b> pulls, save a <b>high-water mark</b> after each successful run: the last id, or the largest <code>updated_at</code> seen. The next run starts from it. Two details matter:</p><ul><li><b>Ties</b>: if many rows share the same <code>updated_at</code>, use <code>&gt;=</code> with a small overlap and deduplicate by id, or page by (updated_at, id) together.</li><li><b>Order of saving</b>: write the data first, then advance the mark. If the job dies in between, the next run repeats a little work instead of losing data.</li></ul><p>Retries can create duplicates when a request succeeded but the reply was lost. Writing to a staging table and merging by the record's id makes repeats harmless. Store the <b>raw JSON responses</b> too: when the vendor changes a field, you can re-parse history without calling the API again.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>A newest-first list with offset paging, 3 per page. Page 1 returns orders 10, 9, 8. Order 11 is created. Now the list is 11, 10, 9, 8, 7, ... and offset 3 returns 8, 7, 6: <b>order 8 repeats</b>. The last page ends at order 1, and order 11, now at the top, is <b>never returned</b>.</p><p>With a cursor, oldest first: 1-3, then after id 3: 4-6, then 7-9, then 10-11. Every order once.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Keyset pagination is just a query on a stable key. Return the next two order ids after cursor 102.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Stripe, GitHub and Shopify use cursor pagination (<code>starting_after</code>, <code>Link</code> headers, <code>page_info</code>). Python's <b>requests</b> with <b>tenacity</b> or <b>urllib3 Retry</b> handles backoff. <b>dlt</b>, <b>Airbyte</b> and <b>Singer</b> taps package pagination, state and retries for hundreds of APIs. Many SaaS tools also offer <b>bulk export</b> endpoints or webhooks, which beat paging for large volumes.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Offset paging over a changing list.</b></li><li><b>Failing on the first 429</b> instead of backing off.</li><li><b>Retrying without jitter</b>, so every worker retries at the same moment.</li><li><b>Advancing the high-water mark before the data is written.</b></li><li><b>Keeping only parsed fields</b> and discarding the raw response.</li><li><b>Secrets in code</b>: API keys belong in a secrets manager.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Page with a cursor on a stable key; prefer the API's own cursor.</li><li>Honour Retry-After; back off exponentially with jitter and a retry cap.</li><li>Save the state (cursor or mark) only after the data is safely stored.</li><li>Stage raw responses, then merge by id.</li><li>Reconcile counts with the source when the API offers totals.</li></ol>`
    }
  ],
  recap: [
    "Offset pages shift when rows are inserted or deleted while paging.",
    "Cursor (keyset) pagination continues after a stable key.",
    "429 means wait: back off exponentially with jitter, respect Retry-After.",
    "Advance the high-water mark only after the data is stored.",
    "Merge by id so retried pages do not create duplicates."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "api-calls",
      title: "Calls for a full pull",
      instructions: "<p>An API returns 250 records per page and allows 5 calls per second. How many seconds does it take, at least, to pull 300,000 records?</p>",
      unit: "seconds",
      answer: 240,
      range: [239, 241],
      steps: "300,000 ÷ 250 = 1,200 calls. 1,200 ÷ 5 per second = 240 seconds.",
      hint: "First count the calls."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "api-backoff",
      title: "Twenty workers, one limit",
      instructions: "<p>Twenty workers call one API. When it returns 429, all of them retry exactly 1 second later, and get 429 again. What is the fix?</p>",
      options: [
        { text: "Retry immediately", why: "That makes the overload worse." },
        { text: "Give up after the first 429", why: "Data is lost for a temporary condition." },
        { text: "Exponential backoff with random jitter, honouring Retry-After", why: "Correct. Jitter spreads retries; backoff gives the API room." }
      ],
      answer: 2,
      hint: "The workers are synchronised."
    },
    {
      kind: "scenario",
      type: "order",
      id: "api-state",
      title: "A safe incremental run",
      instructions: "<p>Put the steps of one incremental API run in order.</p>",
      items: ["Read the saved cursor from the last successful run", "Request pages after that cursor, retrying 429s", "Write raw responses to staging and merge by id", "Save the new cursor"],
      hint: "When is it safe to move the cursor?",
      explain: "Read state → fetch → store → only then save the new state."
    }
  ],
  quiz: [
    { q: "Why can offset pagination repeat or skip rows?", options: ["Offsets are slow", "APIs randomise offsets", "Inserts and deletes shift later offsets"], answer: 2, explain: "Position by count moves when the list changes." },
    { q: "What does a 429 response mean?", options: ["The record does not exist", "Too many requests: slow down and retry later", "Your key is wrong"], answer: 1, explain: "It is a rate-limit signal." },
    { q: "Why add jitter to backoff?", options: ["So many clients do not retry at the same instant", "To encrypt requests", "To shrink responses"], answer: 0, explain: "Random spread avoids retry storms." },
    { q: "When should the high-water mark be saved?", options: ["Before calling the API", "Never", "After the data is safely written"], answer: 2, explain: "Saving early can lose data if the job dies." },
    { q: "Why store raw API responses?", options: ["Because parsing is impossible", "To re-parse history when fields change", "To hide them from users"], answer: 1, explain: "Raw copies allow replays without calling the API." },
    { q: "How do you make retried pages harmless?", options: ["Append every page", "Merge into the target by record id", "Retry less"], answer: 1, explain: "Upsert by key turns duplicates into no-ops." }
  ],
  project: {
    id: "api-project",
    title: "Build a reliable vendor API extract",
    kind: "decision",
    instructions: "<p>You must pull invoices from a vendor API: 2 million rows, 200 per page, a limit of 10 calls per second, cursor pagination by <code>updated_at</code>, and invoices can be updated for 30 days after creation. Plan the first load and the hourly incremental.</p>",
    prompts: [
      { label: "How do you run the first full load and the hourly incremental? What state do you store?", rows: 4 },
      { label: "How do you handle rate limits, late updates and duplicates?", rows: 4 }
    ],
    checklist: ["I estimated the time for the first load.", "I stored a cursor and saved it after writing.", "I used backoff with jitter.", "I merged by invoice id.", "I handled the 30-day update window."],
    model: "<p>The first load needs 10,000 calls, about 17 minutes at 10 per second; run it in date chunks so a failure only repeats one chunk. Hourly, request <code>updated_since = last_mark - 10 minutes</code>, page with the API cursor, retry 429 and 5xx with exponential backoff and jitter, write raw JSON to staging, MERGE into invoices by id, then save the largest updated_at seen. Because invoices change for 30 days, the overlap and merge keep the latest version, and a weekly 30-day re-pull catches anything missed.</p>",
    hint: "Overlap plus merge beats perfect timing.",
    stretch: ["How would you notice that the vendor silently changed a field's type?"]
  }
});
