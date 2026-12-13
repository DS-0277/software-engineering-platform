(function () {
  var flat = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 160 },
      { id: 'web', type: 'webapp', x: 250, y: 160, label: 'Web app' },
      { id: 'ord', type: 'service', x: 480, y: 60, label: 'Orders' },
      { id: 'db', type: 'db', x: 700, y: 160, label: 'Customer DB' }
    ],
    edges: [{ from: 'users', to: 'web' }, { from: 'users', to: 'db' }, { from: 'web', to: 'db' }, { from: 'web', to: 'ord' }, { from: 'ord', to: 'db' }]
  };
  var segmented = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 160 },
      { id: 'gw', type: 'gateway', x: 230, y: 160, label: 'API gateway' },
      { id: 'web', type: 'webapp', x: 230, y: 30, label: 'Web app' },
      { id: 'ord', type: 'service', x: 470, y: 160, label: 'Orders' },
      { id: 'db', type: 'db', x: 700, y: 160, label: 'Customer DB' }
    ],
    edges: [{ from: 'users', to: 'web' }, { from: 'users', to: 'gw' }, { from: 'gw', to: 'ord' }, { from: 'ord', to: 'db' }]
  };
  window.LESSONS.push({
    id: 'zero-trust',
    title: 'Zero Trust and Network Segmentation',
    summary: 'The old model trusted everything inside the network wall. Zero trust assumes an attacker is already inside: every call is authenticated and authorized, networks are split into small zones, and each part gets only the access it needs.',
    sections: [
      {
        heading: 'The castle and its moat',
        html: `
          <p>The <b>perimeter model</b> puts a strong firewall around the data centre and trusts everything inside. It fails in a predictable way: one phished laptop or one vulnerable web server, and the attacker is <b>inside the castle</b>, free to reach every database and admin panel. Moving sideways like this is called <b>lateral movement</b>, and it turns small breaches into big ones.</p>`
      },
      {
        heading: 'Never trust, always verify',
        html: `
          <p><b>Zero trust</b> drops the idea of a trusted inside:</p>
          <ul>
            <li><b>Authenticate every call</b>, including service to service (mTLS identities, short-lived tokens).</li>
            <li><b>Authorize every call</b> by policy: "Orders may call the Customer DB; the web app may not".</li>
            <li><b>Segment</b> the network into small zones (public edge, application, data) with default-deny rules between them.</li>
            <li><b>Least privilege</b>: each service, person and pipeline gets only the permissions its job needs, and admin access is temporary and logged.</li>
          </ul>`
      },
      {
        heading: 'An attacker gets in',
        html: '<p>Step through the same break-in twice: once in a flat network that trusts its inside, once in a segmented, zero-trust one.</p>'
      },
      {
        heading: 'Designing the zones',
        html: `
          <ul>
            <li><b>Public subnet:</b> only load balancers, gateways and CDNs face the internet.</li>
            <li><b>Private application subnets:</b> services, reachable only from the gateway and each other, per policy.</li>
            <li><b>Data subnets:</b> databases reachable only from the services that own them. No public addresses, ever.</li>
            <li><b>Admin access</b> through an identity-aware proxy or bastion with MFA, not open SSH ports.</li>
          </ul>`,
        tip: 'Measure blast radius: for each component, ask "if this is compromised, what else can it reach?". Zero trust is about making that answer small.'
      }
    ],
    mistakes: [
      'Trusting any request that comes from the internal network.',
      'Databases with public IP addresses "just for debugging".',
      'One shared, powerful database user for every service.',
      'Permanent admin rights for many engineers.',
      'Allow-all rules between subnets.'
    ],
    recap: [
      'The perimeter model trusts the inside; one breach exposes everything.',
      'Zero trust: authenticate and authorize every call, wherever it comes from.',
      'Segment into public, application and data zones with default-deny rules.',
      'Least privilege for services, people and pipelines.',
      'Design for a small blast radius.'
    ],
    exercises: [
      {
        id: 'zt-design',
        kind: 'design',
        title: 'Segment a system',
        instructions: `<p>Users can reach the Customer DB directly, and the web app also talks straight to it. Fix the design: users reach the <b>web app</b> and an <b>API gateway</b>; the gateway calls <b>Orders</b>; only Orders talks to the database.</p>`,
        palette: ['client', 'gateway', 'webapp', 'service', 'db', 'auth'],
        starter: flat,
        rubric: [
          { text: 'Users never reach the database', noEdge: ['client', 'db'], why: 'Remove the arrow from Users to the database.' },
          { text: 'The web app does not reach the database', noEdge: ['webapp', 'db'], why: 'The web app only renders pages; remove its database arrow.' },
          { text: 'There is an API gateway at the edge', has: 'gateway', why: 'Add an API gateway.' },
          { text: 'API calls go users → gateway → service → database', path: ['client', 'gateway', 'service', 'db'], why: 'Connect Users → gateway → Orders → database.' },
          { text: 'The gateway does not reach the database', noEdge: ['gateway', 'db'], why: 'Only Orders should reach its data.' }
        ],
        reference: segmented,
        referenceNote: '<p>Three zones: the edge (web app, gateway), the application (Orders) and the data (Customer DB). If the web app is compromised, it can no longer reach customer data at all.</p>',
        hint: 'Delete the arrows into the database except from Orders, then add a gateway between Users and Orders.'
      },
      {
        id: 'zt-blast',
        kind: 'scenario',
        type: 'choice',
        title: 'Shrink the blast radius',
        instructions: '<p>Every service uses the same database user, which can read and write every table, including payment tokens. An image-resizing service only needs to write image records. What change most reduces the damage if the image service is compromised?</p>',
        options: [
          { text: 'Rotate the shared password every month.', why: 'Still one powerful credential.' },
          { text: 'Give each service its own credentials with only the permissions it needs (images: write to the images table only).', why: 'Yes. Least privilege limits what a compromise can reach.' },
          { text: 'Move the image service to a bigger server.', why: 'Unrelated to access.' },
          { text: 'Add more logging to the image service.', why: 'Helps detection, not containment.' }
        ],
        answer: 1,
        hint: 'What could the attacker reach afterwards?'
      }
    ],
    quiz: [
      { q: 'What is lateral movement?', options: ['Scaling sideways', 'An attacker moving from a breached part to others inside the network', 'Load balancing', 'A deployment strategy'], answer: 1, explain: 'The perimeter model\'s weakness.' },
      { q: 'Zero trust means…', options: ['Trust no employees', 'Authenticate and authorize every call, wherever it comes from', 'No firewalls', 'No passwords'], answer: 1, explain: 'No trusted inside.' },
      { q: 'Where should databases live?', options: ['Public subnet', 'Private data subnet, reachable only by owning services', 'On laptops', 'Anywhere'], answer: 1, explain: 'No public addresses.' },
      { q: 'Least privilege means…', options: ['Lowest salary', 'Each identity gets only the permissions its job needs', 'No admins', 'One shared account'], answer: 1, explain: 'Small blast radius.' },
      { q: 'A good way to give engineers production access is…', options: ['Open SSH to the internet', 'Temporary, logged access through an identity-aware proxy with MFA', 'Shared root password', 'Permanent admin for all'], answer: 1, explain: 'Just-in-time, audited.' }
    ],
    project: {
      id: 'zt-project',
      kind: 'decision',
      title: 'Zero-trust plan for a flat network',
      instructions: `<p>A company runs 20 services and 6 databases in one flat network. Any server can reach any other. Engineers SSH into production with shared keys. Write a plan to move to zero trust over six months.</p>`,
      prompts: [
        { label: 'Zones and the rules between them', rows: 3 },
        { label: 'Service identity and per-call authorization', rows: 3 },
        { label: 'People access, and the order of the steps', rows: 4 }
      ],
      checklist: [
        'Public, application and data zones with default-deny rules; databases only from owning services.',
        'mTLS service identities (for example via a mesh) and policies of who may call whom.',
        'Per-service database credentials with least privilege.',
        'Shared SSH keys replaced by MFA, identity-aware proxy access that is temporary and logged.',
        'A safe order: observe traffic first, then enforce zone by zone.'
      ],
      model: `<p><b>Zones:</b> edge (load balancers, gateway), app, data. Default deny; allow only observed, needed flows.</p>
        <p><b>Identity:</b> roll out a mesh with permissive mTLS, map the real call graph, then enforce "who may call whom". Per-service database users with only their tables.</p>
        <p><b>People:</b> remove shared SSH keys; access through an identity-aware proxy with MFA, approved for a few hours, all sessions recorded.</p>
        <p><b>Order:</b> month 1-2 observe and map flows; 3 data zone and DB credentials; 4 people access; 5-6 enforce mTLS policies service by service.</p>`,
      hint: 'Observe before you block, or you will break production.'
    }
  });
})();
