(function () {
  window.LESSONS.push({
    id: 'protecting-data',
    title: 'Protecting Data',
    summary: 'Data must be protected while it moves, while it is stored, and from the people and systems that do not need it. Architects decide where encryption happens, who holds the keys, where secrets live, and where personal data is allowed to go.',
    sections: [
      {
        heading: 'In transit and at rest',
        html: `
          <ul>
            <li><b>In transit:</b> TLS on every connection, including inside your network (zero trust, lesson 3). Without it, anyone on the path can read or change the data.</li>
            <li><b>At rest:</b> disks, databases, backups and object storage encrypted. Cloud services do this with one setting; turn it on everywhere, <b>backups included</b>.</li>
            <li><b>In use:</b> the data is plain in the application\'s memory. Protecting it there is a matter of access control and keeping less of it.</li>
          </ul>
          <p>Encryption at rest protects against stolen disks and leaked backups. It does <b>not</b> protect against a bug or a stolen password that lets someone query the database through your app.</p>`
      },
      {
        heading: 'Keys and secrets',
        html: `
          <p>Encryption is only as strong as the <b>key management</b>. Keys live in a key management service (KMS) or hardware security module, never next to the data. Common pattern: <b>envelope encryption</b>, where a master key in the KMS encrypts data keys, which encrypt the data. Rotating the master key does not mean re-encrypting everything.</p>
          <p><b>Secrets</b> (database passwords, API keys) belong in a secrets manager, injected at runtime, rotated regularly. Never in source code, container images, tickets or chat.</p>`
      },
      {
        heading: 'Follow the card number',
        html: '<p>Follow a card number from the shop\'s checkout to storage. Switch protections on and watch which hops still carry it in plain text.</p>'
      },
      {
        heading: 'Keep less, show less',
        html: `
          <ul>
            <li><b>Data minimisation:</b> the safest data is data you never collected. Do not store full card numbers or ID scans unless the business truly needs them.</li>
            <li><b>Tokenisation:</b> replace sensitive values with tokens. A payment provider keeps the card; you store <code>tok_8f2c…</code>. A breach of your database leaks tokens, not cards, and most of your systems leave the strict compliance scope.</li>
            <li><b>Masking:</b> support staff see <code>•••• 4242</code>, not the whole number.</li>
            <li><b>PII in logs:</b> scrub personal data before logs are written; logs are copied everywhere.</li>
          </ul>`
      },
      {
        heading: 'Where data may live',
        html: `
          <p>Laws such as the GDPR give people rights over their personal data (access, deletion), and <b>data residency</b> rules may require that some data stays in a country or region. These are architecture constraints: they decide which regions you deploy in, where backups go, and how a "delete my account" request reaches every copy, including analytics and backups.</p>`,
        tip: 'Draw a data map: every store and flow that holds personal data. You cannot protect, delete or keep in-region data you do not know you have.'
      }
    ],
    mistakes: [
      'Encrypting the database but leaving backups or exports unencrypted.',
      'Keys stored next to the data they protect.',
      'Secrets in Git or container images.',
      'Personal data copied into logs, analytics and test environments.',
      'Storing card numbers yourself when a provider can tokenise them.'
    ],
    recap: [
      'TLS for data in transit, everywhere; encryption at rest including backups.',
      'Keys in a KMS; envelope encryption; secrets in a secrets manager.',
      'Minimise, tokenise and mask sensitive data.',
      'Keep personal data out of logs and test copies.',
      'Residency and deletion rights are architecture constraints: keep a data map.'
    ],
    exercises: [
      {
        id: 'pd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which control?',
        instructions: '<p>Which control best addresses each risk?</p>',
        buckets: ['TLS in transit', 'Encryption at rest + KMS', 'Tokenisation', 'Secrets manager', 'Log scrubbing'],
        items: [
          { text: 'Someone on the coffee-shop Wi-Fi reads requests to your API', bucket: 'TLS in transit', why: 'Encrypt the connection.' },
          { text: 'A backup tape is lost in transport', bucket: 'Encryption at rest + KMS', why: 'Unreadable without the key.' },
          { text: 'A database breach would expose customers\' card numbers', bucket: 'Tokenisation', why: 'Store tokens, not cards.' },
          { text: 'The database password is in a config file in Git', bucket: 'Secrets manager', why: 'Inject at runtime and rotate.' },
          { text: 'Customer emails and addresses appear in debug logs', bucket: 'Log scrubbing', why: 'Remove PII before it is written.' }
        ],
        hint: 'Match the place where data is exposed.'
      },
      {
        id: 'pd-residency',
        kind: 'scenario',
        type: 'choice',
        title: 'Data residency',
        instructions: '<p>A health app must keep EU patients\' records inside the EU. It currently runs in one US region, and nightly analytics exports go to a US data warehouse. What is the right architecture change?</p>',
        options: [
          { text: 'Encrypt the US database; encryption satisfies residency.', why: 'Residency is about where data is, not only whether it is encrypted.' },
          { text: 'Deploy an EU region for EU patients\' data, keep their backups and analytics in the EU, and route users by region.', why: 'Yes. Every copy must stay in region, including backups and analytics.' },
          { text: 'Ask EU patients to accept US storage in the terms.', why: 'Not acceptable for regulated health data.' },
          { text: 'Delete the analytics.', why: 'Too drastic; keep it in-region instead.' }
        ],
        answer: 1,
        hint: 'Every copy counts.'
      }
    ],
    quiz: [
      { q: 'Encryption at rest protects mainly against…', options: ['SQL injection', 'Stolen disks, backups or snapshots', 'Weak passwords', 'DDoS'], answer: 1, explain: 'Not against queries through your app.' },
      { q: 'Where should encryption keys be kept?', options: ['In the same database', 'In a KMS or HSM, separate from the data', 'In Git', 'In the browser'], answer: 1, explain: 'Separate keys from data.' },
      { q: 'What does tokenisation do?', options: ['Compresses data', 'Replaces a sensitive value with a token so you do not store the original', 'Speeds up queries', 'Signs JWTs'], answer: 1, explain: 'Your breach leaks tokens.' },
      { q: 'Where do secrets like API keys belong?', options: ['Source code', 'A secrets manager, injected at runtime', 'Container images', 'Wiki pages'], answer: 1, explain: 'And rotated.' },
      { q: 'A "delete my data" request must reach…', options: ['Only the main database', 'Every copy: database, caches, analytics, logs and backups (per retention rules)', 'Nothing', 'Only the UI'], answer: 1, explain: 'Keep a data map.' }
    ],
    project: {
      id: 'pd-project',
      kind: 'decision',
      title: 'Protect data in an online pharmacy',
      instructions: `<p>An online pharmacy stores customers\' names, addresses, prescriptions and payment details. It has a web shop, a pharmacist back office, a data warehouse and support tools. Some customers are in the EU.</p>`,
      prompts: [
        { label: 'What you collect, and what you avoid storing', rows: 3 },
        { label: 'Encryption, keys and secrets', rows: 3 },
        { label: 'Who sees what, logs, analytics and residency', rows: 4 }
      ],
      checklist: [
        'Card details tokenised by a payment provider; prescriptions stored only as long as legally required.',
        'TLS everywhere; encryption at rest with KMS keys, including backups; secrets in a secrets manager.',
        'Support sees masked data; pharmacists see prescriptions; analytics uses pseudonymised data.',
        'EU customers\' data and backups in an EU region; deletion flows reach every copy.'
      ],
      model: `<p><b>Collect less:</b> no card numbers (provider tokens only); prescriptions kept for the legal period, then deleted.</p>
        <p><b>Protect:</b> TLS everywhere (mesh mTLS inside); database, backups and object storage encrypted with KMS keys per environment; secrets injected from a secrets manager and rotated.</p>
        <p><b>Access:</b> support tools show masked names and addresses; only pharmacists can open prescriptions, with every view logged. Logs scrub PII. The warehouse receives pseudonymised ids.</p>
        <p><b>Residency:</b> EU customers served from an EU region with EU backups; a deletion workflow fans out to every store listed in the data map.</p>`,
      hint: 'Start from a data map: where does each piece of personal data go?'
    }
  });
})();
