(function () {
  var direct = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 170 },
      { id: 'ord', type: 'service', x: 200, y: 170, label: 'Orders' },
      { id: 'mail', type: 'service', x: 450, y: 40, label: 'Email' },
      { id: 'pts', type: 'service', x: 450, y: 170, label: 'Loyalty points' },
      { id: 'an', type: 'service', x: 450, y: 300, label: 'Analytics' }
    ],
    edges: [{ from: 'u', to: 'ord' }, { from: 'ord', to: 'mail' }, { from: 'ord', to: 'pts' }, { from: 'ord', to: 'an' }]
  };
  var evd = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 170 },
      { id: 'ord', type: 'service', x: 180, y: 170, label: 'Orders' },
      { id: 'ev', type: 'stream', x: 370, y: 170, label: 'Order events' },
      { id: 'mail', type: 'service', x: 580, y: 40, label: 'Email' },
      { id: 'pts', type: 'service', x: 580, y: 170, label: 'Loyalty points' },
      { id: 'an', type: 'service', x: 580, y: 300, label: 'Analytics' }
    ],
    edges: [{ from: 'u', to: 'ord' }, { from: 'ord', to: 'ev', mode: 'async' },
      { from: 'ev', to: 'mail', mode: 'async' }, { from: 'ev', to: 'pts', mode: 'async' }, { from: 'ev', to: 'an', mode: 'async' }]
  };
  function noDirect(d, G) {
    var ord = G.nodes.filter(function (n) { return /order/i.test(n.label || ''); })[0];
    if (!ord) return false;
    return G.out[ord.id].every(function (e) { var t = G.byId[e.to]; return t && t.type !== 'service'; });
  }
  function threeConsumers(d, G) {
    return G.edges.filter(function (e) { var f = G.byId[e.from], t = G.byId[e.to]; return f && t && (f.type === 'stream' || f.type === 'queue') && t.type === 'service'; }).length >= 3;
  }

  window.LESSONS.push({
    id: 'event-driven',
    title: 'Event-Driven Architecture',
    summary: 'Components that announce what happened and react to what others announced, through a broker. Broker and mediator topologies, event types, and the trade-offs of not waiting for an answer.',
    sections: [
      {
        heading: 'Announce, do not ask',
        html: `
          <p>In a request-based system, Orders <i>tells</i> Email, Loyalty and Analytics what to do, one call after another, and waits for each. In an <b>event-driven architecture</b>, Orders only <b>announces a fact</b>: "OrderPlaced, order 812, 3 items, €54". It publishes the event to a <b>broker</b> and moves on. Every component that cares <b>subscribes</b> and reacts in its own time.</p>
          <p>Three things change:</p>
          <ul>
            <li>The publisher does not know who listens, so adding a new reaction needs <b>no change to the publisher</b>.</li>
            <li>The publisher does not wait, so it stays fast and keeps working when a consumer is down.</li>
            <li>Consumers that were down <b>catch up</b> later, because the broker keeps the events.</li>
          </ul>`
      },
      {
        heading: 'Events through a broker',
        html: `
          <p>Step through the scene below. Watch what happens when one consumer is down for an hour: the broker keeps its events, nobody else notices, and it catches up when it comes back.</p>`
      },
      {
        heading: 'Broker and mediator topologies',
        html: `
          <p>Mark Richards describes two topologies:</p>
          <table class="tbl">
            <tr><th></th><th>Broker topology</th><th>Mediator topology</th></tr>
            <tr><td>Shape</td><td>Components publish and subscribe on topics; no central control</td><td>An event mediator receives the first event and sends commands to each step in order</td></tr>
            <tr><td>Like</td><td>Choreography</td><td>Orchestration</td></tr>
            <tr><td>Good at</td><td>Speed, scale, adding new reactions</td><td>Complex workflows, error handling, knowing the state of a process</td></tr>
            <tr><td>Weak at</td><td>Seeing the whole flow, handling errors</td><td>The mediator is coupled to every step</td></tr>
          </table>`
      },
      {
        heading: 'Kinds of events',
        html: `
          <p>Not every message is the same:</p>
          <ul>
            <li><b>Event notification</b>: "Order 812 was placed". Small; consumers ask for more data if they need it.</li>
            <li><b>Event-carried state transfer</b>: the event includes all the data consumers need (items, address, totals), so they never call back. Bigger events, fewer calls, local copies.</li>
            <li><b>Command</b>: "Send this email". Addressed to one receiver who is expected to act. Not really an event.</li>
          </ul>
          <p>Events are named in the past tense (<code>PaymentTaken</code>, <code>ParcelShipped</code>) because they describe facts that already happened and cannot be refused. Chapter 7 of System Design goes deeper into delivery guarantees, ordering and event sourcing.</p>`
      },
      {
        heading: 'What it costs',
        html: `
          <ul>
            <li><b>No answer.</b> The publisher cannot know if the work succeeded. Results come back, if at all, as other events.</li>
            <li><b>Eventual consistency.</b> For a moment the loyalty points are not yet added. The design (and the UI) must accept that.</li>
            <li><b>Harder to follow.</b> The flow lives in subscriptions, not in one place in the code. Tracing and an event catalogue help.</li>
            <li><b>Duplicates and order.</b> Brokers usually deliver <i>at least once</i>, so consumers must be <b>idempotent</b> (Lesson 5.1), and events can arrive out of order.</li>
            <li><b>Error handling.</b> A consumer that keeps failing on one event needs a <b>dead-letter queue</b> so it does not block the rest.</li>
          </ul>`,
        tip: 'Use events for things that can happen later and independently. Keep a direct call where the caller truly needs an answer now, such as "is this card valid?".'
      }
    ],
    mistakes: [
      'Using events for questions that need an immediate answer.',
      'Naming events as commands ("SendEmail") and coupling the publisher to one consumer.',
      'Consumers that are not idempotent, so a redelivered event charges or emails twice.',
      'No dead-letter queue: one bad event blocks a consumer forever.',
      'No tracing or event catalogue, so nobody can explain what happens after an order.'
    ],
    recap: [
      'Event-driven: publishers announce facts to a broker; subscribers react independently.',
      'Publishers do not wait or know the consumers; consumers can be down and catch up.',
      'Broker topology = choreography; mediator topology = orchestration.',
      'Event notification vs event-carried state transfer vs command.',
      'Costs: no direct answer, eventual consistency, duplicates, harder debugging.'
    ],
    exercises: [
      {
        id: 'ed-design',
        kind: 'design',
        title: 'Turn calls into events',
        instructions: `<p>Orders currently calls Email, Loyalty points and Analytics directly, so a slow email server slows down checkout. Redesign it:</p>
          <ul>
            <li>Orders publishes to an <b>event stream</b> (asynchronous arrow) and calls none of the three directly.</li>
            <li>All three consumers read from the stream.</li>
          </ul>`,
        palette: ['service', 'stream', 'queue', 'db', 'client'],
        starter: direct,
        rubric: [
          { text: 'Orders publishes asynchronously to a stream or queue', asyncEdge: ['service', ['stream', 'queue']], why: 'Add an event stream and an asynchronous arrow from Orders to it.' },
          { text: 'Orders no longer calls the other services directly', test: noDirect, why: 'Delete the arrows from Orders to Email, Loyalty and Analytics.' },
          { text: 'All three consumers subscribe to the events', test: threeConsumers, why: 'Connect the stream to each of the three services.' }
        ],
        reference: evd,
        referenceNote: '<p>Orders now finishes as soon as the event is stored. If Email is down, orders still succeed and the emails go out when it recovers. A fourth consumer (say, Fraud checks) can be added without touching Orders.</p>',
        hint: 'Remove the three arrows from Orders, add an Event stream, and draw async arrows through it.'
      },
      {
        id: 'ed-kind',
        kind: 'scenario',
        type: 'sort',
        title: 'Event, fat event or command?',
        instructions: '<p>Classify each message.</p>',
        buckets: ['Event notification', 'Event-carried state transfer', 'Command'],
        items: [
          { text: 'ParcelShipped { parcelId: 77 }', bucket: 'Event notification', why: 'A fact with only an id; consumers look up details.' },
          { text: 'CustomerMoved { customerId: 4, street, city, postcode, country }', bucket: 'Event-carried state transfer', why: 'Carries the new address so consumers can update their copy.' },
          { text: 'ChargeCard { orderId: 812, amount: 54 }', bucket: 'Command', why: 'An instruction to one receiver.' },
          { text: 'PriceChanged { sku, oldPrice, newPrice, currency, validFrom }', bucket: 'Event-carried state transfer', why: 'Full data for anyone keeping a price copy.' },
          { text: 'GenerateInvoice { orderId: 812 }', bucket: 'Command', why: 'Tells one service to do something.' }
        ],
        hint: 'Past tense with only an id: notification. Past tense with all the data: state transfer. Imperative: command.'
      },
      {
        id: 'ed-twice',
        kind: 'scenario',
        type: 'choice',
        title: 'The double welcome email',
        instructions: '<p>Customers sometimes get two welcome emails. The broker delivers "at least once". What is the best fix?</p>',
        options: [
          { text: 'Switch to a broker that promises exactly once.', why: 'End-to-end exactly-once delivery is very hard; you still need safe consumers.' },
          { text: 'Make the Email consumer idempotent: remember which event ids it has handled and skip repeats.', why: 'Yes. Idempotent consumers make redelivery harmless.' },
          { text: 'Stop using events for emails.', why: 'Overreaction; direct calls also retry and duplicate.' },
          { text: 'Ask customers to ignore the second email.', why: 'Not a fix.' }
        ],
        answer: 1,
        hint: 'Lesson 5.1 had the same problem with payments.'
      }
    ],
    quiz: [
      { q: 'What does a publisher know about its consumers in an event-driven system?', options: ['Their addresses', 'Nothing: it only publishes facts to the broker', 'Their response times', 'Which one will answer'], answer: 1, explain: 'That is the decoupling.' },
      { q: 'A consumer is down for an hour. What happens?', options: ['The publisher fails', 'Its events wait in the broker and it catches up when it returns', 'The events are lost', 'All consumers stop'], answer: 1, explain: 'The broker keeps the events.' },
      { q: 'The mediator topology is most like…', options: ['Choreography', 'Orchestration', 'A cache', 'A monolith'], answer: 1, explain: 'One mediator directs the steps.' },
      { q: 'How should events be named?', options: ['As commands: SendEmail', 'In the past tense: OrderPlaced', 'With numbers', 'After the consumer'], answer: 1, explain: 'They are facts that happened.' },
      { q: 'Why must consumers usually be idempotent?', options: ['For speed', 'Brokers often deliver at least once, so an event may arrive twice', 'To save disk', 'Because events are encrypted'], answer: 1, explain: 'Duplicates must be harmless.' },
      { q: 'What is a dead-letter queue for?', options: ['Deleted users', 'Events a consumer keeps failing on, set aside so the rest can flow', 'Old logs', 'Backups'], answer: 1, explain: 'One bad event must not block everything.' }
    ],
    project: {
      id: 'ed-project',
      kind: 'decision',
      title: 'Events for a food-delivery platform',
      instructions: `<p>A food-delivery platform has Orders, Restaurants, Couriers, Payments, Notifications and Analytics. Today Orders calls all of them in one long chain, and a slow Notifications service has twice caused failed orders at dinner time.</p>
        <p>Design the event flow: which events exist, who publishes and who subscribes, which calls stay synchronous, and how you handle failures.</p>`,
      prompts: [
        { label: 'Events (past tense) and who publishes each', rows: 4 },
        { label: 'Who subscribes to what', rows: 4 },
        { label: 'Which calls stay synchronous, and why', rows: 3 },
        { label: 'Failure handling: duplicates, poison events, a consumer that is down', rows: 3 }
      ],
      checklist: [
        'Events like OrderPlaced, PaymentTaken, OrderAccepted, CourierAssigned, OrderDelivered with a clear publisher each.',
        'Notifications and Analytics become subscribers and can no longer fail an order.',
        'Keeps a synchronous call where an answer is needed now (e.g. authorise payment before confirming).',
        'Idempotent consumers, a dead-letter queue, and catching up after downtime.'
      ],
      model: `<p><b>Events:</b> Orders publishes OrderPlaced and OrderCancelled; Payments publishes PaymentTaken and PaymentFailed; Restaurants publishes OrderAccepted and FoodReady; Couriers publishes CourierAssigned, OrderPickedUp, OrderDelivered.</p>
        <p><b>Subscribers:</b> Restaurants listens to PaymentTaken; Couriers listens to OrderAccepted and FoodReady; Notifications listens to all customer-facing events; Analytics listens to everything.</p>
        <p><b>Synchronous:</b> Orders calls Payments to authorise the card before showing "order confirmed", because the customer needs that answer now. Everything else is asynchronous.</p>
        <p><b>Failures:</b> each consumer keeps processed event ids (idempotent); after 5 failed attempts an event goes to a dead-letter queue with an alert; consumers read from a durable stream, so a Notifications outage delays texts but never fails an order.</p>`,
      hint: 'Ask of each call: does the caller need the answer right now?'
    }
  });
})();
