(function () {
  window.LESSONS.push({
    id: 'geography',
    title: 'Latency and Geography',
    summary: 'The speed of light sets a floor on every round trip. Regions, edge compute, and why "move it closer to the user" is often the only fix that works.',
    sections: [
      {
        heading: 'The speed of light is slow',
        html: `
          <p>Light in optical fibre travels at about <b>200,000 km per second</b>, two-thirds of its speed in a vacuum. That sounds fast until you do the arithmetic: London to Sydney is about 17,000 km in a straight line, and real cables are longer. One way takes at least 85 ms; a round trip at least 170 ms, and in practice more like 250 ms.</p>
          <p>No amount of server tuning can beat that. A request that needs three round trips to Sydney costs most of a second before your code even runs.</p>`
      },
      {
        heading: 'Pick two places',
        html: `<p>Choose where the user is and where the server is. The tool estimates the round-trip time and what a first request (TCP + TLS + request) and a page with several sequential calls would cost.</p>`
      },
      {
        heading: 'Regions and edges',
        html: `
          <p>Cloud providers group data centres into <b>regions</b> (for example, Frankfurt, Virginia, Singapore), each with several separate <b>availability zones</b>. Choosing regions is a system design decision:</p>
          <ul>
            <li><b>One region</b> near most users: simplest; far-away users pay the distance.</li>
            <li><b>Edges + one region:</b> a CDN serves static content and terminates connections near users; dynamic calls still travel to the region over warm connections.</li>
            <li><b>Several regions:</b> each serves nearby users. Reads become local, but data must be copied between regions, and writes need a rule (Chapter 5 and Chapter 7).</li>
          </ul>
          <p><b>Edge compute</b> runs small pieces of code in CDN locations: redirects, A/B test assignment, personalising a cached page, checking a token. It removes round trips for logic that needs no central data.</p>`
      },
      {
        heading: 'What cannot move closer',
        html: `
          <p>Moving code is easy; moving data is hard. A request that must read the one true account balance has to reach wherever that balance lives. Designs therefore split data by how it is used:</p>
          <ul>
            <li>Data that is read a lot and can be slightly stale (catalogues, profiles, feeds): copy it to every region.</li>
            <li>Data that belongs to one user: keep it in that user\'s home region.</li>
            <li>Data that must be globally consistent (a seat, a unique username): one place decides, and some users pay the distance for that one operation.</li>
          </ul>`,
        tip: 'Estimate latency as round trips × distance before choosing an architecture. It is the cheapest calculation in system design and often the most decisive.'
      }
    ],
    mistakes: [
      'Expecting server tuning to fix latency caused by distance.',
      'Making many sequential calls across regions.',
      'Copying strongly consistent data to every region without a write rule.',
      'Choosing a region near the team instead of near the users.'
    ],
    recap: [
      'Light in fibre: about 200 km per millisecond one way.',
      'Round trips × distance is a hard floor on latency.',
      'Regions bring servers closer; edges bring connections and simple logic closer.',
      'Data is harder to move than code: decide per kind of data.'
    ],
    exercises: [
      {
        id: 'geo-light',
        kind: 'estimate',
        title: 'The floor',
        instructions: '<p>A straight fibre between New York and London would be about 5,600 km. At 200,000 km/s, what is the minimum <b>round-trip</b> time in ms?</p>',
        answer: 56,
        range: [54, 58],
        unit: 'ms',
        steps: 'One way: 5,600 ÷ 200,000 = 0.028 s = 28 ms. Round trip: <b>56 ms</b>. Real routes are longer, so about 70-80 ms in practice.',
        hint: 'Distance ÷ speed, then double it.'
      },
      {
        id: 'geo-region',
        kind: 'scenario',
        type: 'choice',
        title: 'Which fix?',
        instructions: '<p>A game\'s leaderboard API runs only in Virginia. Players in Singapore see 900 ms to load the leaderboard, which needs 3 sequential calls. Server time is 15 ms per call. Which change helps most?</p>',
        options: [
          { text: 'Optimise the server code from 15 ms to 5 ms.', why: 'Saves 30 ms out of 900.' },
          { text: 'Serve the leaderboard (read-only, can be a few seconds stale) from a copy in a Singapore region or edge cache, and combine the 3 calls into 1.', why: 'Yes. Local reads plus fewer round trips remove almost all of the 900 ms.' },
          { text: 'Buy bigger servers in Virginia.', why: 'Distance is the problem, not capacity.' },
          { text: 'Increase the timeout.', why: 'It does not make anything faster.' }
        ],
        answer: 1,
        hint: 'Where do the 900 ms come from?'
      },
      {
        id: 'geo-data',
        kind: 'scenario',
        type: 'sort',
        title: 'Where should the data live?',
        instructions: '<p>A global shopping app has regions in the US, Europe and Asia. Decide for each kind of data.</p>',
        buckets: ['Copy to every region', 'One home region per user', 'One global decider'],
        items: [
          { text: 'The product catalogue', bucket: 'Copy to every region', why: 'Read everywhere, a little staleness is fine.' },
          { text: 'A user\'s order history', bucket: 'One home region per user', why: 'Belongs to one user, read mostly by them.' },
          { text: 'Stock of a limited-edition item', bucket: 'One global decider', why: 'Overselling must be impossible.' },
          { text: 'Product images', bucket: 'Copy to every region', why: 'Static and public: CDN.' },
          { text: 'A user\'s saved addresses', bucket: 'One home region per user', why: 'Personal data, often with legal limits on where it is stored.' }
        ],
        hint: 'Shared and stale-OK, personal, or must be exact?'
      }
    ],
    quiz: [
      { q: 'Roughly how far does light travel in fibre in 1 ms?', options: ['2 km', '200 km', '20,000 km', '300,000 km'], answer: 1, explain: 'About 200,000 km/s.' },
      { q: 'Why can\'t server tuning fix latency for far-away users?', options: ['Distance sets a floor on each round trip', 'Servers are always slow', 'Tuning is impossible', 'Users are slow'], answer: 0, explain: 'Physics wins.' },
      { q: 'What is edge compute good for?', options: ['Small logic that needs no central data, run near users', 'Storing all account balances', 'Training models', 'Backups'], answer: 0, explain: 'Redirects, token checks, personalising cached pages.' },
      { q: 'What is hardest to move closer to users?', options: ['Static files', 'Code', 'Data that must be globally consistent', 'Images'], answer: 2, explain: 'One place must decide.' },
      { q: 'A region contains…', options: ['One server', 'Several separate availability zones', 'Only DNS', 'Users'], answer: 1, explain: 'Zones are isolated data centres within a region.' }
    ],
    project: {
      id: 'geo-project',
      kind: 'decision',
      title: 'Take a European app global',
      instructions: '<p>A recipe app runs in one region in Ireland. 40% of new users are now in the US and 25% in India. They complain about slowness. Propose a geography plan.</p>',
      prompts: [
        { label: 'What you would do first (cheap, quick)', rows: 3 },
        { label: 'What you would do next if growth continues', rows: 3 },
        { label: 'How you would handle each kind of data', rows: 4 }
      ],
      checklist: [
        'I started with a CDN / edge for static content and connection termination.',
        'I reduced round trips for the main screens.',
        'I added regions only when data access needs it.',
        'I named how recipes, user profiles and anything strictly consistent would be stored.'
      ],
      model: `<ol>
        <li><b>First:</b> CDN for images and static files, TLS at the edge, warm connections to Ireland; cache public recipe pages at the edge with a short TTL; combine calls on the home screen.</li>
        <li><b>Next:</b> read-only copies of the recipe catalogue in US and India regions; app servers there read locally.</li>
        <li><b>Data:</b> recipes copied everywhere (stale OK); user profiles and saved recipes in the user's home region; usernames checked by one global service (rare operation, can pay the distance).</li>
      </ol>`,
      hint: 'Edge first, regions second, data rules third.'
    }
  });
})();
