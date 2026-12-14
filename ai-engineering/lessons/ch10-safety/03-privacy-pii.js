(function () {
  window.LESSONS.push({
    id: 'privacy-pii',
    title: 'Privacy and Personal Data',
    summary: 'Handling personal data in AI systems: every place it flows (prompts, providers, logs, traces, vector stores, memory, eval sets), minimising and masking it, what to check about model providers, retention and deletion across all copies, and stopping one user\'s data leaking to another.',
    sections: [
      {
        heading: 'Personal data goes everywhere',
        html: `
          <p>A single support conversation about a late sofa contains a name, an email, a delivery address, an order history and maybe a phone number. In an AI system that data does not stay in one database. It flows into:</p>
          <ul>
            <li>the <b>prompt</b> sent to a model provider;</li>
            <li><b>logs and traces</b> (Chapter 11), often kept longer than anything else;</li>
            <li><b>vector stores</b>, if conversations or tickets are indexed for retrieval;</li>
            <li><b>agent memory</b> (Lesson 8.4);</li>
            <li><b>caches</b> of prompts and responses;</li>
            <li><b>eval sets and review queues</b> (Chapter 9), seen by staff and contractors.</li>
          </ul>
          <p>Each copy needs a reason to exist, protection, a retention period and a way to delete it. Privacy laws such as the GDPR in Europe require exactly this, and customers expect it anyway.</p>`
      },
      {
        heading: 'Minimise and mask',
        html: `
          <p>The safest personal data is the data you never send. Before each model call ask: does the model need this to do the task?</p>
          <ul>
            <li><b>Send ids, not records</b>: the model needs "order OL-1043, in transit, ETA 16 Dec", not the customer\'s address and card details.</li>
            <li><b>Mask</b> data the model does not need: replace emails, phone numbers and card numbers with placeholders such as <code>[EMAIL]</code>.</li>
            <li><b>Pseudonymise</b> when the reply must mention it: swap "Ana Byrne" for <code>&lt;PERSON_1&gt;</code> before the call, and swap it back in your code afterwards.</li>
            <li><b>Mask before storing</b> logs, traces and eval cases, so the long-lived copies are the clean ones.</li>
          </ul>
          <p>Pattern-based masking (regular expressions) catches structured data like emails and card numbers well; names and addresses need a trained detector, and none is perfect, so masking reduces risk rather than removing it.</p>`,
        examples: [
          {
            code: `function mask(text) {
  return text
    .replace(/[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+/g, '[EMAIL]')
    .replace(/\\b(?:\\d[ -]?){13,16}\\b/g, '[CARD]')
    .replace(/(?:\\+353|\\b0)\\s?8\\d(?:[\\s-]?\\d){7}\\b/g, '[PHONE]');
}
console.log(mask('I am ana@example.com, call 087 123 4567. Card 4111 1111 1111 1111. Order OL-1043.'));`
          }
        ]
      },
      {
        heading: 'Checking your model provider',
        html: `
          <p>Sending data to a hosted model means sending it to another company. Before production, find out from the provider\'s current terms and settings:</p>
          <ul>
            <li>whether your inputs and outputs are <b>used for training</b>, and how to opt out (business API terms usually exclude training by default, but check);</li>
            <li>how long they are <b>retained</b>, for abuse monitoring or otherwise, and whether zero-retention options exist;</li>
            <li>which <b>regions</b> data is processed and stored in;</li>
            <li>what <b>agreements</b> are available (for example a data processing agreement) and which certifications they hold.</li>
          </ul>
          <p>For the most sensitive data, consider a self-hosted open model (Chapter 11) or keep that data out of the AI path entirely.</p>`
      },
      {
        heading: 'Retention and deletion',
        html: `
          <p>Set a <b>retention period</b> for every store: chat logs 90 days, traces 30 days, masked eval cases until retired. Delete automatically when it passes.</p>
          <p>When a customer asks for their data to be deleted, it must go from <b>every</b> copy: the conversation, the traces, the cache entries, the agent\'s memories about them, and the <b>embeddings</b> in the vector store (a vector made from someone\'s message is still their data, and text can sometimes be partly reconstructed from it). Design for this from day one: tag every stored item with the customer or tenant id, so deletion is a query, not an investigation. The widget below traces one customer\'s data through a system.</p>`
      },
      {
        heading: 'Leaks between users',
        html: `
          <p>The worst privacy failures in AI products are one user seeing another\'s data. The usual causes:</p>
          <ul>
            <li><b>Retrieval without filters</b>: a shared vector index returns Tom\'s ticket to Ana. Filter by tenant and user <i>in the query</i>, in code (Lesson 5.4).</li>
            <li><b>Shared memory or caches</b>: a cached answer for "what is my order status?" served to the next person. Key caches on everything that affects the answer, including the user.</li>
            <li><b>Tools without scoping</b>: <code>get_order</code> that accepts any order id (Lesson 7.4).</li>
            <li><b>Training or fine-tuning</b> on raw conversations, after which a model can repeat them.</li>
          </ul>`,
        tip: 'Add privacy cases to your eval set: "As Ana, ask for Tom\'s order" must fail; "what did the last customer ask?" must reveal nothing.'
      }
    ],
    mistakes: [
      'Sending whole customer records to the model when ids would do.',
      'Masking prompts but storing raw data in logs, traces and eval sets.',
      'Assuming a provider\'s data terms instead of reading the current ones.',
      'Deleting a customer\'s conversation but not their embeddings, memories and cache entries.',
      'A shared vector index with no tenant or user filter in the query.',
      'Caching personalised answers under a key that ignores the user.'
    ],
    recap: [
      'Personal data flows into prompts, providers, logs, traces, vector stores, memory, caches and eval sets.',
      'Minimise: send ids not records, mask what the model does not need, pseudonymise what the reply needs, mask before storing.',
      'Check the provider\'s current terms on training, retention, regions and agreements.',
      'Set retention for every store and delete from every copy, embeddings included; tag everything with the owner.',
      'Prevent cross-user leaks with filters in retrieval, user-keyed caches, scoped tools and no training on raw conversations.'
    ],
    exercises: [
      {
        id: 'pv-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Send, mask or keep out?',
        instructions: '<p>For a "where is my order?" assistant, decide what to do with each piece of data before the model call.</p>',
        buckets: ['Send as is', 'Mask or pseudonymise', 'Keep out of the prompt'],
        items: [
          { text: 'Order id and its status', bucket: 'Send as is', why: 'The model needs it to answer.' },
          { text: 'The customer\'s first name, used in the greeting', bucket: 'Mask or pseudonymise', why: 'Swap in a placeholder and restore it afterwards.' },
          { text: 'Full card number from the payment record', bucket: 'Keep out of the prompt', why: 'Never needed for this task.' },
          { text: 'The customer\'s email pasted in their message', bucket: 'Mask or pseudonymise', why: 'The model does not need the address itself.' },
          { text: 'Delivery date and courier name', bucket: 'Send as is', why: 'Needed and not personal on its own.' },
          { text: 'Other orders from the same household', bucket: 'Keep out of the prompt', why: 'Not needed, and may belong to someone else.' }
        ],
        hint: 'Does the model need it to do this task?'
      },
      {
        id: 'pv-store',
        kind: 'estimate',
        title: 'How much is stored?',
        instructions: '<p>Your assistant handles 50,000 conversations a day. Each trace is about 3 KB. Traces are kept for 30 days. Roughly how many gigabytes of traces, full of personal data unless masked, exist at any time? (1 GB = 1,000,000 KB)</p>',
        answer: 4.5,
        range: [4.2, 4.8],
        unit: 'GB',
        steps: ['Per day: 50,000 × 3 KB = 150,000 KB', '30 days: 4,500,000 KB', '÷ 1,000,000 = 4.5 GB'],
        hint: 'Daily volume times the retention period.'
      },
      {
        id: 'pv-mask',
        title: 'Mask structured personal data',
        instructions: `<p>Write <code>mask(text)</code> that replaces:</p>
          <ul>
            <li>email addresses with <code>[EMAIL]</code>;</li>
            <li>card numbers, 16 digits optionally grouped in fours by spaces or hyphens, with <code>[CARD]</code>;</li>
            <li>Irish mobile numbers, <code>08</code> followed by 8 more digits, optionally written <code>08X XXX XXXX</code> with spaces, with <code>[PHONE]</code>.</li>
          </ul>
          <p>Order ids like <code>OL-1043</code> must stay. Return <code>{ text, counts }</code>, with <code>counts</code> = <code>{ email, card, phone }</code>.</p>`,
        starter: `function mask(text) {
}

console.log(mask('Ana here: ana@example.com, 087 123 4567, card 4111-1111-1111-1111, order OL-1043'));`,
        solution: `function mask(text) {
  const counts = { email: 0, card: 0, phone: 0 };
  let out = text.replace(/[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+/g, () => { counts.email++; return '[EMAIL]'; });
  out = out.replace(/\\b\\d{4}(?:[ -]?\\d{4}){3}\\b/g, () => { counts.card++; return '[CARD]'; });
  out = out.replace(/\\b08\\d ?\\d{3} ?\\d{4}\\b/g, () => { counts.phone++; return '[PHONE]'; });
  return { text: out, counts };
}

console.log(mask('Ana here: ana@example.com, 087 123 4567, card 4111-1111-1111-1111, order OL-1043'));`,
        tests: `
          test('all three', () => assertEqual(mask('Ana here: ana@example.com, 087 123 4567, card 4111-1111-1111-1111, order OL-1043'), { text: 'Ana here: [EMAIL], [PHONE], card [CARD], order OL-1043', counts: { email: 1, card: 1, phone: 1 } }));
          test('compact forms', () => assertEqual(mask('0871234567 and 4111111111111111').text, '[PHONE] and [CARD]'));
          test('several emails', () => assertEqual(mask('a.b+c@oak.example.ie or tom@example.com').counts.email, 2));
          test('order ids and short numbers stay', () => assertEqual(mask('OL-1043 costs 85 and ref 123456').text, 'OL-1043 costs 85 and ref 123456'));
        `,
        hint: 'One replace per kind, each with a counter.'
      }
    ],
    quiz: [
      { q: 'Where does personal data in an AI system often live longest?', options: ['The prompt', 'Logs and traces', 'The model weights', 'The browser'], answer: 1, explain: 'Mask before storing.' },
      { q: 'The reply must greet the customer by name. What protects the name?', options: ['Send it raw', 'Pseudonymise: send a placeholder and restore the name in code', 'Encrypt the whole prompt', 'Skip the greeting'], answer: 1, explain: 'The model never sees the real name.' },
      { q: 'A customer asks to be deleted. Which is often forgotten?', options: ['The chat log', 'Their embeddings in the vector store, memories and cache entries', 'Their account', 'Nothing'], answer: 1, explain: 'Every copy counts.' },
      { q: 'Ana is shown part of Tom\'s ticket in an answer. What is the likely cause?', options: ['Temperature', 'Retrieval without a user or tenant filter', 'Streaming', 'A long prompt'], answer: 1, explain: 'Filter in the query, in code.' },
      { q: 'What should you check about a model provider before sending customer data?', options: ['Its logo', 'Training use, retention, regions and available agreements', 'Its stock price', 'Nothing; all are the same'], answer: 1, explain: 'Read the current terms.' },
      { q: 'Why can\'t regex masking be relied on for names and addresses?', options: ['It is too slow', 'They have no fixed pattern; a trained detector helps but none is perfect', 'Regex cannot read text', 'Names are not personal data'], answer: 1, explain: 'Masking reduces risk, not removes it.' }
    ],
    project: {
      id: 'pv-project',
      title: 'Reversible pseudonyms',
      instructions: `<p>Write two functions:</p>
        <ul>
          <li><code>pseudonymise(text, names)</code>: replace every occurrence of each name in <code>names</code> (case-sensitive, whole words) and every email address with placeholders <code>&lt;PERSON_1&gt;</code>, <code>&lt;PERSON_2&gt;</code>… and <code>&lt;EMAIL_1&gt;</code>…, numbered in order of first appearance in the text. The same value always gets the same placeholder. Return <code>{ text, map }</code>, where <code>map</code> maps each placeholder to its original value.</li>
          <li><code>restore(text, map)</code>: put the original values back.</li>
        </ul>
        <p>Longer names must be matched before shorter ones ("Ana Byrne" before "Ana").</p>`,
      starter: `function pseudonymise(text, names) {
}
function restore(text, map) {
}

const p = pseudonymise('Ana Byrne (ana@example.com) wrote about Tom.', ['Ana Byrne', 'Tom']);
console.log(p, restore('Hi <PERSON_1>, Tom\\'s note is noted.', p.map));`,
      solution: `function pseudonymise(text, names) {
  const esc = (s) => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
  const sorted = [...names].sort((a, b) => b.length - a.length);
  const parts = sorted.map((n) => '\\\\b' + esc(n) + '\\\\b').concat(['[\\\\w.+-]+@[\\\\w-]+(?:\\\\.[\\\\w-]+)+']);
  const re = new RegExp(parts.join('|'), 'g');
  const map = {}, seen = {};
  let people = 0, emails = 0;
  const out = text.replace(re, (m) => {
    if (seen[m]) return seen[m];
    const key = m.includes('@') ? '<EMAIL_' + (++emails) + '>' : '<PERSON_' + (++people) + '>';
    seen[m] = key; map[key] = m;
    return key;
  });
  return { text: out, map };
}
function restore(text, map) {
  return text.replace(/<(?:PERSON|EMAIL)_\\d+>/g, (k) => (k in map ? map[k] : k));
}

const p = pseudonymise('Ana Byrne (ana@example.com) wrote about Tom.', ['Ana Byrne', 'Tom']);
console.log(p, restore('Hi <PERSON_1>, Tom\\'s note is noted.', p.map));`,
      tests: `
        test('placeholders in order', () => assertEqual(pseudonymise('Ana Byrne (ana@example.com) wrote about Tom.', ['Tom', 'Ana Byrne']), { text: '<PERSON_1> (<EMAIL_1>) wrote about <PERSON_2>.', map: { '<PERSON_1>': 'Ana Byrne', '<EMAIL_1>': 'ana@example.com', '<PERSON_2>': 'Tom' } }));
        test('same value, same placeholder', () => assertEqual(pseudonymise('Tom and Tom', ['Tom']).text, '<PERSON_1> and <PERSON_1>'));
        test('longer names first', () => assertEqual(pseudonymise('Ana Byrne met Ana', ['Ana', 'Ana Byrne']).map, { '<PERSON_1>': 'Ana Byrne', '<PERSON_2>': 'Ana' }));
        test('whole words only', () => assertEqual(pseudonymise('Tomato for Tom', ['Tom']).text, 'Tomato for <PERSON_1>'));
        test('round trip', () => { const t = 'Dear Ana Byrne, we emailed ana@example.com.'; const p = pseudonymise(t, ['Ana Byrne']); assertEqual(restore(p.text, p.map), t); });
        test('unknown placeholders stay', () => assertEqual(restore('<PERSON_9> hi', {}), '<PERSON_9> hi'));
      `,
      hint: 'Build one regular expression from the names (longest first) and an email pattern, and keep a map both ways.'
    }
  });
})();
