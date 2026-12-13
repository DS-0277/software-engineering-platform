(function () {
  window.LESSONS.push({
    id: 'sync-async',
    title: 'Sync vs Async Communication',
    summary: 'When one component calls another and waits, their fates are tied together. When it sends a message and carries on, they are decoupled in time, at the price of eventual consistency and harder debugging.',
    sections: [
      {
        heading: 'Waiting or not waiting',
        html: `
          <p>Every connection between two components is one of two kinds:</p>
          <ul>
            <li><b>Synchronous</b> (request/response): the caller sends a request and <b>waits</b> for the answer. HTTP calls and gRPC calls are usually used this way.</li>
            <li><b>Asynchronous</b> (messaging): the sender puts a message on a queue or event stream and <b>carries on</b>. Someone processes it later, maybe seconds later.</li>
          </ul>
          <p>Synchronous is simple to write and to reason about: you get an answer, or an error, right now. Asynchronous is more work, but it removes <b>temporal coupling</b>: the receiver does not have to be up, or fast, at the moment the sender needs it.</p>`
      },
      {
        heading: 'Latency and availability multiply',
        html: `
          <p>In a synchronous <b>chain</b>, A waits for B, which waits for C, and so on. Two things add up:</p>
          <ul>
            <li><b>Latency adds.</b> The user waits for the sum of every call in the chain, plus the network between them.</li>
            <li><b>Availability multiplies.</b> Five services, each up 99.9% of the time, give a chain that works about 0.999<sup>5</sup> ≈ 99.5% of the time: roughly 3.6 hours of failures a month instead of 43 minutes.</li>
          </ul>
          <p>And the slowest member sets the pace: if one service slows from 20 ms to 2 seconds, every caller up the chain holds a thread or connection open for 2 seconds. Under load they run out, and a slow service becomes a whole-system outage.</p>`
      },
      {
        heading: 'Watch a chain slow down',
        html: '<p>Step through a five-service checkout, first as a synchronous chain, then with the slow parts moved behind a queue.</p>'
      },
      {
        heading: 'Choosing per connection',
        html: `
          <p>It is not a choice for the whole system; it is a choice <b>for each connection</b>. Ask: <i>does the caller need the answer to continue?</i></p>
          <ul>
            <li><b>Needs the answer now:</b> "is this card valid?", "what is the price?". Use a synchronous call, with a timeout and a fallback.</li>
            <li><b>Only needs it done eventually:</b> send the email, update the search index, award loyalty points, generate the invoice PDF. Use a message.</li>
          </ul>
          <p>A good pattern: keep the synchronous path as <b>short</b> as possible (validate, store, reply "accepted"), and push everything else to asynchronous work.</p>`,
        tip: 'Async does not remove the work; it moves it. You now need idempotent consumers, dead-letter queues, and a way to see a message\'s journey (tracing, Chapter 10).'
      }
    ],
    mistakes: [
      'Long synchronous chains for work the user does not need to wait for.',
      'Synchronous calls without timeouts, so one slow service holds everyone\'s threads.',
      'Making everything asynchronous, even questions that need an answer now.',
      'Async consumers that are not idempotent, so a redelivered message is processed twice.'
    ],
    recap: [
      'Synchronous: the caller waits; asynchronous: it hands off a message and carries on.',
      'In a synchronous chain, latency adds and availability multiplies.',
      'A slow member of a chain can exhaust every caller\'s threads.',
      'Choose per connection: does the caller need the answer to continue?',
      'Keep the synchronous path short; push the rest to messages.'
    ],
    exercises: [
      {
        id: 'sa-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Wait or hand off?',
        instructions: '<p>A food-delivery app is placing an order. Should each step be a synchronous call or an asynchronous message?</p>',
        buckets: ['Synchronous call', 'Asynchronous message'],
        items: [
          { text: 'Check the restaurant is open right now', bucket: 'Synchronous call', why: 'The order cannot continue without the answer.' },
          { text: 'Authorise the card payment', bucket: 'Synchronous call', why: 'The customer must know now if the payment failed.' },
          { text: 'Send the confirmation email', bucket: 'Asynchronous message', why: 'Nobody waits for the email.' },
          { text: 'Update the analytics dashboard', bucket: 'Asynchronous message', why: 'Eventually is fine.' },
          { text: 'Notify the restaurant tablet', bucket: 'Asynchronous message', why: 'Delivered reliably through a queue; the customer does not wait for the tablet.' },
          { text: 'Award loyalty points', bucket: 'Asynchronous message', why: 'Can happen a minute later.' }
        ],
        hint: 'Does the customer need the answer before the order can be accepted?'
      },
      {
        id: 'sa-chain',
        kind: 'estimate',
        title: 'How available is the chain?',
        instructions: '<p>A request passes synchronously through <b>6 services</b>. Each is available <b>99.9%</b> of the time, independently. Roughly what percentage of requests succeed?</p>',
        answer: 99.4,
        range: [99.3, 99.5],
        unit: '% of requests',
        steps: '0.999 multiplied 6 times ≈ 0.994, so about <b>99.4%</b>. That is roughly 4.3 hours of failures a month, compared with 43 minutes for one service.',
        hint: 'Multiply the availabilities.'
      },
      {
        id: 'sa-latency',
        title: 'Add up a call chain',
        instructions: `<p>Write <code>chain(calls)</code>. Each call is <code>{ ms, up }</code>: its latency in milliseconds and its availability (for example <code>0.999</code>). Return <code>{ ms, up }</code> for the whole <b>synchronous</b> chain: the total latency, and the availability of all of them working, rounded to 4 decimal places.</p>`,
        starter: `function chain(calls) {
  // your code here
}

console.log(chain([{ ms: 20, up: 0.999 }, { ms: 35, up: 0.999 }, { ms: 15, up: 0.995 }]));`,
        solution: `function chain(calls) {
  let ms = 0, up = 1;
  for (const c of calls) { ms += c.ms; up *= c.up; }
  return { ms, up: Math.round(up * 10000) / 10000 };
}

console.log(chain([{ ms: 20, up: 0.999 }, { ms: 35, up: 0.999 }, { ms: 15, up: 0.995 }]));`,
        tests: `
          test('one call', () => assertEqual(chain([{ ms: 10, up: 0.99 }]), { ms: 10, up: 0.99 }));
          test('latency adds, availability multiplies', () => assertEqual(chain([{ ms: 20, up: 0.999 }, { ms: 35, up: 0.999 }, { ms: 15, up: 0.995 }]), { ms: 70, up: 0.993 }));
          test('empty chain', () => assertEqual(chain([]), { ms: 0, up: 1 }));
        `,
        hint: 'Start with ms = 0 and up = 1, then add and multiply.'
      }
    ],
    quiz: [
      { q: 'What is temporal coupling?', options: ['Two services in the same time zone', 'The caller only works if the receiver is up and fast at that moment', 'Shared clocks', 'Cron jobs'], answer: 1, explain: 'Synchronous calls create it.' },
      { q: 'In a synchronous chain, availability…', options: ['Adds', 'Multiplies (gets lower with each member)', 'Stays the same', 'Improves'], answer: 1, explain: '0.999 × 0.999 × …' },
      { q: 'Which step suits an asynchronous message?', options: ['Checking a password at login', 'Generating a monthly invoice PDF after an order', 'Showing the price on a page', 'Validating a form'], answer: 1, explain: 'Nobody waits for it.' },
      { q: 'One service in a synchronous chain slows to 2 s. Under load…', options: ['Only that service is affected', 'Callers hold threads waiting and can run out, spreading the outage', 'Nothing happens', 'Requests get faster'], answer: 1, explain: 'Use timeouts and short chains.' },
      { q: 'What must an asynchronous consumer usually be?', options: ['Synchronous', 'Idempotent, since a message can arrive twice', 'Stateless', 'Written in the same language'], answer: 1, explain: 'At-least-once delivery.' }
    ],
    project: {
      id: 'sa-project',
      kind: 'decision',
      title: 'Untangle a ride-booking chain',
      instructions: `<p>Booking a ride calls, one after another and synchronously: Rider profile → Pricing → Driver matching → Payment authorisation → Receipt email → Analytics → Push notification to the driver. Bookings take 1.8 s and fail whenever any of the seven is down.</p>
        <p>Redesign the flow.</p>`,
      prompts: [
        { label: 'What stays synchronous, and why', rows: 3 },
        { label: 'What becomes asynchronous, and through what', rows: 3 },
        { label: 'What the rider sees, and what happens if an async step fails', rows: 3 }
      ],
      checklist: [
        'Synchronous: profile/pricing (needed to show the price), payment authorisation (must know now).',
        'Driver matching may become async with a "finding your driver" screen and a push when matched.',
        'Receipt email, analytics and similar side effects go through a queue or event (RideBooked).',
        'Consumers are idempotent; failures retry or go to a dead-letter queue without failing the booking.'
      ],
      model: `<p><b>Synchronous:</b> pricing (the rider must see the price) and payment authorisation (must succeed before booking). Each with a timeout.</p>
        <p><b>Asynchronous:</b> the booking is stored and a <code>RideBooked</code> event is published. Matching, the receipt email, analytics and notifications consume it. Matching sends a push when a driver accepts.</p>
        <p><b>Experience:</b> the rider sees "Booked, finding your driver" within about 300 ms. If the email service is down, emails wait in the queue and go out later; bookings keep working.</p>`,
      hint: 'What must the rider know before the screen changes?'
    }
  });
})();
