(function () {
  var ref = {
    nodes: [
      { id: 'staff', type: 'person', x: 20, y: 60, label: 'Clinical staff' },
      { id: 'pat', type: 'person', x: 20, y: 280, label: 'Patients' },
      { id: 'web', type: 'webapp', x: 190, y: 170, label: 'Hospital apps' },
      { id: 'gw', type: 'gateway', x: 350, y: 170 },
      { id: 'idp', type: 'auth', x: 350, y: 20, label: 'Identity (SSO + MFA)' },
      { id: 'adm', type: 'service', x: 530, y: 30, label: 'Admissions' },
      { id: 'clin', type: 'service', x: 530, y: 140, label: 'Clinical records' },
      { id: 'ph', type: 'service', x: 530, y: 250, label: 'Pharmacy' },
      { id: 'st', type: 'stream', x: 720, y: 140, label: 'Patient events' },
      { id: 'cdb', type: 'db', x: 720, y: 30, label: 'Records DB (encrypted)' },
      { id: 'bill', type: 'service', x: 720, y: 280, label: 'Billing' }
    ],
    edges: [{ from: 'staff', to: 'web' }, { from: 'pat', to: 'web' }, { from: 'web', to: 'gw' }, { from: 'gw', to: 'idp' }, { from: 'gw', to: 'adm' }, { from: 'gw', to: 'clin' }, { from: 'gw', to: 'ph' },
      { from: 'clin', to: 'cdb' }, { from: 'adm', to: 'st', mode: 'async' }, { from: 'clin', to: 'st', mode: 'async' }, { from: 'st', to: 'bill', mode: 'async' }, { from: 'st', to: 'ph', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'capstone-hospital',
    title: 'Capstone: A Hospital Platform',
    summary: 'Design the core platform for a regional hospital group: event storming the patient journey, bounded contexts and a context map, a style choice, security and compliance for health data, and fitness functions that keep it all honest.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p><b>Riverside Health</b> runs four hospitals and twelve clinics. Patient information is spread across a 15-year-old patient administration system, a pharmacy package, paper charts in two hospitals and a billing vendor. The board wants one platform for admissions, clinical records, prescribing and billing over three years. Drivers: <b>patient safety</b> (the right medication for the right patient, always), <b>privacy and legal compliance</b> for health data, <b>availability</b> (wards run 24/7; downtime procedures exist but are painful) and <b>integration</b> with labs, national health systems and insurers.</p>`
      },
      {
        heading: 'From events to contexts',
        html: '<p>Step from an event-storming wall of the patient journey to bounded contexts, a context map, and the security zones around them.</p>'
      },
      {
        heading: 'Contexts and the context map',
        html: `
          <ul>
            <li><b>Admissions and Scheduling:</b> who is in which bed or appointment. Upstream of almost everything.</li>
            <li><b>Clinical Records:</b> observations, diagnoses, notes. The core domain, built in-house with the most care.</li>
            <li><b>Pharmacy and Prescribing:</b> orders, dispensing, allergy and interaction checks. Safety-critical.</li>
            <li><b>Billing:</b> charges and insurer claims. Generic: integrate the existing vendor through an anti-corruption layer.</li>
            <li><b>Laboratory:</b> external lab systems via the health-data standard (for example HL7 FHIR), behind an ACL.</li>
          </ul>
          <p>"Patient" means different things in each context: a bed occupant, a clinical subject, a billing account. Each context keeps its own model, linked by a shared patient identifier and events such as <code>PatientAdmitted</code>, <code>MedicationPrescribed</code>, <code>PatientDischarged</code>.</p>`
      },
      {
        heading: 'Style, security and compliance',
        html: `
          <ul>
            <li><b>Style:</b> service-based to begin with (chapter 5): four or five coarse services by context, events for cross-context updates, a few shared platform services. Not fine-grained microservices: the IT team is 30 people.</li>
            <li><b>Identity:</b> single sign-on with multi-factor authentication; role- and attribute-based access ("a nurse on Ward 4 can see Ward 4 patients"); emergency "break-glass" access that is allowed but always audited (chapter 8).</li>
            <li><b>Data:</b> encryption at rest and in transit, data stays in-country, minimal copies, retention rules per record type, append-only audit logs of every record viewed.</li>
            <li><b>Availability:</b> two availability zones, tested failover, and read-only downtime views of current medication lists.</li>
          </ul>`,
        tip: 'In safety-critical domains, write the "what if it is down?" procedure as part of the architecture, not as an afterthought.'
      },
      {
        heading: 'Fitness functions that matter here',
        html: `
          <ul>
            <li>No service other than Clinical Records writes to the records database (structural check).</li>
            <li>Every API that returns patient data writes an audit entry (contract test).</li>
            <li>Prescribing p99 under 500 ms including the allergy check (performance test).</li>
            <li>No patient data in logs (log scanner in CI and production).</li>
            <li>Quarterly failover drill passes within 5 minutes (operational check).</li>
          </ul>`
      }
    ],
    mistakes: [
      'One shared "Patient" model forced on every context.',
      'Fine-grained microservices for a 30-person IT team.',
      'Access control by role only, with no ward or relationship rules and no audit.',
      'Ignoring downtime procedures in a 24/7 environment.',
      'Letting lab and billing vendors\' models leak into the core.'
    ],
    recap: [
      'Event-storm the patient journey to find contexts.',
      'Each context owns its model; link with ids and events; ACLs for vendors.',
      'Service-based style fits the team; events for cross-context updates.',
      'Security: SSO, MFA, attribute-based access, break-glass with audit, in-country encrypted data.',
      'Fitness functions guard ownership, auditing, latency and privacy.'
    ],
    exercises: [
      {
        id: 'hp-design',
        kind: 'design',
        title: 'Riverside containers',
        instructions: '<p>Draw the core: <b>people</b> use the hospital <b>apps</b>, which call an <b>API gateway</b>. The gateway checks sign-in with an <b>identity provider</b> and routes to at least three <b>services</b> (Admissions, Clinical records, Pharmacy). Clinical records owns its <b>database</b>. Services publish to an <b>event stream</b> asynchronously, and Billing (another service) consumes from it asynchronously.</p>',
        palette: ['person', 'webapp', 'gateway', 'auth', 'service', 'db', 'stream', 'queue', 'external'],
        rubric: [
          { text: 'People → apps → gateway → service → database', path: ['person', 'webapp', 'gateway', 'service', 'db'], why: 'The main path.' },
          { text: 'The gateway uses an identity provider', edge: ['gateway', 'auth'], why: 'Every request is authenticated.' },
          { text: 'At least four services', has: 'service', min: 4, why: 'Admissions, Clinical records, Pharmacy and Billing.' },
          { text: 'Services publish events asynchronously', asyncEdge: ['service', 'stream'], why: 'Cross-context updates go through events.' },
          { text: 'A service consumes the stream asynchronously', asyncEdge: ['stream', 'service'], why: 'Billing listens.' },
          { text: 'People never reach services directly', noEdge: ['person', 'service'], why: 'Everything goes through the apps and the gateway.' }
        ],
        reference: ref,
        referenceNote: '<p>Pharmacy listens for admissions and clinical events (for example new allergies). Billing is a vendor behind an ACL in reality; here it is drawn as a service for simplicity.</p>',
        hint: 'Gateway in the middle; events to the right.'
      },
      {
        id: 'hp-access',
        kind: 'scenario',
        type: 'choice',
        title: 'Emergency access',
        instructions: '<p>An emergency doctor needs records of an unconscious patient from another hospital in the group. Normal rules only allow access to patients on your own ward. What should the architecture provide?</p>',
        options: [
          { text: 'Give all doctors access to all records all the time.', why: 'Far too broad for health data.' },
          { text: '"Break-glass" access: the doctor states a reason, gets temporary access, and every view is audited and reviewed afterwards.', why: 'Yes. Safety first, with accountability.' },
          { text: 'Phone the other hospital and wait for a fax.', why: 'Unsafe delays.' },
          { text: 'No access until the patient wakes up.', why: 'Patient safety comes first.' }
        ],
        answer: 1,
        hint: 'Allow, but audit.'
      }
    ],
    quiz: [
      { q: 'Why does each context keep its own "Patient" model?', options: ['Laziness', 'The word means different things in admissions, clinical care and billing', 'Databases require it', 'To duplicate data'], answer: 1, explain: 'Bounded contexts.' },
      { q: 'Why service-based rather than fine-grained microservices for Riverside?', options: ['It is newer', 'A 30-person IT team cannot run dozens of services well', 'Hospitals forbid microservices', 'It is cheaper to license'], answer: 1, explain: 'Fit the team.' },
      { q: 'Break-glass access means…', options: ['Breaking servers', 'Temporary emergency access with a stated reason and full audit', 'No passwords', 'Admin for everyone'], answer: 1, explain: 'Safety with accountability.' },
      { q: 'How should external lab systems be integrated?', options: ['Share their database', 'Through a standard interface behind an anti-corruption layer', 'Copy their code', 'By email'], answer: 1, explain: 'Keep their model out.' },
      { q: 'Which fitness function protects privacy?', options: ['A font check', 'A scanner that fails the build if patient data appears in logs', 'A colour test', 'A load test only'], answer: 1, explain: 'Automated guard rail.' }
    ],
    project: {
      id: 'hp-project',
      kind: 'decision',
      title: 'Riverside: the architecture pack',
      instructions: '<p>Write the short architecture pack for the board.</p>',
      prompts: [
        { label: 'Drivers and top quality attributes', rows: 3 },
        { label: 'Contexts and context map (relationships)', rows: 4 },
        { label: 'Style decision (ADR summary)', rows: 3 },
        { label: 'Security and compliance decisions', rows: 3 },
        { label: 'Top 3 risks from a risk storm, and fitness functions', rows: 4 }
      ],
      checklist: [
        'Drivers: patient safety, privacy and compliance, availability, integration.',
        'At least four contexts with upstream/downstream and ACL relationships.',
        'A service-based style justified by team size and the domain.',
        'SSO, MFA, attribute-based access, break-glass with audit, in-country encryption.',
        'Risks such as the legacy data migration, vendor integration and downtime, with fitness functions.'
      ],
      model: `<p><b>Drivers:</b> patient safety, privacy and compliance, 24/7 availability, integration with labs and insurers. Top attributes: safety (correctness), security, availability.</p>
        <p><b>Contexts:</b> Admissions (upstream) → Clinical Records (core) → Pharmacy (downstream, conformist to clinical events); Billing and Laboratory behind anti-corruption layers; shared patient id; events PatientAdmitted, MedicationPrescribed, PatientDischarged.</p>
        <p><b>Style:</b> service-based, one service per context plus identity and audit platforms; events for cross-context updates. Revisit if a context needs independent scaling.</p>
        <p><b>Security:</b> SSO with MFA; attribute-based access by ward and care relationship; break-glass audited; in-country encrypted storage; append-only audit of every view.</p>
        <p><b>Risks:</b> migrating 15 years of records (mitigate with incremental migration and reconciliation); vendor interfaces changing (ACL and contract tests); downtime on wards (two zones, failover drills, read-only medication views). Fitness functions: records ownership, audit-on-read, prescribing p99, no patient data in logs.</p>`,
      hint: 'Safety and privacy shape everything else.'
    }
  });
})();
