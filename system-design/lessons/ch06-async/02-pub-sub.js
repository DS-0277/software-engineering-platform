(function () {
  var direct = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'orders', type: 'service', x: 220, y: 160, label: 'Order service' },
      { id: 'email', type: 'service', x: 460, y: 40, label: 'Email' },
      { id: 'push', type: 'service', x: 460, y: 160, label: 'Push' },
      { id: 'sms', type: 'service', x: 460, y: 280, label: 'SMS' }
    ],
    edges: [{ from: 'users', to: 'orders' }, { from: 'orders', to: 'email' }, { from: 'orders', to: 'push' }, { from: 'orders', to: 'sms' }]
  };
  var bus = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'orders', type: 'service', x: 200, y: 160, label: 'Order service' },
      { id: 'topic', type: 'stream', x: 400, y: 160, label: 'Topic: order-events' },
      { id: 'email', type: 'worker', x: 620, y: 40, label: 'Email' },
      { id: 'push', type: 'worker', x: 620, y: 160, label: 'Push' },
      { id: 'sms', type: 'worker', x: 620, y: 280, label: 'SMS' }
    ],
    edges: [{ from: 'users', to: 'orders' }, { from: 'orders', to: 'topic', mode: 'async' }, { from: 'topic', to: 'email', mode: 'async' }, { from: 'topic', to: 'push', mode: 'async' }, { from: 'topic', to: 'sms', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'pub-sub',
    title: 'Publish/Subscribe',
    summary: 'Broadcasting events instead of calling services one by one: topics, fan-out to every subscriber, subscriptions with their own queues, filtering, and the trade-offs of not knowing who is listening.',
    sections: [
      {
        heading: 'Tell everyone who cares',
        html: `
          <p>A work queue delivers each message to <b>one</b> worker. <b>Publish/subscribe</b> delivers each message to <b>every</b> subscriber. The publisher sends an event ("OrderPlaced") to a <b>topic</b>; each subscriber (email, analytics, loyalty points, warehouse) gets its own copy.</p>
          <p>The big win: the publisher no longer knows who listens. Adding a new consumer (fraud checks) needs no change to the order service. Compare with the order service calling five services in turn: each new feature edits it, and one slow service slows checkout.</p>`
      },
      {
        heading: 'Watch events fan out',
        html: `
          <p>Step through the scene: one event fanned out to subscribers, a new subscriber added without touching the publisher, a slow subscriber that does not hold up the others, and filtering.</p>`
      },
      {
        heading: 'Subscriptions, filters and fan-out cost',
        html: `
          <ul>
            <li><b>Each subscription has its own queue</b> (or its own position in a log). A slow subscriber falls behind on its own without slowing the others.</li>
            <li><b>Filtering:</b> a subscriber can ask only for some events ("orders over €1,000", "country = DE"), so it does not pay to receive everything.</li>
            <li><b>Fan-out cost:</b> one event to 20 subscribers is 20 deliveries. A chatty topic with many subscribers multiplies traffic.</li>
            <li><b>Contracts:</b> the event's shape becomes an API. Changing it can break subscribers you have never heard of, so version events and add fields rather than renaming them.</li>
          </ul>`,
        tip: 'Publish facts in the past tense ("OrderPlaced", "PaymentFailed"), not commands ("SendEmail"). A fact lets any subscriber decide what to do.'
      }
    ],
    mistakes: [
      'Publishing commands aimed at one consumer, which is just a hidden direct call.',
      'Changing an event\'s fields without versioning, breaking unknown subscribers.',
      'Assuming all subscribers are up to date at the same moment.',
      'Using pub/sub where the caller actually needs an answer.'
    ],
    recap: [
      'Pub/sub delivers each event to every subscriber; queues deliver to one worker.',
      'Publishers do not know their subscribers, so adding consumers needs no publisher change.',
      'Each subscription has its own queue or position, so slow subscribers lag alone.',
      'Filters cut unwanted deliveries; fan-out multiplies traffic.',
      'Events are contracts: publish facts and version them.'
    ],
    exercises: [
      {
        id: 'ps-design',
        kind: 'design',
        title: 'Notifications via pub/sub',
        instructions: '<p>Today the order service calls email, push and SMS directly; a slow SMS provider slows checkout. Redesign: the order service publishes to a <b>topic</b> (an event stream) with an <b>asynchronous</b> arrow, and each notification channel subscribes as its own <b>worker</b>.</p>',
        palette: ['client', 'service', 'stream', 'queue', 'worker', 'db'],
        starter: direct,
        rubric: [
          { text: 'The order service publishes asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Add a stream and make the arrow asynchronous.' },
          { text: 'At least three subscribers', has: 'worker', min: 3, why: 'Email, push and SMS each subscribe.' },
          { text: 'The topic feeds the subscribers', edge: [['stream', 'queue'], 'worker'], why: 'Connect the topic to each worker.' },
          { text: 'No direct calls from the order service to channels', maxSyncChain: { types: ['service', 'worker'], max: 1 }, why: 'Remove the direct arrows.' }
        ],
        reference: bus,
        referenceNote: '<p>Checkout now ends when the event is published. A slow SMS provider only delays SMS, and a new channel (WhatsApp) is just one more subscriber.</p>',
        hint: 'Replace the three direct arrows with one arrow to a stream.'
      },
      {
        id: 'ps-which',
        kind: 'scenario',
        type: 'sort',
        title: 'Queue or pub/sub?',
        instructions: '<p>Which delivery style fits each case?</p>',
        buckets: ['Work queue (one consumer)', 'Pub/sub (every subscriber)'],
        items: [
          { text: 'Resize each uploaded photo once', bucket: 'Work queue (one consumer)', why: 'The job should run once.' },
          { text: '"UserSignedUp": welcome email, analytics and CRM all react', bucket: 'Pub/sub (every subscriber)', why: 'Several independent reactions.' },
          { text: 'Process each payment refund', bucket: 'Work queue (one consumer)', why: 'Exactly one refund job.' },
          { text: '"PriceChanged": search index, cache and alerts update', bucket: 'Pub/sub (every subscriber)', why: 'Many consumers need the fact.' }
        ],
        hint: 'One worker should do it, or everyone should hear it?'
      }
    ],
    quiz: [
      { q: 'In pub/sub, an event goes to…', options: ['Every subscriber', 'One worker', 'Only the database', 'The publisher'], answer: 0, explain: 'Fan-out.' },
      { q: 'A slow subscriber in pub/sub…', options: ['Falls behind on its own queue without slowing others', 'Blocks all subscribers', 'Blocks the publisher', 'Loses all events'], answer: 0, explain: 'Each subscription is independent.' },
      { q: 'A good event name is…', options: ['OrderPlaced', 'SendEmailNow', 'DoStuff', 'CallBilling'], answer: 0, explain: 'A past-tense fact.' },
      { q: 'Adding a new subscriber requires…', options: ['No change to the publisher', 'Rewriting the publisher', 'A new database', 'Downtime'], answer: 0, explain: 'Loose coupling.' },
      { q: 'Why version events?', options: ['Unknown subscribers depend on their shape', 'For speed', 'For encryption', 'They never change'], answer: 0, explain: 'Events are an API.' }
    ],
    project: {
      id: 'ps-project',
      kind: 'decision',
      title: 'Events for a ride-hailing app',
      instructions: '<p>List the main events a ride-hailing app should publish, and who subscribes to each.</p>',
      prompts: [
        { label: 'Five events (past-tense facts) and their fields', rows: 4 },
        { label: 'Subscribers for each', rows: 4 },
        { label: 'One event you would NOT use pub/sub for, and why', rows: 2 }
      ],
      checklist: [
        'Events are facts in the past tense.',
        'Each has an id, a timestamp and the data subscribers need.',
        'Several subscribers per event, none known to the publisher.',
        'A case where a direct call is right (an answer is needed now).'
      ],
      model: `<ul>
        <li><b>RideRequested</b> (rider, pickup, time) → matching, analytics. <b>DriverAssigned</b> → rider notifications, ETA service. <b>RideStarted</b>, <b>RideCompleted</b> (distance, fare) → billing, receipts, driver earnings, ratings prompt. <b>PaymentFailed</b> → support, rider notifications.</li>
        <li><b>Not pub/sub:</b> fare estimate before booking: the rider is waiting for the number, so it is a direct request/response.</li>
      </ul>`,
      hint: 'Think about the life of one ride.'
    }
  });
})();
