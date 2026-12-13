(function () {
  var crowd = {
    nodes: [
      { id: 'fans', type: 'client', x: 20, y: 160, label: 'Fans' },
      { id: 'room', type: 'gateway', x: 200, y: 160, label: 'Waiting room', props: { cap: 3000 } },
      { id: 'api', type: 'service', x: 400, y: 160, label: 'Booking API', props: { replicas: 4, cap: 150 } },
      { id: 'seats', type: 'db', x: 620, y: 160, label: 'Seat inventory', props: { cap: 1200 } }
    ],
    edges: [{ from: 'fans', to: 'room' }, { from: 'room', to: 'api' }, { from: 'api', to: 'seats' }]
  };

  window.LESSONS.push({
    id: 'ticket-booking',
    title: 'Case Study: Ticket Booking for a Hot Event',
    summary: 'One million fans, fifty thousand seats, one minute: design for extreme contention with a virtual waiting room, short seat holds that expire, atomic seat claims and a fair queue.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> fans pick seats (or a section), hold them while they pay, and receive tickets. Holds that are not paid in time are released.</p>
          <p><b>Non-functional:</b> <b>never sell a seat twice</b>; the site must not collapse when sales open; the process should feel fair (first come, first served, bots kept out); fans should see honest progress.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>1 million fans arrive within the first minute ≈ <b>16,000 new visitors per second</b>, each refreshing.</li>
            <li>50,000 seats: at most 50,000 successful bookings, so 95% of fans will be disappointed no matter what.</li>
            <li>A booking database can safely take perhaps 1,000-2,000 seat claims per second.</li>
          </ul>
          <p>Demand exceeds supply by 20×, and arrivals exceed what the booking path can handle by 10×. The design has to <i>meter</i> people in, not just scale.</p>`
      },
      {
        heading: 'Waiting room, holds and atomic claims',
        html: `
          <ul>
            <li><b>Virtual waiting room</b>: everyone who arrives before opening gets a random place in line; later arrivals join at the back. A small, cheap edge service hands out signed tokens that admit people to the booking pages at a fixed rate the backend can handle.</li>
            <li><b>Holds with expiry</b>: picking a seat creates a hold for, say, 8 minutes. A conditional write ("set seat 14F to held by Anna, only if it is free") makes the claim atomic; the loser gets "taken, pick another" instantly.</li>
            <li>Expired holds return the seat to the pool; a background sweeper (or a check at read time) releases them.</li>
            <li><b>Payment</b> runs outside the hot path, idempotently; tickets are issued when payment succeeds.</li>
          </ul>
          <p>Use the simulator below to choose the admission rate and hold length.</p>`
      },
      {
        heading: 'Fairness and bots',
        html: `
          <p>Fairness is a product decision as much as a technical one: randomised order for early arrivals, per-account and per-card limits, bot detection at the waiting room, and verified fan programmes for the hottest events. Showing the queue position and an estimated wait keeps people from refreshing (which would add load).</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Hot rows</b>: the best seats are claimed by thousands at once. Offer "best available in section" so the server picks seats and spreads claims.</li>
            <li><b>Inventory partitioning</b>: partition seats by section so claims spread across partitions.</li>
            <li><b>Failure</b>: if the booking path is unhealthy, the waiting room simply lowers its admission rate. Nobody inside loses their hold.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Letting everyone hit the booking API at once.',
      'Checking a seat is free and then writing in a separate step.',
      'Holds that never expire.',
      'Making fans refresh to keep their place.'
    ],
    recap: [
      'Meter arrivals with a waiting room that admits at a safe rate.',
      'Claim seats with an atomic conditional write.',
      'Holds expire and return seats to the pool.',
      'Payment off the hot path, idempotent.',
      'Fairness: random early order, limits, bot checks, honest progress.'
    ],
    exercises: [
      {
        id: 'tix-sim',
        kind: 'sim',
        title: 'Meter the crowd',
        instructions: '<p>Sales are open. The waiting room is holding 600,000 fans and releases them so that <b>1,000 booking requests per second</b> reach the booking API. With only 4 instances, admitted fans see timeouts. Choose the number of booking API instances so p99 stays under 400 ms and fewer than 1% of requests fail, without wasting money.</p><p>Each booking instance handles about 150 req/s; the seat database takes 1,200 claims/s.</p>',
        design: crowd,
        controls: [
          { node: 'api', prop: 'replicas', label: 'Booking API instances', min: 2, max: 30, step: 1, start: 4 }
        ],
        load: { rps: 1000, seconds: 20, seed: 71 },
        targets: { p99Max: 400, errorMax: 0.01 },
        solution: [10],
        explain: 'Ten instances give 1,500 req/s of booking capacity (about 67% busy), and the seat database at 1,200/s keeps up. Admitting more than the backend can serve only moves the queue inside your system, where it hurts.',
        hint: 'Booking capacity ≈ instances × 150 should be comfortably above the admitted rate.'
      },
      {
        id: 'tix-race',
        kind: 'scenario',
        type: 'choice',
        title: 'Two fans, seat 14F',
        instructions: '<p>Two fans click seat 14F in the same millisecond. Which approach guarantees only one gets it?</p>',
        options: [
          { text: 'Read the seat; if free, write "held".', why: 'Both reads see "free" before either writes.' },
          { text: 'A single conditional update: set held by X where seat = 14F and status = free.', why: 'Yes. The database applies one; the other updates zero rows.' },
          { text: 'Ask the fans to refresh.', why: 'No guarantee at all.' },
          { text: 'Put the seat map in a CDN.', why: 'Caching does not decide who wins.' }
        ],
        answer: 1,
        hint: 'Check and write in one atomic step.'
      }
    ],
    quiz: [
      { q: 'A virtual waiting room protects the backend by…', options: ['Admitting users at a rate the booking path can handle', 'Caching seats', 'Adding servers', 'Blocking everyone'], answer: 0, explain: 'Metering, not scaling.' },
      { q: 'Seat holds should…', options: ['Expire after a few minutes if unpaid', 'Last forever', 'Be stored only in the browser', 'Be skipped'], answer: 0, explain: 'Seats return to the pool.' },
      { q: 'An atomic seat claim is usually…', options: ['A conditional write', 'Two separate queries', 'A cache read', 'A cron job'], answer: 0, explain: 'Compare-and-set.' },
      { q: '"Best available in section" helps because…', options: ['The server spreads claims instead of everyone fighting for one seat', 'It is cheaper', 'It hides seats', 'It avoids payment'], answer: 0, explain: 'Less contention.' },
      { q: 'Showing queue position mostly…', options: ['Stops people refreshing and adding load', 'Speeds up the database', 'Is required by law', 'Prevents bots alone'], answer: 0, explain: 'Honest progress lowers load.' }
    ],
    project: {
      id: 'tix-project',
      kind: 'decision',
      title: 'A world tour on sale',
      instructions: '<p>Forty concerts in twenty cities go on sale the same morning. Some cities sell out in a minute; others take a week. Plan the system.</p>',
      prompts: [
        { label: 'Isolation between events', rows: 3 },
        { label: 'Waiting rooms and fairness', rows: 3 },
        { label: 'Failure plan', rows: 3 }
      ],
      checklist: [
        'Inventory partitioned per event (and section).',
        'Per-event waiting rooms with their own rates.',
        'Limits per account and card across the tour.',
        'Degrade by lowering admission, not by failing inside.'
      ],
      model: `<ul>
        <li><b>Isolation:</b> each event's inventory is its own partition; one hot event cannot slow another.</li>
        <li><b>Waiting rooms:</b> one per event, admission tuned to that event's backend capacity; random order for early arrivals; a tour-wide limit per account and card.</li>
        <li><b>Failure:</b> health checks lower admission automatically; holds are kept; payments retried idempotently; status page and queue messages explain delays.</li>
      </ul>`,
      hint: 'Partition, meter, limit.'
    }
  });
})();
