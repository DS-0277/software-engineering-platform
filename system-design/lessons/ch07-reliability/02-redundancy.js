(function () {
  var fragile = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 180, y: 160 },
      { id: 'api', type: 'service', x: 360, y: 160, label: 'API', props: { replicas: 1 } },
      { id: 'cache', type: 'cache', x: 540, y: 60 },
      { id: 'db', type: 'db', x: 540, y: 260 }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'api', to: 'db' }]
  };
  var solid = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 180, y: 160 },
      { id: 'api', type: 'service', x: 360, y: 160, label: 'API', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 540, y: 60, props: { replicas: 2 } },
      { id: 'db', type: 'db', x: 540, y: 260 },
      { id: 'rep', type: 'replica', x: 740, y: 260, label: 'Standby replica' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'api', to: 'db' }, { from: 'db', to: 'rep', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'redundancy',
    title: 'Redundancy and Single Points of Failure',
    summary: 'Removing single points of failure with spare capacity: N+1, active-passive and active-active, and failure domains from server to rack, zone and region.',
    sections: [
      {
        heading: 'Single points of failure',
        html: `
          <p>A <b>single point of failure (SPOF)</b> is any component whose failure takes the whole system down. The obvious ones are one server or one database. The sneaky ones: one load balancer, one DNS provider, one TLS certificate, one network link, one engineer who knows how to deploy, one cloud region, one config file read at startup.</p>
          <p>Removing a SPOF means <b>redundancy</b>: a second (or third) copy ready to take over, plus a way to switch to it.</p>`
      },
      {
        heading: 'Find the single points of failure',
        html: `
          <p>Click every component in the diagram below that is a single point of failure, then check your answer.</p>`
      },
      {
        heading: 'Kinds of redundancy',
        html: `
          <ul>
            <li><b>N+1 (or N+2):</b> if you need N machines for peak load, run N+1 so one can fail (or be upgraded) without overload.</li>
            <li><b>Active-passive:</b> a standby waits and takes over on failure (database primary + standby). Simple; the standby\'s capacity sits idle, and failover takes seconds to minutes.</li>
            <li><b>Active-active:</b> all copies serve traffic all the time (stateless services behind a load balancer). No idle capacity and no "switch", but shared state is harder.</li>
          </ul>
          <p>Redundancy only helps if failover <b>works</b>. A standby that is never tested is a guess.</p>`
      },
      {
        heading: 'Failure domains',
        html: `
          <p>Two copies on the same machine die together. A <b>failure domain</b> is a group of things that fail together: a server, a rack (power, top-of-rack switch), an availability zone (a building or campus), a region (a city), a cloud provider. Spread copies across domains:</p>
          <ul>
            <li>Replicas in at least <b>two or three zones</b> are the common baseline.</li>
            <li>Multiple <b>regions</b> protect against a whole region failing, at real cost (lesson 7).</li>
          </ul>
          <p>Also watch for <b>correlated failures</b>: identical servers that hit the same bug at the same time, a config pushed everywhere at once, a certificate that expires on every node together.</p>`,
        tip: 'With N+1 across 3 zones, size so that losing a whole zone still leaves enough capacity: each zone carries 50% of peak, not 33%.'
      }
    ],
    mistakes: [
      'Two replicas in the same rack or zone.',
      'Forgetting the load balancer, DNS or certificates as SPOFs.',
      'Running exactly N servers for peak, so one failure means overload.',
      'Never testing failover.'
    ],
    recap: [
      'A SPOF takes everything down when it fails.',
      'N+1 leaves room for one failure; active-passive keeps a standby; active-active uses all copies.',
      'Spread copies across failure domains: racks, zones, regions.',
      'Beware correlated failures that hit all copies at once.',
      'Untested failover is not redundancy.'
    ],
    exercises: [
      {
        id: 'spof-design',
        kind: 'design',
        title: 'Remove the single points of failure',
        instructions: '<p>Remove every single point of failure behind the load balancer: run the <b>API with at least 2 replicas</b>, the <b>cache with at least 2 replicas</b>, and give the database a <b>standby replica</b>. (Assume the load balancer is a managed, redundant service.)</p>',
        palette: ['client', 'lb', 'service', 'cache', 'db', 'replica'],
        starter: fragile,
        rubric: [
          { text: 'API has at least 2 replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Select the API and raise replicas.' },
          { text: 'Cache has at least 2 replicas', prop: { type: 'cache', key: 'replicas', min: 2 }, why: 'Select the cache and raise replicas.' },
          { text: 'The database has a replica', edge: ['db', 'replica'], why: 'Add a Replica and connect the database to it.' },
          { text: 'No single points of failure among API, cache and database', noSpof: ['service', 'cache', 'db'], why: 'Every one of these needs a spare.' }
        ],
        reference: solid,
        referenceNote: '<p>Three API instances across zones (N+1 at peak), a two-node cache, and a database with a standby replica that can be promoted.</p>',
        hint: 'Use the replicas property and add a Replica node.'
      },
      {
        id: 'spof-zone',
        kind: 'estimate',
        title: 'Survive a zone',
        instructions: '<p>Peak load needs 12 servers. You run them evenly across 3 zones and must survive losing one whole zone at peak. How many servers in total?</p>',
        answer: 18,
        tolerance: 0,
        unit: 'servers',
        steps: 'After losing one zone, 2 zones must hold 12 servers: 6 per zone. 3 zones × 6 = <b>18</b>.',
        hint: 'What must the two surviving zones carry?'
      }
    ],
    quiz: [
      { q: 'N+1 means…', options: ['One more than needed at peak, so one can fail', 'Exactly the number needed', 'One server', 'Doubling everything'], answer: 0, explain: 'Room for one failure.' },
      { q: 'Active-active means…', options: ['All copies serve traffic all the time', 'One copy waits idle', 'Nothing is copied', 'Only reads'], answer: 0, explain: 'No idle standby.' },
      { q: 'Two replicas on the same rack…', options: ['Share a failure domain and can fail together', 'Are fully redundant', 'Are faster', 'Cannot fail'], answer: 0, explain: 'Spread across racks and zones.' },
      { q: 'A correlated failure is…', options: ['Many copies failing together from a shared cause', 'A random disk failure', 'A user error', 'A DNS lookup'], answer: 0, explain: 'Same bug, same config, same expiry.' },
      { q: 'Which is a sneaky SPOF?', options: ['A single TLS certificate used everywhere', 'Three app servers', 'Two database replicas', 'A CDN with many edges'], answer: 0, explain: 'Its expiry hits everything.' }
    ],
    project: {
      id: 'spof-project',
      kind: 'decision',
      title: 'SPOF review of your own system',
      instructions: '<p>Take a system you know (or the shop from earlier chapters). List its components, including people and processes, and find every single point of failure.</p>',
      prompts: [
        { label: 'Components and their SPOF status', rows: 5 },
        { label: 'Fixes, in order of risk', rows: 4 },
        { label: 'How you will test the failovers', rows: 2 }
      ],
      checklist: [
        'Includes non-obvious SPOFs (DNS, certificates, config, a single person).',
        'Fixes spread copies across zones.',
        'Capacity planned so one failure does not overload the rest.',
        'A regular failover test.'
      ],
      model: `<ul>
        <li><b>SPOFs found:</b> one database without standby; one Redis; deploys only possible from one engineer\'s laptop; certificate renewal manual; DNS at one provider.</li>
        <li><b>Fixes:</b> managed database with standby in another zone; Redis replica; CI/CD pipeline; automatic certificate renewal with expiry alerts; secondary DNS.</li>
        <li><b>Testing:</b> quarterly failover drill of the database; monthly alert test for certificate expiry.</li>
      </ul>`,
      hint: 'People and processes can be SPOFs too.'
    }
  });
})();
