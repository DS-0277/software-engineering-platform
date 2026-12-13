(function () {
  var start = {
    nodes: [
      { id: 'drivers', type: 'client', x: 20, y: 80, label: 'Driver apps' },
      { id: 'riders', type: 'client', x: 20, y: 260, label: 'Rider apps' },
      { id: 'api', type: 'service', x: 260, y: 170, label: 'Ride API' },
      { id: 'db', type: 'db', x: 520, y: 170, label: 'Trips + driver locations' }
    ],
    edges: [{ from: 'drivers', to: 'api' }, { from: 'riders', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'drivers', type: 'client', x: 20, y: 70, label: 'Driver apps' },
      { id: 'gw', type: 'gateway', x: 190, y: 170 },
      { id: 'loc', type: 'service', x: 370, y: 70, label: 'Location service', props: { replicas: 6 } },
      { id: 'geo', type: 'cache', x: 560, y: 70, label: 'Live geo index (cells → drivers)' },
      { id: 'riders', type: 'client', x: 20, y: 270, label: 'Rider apps' },
      { id: 'match', type: 'service', x: 370, y: 270, label: 'Matching service', props: { replicas: 3 } },
      { id: 'trips', type: 'db', x: 560, y: 270, label: 'Trips (sharded by city)' },
      { id: 'stream', type: 'stream', x: 560, y: 380, label: 'Location history' }
    ],
    edges: [{ from: 'drivers', to: 'gw' }, { from: 'riders', to: 'gw' }, { from: 'gw', to: 'loc' }, { from: 'gw', to: 'match' }, { from: 'loc', to: 'geo' }, { from: 'match', to: 'geo' }, { from: 'match', to: 'trips' }, { from: 'loc', to: 'stream', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'ride-sharing',
    title: 'Case Study: Ride Sharing and Proximity',
    summary: 'Design the core of a ride-hailing app: a firehose of driver location updates, a live geospatial index split into cells, matching riders to nearby drivers, and trip state that must never be lost.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> drivers share their location while online; a rider requests a ride and is matched to a nearby available driver; both see each other moving on the map; the trip is tracked to the end and paid.</p>
          <p><b>Non-functional:</b> matching within a few seconds; location on the map no more than a few seconds old; one driver is never given two riders; trip records are durable. Cities are mostly independent of each other.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>1 million drivers online at peak, each sending a location every 4 seconds → <b>250,000 location writes/s</b>.</li>
            <li>Each update ≈ 100 bytes → 25 MB/s: tiny in bytes, huge in operations.</li>
            <li>Ride requests: maybe 2,000/s at peak, each needing a "drivers near this point" search.</li>
          </ul>
          <p>The location stream is the hard part. Writing 250,000 rows a second into a durable database, only to overwrite them 4 seconds later, wastes it. Keep <i>current</i> locations in memory; send history to a stream.</p>`
      },
      {
        heading: 'Finding nearby drivers',
        html: `
          <p>"Which drivers are within 2 km?" cannot scan a million drivers. Split the map into <b>cells</b> (a grid, geohash prefixes, or a hexagonal cell system) and keep an in-memory index <i>cell → drivers in it</i>. A search looks at the rider's cell and its neighbours, then ranks the few dozen candidates by estimated time to pick-up.</p>
          <p>Cells are also the natural <b>shard key</b>: a city, or a group of cells, belongs to one partition of the location service, so most updates and searches stay on one machine. Dense downtown cells are split finer than quiet suburbs. Step through the city scene below.</p>`
      },
      {
        heading: 'Matching and trip state',
        html: `
          <ul>
            <li>The matching service offers the ride to the best driver with a <b>short lease</b> (say 15 seconds). The driver's state changes from <i>available</i> to <i>offered</i> with a conditional write, so two riders can never claim the same driver.</li>
            <li>If the driver declines or the lease expires, offer the next one.</li>
            <li>Trip records (requested → matched → picked up → completed → paid) live in a durable, replicated database, sharded by city. Every transition is an event for pricing, receipts and analytics.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Location node fails</b>: its in-memory cells are rebuilt within seconds, because every driver re-sends a location every 4 seconds. Losing current locations is cheap; losing trips is not.</li>
            <li><b>Hot cells</b> (stadium after a concert): split cells dynamically; batch updates.</li>
            <li><b>At 10x</b>: more partitions per city; drivers send updates less often when parked; push map updates to riders over a persistent connection only for the trip they are in.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Writing every location update into the main database.',
      'Scanning all drivers to find nearby ones.',
      'Matching without an atomic claim on the driver.',
      'Treating cheap, rebuildable state (current location) like precious state (trips).'
    ],
    recap: [
      'Location updates are a firehose: keep the current position in memory.',
      'Split the map into cells; index cell → drivers; search neighbouring cells.',
      'Partition by city or cell groups.',
      'Claim a driver with a conditional write and a short lease.',
      'Trips are durable, replicated and evented.'
    ],
    exercises: [
      {
        id: 'ride-design',
        kind: 'design',
        title: 'Design the proximity core',
        instructions: '<p>Split the starter: a <b>location service</b> writes current positions into an in-memory <b>geo index</b> (a cache), a separate <b>matching service</b> reads that index and writes trips to the <b>database</b>, and location history goes <b>asynchronously</b> to a <b>stream</b>.</p>',
        palette: ['client', 'gateway', 'lb', 'service', 'cache', 'db', 'stream', 'queue', 'worker'],
        starter: start,
        rubric: [
          { text: 'At least two services', has: 'service', min: 2, why: 'Separate location updates from matching.' },
          { text: 'Locations go into an in-memory index', edge: ['service', 'cache'], why: 'Keep current positions in memory.' },
          { text: 'Trips are stored in a database', edge: ['service', 'db'], why: 'Trips must be durable.' },
          { text: 'History goes asynchronously to a stream', asyncEdge: ['service', ['stream', 'queue']], why: 'Do not slow updates with history writes.' }
        ],
        reference: ref,
        referenceNote: '<p>The location service keeps current positions in an in-memory cell index and streams history. Matching reads the index, claims a driver and writes the trip to a city-sharded database.</p>',
        hint: 'Two services, one in-memory index, one durable database, one stream.'
      },
      {
        id: 'ride-est',
        kind: 'estimate',
        title: 'Location writes per second',
        instructions: '<p>A city has 60,000 drivers online at peak, each sending a location every 3 seconds. How many location updates per second?</p>',
        answer: 20000,
        tolerance: 0.05,
        unit: 'updates/s',
        steps: '60,000 ÷ 3 = <b>20,000 updates/s</b> for one city.',
        hint: 'Drivers ÷ interval.'
      },
      {
        id: 'ride-claim',
        kind: 'scenario',
        type: 'choice',
        title: 'Two riders, one driver',
        instructions: '<p>Two matching servers pick the same nearby driver for two riders at the same moment. What prevents a double booking?</p>',
        options: [
          { text: 'A conditional write: set the driver to "offered" only if they are still "available".', why: 'Yes. Only one write succeeds; the other match picks the next driver.' },
          { text: 'Checking the geo index twice.', why: 'Both checks can pass before either writes.' },
          { text: 'Asking the driver to reject one.', why: 'Confusing and slow.' },
          { text: 'A bigger cell size.', why: 'Unrelated to the race.' }
        ],
        answer: 0,
        hint: 'Compare-and-set.'
      }
    ],
    quiz: [
      { q: 'Current driver locations are best kept…', options: ['In memory, rebuilt from fresh updates if lost', 'In the trip database', 'In object storage', 'Only on phones'], answer: 0, explain: 'They are overwritten every few seconds.' },
      { q: 'A nearby-driver search uses…', options: ['The rider\'s cell and its neighbours', 'A full scan', 'Driver names', 'Random sampling'], answer: 0, explain: 'Cells bound the search.' },
      { q: 'A natural shard key for ride sharing is…', options: ['City or cell group', 'Driver name', 'Trip price', 'Time of day'], answer: 0, explain: 'Cities are independent.' },
      { q: 'A short lease on a ride offer…', options: ['Frees the driver if they do not answer', 'Makes rides longer', 'Prevents payments', 'Avoids caching'], answer: 0, explain: 'Then offer the next driver.' },
      { q: 'Losing a location node is cheap because…', options: ['Drivers re-send locations every few seconds', 'Locations are never used', 'Trips are in memory', 'Riders cache them'], answer: 0, explain: 'State rebuilds itself.' }
    ],
    project: {
      id: 'ride-project',
      kind: 'decision',
      title: 'Add scheduled rides and pooling',
      instructions: '<p>Product wants rides booked a day ahead, and shared rides where two riders going the same way share a car. What changes in the design?</p>',
      prompts: [
        { label: 'Scheduled rides', rows: 3 },
        { label: 'Pooling', rows: 3 },
        { label: 'Data and failure concerns', rows: 3 }
      ],
      checklist: [
        'Scheduled rides stored durably and triggered by a scheduler before pick-up.',
        'Pooling matches on route, not only position.',
        'Driver claim logic handles multiple riders.',
        'Failure behaviour for a missed scheduled match.'
      ],
      model: `<ul>
        <li><b>Scheduled:</b> store the booking in the trips database; a scheduler wakes 15 minutes before and runs normal matching with a wider radius; alert operations if no driver after 5 minutes.</li>
        <li><b>Pooling:</b> candidates are drivers already on a trip whose route passes near both pick-up and drop-off; the claim becomes "seat available" with a capacity counter, still a conditional write.</li>
        <li><b>Failure:</b> both features read from the same live index; trips remain the durable source of truth and every change is an event.</li>
      </ul>`,
      hint: 'What new state appears, and who owns it?'
    }
  });
})();
