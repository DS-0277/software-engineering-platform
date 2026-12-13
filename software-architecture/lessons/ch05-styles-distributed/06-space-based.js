(function () {
  function grid(r, h) {
    return {
      nodes: [
        { id: 'u', type: 'client', x: 20, y: 150 },
        { id: 'lb', type: 'lb', x: 170, y: 150, label: 'Router' },
        { id: 'pu', type: 'service', x: 330, y: 150, label: 'Processing units', props: { replicas: r } },
        { id: 'grid', type: 'cache', x: 510, y: 150, label: 'Data grid', props: { hitRate: h } },
        { id: 'db', type: 'db', x: 690, y: 150, label: 'Database' }
      ],
      edges: [{ from: 'u', to: 'lb' }, { from: 'lb', to: 'pu' }, { from: 'pu', to: 'grid' }, { from: 'grid', to: 'db' }]
    };
  }

  window.LESSONS.push({
    id: 'space-based',
    title: 'Space-Based Architecture',
    summary: 'A style for huge, spiky load: many identical processing units that keep the data they need in memory, a replicated data grid, and a database that is updated in the background, off the busy path.',
    sections: [
      {
        heading: 'When the database is the wall',
        html: `
          <p>Picture a concert ticket sale: nothing for weeks, then 200,000 people at 10:00 sharp. You can add web servers in seconds, but every one of them talks to the same database, and the database cannot grow that fast. It becomes the wall every design hits.</p>
          <p><b>Space-based architecture</b> (named after the idea of a shared "tuple space") removes the database from the busy path. Instead of reading and writing a database on every request, processing units work on data held <b>in memory</b>, and the database is updated later, in the background.</p>`
      },
      {
        heading: 'The parts',
        html: `
          <ul>
            <li><b>Processing units</b>: identical copies of the application logic. Each holds the data it needs in an <b>in-memory data grid</b>, replicated between units. Add or remove units to follow the load.</li>
            <li><b>Messaging grid</b>: receives requests and routes them to a unit with free capacity.</li>
            <li><b>Data pumps</b>: send every change, asynchronously, to the <b>data writers</b>, which update the database.</li>
            <li><b>Data readers</b>: load data from the database into the grid when units start up.</li>
            <li><b>Deployment manager</b>: starts and stops units as load changes.</li>
          </ul>
          <p>The database still exists, as the long-term record, but it is no longer touched by each request.</p>`
      },
      {
        heading: 'A ticket spike',
        html: `
          <p>Step through the scene: first a normal design against the spike, then processing units with an in-memory grid, scaling out while the database is updated calmly in the background.</p>`
      },
      {
        heading: 'What it costs',
        html: `
          <ul>
            <li><b>Complexity</b>: replicated in-memory data, data pumps, collisions when two units change the same item at once.</li>
            <li><b>Data size</b>: the hot data must fit in memory. Fine for "seats for tonight's show", not for ten years of orders.</li>
            <li><b>Consistency</b>: the database is behind for a moment; if units crash before pumping, data can be lost unless the grid is replicated.</li>
            <li><b>Testing</b>: realistic load tests at peak scale are expensive and hard.</li>
            <li><b>Cost</b>: lots of memory and many units at the peak.</li>
          </ul>
          <table class="tbl">
            <tr><th>Good at</th><th>Weak at</th></tr>
            <tr><td>Elasticity, huge spikes, very low latency</td><td>Simplicity, large data sets, strong consistency, cost</td></tr>
          </table>
          <p>Typical uses: ticketing, online auctions, flash sales, trading and betting. Many cloud systems use a lighter version: a big cache in front of the database plus asynchronous writes.</p>`,
        tip: 'You rarely build the full style yourself. Products like Hazelcast, Apache Ignite or a managed in-memory store provide the grid; your design decides what lives in memory and how it is written back.'
      }
    ],
    mistakes: [
      'Choosing it for normal, steady load where a simple service plus a database is enough.',
      'Keeping data in memory that is too large or not needed on the busy path.',
      'Forgetting that the database lags behind, so reports and other systems see old data for a moment.',
      'No plan for collisions when two units update the same item.'
    ],
    recap: [
      'Space-based architecture takes the database off the busy path.',
      'Processing units keep hot data in a replicated in-memory grid and scale out with the load.',
      'Data pumps and writers update the database asynchronously.',
      'Excellent elasticity and latency; costly, complex, and limited by memory.',
      'Fits ticketing, auctions, flash sales and trading.'
    ],
    exercises: [
      {
        id: 'sp-sim',
        kind: 'sim',
        title: 'Survive the ticket sale',
        instructions: '<p>At 10:00, <b>1,200 requests per second</b> arrive. Each processing unit handles about 50 per second, and the database only about 400. Choose how many processing units to run and how much of the data the in-memory grid answers (its hit rate). Meet every target.</p>',
        design: grid(4, 0),
        controls: [
          { node: 'pu', prop: 'replicas', label: 'Processing units', min: 2, max: 40, step: 2, start: 4 },
          { node: 'grid', prop: 'hitRate', label: 'Data answered from memory', min: 0, max: 0.95, step: 0.05, start: 0 }
        ],
        load: { rps: 1200, seconds: 20, seed: 11 },
        targets: { p99Max: 400, errorMax: 0.01, costMax: 2400 },
        solution: [26, 0.9],
        explain: 'Without the grid, all 1,200 requests per second reach a database that handles 400: more units only push harder on the wall. With 90% answered from memory, only about 120 per second reach the database, and 26 units (about 1,300 per second of capacity) carry the rest with some headroom.',
        hint: 'Try 40 units with nothing from memory first, and watch which part turns red.'
      },
      {
        id: 'sp-fit',
        kind: 'scenario',
        type: 'sort',
        title: 'Is space-based worth it?',
        instructions: '<p>For each system, decide whether space-based architecture is a good fit.</p>',
        buckets: ['Good fit', 'Not worth it'],
        items: [
          { text: 'A football ticket sale that gets 100× normal traffic for 20 minutes', bucket: 'Good fit', why: 'Huge, short spikes are exactly its job.' },
          { text: 'An online auction with thousands of bids in the last seconds', bucket: 'Good fit', why: 'Low latency under a sudden burst.' },
          { text: 'An HR system used by 300 employees', bucket: 'Not worth it', why: 'Steady, small load; the complexity would never pay off.' },
          { text: 'A data warehouse with ten years of sales for reports', bucket: 'Not worth it', why: 'Too much data to hold in memory, and reports need consistency, not milliseconds.' }
        ],
        hint: 'Ask: is there a sudden spike, and does the hot data fit in memory?'
      }
    ],
    quiz: [
      { q: 'What problem does space-based architecture mainly solve?', options: ['Code readability', 'The database becoming the bottleneck under huge, spiky load', 'Team structure', 'Security'], answer: 1, explain: 'It takes the database off the busy path.' },
      { q: 'Where do processing units keep the data they need?', options: ['In files', 'In a replicated in-memory data grid', 'In the browser', 'In the load balancer'], answer: 1, explain: 'Memory is fast and scales with the units.' },
      { q: 'How is the database updated?', options: ['On every request, synchronously', 'Asynchronously, by data pumps and data writers', 'Never', 'Once a year'], answer: 1, explain: 'Off the busy path.' },
      { q: 'Which is a real weakness of the style?', options: ['It cannot scale', 'Hot data must fit in memory, and it is complex and costly', 'It needs one server', 'It is slow'], answer: 1, explain: 'Elasticity has a price.' },
      { q: 'Which system fits space-based best?', options: ['A small internal wiki', 'A flash sale with 50× traffic for an hour', 'A nightly batch report', 'A command-line tool'], answer: 1, explain: 'Spikes are the use case.' }
    ],
    project: {
      id: 'sp-project',
      kind: 'decision',
      title: 'Design a flash-sale platform',
      instructions: `<p>An online shop runs a "Daily Deal": one product, 5,000 units, on sale at 12:00 every day. Normal traffic is 50 requests per second; at 12:00 it jumps to 8,000 for about five minutes. Last week the database locked up and many people paid for units that did not exist.</p>
        <p>Describe a design that survives 12:00 and never oversells.</p>`,
      prompts: [
        { label: 'What lives in memory, and how processing units scale', rows: 3 },
        { label: 'How you stop overselling the 5,000 units', rows: 3 },
        { label: 'How the database and the rest of the shop are updated', rows: 3 },
        { label: 'What you give up, and why it is acceptable here', rows: 2 }
      ],
      checklist: [
        'Stock count and reservations for the deal kept in a replicated in-memory grid; units scale up before 12:00.',
        'Atomic decrement or reservation in the grid (one owner per item), with a short hold time.',
        'Data pumps write orders to the database asynchronously; payment confirmed after reservation.',
        'Accepts higher cost and complexity for one critical, spiky feature; the rest of the shop stays simple.'
      ],
      model: `<p><b>Memory:</b> the deal (product, price, remaining stock) and active reservations live in a replicated in-memory grid. Processing units are scaled out on a schedule at 11:55 and back down at 12:15.</p>
        <p><b>No overselling:</b> the stock counter has one owner in the grid; each "buy" does an atomic decrement-if-above-zero that creates a reservation valid for 10 minutes. When the counter hits zero, units answer "sold out" from memory instantly. Expired reservations are returned to the counter.</p>
        <p><b>Updates:</b> each reservation and payment is pumped asynchronously to data writers that insert orders into the database; the rest of the shop reads from the database as before.</p>
        <p><b>Trade-off:</b> the database is a few seconds behind and the grid costs money for one feature, but it is the feature that brings the traffic and the brand risk. The rest of the shop stays a normal design.</p>`,
      hint: 'Only the deal needs to be in memory, not the whole shop.'
    }
  });
})();
