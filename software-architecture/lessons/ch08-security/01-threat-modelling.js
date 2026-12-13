(function () {
  window.LESSONS.push({
    id: 'threat-modelling',
    title: 'Threat Modelling',
    summary: 'Threat modelling is asking, on purpose and early, "what could go wrong here?". Draw the system, mark where trust changes, walk each part through STRIDE, and decide what to do about the threats that matter.',
    sections: [
      {
        heading: 'Four questions',
        html: `
          <p>A threat model answers four questions, usually at a whiteboard with the team:</p>
          <ol>
            <li><b>What are we building?</b> A data-flow diagram: people, processes, data stores and the flows between them.</li>
            <li><b>What can go wrong?</b> Walk through each part and flow looking for threats.</li>
            <li><b>What are we going to do about it?</b> Mitigate, accept, transfer or remove each threat.</li>
            <li><b>Did we do a good job?</b> Review it, and revisit it when the design changes.</li>
          </ol>
          <p>It costs an hour at design time, and finds problems that are expensive to fix after release.</p>`
      },
      {
        heading: 'Assets and trust boundaries',
        html: `
          <p><b>Assets</b> are what an attacker wants: customer data, money, credentials, the ability to run code, or simply your availability.</p>
          <p>A <b>trust boundary</b> is anywhere data crosses from something you trust less to something you trust more: the internet to your gateway, a user\'s browser to your API, your service to a partner\'s, one tenant to another. Most attacks happen <b>at boundaries</b>, so draw them as dashed lines and look hardest there. Everything reachable from outside is your <b>attack surface</b>; making it smaller is one of the best defences.</p>`
      },
      {
        heading: 'STRIDE',
        html: `
          <table class="table">
            <tr><th>Threat</th><th>Means</th><th>Typical defence</th></tr>
            <tr><td><b>S</b>poofing</td><td>pretending to be someone else</td><td>strong authentication, MFA, mTLS</td></tr>
            <tr><td><b>T</b>ampering</td><td>changing data or code</td><td>validation, signatures, integrity checks</td></tr>
            <tr><td><b>R</b>epudiation</td><td>"I never did that"</td><td>audit logs that cannot be edited</td></tr>
            <tr><td><b>I</b>nformation disclosure</td><td>data leaks to the wrong people</td><td>encryption, access control, least data</td></tr>
            <tr><td><b>D</b>enial of service</td><td>making it unavailable</td><td>rate limits, quotas, edge protection</td></tr>
            <tr><td><b>E</b>levation of privilege</td><td>doing more than allowed</td><td>authorisation checks, least privilege</td></tr>
          </table>`
      },
      {
        heading: 'Walk a login flow',
        html: '<p>Click each part of a login flow to see its STRIDE threats and defences. Then show the trust boundaries.</p>'
      },
      {
        heading: 'Making it a habit',
        html: `
          <p>Threat model each new feature that touches a boundary, sensitive data or money. Keep it light: a diagram, a list of threats with owners, and tickets for the mitigations. Rank threats by <b>likelihood × impact</b>; you will never fix everything, so fix what matters first.</p>`,
        tip: 'The architect\'s job is the system view: boundaries, data flows and where controls go. The Cybersecurity shelf goes deeper into attacks and tools.'
      }
    ],
    mistakes: [
      'Threat modelling once, at the end, as a checkbox.',
      'Listing threats without owners or follow-up tickets.',
      'Ignoring internal boundaries (service to service, tenant to tenant).',
      'Trying to fix every threat instead of ranking by likelihood and impact.'
    ],
    recap: [
      'Four questions: what are we building, what can go wrong, what will we do, did we do well?',
      'Find assets and draw trust boundaries; attacks cluster at boundaries.',
      'STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.',
      'Shrink the attack surface.',
      'Rank by likelihood × impact; revisit when the design changes.'
    ],
    exercises: [
      {
        id: 'tm-stride',
        kind: 'scenario',
        type: 'sort',
        title: 'STRIDE a login flow',
        instructions: '<p>Which STRIDE category is each threat to a login flow?</p>',
        buckets: ['Spoofing', 'Tampering', 'Repudiation', 'Information disclosure', 'Denial of service', 'Elevation of privilege'],
        items: [
          { text: 'An attacker tries leaked passwords from another site (credential stuffing)', bucket: 'Spoofing', why: 'Pretending to be the user.' },
          { text: 'The login error says "this email has no account", revealing who is a customer', bucket: 'Information disclosure', why: 'It leaks which accounts exist.' },
          { text: 'A bot sends 50,000 login attempts a minute so real users cannot sign in', bucket: 'Denial of service', why: 'Availability.' },
          { text: 'A user edits the "role=customer" field in their token to "role=admin"', bucket: 'Elevation of privilege', why: 'More rights than allowed (and tampering with the token).' },
          { text: 'An admin resets a password and later denies it; there is no log', bucket: 'Repudiation', why: 'No audit trail.' },
          { text: 'A proxy changes the redirect address after login to an attacker\'s site', bucket: 'Tampering', why: 'Data changed in transit.' }
        ],
        hint: 'Who is the attacker pretending to be, changing, hiding, reading, blocking or gaining?'
      },
      {
        id: 'tm-rank',
        kind: 'scenario',
        type: 'order',
        title: 'Rank the threats',
        instructions: '<p>For a small online shop, order these threats from <b>most</b> to <b>least</b> urgent (likelihood × impact).</p>',
        items: ['Credential stuffing against customer logins (very common, account takeover)', 'An injection bug in the search box that can read the database', 'A competitor scraping product prices', 'A data-centre fire at the cloud provider'],
        hint: 'Common and damaging first; rare or low-impact last.'
      }
    ],
    quiz: [
      { q: 'What is a trust boundary?', options: ['A firewall product', 'Where data crosses from something less trusted to something more trusted', 'A database index', 'A team boundary'], answer: 1, explain: 'Look hardest there.' },
      { q: 'In STRIDE, "R" stands for…', options: ['Replay', 'Repudiation', 'Ransomware', 'Routing'], answer: 1, explain: 'Denying an action; fix with audit logs.' },
      { q: 'What is the attack surface?', options: ['The login page only', 'Everything an attacker can reach and send input to', 'The database disk', 'The source code'], answer: 1, explain: 'Smaller is safer.' },
      { q: 'How should threats be prioritised?', options: ['Alphabetically', 'By likelihood × impact', 'Fix all at once', 'By who found them'], answer: 1, explain: 'Fix what matters first.' },
      { q: 'When is threat modelling most valuable?', options: ['After a breach', 'Early, during design, and again when the design changes', 'Never', 'Only for banks'], answer: 1, explain: 'Cheap early, expensive late.' }
    ],
    project: {
      id: 'tm-project',
      kind: 'decision',
      title: 'Threat model a "share a document by link" feature',
      instructions: `<p>A document app adds sharing: an owner creates a link, anyone with the link can view the document, and the owner can turn the link off.</p>`,
      prompts: [
        { label: 'Assets and trust boundaries', rows: 3 },
        { label: 'Top threats (STRIDE), ranked', rows: 5 },
        { label: 'Mitigations, each with an owner', rows: 4 }
      ],
      checklist: [
        'Assets: document contents, the link itself, owner account; boundary at the public link endpoint.',
        'Threats: guessable links (spoofing/disclosure), links that never expire, link leakage via referrers or logs, scraping/enumeration (DoS), no audit of who viewed.',
        'Mitigations: long random tokens, expiry and revoke, rate limits, no tokens in logs, audit log of views.',
        'Ranks by likelihood × impact.'
      ],
      model: `<p><b>Assets:</b> document contents, the share token, the owner\'s account. <b>Boundaries:</b> the internet to the public share endpoint; the share service to the document store.</p>
        <p><b>Threats (ranked):</b> 1. Links forwarded or leaked (in chat, browser history, referrer headers) → disclosure. 2. Guessable or enumerable ids → disclosure. 3. Links that live forever. 4. Scraping many links → DoS and disclosure. 5. No record of who viewed → repudiation.</p>
        <p><b>Mitigations:</b> 128-bit random tokens; optional expiry and password; instant revoke; Referrer-Policy: no-referrer; tokens removed from logs; rate limits per IP; a view log the owner can see.</p>`,
      hint: 'The link is a password that anyone can forward.'
    }
  });
})();
