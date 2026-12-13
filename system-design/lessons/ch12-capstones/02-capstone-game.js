(function () {
  var start = {
    nodes: [
      { id: 'p', type: 'client', x: 20, y: 160, label: 'Players' },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Game API (HTTP polling)' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Game DB' }
    ],
    edges: [{ from: 'p', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'p', type: 'client', x: 20, y: 180, label: 'Players' },
      { id: 'gw', type: 'gateway', x: 170, y: 180, label: 'Login + matchmaking front door' },
      { id: 'mm', type: 'service', x: 360, y: 60, label: 'Matchmaking', props: { replicas: 3 } },
      { id: 'pool', type: 'cache', x: 560, y: 60, label: 'Waiting pools by skill + region' },
      { id: 'gs', type: 'service', x: 360, y: 300, label: 'Game session servers (UDP)', props: { replicas: 40 } },
      { id: 'lead', type: 'cache', x: 560, y: 300, label: 'Leaderboards (sorted sets)' },
      { id: 'ev', type: 'stream', x: 740, y: 180, label: 'Match results + telemetry' },
      { id: 'w', type: 'worker', x: 900, y: 180, label: 'Rating + anti-cheat', props: { replicas: 4 } },
      { id: 'db', type: 'db', x: 900, y: 320, label: 'Player profiles + history' }
    ],
    edges: [{ from: 'p', to: 'gw' }, { from: 'gw', to: 'mm' }, { from: 'mm', to: 'pool' }, { from: 'p', to: 'gs' }, { from: 'gs', to: 'lead' }, { from: 'gs', to: 'ev', mode: 'async' }, { from: 'ev', to: 'w', mode: 'async' }, { from: 'w', to: 'db' }]
  };
  var simD = {
    nodes: [
      { id: 'p', type: 'client', x: 20, y: 160, label: 'Players' },
      { id: 'lb', type: 'lb', x: 200, y: 160 },
      { id: 'mm', type: 'service', x: 380, y: 160, label: 'Matchmaking', props: { replicas: 4, cap: 200, ms: 15 } },
      { id: 'pool', type: 'cache', x: 580, y: 160, label: 'Waiting pools', props: { hitRate: 1 } }
    ],
    edges: [{ from: 'p', to: 'lb' }, { from: 'lb', to: 'mm' }, { from: 'mm', to: 'pool' }]
  };

  window.LESSONS.push({
    id: 'capstone-game',
    title: 'Capstone: A Real-Time Multiplayer Game Backend',
    summary: 'Design the backend for an online team game: matchmaking by skill and region, low-latency game sessions on dedicated servers, leaderboards, cheating and abuse, a launch-day load test and the decisions behind it.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p>A 5-versus-5 online game. Players log in, queue for a match, play a 20-minute session, and see ratings and leaderboards. 2 M concurrent players at peak across four regions. Inputs must reach the game server within ~50 ms; matchmaking should take under a minute; cheating must be detected.</p>`
      },
      {
        heading: 'Requirements and estimates',
        html: `
          <ul>
            <li>2 M concurrent players ÷ 10 per match = <b>200,000 live matches</b>.</li>
            <li>A session server runs ~50 matches → <b>4,000 game servers</b> at peak, spread across regions.</li>
            <li>Each player sends ~30 input packets/s → 60 M packets/s: handled inside session servers, never by a central API.</li>
            <li>Matchmaking requests: ~1,500/s at peak (players finishing and requeuing).</li>
          </ul>`
      },
      {
        heading: 'Design walkthrough',
        html: '<p>Step through the scene: a player joins the queue, the matchmaker forms a match, a session server is allocated near the players, the game runs, and results flow to ratings, leaderboards and anti-cheat.</p>'
      },
      {
        heading: 'Failure drill',
        html: `
          <table class="tbl">
            <tr><th>Failure</th><th>Impact</th><th>Response</th></tr>
            <tr><td>A session server crashes</td><td>10 players drop out of one match</td><td>Match marked void, no rating loss, players requeued first</td></tr>
            <tr><td>Matchmaking overloaded at launch</td><td>Long queues</td><td>Waiting room with position; widen skill bands over time</td></tr>
            <tr><td>Leaderboard cache lost</td><td>Ranks blank for minutes</td><td>Rebuild from history; show cached top 100</td></tr>
            <tr><td>DDoS on a region</td><td>Lag and disconnects</td><td>Edge protection, hidden server addresses, relay network</td></tr>
          </table>`
      },
      {
        heading: 'Decisions and evolution',
        html: `
          <ul>
            <li><b>ADR: authoritative dedicated servers</b>: the server decides what happened; clients only send inputs. Slower to build than peer-to-peer, but it stops most cheating.</li>
            <li><b>ADR: regions by latency</b>: match players within a region; cross-region only when queues are empty.</li>
            <li><b>ADR: results as events</b>: ratings, leaderboards, anti-cheat and analytics consume match results asynchronously.</li>
            <li><b>Evolve:</b> tournaments (scheduled peaks), cross-play between platforms, seasonal resets of leaderboards.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Routing game inputs through a central HTTP API.',
      'Trusting the client to report hits and scores.',
      'Matching players across continents.',
      'Writing every input to a database.'
    ],
    recap: [
      'Separate matchmaking (control plane) from game sessions (data plane).',
      'Authoritative session servers near players, scaled by matches.',
      'Leaderboards in sorted in-memory structures, rebuilt from history.',
      'Results as events for ratings, anti-cheat and analytics.',
      'Launch-day plans: waiting rooms, widening skill bands.'
    ],
    exercises: [
      {
        id: 'game-design',
        kind: 'design',
        title: 'Design the game backend',
        instructions: '<p>Replace HTTP polling: a <b>gateway</b> for login and matchmaking; a <b>matchmaking service</b> with waiting pools in a <b>cache</b>; many <b>session servers</b> that players connect to directly; results published <b>asynchronously</b> to a <b>stream</b> read by <b>workers</b> that update profiles in the <b>database</b>.</p>',
        palette: ['client', 'gateway', 'lb', 'service', 'cache', 'db', 'stream', 'queue', 'worker'],
        starter: start,
        rubric: [
          { text: 'Players go through a gateway to matchmaking', path: ['client', 'gateway', 'service'], why: 'Control plane.' },
          { text: 'At least two services (matchmaking and sessions)', has: 'service', min: 2, why: 'Separate control and data planes.' },
          { text: 'In-memory pools or leaderboards', edge: ['service', 'cache'], why: 'Fast, rebuildable state.' },
          { text: 'Results published asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Ratings and anti-cheat off the game loop.' },
          { text: 'Workers update the database', path: [['stream', 'queue'], 'worker', 'db'], why: 'Durable profiles and history.' }
        ],
        reference: ref,
        referenceNote: '<p>Matchmaking is a small control plane; session servers are the data plane, allocated per match in the players\' region. Everything that is not the game loop happens asynchronously from match events.</p>',
        hint: 'Control plane, data plane, events.'
      },
      {
        id: 'game-sim',
        kind: 'sim',
        title: 'Launch-day matchmaking',
        instructions: '<p>At launch, <b>1,500 matchmaking requests/s</b> arrive. Each matchmaking instance handles about 200 req/s. How many instances keep p99 under 150 ms and errors under 0.5%?</p>',
        design: simD,
        controls: [
          { node: 'mm', prop: 'replicas', label: 'Matchmaking instances', min: 2, max: 20, step: 1, start: 4 }
        ],
        load: { rps: 1500, seconds: 15, seed: 33 },
        targets: { p99Max: 150, errorMax: 0.005 },
        solution: [11],
        explain: '11 instances give 2,200 req/s of capacity for 1,500 (about 68% busy). With 8 you would run at 94% and queues would spike p99.',
        hint: '1,500 ÷ 200 ÷ 0.7.'
      },
      {
        id: 'game-cheat',
        kind: 'scenario',
        type: 'sort',
        title: 'Where does each anti-cheat check belong?',
        instructions: '<p>Sort each check.</p>',
        buckets: ['In the session server (real time)', 'Asynchronous analysis'],
        items: [
          { text: 'Reject moving faster than the maximum speed', bucket: 'In the session server (real time)', why: 'The authoritative server validates every input.' },
          { text: 'Detect aim that is statistically too perfect over 50 matches', bucket: 'Asynchronous analysis', why: 'Needs history.' },
          { text: 'Ignore "I hit him" claims from the client', bucket: 'In the session server (real time)', why: 'The server computes hits.' },
          { text: 'Find groups of accounts boosting each other\'s rating', bucket: 'Asynchronous analysis', why: 'Graph analysis over many results.' }
        ],
        hint: 'Single input or patterns over time?'
      }
    ],
    quiz: [
      { q: 'Game inputs should travel…', options: ['Directly to a session server near the player', 'Through a central HTTP API', 'Into the database', 'Over email'], answer: 0, explain: 'Latency matters.' },
      { q: 'An authoritative server means…', options: ['The server decides outcomes; clients send inputs', 'Clients report their own scores', 'No server exists', 'Only admins play'], answer: 0, explain: 'Stops most cheating.' },
      { q: 'Matchmaking pools are kept…', options: ['In memory, by skill and region', 'In object storage', 'On the client', 'In logs'], answer: 0, explain: 'Fast and rebuildable.' },
      { q: 'If a session server crashes mid-match…', options: ['Void the match and requeue players first', 'Ban the players', 'Restore from yesterday', 'Ignore it'], answer: 0, explain: 'Fair recovery.' },
      { q: 'Ratings are updated…', options: ['Asynchronously from match result events', 'Every input packet', 'Once a year', 'By players'], answer: 0, explain: 'Off the game loop.' }
    ],
    project: {
      id: 'game-project',
      kind: 'decision',
      title: 'Evolve it: a world championship weekend',
      instructions: '<p>A tournament brings 4× normal players for one weekend and 10 M viewers watching live. Plan capacity, matchmaking and spectating.</p>',
      prompts: [
        { label: 'Capacity plan', rows: 3 },
        { label: 'Matchmaking changes', rows: 3 },
        { label: 'Spectating design', rows: 3 }
      ],
      checklist: [
        'Pre-scaled session servers per region (with spare).',
        'Waiting room and priority for tournament players.',
        'Spectating via a delayed broadcast/CDN stream, not session servers.'
      ],
      model: '<ul><li><b>Capacity:</b> 16,000 session servers reserved ahead (4×), plus 20% spare, load-tested the week before.</li><li><b>Matchmaking:</b> waiting room with positions; separate pools for tournament matches; wider skill bands after 2 minutes.</li><li><b>Spectating:</b> session servers emit a delayed state stream to a broadcast service that encodes video for a CDN; viewers never touch game servers.</li></ul>',
      hint: 'Players and viewers need different paths.'
    }
  });
})();
