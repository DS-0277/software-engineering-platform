(function () {
  var start = {
    nodes: [
      { id: 'dev', type: 'client', x: 20, y: 160, label: 'Devices' },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Telemetry API' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Readings table' }
    ],
    edges: [{ from: 'dev', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'dev', type: 'client', x: 20, y: 180, label: 'Devices (MQTT)' },
      { id: 'gw', type: 'gateway', x: 170, y: 180, label: 'Device gateway (auth, certs)' },
      { id: 'ing', type: 'service', x: 340, y: 180, label: 'Ingest', props: { replicas: 8 } },
      { id: 's', type: 'stream', x: 520, y: 180, label: 'Telemetry stream' },
      { id: 'rules', type: 'worker', x: 700, y: 60, label: 'Rules + alerts', props: { replicas: 4 } },
      { id: 'tsdb', type: 'worker', x: 700, y: 180, label: 'Time-series writer', props: { replicas: 4 } },
      { id: 'lake', type: 'objectstore', x: 700, y: 300, label: 'Raw archive' },
      { id: 'shadow', type: 'db', x: 340, y: 320, label: 'Device registry + shadows' },
      { id: 'cmd', type: 'service', x: 170, y: 320, label: 'Command service', props: { replicas: 2 } }
    ],
    edges: [{ from: 'dev', to: 'gw' }, { from: 'gw', to: 'ing' }, { from: 'ing', to: 's' }, { from: 's', to: 'rules', mode: 'async' }, { from: 's', to: 'tsdb', mode: 'async' }, { from: 's', to: 'lake', mode: 'async' }, { from: 'cmd', to: 'shadow' }, { from: 'cmd', to: 'gw' }]
  };
  var simD = {
    nodes: [
      { id: 'dev', type: 'client', x: 20, y: 160, label: 'Devices' },
      { id: 'lb', type: 'lb', x: 200, y: 160 },
      { id: 'ing', type: 'service', x: 380, y: 160, label: 'Ingest', props: { replicas: 4, cap: 500, ms: 6 } },
      { id: 's', type: 'stream', x: 580, y: 160, label: 'Telemetry stream' },
      { id: 'w', type: 'worker', x: 760, y: 160, label: 'Rules', props: { replicas: 2 } }
    ],
    edges: [{ from: 'dev', to: 'lb' }, { from: 'lb', to: 'ing' }, { from: 'ing', to: 's' }, { from: 's', to: 'w', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'capstone-iot',
    title: 'Capstone: An IoT Telemetry Platform',
    summary: 'Design a platform for millions of connected devices: secure device identity, a firehose of readings through a stream, rules and alerts in near real time, long-term storage, and commands sent back to devices that may be offline. (Hardware and device software belong to the Robotics, Drones, IoT and Autonomous Systems shelf.)',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p>A company sells smart building sensors: temperature, air quality, door states. 5 M devices report every 30 seconds; customers see dashboards, get alerts within 10 seconds of a threshold being crossed, and can send commands (change a setpoint, update firmware). Devices are on flaky networks and may be offline for hours.</p>`
      },
      {
        heading: 'Requirements and estimates',
        html: `
          <ul>
            <li>5 M devices ÷ 30 s ≈ <b>170,000 messages/s</b>, more after a power cut when every device reconnects at once.</li>
            <li>Each message ~200 bytes → 34 MB/s ≈ <b>3 TB/day</b> raw.</li>
            <li>Alert rules: thousands of customers × dozens of rules, evaluated on the stream.</li>
            <li>Commands: rare, but must be delivered eventually, in order, exactly once in effect.</li>
          </ul>`
      },
      {
        heading: 'Design walkthrough',
        html: '<p>Step through: devices connect with certificates, readings flow into a stream, rules raise an alert, data lands in storage tiers, and a command waits in a device shadow until the device comes back online.</p>'
      },
      {
        heading: 'Failure drill',
        html: `
          <table class="tbl">
            <tr><th>Failure</th><th>Impact</th><th>Response</th></tr>
            <tr><td>Power returns to a city: 500k devices reconnect at once</td><td>Connection storm</td><td>Devices back off with jitter; gateway rate-limits connections</td></tr>
            <tr><td>Rules workers lag</td><td>Late alerts</td><td>Consumer lag alert; scale workers; priority topic for safety alerts</td></tr>
            <tr><td>Time-series store down</td><td>Dashboards stale</td><td>Stream retains data; writers catch up</td></tr>
            <tr><td>A device certificate leaks</td><td>Fake readings</td><td>Revoke the certificate; per-device identity limits blast radius</td></tr>
          </table>`
      },
      {
        heading: 'Decisions and evolution',
        html: `
          <ul>
            <li><b>ADR: a persistent publish/subscribe protocol</b> for devices (lightweight, works on flaky links) through a device gateway.</li>
            <li><b>ADR: stream first</b>: every consumer (rules, storage, archive) reads the same stream; nothing writes directly to a database from devices.</li>
            <li><b>ADR: device shadows</b>: desired and reported state per device; commands set the desired state and the device reconciles when online.</li>
            <li><b>Evolve:</b> edge computing in buildings (local rules when the internet is down), per-customer data residency, firmware rollouts as canaries.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Devices writing straight into a database.',
      'Shared credentials for all devices.',
      'Commands that assume the device is online.',
      'No plan for reconnect storms.'
    ],
    recap: [
      'Device gateway with per-device certificates.',
      'Ingest into a partitioned stream; many consumers.',
      'Rules on the stream for fast alerts; storage tiers for history.',
      'Device shadows for commands to offline devices.',
      'Backoff with jitter for reconnect storms.'
    ],
    exercises: [
      {
        id: 'iot-design',
        kind: 'design',
        title: 'Design the telemetry platform',
        instructions: '<p>Replace the direct database writes: devices connect through a <b>gateway</b> to an <b>ingest</b> service that appends to a <b>stream</b>; <b>workers</b> read the stream <b>asynchronously</b> for rules and storage; raw data is archived in <b>object storage</b>; a <b>command service</b> keeps device shadows in a <b>database</b>.</p>',
        palette: ['client', 'gateway', 'lb', 'service', 'stream', 'queue', 'worker', 'db', 'objectstore', 'cache'],
        starter: start,
        rubric: [
          { text: 'Devices → gateway → ingest → stream', path: ['client', 'gateway', 'service', 'stream'], why: 'Buffer the firehose.' },
          { text: 'Workers consume the stream asynchronously', asyncEdge: ['stream', 'worker'], why: 'Rules and storage writers.' },
          { text: 'Raw data archived in object storage', edge: ['stream', 'objectstore'], why: 'Cheap long-term history.' },
          { text: 'Devices never write to a database directly', noPath: ['client', 'db'], why: 'Use the stream.' },
          { text: 'At least two services (ingest and commands)', has: 'service', min: 2, why: 'Commands are a separate path.' }
        ],
        reference: ref,
        referenceNote: '<p>Everything devices send goes through the gateway and the stream. Rules, time-series writers and the archive are independent consumers. Commands update a device shadow and are delivered when the device connects.</p>',
        hint: 'Stream in the middle; commands on their own path.'
      },
      {
        id: 'iot-sim',
        kind: 'sim',
        title: 'Size ingest for the reconnect storm',
        instructions: '<p>After a power cut, <b>4,000 batches/s</b> arrive (each batch holds many readings). Each ingest instance handles about 500 batches/s. Keep p99 under 100 ms and errors under 0.5% with a bill under $1,200/month.</p>',
        design: simD,
        controls: [
          { node: 'ing', prop: 'replicas', label: 'Ingest instances', min: 2, max: 16, step: 1, start: 4 }
        ],
        load: { rps: 4000, seconds: 15, seed: 64 },
        targets: { p99Max: 100, errorMax: 0.005, costMax: 1200 },
        solution: [12],
        explain: '12 instances give 6,000 batches/s for 4,000 (67% busy) at about $1,125/month. Devices backing off with jitter keep the storm near this level instead of a single spike.',
        hint: '4,000 ÷ 500 ÷ 0.7.'
      },
      {
        id: 'iot-adr',
        kind: 'decision',
        title: 'ADR: commands to offline devices',
        instructions: '<p>Write the decision record for how commands reach devices that may be offline for hours.</p>',
        prompts: [
          { label: 'Context', rows: 2 },
          { label: 'Options', rows: 3 },
          { label: 'Decision and consequences', rows: 3 }
        ],
        checklist: [
          'Context: devices offline, commands must apply once.',
          'Options: direct call with retries, queue per device, desired-state shadow.',
          'Decision explains reconciliation, ordering and expiry.'
        ],
        model: '<p><b>Decision:</b> device shadows. A command sets <i>desired</i> state with a version; the device reports its state when it connects and reconciles. Idempotent by version, naturally ordered, and expired commands are dropped. <b>Consequence:</b> commands are eventually applied, so the UI shows "pending" until reported state matches.</p>',
        hint: 'State, not messages.'
      }
    ],
    quiz: [
      { q: 'Devices should send telemetry…', options: ['Through a gateway into a stream', 'Straight into the database', 'By email', 'Only when asked'], answer: 0, explain: 'Buffer and fan out.' },
      { q: 'Each device should authenticate with…', options: ['Its own certificate or key', 'A shared password', 'No credentials', 'The customer\'s login'], answer: 0, explain: 'Limits blast radius.' },
      { q: 'A device shadow stores…', options: ['Desired and reported state', 'Only alerts', 'Video', 'Logs'], answer: 0, explain: 'Commands reconcile on connect.' },
      { q: 'A reconnect storm is softened by…', options: ['Backoff with jitter and connection rate limits', 'Bigger databases', 'Shorter timeouts', 'Disabling TLS'], answer: 0, explain: 'Spread reconnects in time.' },
      { q: 'Fast alerts are evaluated…', options: ['On the stream as data arrives', 'In nightly batch jobs', 'In the dashboard', 'On the device only'], answer: 0, explain: 'Seconds, not hours.' }
    ],
    project: {
      id: 'iot-project',
      kind: 'decision',
      title: 'Evolve it: keep buildings safe offline',
      instructions: '<p>A hospital customer requires safety alerts to work even when the building loses its internet connection. How does the design change?</p>',
      prompts: [
        { label: 'Edge component', rows: 3 },
        { label: 'Sync with the cloud', rows: 3 },
        { label: 'Risks', rows: 3 }
      ],
      checklist: [
        'Local edge hub evaluating safety rules.',
        'Store-and-forward buffering and later sync.',
        'Rule deployment and versioning to the edge; monitoring edge health.'
      ],
      model: '<ul><li><b>Edge:</b> a hub per building runs the safety rules locally and triggers on-site alarms.</li><li><b>Sync:</b> the hub buffers readings and forwards them when online; rules are versioned and pushed from the cloud.</li><li><b>Risks:</b> hub failure (pair of hubs), rule drift (version reporting), clock skew (hub timestamps).</li></ul>',
      hint: 'Move the critical loop closer to the devices.'
    }
  });
})();
