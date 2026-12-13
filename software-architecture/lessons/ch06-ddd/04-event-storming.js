(function () {
  window.LESSONS.push({
    id: 'event-storming',
    title: 'Event Storming',
    summary: 'A workshop where developers and domain experts put the business\'s events on a wall in time order, add the commands, people and rules around them, and watch the boundaries appear.',
    sections: [
      {
        heading: 'A wall of orange notes',
        html: `
          <p><b>Event storming</b> (invented by Alberto Brandolini) is a workshop. Put the people who know the business and the people who build the software in one room with a very long wall (or a digital board), and ask one question: <i>"What happens?"</i></p>
          <p>Everyone writes <b>domain events</b> on orange sticky notes, in the past tense: "Order placed", "Courier assigned", "Food picked up". Then the group arranges them on a <b>timeline</b>, left to right. Arguments about order and wording are the point: they surface the hidden knowledge.</p>`
      },
      {
        heading: 'The colours',
        html: `
          <table class="tbl">
            <tr><th>Note</th><th>Means</th><th>Example</th></tr>
            <tr><td style="background:#fed7aa"><b>Domain event</b> (orange)</td><td>Something that happened that the business cares about</td><td>Order placed</td></tr>
            <tr><td style="background:#bfdbfe"><b>Command</b> (blue)</td><td>An intention that causes an event</td><td>Place order</td></tr>
            <tr><td style="background:#fef9c3"><b>Actor</b> (small yellow)</td><td>Who gives the command</td><td>Customer</td></tr>
            <tr><td style="background:#e9d5ff"><b>Policy</b> (lilac)</td><td>"Whenever X happens, do Y": a rule reacting to an event</td><td>Whenever payment is taken, notify the restaurant</td></tr>
            <tr><td style="background:#fde68a"><b>Aggregate</b> (big yellow)</td><td>The thing that accepts the command and enforces the rules</td><td>Order</td></tr>
            <tr><td style="background:#bbf7d0"><b>Read model</b> (green)</td><td>Information someone needs to decide</td><td>Menu with prices</td></tr>
            <tr><td style="background:#fecaca"><b>Hot spot</b> (pink)</td><td>A question, conflict or problem to come back to</td><td>What if the restaurant is closed?</td></tr>
          </table>`
      },
      {
        heading: 'From timeline to boundaries',
        html: `
          <p>Step through how a messy wall turns into an ordered timeline and then into bounded contexts. Boundaries tend to appear where the language changes, where different people take over, and where events cluster around different aggregates.</p>`
      },
      {
        heading: 'Try the board',
        html: `<p>Put the food-delivery events in time order on the board below, then check your timeline.</p>`
      },
      {
        heading: 'Running one',
        html: `
          <ul>
            <li><b>People</b>: domain experts are essential; 6 to 12 people; one facilitator.</li>
            <li><b>Big picture first</b>: only events, the whole business, a few hours. Later sessions zoom into one area with commands, policies and aggregates.</li>
            <li><b>Mark hot spots</b> instead of solving every argument on the spot.</li>
            <li><b>Outcome</b>: a shared timeline, candidate bounded contexts, a list of events that may become real integration events, and the questions nobody could answer.</li>
          </ul>`,
        tip: 'Events found in the workshop are excellent names for the events in an event-driven architecture (Lesson 5.5). Keep the wording the business used.'
      }
    ],
    mistakes: [
      'Running it with developers only: the knowledge is with the domain experts.',
      'Writing commands or technical steps ("Insert row") instead of business events.',
      'Trying to design the database during the big-picture session.',
      'Ignoring the hot spots afterwards.'
    ],
    recap: [
      'Event storming puts domain events on a timeline with experts and developers together.',
      'Orange events, blue commands, yellow actors and aggregates, lilac policies, green read models, pink hot spots.',
      'Boundaries appear where language, people and clusters of events change.',
      'Start with the big picture, then zoom in.',
      'The events become a vocabulary for integration events.'
    ],
    exercises: [
      {
        id: 'es-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the events in order',
        instructions: '<p>Arrange these food-delivery events in the order they happen.</p>',
        items: ['Order placed', 'Payment taken', 'Order accepted by restaurant', 'Courier assigned', 'Food picked up', 'Food delivered', 'Rating given'],
        hint: 'Money before the kitchen starts; the courier before pick-up.'
      },
      {
        id: 'es-kind',
        kind: 'scenario',
        type: 'sort',
        title: 'Which colour is each note?',
        instructions: '<p>Sort the sticky notes by kind.</p>',
        buckets: ['Domain event', 'Command', 'Policy', 'Read model'],
        items: [
          { text: 'Courier assigned', bucket: 'Domain event', why: 'Past tense, something happened.' },
          { text: 'Assign courier', bucket: 'Command', why: 'An intention.' },
          { text: 'Whenever food is ready, notify the courier', bucket: 'Policy', why: 'A rule reacting to an event.' },
          { text: 'Map of nearby couriers', bucket: 'Read model', why: 'Information used to decide.' },
          { text: 'Refund issued', bucket: 'Domain event', why: 'Past tense.' },
          { text: 'Cancel order', bucket: 'Command', why: 'An intention.' }
        ],
        hint: 'Past tense: event. Imperative: command. "Whenever…": policy.'
      }
    ],
    quiz: [
      { q: 'How are domain events written?', options: ['As commands', 'In the past tense, in business words', 'As SQL', 'As class names'], answer: 1, explain: '"Order placed".' },
      { q: 'What colour is a domain event in event storming?', options: ['Blue', 'Orange', 'Green', 'Pink'], answer: 1, explain: 'Orange.' },
      { q: 'What is a policy?', options: ['A security rule', 'A "whenever X happens, do Y" rule reacting to an event', 'A command', 'A database'], answer: 1, explain: 'Reactive logic.' },
      { q: 'Who must be in the room?', options: ['Only developers', 'Domain experts and developers', 'Only managers', 'Only the architect'], answer: 1, explain: 'The knowledge is with the experts.' },
      { q: 'Where do boundaries tend to appear?', options: ['Every five notes', 'Where language, people and event clusters change', 'At the end of the wall', 'Nowhere'], answer: 1, explain: 'Look for those shifts.' }
    ],
    project: {
      id: 'es-project',
      kind: 'decision',
      title: 'Event-storm a food-delivery flow',
      instructions: `<p>Run a small event storm (alone or with a friend) for a food-delivery app, from "customer opens the app" to "courier is paid". Write up the result.</p>`,
      prompts: [
        { label: 'The events in time order (at least 12)', rows: 6 },
        { label: 'Commands, actors and policies around the key events', rows: 4 },
        { label: 'Hot spots (open questions)', rows: 3 },
        { label: 'Candidate bounded contexts and where you drew the lines', rows: 3 }
      ],
      checklist: [
        'At least 12 events, past tense, business wording, in a sensible order.',
        'Commands with actors (customer, restaurant, courier) and at least two policies.',
        'Hot spots such as cancellations, restaurant closing, failed payment, courier no-show.',
        'Contexts like Ordering, Restaurant, Dispatch, Payments, Courier payouts, with reasons.'
      ],
      model: `<p><b>Events:</b> Menu viewed, Basket updated, Order placed, Payment authorised, Order sent to restaurant, Order accepted, Food preparation started, Courier requested, Courier assigned, Courier arrived at restaurant, Food picked up, Food delivered, Payment captured, Rating given, Courier earnings recorded, Courier paid (weekly).</p>
        <p><b>Commands and policies:</b> Customer → Place order; Restaurant → Accept order; Courier → Confirm pick-up. Policy: whenever an order is accepted, request a courier. Policy: whenever food is delivered, capture the payment and record courier earnings.</p>
        <p><b>Hot spots:</b> restaurant rejects after payment; courier cancels; food is late or wrong; customer not at home.</p>
        <p><b>Contexts:</b> Ordering (customer words: basket, order), Restaurant (kitchen words: ticket, preparation), Dispatch (courier, assignment, route), Payments, Courier payouts. Lines drawn where the vocabulary and the people change.</p>`,
      hint: 'Write events first; argue about the order second.'
    }
  });
})();
