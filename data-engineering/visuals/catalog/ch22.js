// Chapter 22 · Interview preparation: dioramas and SQL workshops.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.labs = D.labs || []; D.sql = D.sql || [];

  function rubric(id, kicker, title, brief, criteria, inputs, defaults, plan) {
    D.labs.push({
      id, kind: 'flow', kicker, title, brief,
      queueName: 'Interview rubric', probeTag: 'Criterion', speed: 620, rebuildOn: [],
      records: criteria.map(c => ({ k: c.k, label: c.label })),
      stations: [{ k: 'you', name: 'Your answer', color: 0x5f86c6 }, { k: 'int', name: 'Interviewer', color: 0x2f6f8f }],
      sinks: [{ k: 'ok', name: 'Strong signal' }, { k: 'bad', name: 'Weak signal', color: 0xb5674a }],
      inputs, defaults,
      stats: [['score', 'Rubric score', 'of ' + criteria.length], ['verdict', 'Likely outcome']],
      headline: 'score',
      process(s, f) {
        let score = 0;
        criteria.forEach(c => {
          const r = c.test(s);
          f.go(c.k, 'you', c.label + '.');
          f.go(c.k, 'int', 'Scored against the rubric.');
          if (r[0]) { score++; f.go(c.k, 'ok', r[1], 'hit'); } else f.go(c.k, 'bad', r[1], 'bad');
        });
        const verdict = score === criteria.length ? 'strong hire' : score >= criteria.length - 1 ? 'lean hire' : 'no hire';
        f.set('score', score); f.set('verdict', verdict);
        f.plan(plan(s));
        f.bars([['Score', score, 'dd-bar-now'], ['Max', criteria.length, 'dd-bar-ref']]);
      },
      warn: [[(s, r) => r.totals.score < criteria.length, (s, r) => (criteria.length - r.totals.score) + ' rubric item' + (criteria.length - r.totals.score > 1 ? 's' : '') + ' show a weak signal. Interviewers score the reasoning you say out loud, not only the final answer.']],
      missions: [
        { id: 'strong', text: 'Get a <b>strong hire</b> signal', test: (s, r) => r.totals.score === criteria.length },
        { id: 'silent', text: 'See a correct answer score badly without explanation', test: s => !s.talk },
        { id: 'lean', text: 'Reach at least <b>lean hire</b>', test: (s, r) => r.totals.score >= criteria.length - 1 }
      ]
    });
  }

  // ---------- 1. Data modelling interview ----------
  rubric('intmodel', 'Modelling interview', 'Model a ride-hailing app for analytics',
    'The prompt: "Design the analytics model for a ride-hailing app. Product wants trips, cancellations, driver earnings and city trends." You have 45 minutes. Choose how you approach it.',
    [
      { k: 'req', label: 'Clarify requirements', test: s => [s.ask, s.ask ? 'You asked which questions matter most, freshness, history and scale before drawing tables.' : 'You started drawing tables immediately and modelled things nobody asked for.'] },
      { k: 'grain', label: 'State the grain', test: s => [s.grain === 'trip', { trip: 'One row per trip request, including cancelled ones: every metric can be derived.', day: 'Daily driver aggregates cannot answer cancellation reasons or trip-level questions.', completed: 'Only completed trips: cancellations, a key product metric, are invisible.' }[s.grain]] },
      { k: 'hist', label: 'Handle changing attributes', test: s => [s.scd, s.scd ? 'Driver city and vehicle class as SCD Type 2: past trips keep their original attributes.' : 'Drivers who move cities rewrite history in every past report.'] },
      { k: 'talk', label: 'Explain trade-offs', test: s => [s.talk, s.talk ? 'You compared a star schema with a wide table and explained why you chose each.' : 'Correct pieces, but the interviewer could not see your reasoning.'] }
    ],
    [
      { key: 'ask', type: 'toggle', label: 'Ask clarifying questions first' },
      { key: 'grain', type: 'seg', label: 'Fact grain', options: [['trip', 'One row per trip request'], ['completed', 'Completed trips only'], ['day', 'Driver per day']] },
      { key: 'scd', type: 'toggle', label: 'SCD Type 2 for driver attributes' },
      { key: 'talk', type: 'toggle', label: 'Think aloud about trade-offs' }
    ],
    { ask: false, grain: 'completed', scd: false, talk: false },
    s => 'fct_trip_requests (grain: ' + { trip: 'trip request', completed: 'completed trip', day: 'driver-day' }[s.grain] + ')\n  → dim_rider, dim_driver' + (s.scd ? ' (SCD2)' : '') + ', dim_city, dim_date, dim_time\nfct_driver_earnings_daily (snapshot)');

  // ---------- 2. SQL interview ----------
  rubric('intsql', 'SQL interview', 'Top 3 products by revenue in each category',
    'The prompt: "Return the top three products by revenue in each category." The data has ties and some products with no sales. Choose your approach.',
    [
      { k: 'right', label: 'Correct result', test: s => [s.approach !== 'limit', { limit: 'GROUP BY with ORDER BY … LIMIT 3 returns three products overall, not three per category.', corr: 'A correlated subquery counting better products works, but is hard to read and slow on large tables.', window: 'A window function ranks within each category, then filters rank ≤ 3.' }[s.approach]] },
      { k: 'ties', label: 'Handle ties deliberately', test: s => [s.approach !== 'limit' && s.rank !== 'row', s.rank === 'row' ? 'ROW_NUMBER picks arbitrarily between products with equal revenue: results change between runs.' : s.rank === 'dense' ? 'DENSE_RANK keeps all tied products and you said so.' : 'RANK keeps ties and may skip numbers; you explained the choice.'] },
      { k: 'edge', label: 'Consider edge cases', test: s => [s.edge, s.edge ? 'You asked about products with no sales (LEFT JOIN, COALESCE to 0) and categories with fewer than three products.' : 'Products without sales silently disappear and you did not mention it.'] },
      { k: 'talk', label: 'Communicate', test: s => [s.talk, s.talk ? 'You stated assumptions, wrote readable CTEs and tested with a tiny example.' : 'The interviewer had to guess what you assumed.'] }
    ],
    [
      { key: 'approach', type: 'seg', label: 'Approach', options: [['limit', 'GROUP BY + LIMIT 3'], ['corr', 'Correlated subquery'], ['window', 'Window function in a CTE']] },
      { key: 'rank', type: 'seg', label: 'Ranking', options: [['row', 'ROW_NUMBER'], ['rank', 'RANK'], ['dense', 'DENSE_RANK']] },
      { key: 'edge', type: 'toggle', label: 'Ask about products with no sales and short categories' },
      { key: 'talk', type: 'toggle', label: 'State assumptions and test on a tiny example' }
    ],
    { approach: 'limit', rank: 'row', edge: false, talk: false },
    s => s.approach === 'window' ? 'WITH rev AS (\n  SELECT p.category, p.product_id, COALESCE(SUM(l.amount), 0) AS revenue\n  FROM products p LEFT JOIN order_lines l USING (product_id)\n  GROUP BY p.category, p.product_id),\nranked AS (\n  SELECT *, ' + { row: 'ROW_NUMBER', rank: 'RANK', dense: 'DENSE_RANK' }[s.rank] + '() OVER (PARTITION BY category ORDER BY revenue DESC) AS rk FROM rev)\nSELECT * FROM ranked WHERE rk <= 3;' : s.approach === 'corr' ? 'SELECT … FROM rev r WHERE (SELECT COUNT(*) FROM rev r2 WHERE r2.category = r.category AND r2.revenue > r.revenue) < 3;' : 'SELECT category, product_id, SUM(amount) FROM … GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 3;  -- wrong');

  // ---------- 3. System design interview ----------
  rubric('intdesign', 'System design interview', 'Design clickstream analytics at 2 billion events a day',
    'The prompt: "Design a system that collects 2 billion click events a day, shows product dashboards within 5 minutes, and keeps 2 years of history for analysis." Choose your architecture and how you present it.',
    [
      { k: 'est', label: 'Estimate the scale', test: s => [s.est, s.est ? '2B/day ≈ 23k events/s average, ~70k at peak; at 1 KB each ≈ 2 TB/day raw, ~1.5 PB for 2 years before compression.' : 'No numbers: the interviewer cannot tell whether your design fits the load.'] },
      { k: 'ingest', label: 'Ingest reliably', test: s => [s.ingest === 'kafka', s.ingest === 'kafka' ? 'Collectors write to Kafka, partitioned by user, with replay and buffering.' : 'Writing 70k events/s straight into an OLTP database overloads it and loses events during outages.'] },
      { k: 'fresh', label: 'Meet 5-minute freshness', test: s => [s.proc === 'stream', s.proc === 'stream' ? 'A stream processor aggregates in event-time windows into a real-time OLAP store; the lakehouse keeps full history.' : 'A nightly batch is fine for history but dashboards are up to 24 hours stale.'] },
      { k: 'talk', label: 'Discuss trade-offs and failures', test: s => [s.talk, s.talk ? 'You covered late events, duplicates, cost of retention, and what happens when a component fails.' : 'You described boxes but not how they fail or what they cost.'] }
    ],
    [
      { key: 'est', type: 'toggle', label: 'Start with back-of-the-envelope numbers' },
      { key: 'ingest', type: 'seg', label: 'Ingestion', options: [['db', 'Write events to PostgreSQL'], ['kafka', 'Collectors → Kafka']] },
      { key: 'proc', type: 'seg', label: 'Processing', options: [['batch', 'Nightly batch to the warehouse'], ['stream', 'Streaming aggregates + lakehouse history']] },
      { key: 'talk', type: 'toggle', label: 'Discuss failure modes, trade-offs and cost' }
    ],
    { est: false, ingest: 'db', proc: 'batch', talk: false },
    s => (s.ingest === 'kafka' ? 'SDKs → collectors → Kafka (partition by user_id, 7-day retention)' : 'SDKs → API → PostgreSQL') + '\n' + (s.proc === 'stream' ? 'Flink (event-time 1-min windows) → ClickHouse/Pinot for dashboards\nKafka → Iceberg bronze/silver/gold for 2-year history' : 'nightly export → warehouse'));

  D.sql.push(
    { id: 'intmodel', challenge: 'Check a fact table\'s grain: lines per order, and orders with more than one line.', sql: "SELECT order_id, COUNT(*) AS line_count,\n       CASE WHEN COUNT(*) > 1 THEN 'multi-line' ELSE 'single' END AS kind\nFROM lines\nGROUP BY order_id\nORDER BY order_id;" },
    { id: 'intsql', challenge: 'Classic interview query: each customer\'s highest-value order, keeping ties.', sql: 'WITH ranked AS (\n  SELECT customer_id, id, cents,\n         DENSE_RANK() OVER (PARTITION BY customer_id ORDER BY cents DESC) AS rk\n  FROM orders\n  WHERE cents IS NOT NULL\n)\nSELECT customer_id, id, cents\nFROM ranked\nWHERE rk = 1\nORDER BY customer_id, id;' },
    { id: 'intdesign', challenge: 'Size the problem from data: events, distinct events, and arrival delay in minutes.', sql: 'SELECT COUNT(*) AS events, COUNT(DISTINCT event_id) AS distinct_events,\n       MIN(arrival_min - event_min) AS min_delay, MAX(arrival_min - event_min) AS max_delay\nFROM events;' }
  );
})();
