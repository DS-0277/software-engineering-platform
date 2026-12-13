(function () {
  window.LESSONS.push({
    id: 'requirements-scale',
    title: 'Requirements and Scale',
    summary: 'Functional scope, the read/write ratio, users and growth, data size, and latency and availability targets: the numbers that decide a design.',
    sections: [
      {
        heading: 'Three kinds of requirement',
        html: `
          <p>For system design, requirements fall into three groups:</p>
          <ul>
            <li><b>Functional:</b> what the system does. "Users upload photos." "Followers see new photos in their feed."</li>
            <li><b>Scale:</b> how much. "50 million daily users." "Each uploads 2 photos a day." "Photos are kept forever."</li>
            <li><b>Quality:</b> how well. "The feed loads in under 200 ms for 99% of requests." "Uploads are never lost." "99.95% available."</li>
          </ul>
          <p>The Software Architecture course covered quality attributes in depth. Here we focus on turning them into <b>numbers you can design against</b>.</p>`
      },
      {
        heading: 'Sort the requirements',
        html: `<p>Try it on a photo app. Each card is one requirement from a product brief. Put it in the right box.</p>`
      },
      {
        heading: 'Scope: say what is out',
        html: `
          <p>A real product has hundreds of features. A design session covers three or four. Agree on the <b>core</b> early, and say out loud what you leave out: "Comments, stories and direct messages are out of scope for now."</p>
          <p>Out of scope does not mean forgotten. It means the design should not block it later, but you will not spend time on it today.</p>`
      },
      {
        heading: 'Reads, writes and growth',
        html: `
          <p>A few numbers shape almost every design:</p>
          <ul>
            <li><b>Daily active users (DAU)</b> and how many actions each makes per day.</li>
            <li><b>Read/write ratio.</b> A photo is uploaded once and viewed hundreds of times: reads dominate, so caching and CDNs pay off. A sensor platform writes constantly and reads rarely: write throughput and storage matter more.</li>
            <li><b>Peak versus average.</b> Traffic is not flat. Evening peaks are often 2-3× the daily average, and special events (a sale, a final, a launch) can be 10× or more.</li>
            <li><b>Data size and retention.</b> How big is each item, how many per day, and how long are they kept?</li>
            <li><b>Growth.</b> What will these numbers be in one year? In three?</li>
          </ul>`,
        tip: 'Ask "what is the busiest minute of the year?" Systems are sized for the peak, not the average.'
      },
      {
        heading: 'Latency and availability targets',
        html: `
          <p>Quality requirements need a number and a percentile or a period:</p>
          <ul>
            <li><b>Latency:</b> "Feed loads in under 200 ms at p99" (Lesson 5 explains percentiles).</li>
            <li><b>Availability:</b> "99.95% per month" means about 22 minutes of downtime a month (Lesson 7).</li>
            <li><b>Durability:</b> "No uploaded photo is ever lost" pushes you to replicate storage across places.</li>
            <li><b>Consistency:</b> "A new photo may take a few seconds to appear in followers' feeds" is a huge freedom: it allows asynchronous fan-out and caching. "A booked seat must never be sold twice" forbids it for that one operation.</li>
          </ul>
          <p>Different operations in the same system can have different targets. Viewing a feed can be eventually consistent; paying cannot.</p>`
      }
    ],
    mistakes: [
      'Designing every feature at once instead of the agreed core.',
      'Sizing for the average day instead of the peak.',
      'Forgetting growth: a design that just fits today is full next year.',
      'Giving one consistency target to the whole system instead of per operation.'
    ],
    recap: [
      'Requirements are functional (what), scale (how much) and quality (how well).',
      'Agree the core scope and say what is out.',
      'Key numbers: DAU, actions per user, read/write ratio, peak factor, data size, retention, growth.',
      'Quality targets need a number and a percentile or period.',
      'Different operations can have different consistency and latency targets.'
    ],
    exercises: [
      {
        id: 'rs-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Requirements for a ride app',
        instructions: '<p>Sort these requirements for a ride-sharing app.</p>',
        buckets: ['Functional', 'Scale', 'Quality'],
        items: [
          { text: 'Riders request a ride and see the driver approach on a map', bucket: 'Functional', why: 'It describes what the system does.' },
          { text: '2 million rides per day', bucket: 'Scale', why: 'A volume.' },
          { text: 'Drivers send their location every 4 seconds', bucket: 'Scale', why: 'A rate that drives write load.' },
          { text: 'A rider is matched within 10 seconds for 95% of requests', bucket: 'Quality', why: 'A latency target with a percentile.' },
          { text: 'Drivers accept or decline a ride', bucket: 'Functional', why: 'An action the system supports.' },
          { text: 'Trips and payments are never lost', bucket: 'Quality', why: 'Durability.' }
        ],
        hint: 'Numbers about volume are scale; numbers about speed or safety are quality.'
      },
      {
        id: 'rs-ratio',
        kind: 'estimate',
        title: 'Read/write ratio',
        instructions: '<p>A recipe site has 2 million daily users. Each views 15 recipes a day. Authors publish 3,000 new recipes a day. Roughly how many recipe views are there <b>per published recipe</b> each day (the read/write ratio)?</p>',
        answer: 10000,
        range: [8000, 12000],
        unit: 'reads per write',
        steps: 'Reads: 2,000,000 × 15 = 30,000,000 a day. Writes: 3,000 a day. Ratio: 30,000,000 ÷ 3,000 = <b>10,000 reads per write</b>. Extremely read heavy: cache and CDN everything you can.',
        hint: 'Total reads per day divided by total writes per day.'
      },
      {
        id: 'rs-change',
        kind: 'scenario',
        type: 'choice',
        title: 'The answer that changes everything',
        instructions: '<p>You are designing a photo app. Which answer from the product owner would change the design the most?</p>',
        options: [
          { text: '"New photos may take up to 30 seconds to appear in followers\' feeds."', why: 'Helpful (it allows async fan-out), but it matches what you would assume anyway.' },
          { text: '"Most users are in Brazil, India and Indonesia, on slow mobile networks."', why: 'Yes. Geography and network quality push you to CDNs and edge locations near those users, smaller images, and possibly regions there. It changes where everything runs.' },
          { text: '"We want a dark mode."', why: 'A client feature, not a system design driver.' },
          { text: '"The team likes Python."', why: 'It affects code, not the shape of the system.' }
        ],
        answer: 1,
        hint: 'Which answer changes where the parts run?'
      }
    ],
    quiz: [
      { q: '"Followers see new photos in their feed" is a…', options: ['Functional requirement', 'Scale requirement', 'Quality requirement', 'Constraint'], answer: 0, explain: 'It describes what the system does.' },
      { q: 'Why size a system for the peak?', options: ['Peaks are when it is most likely to fail if under-sized', 'Averages are illegal', 'Peaks are smaller', 'It is cheaper'], answer: 0, explain: 'The busiest minute decides whether it survives.' },
      { q: 'A read-heavy system benefits most from…', options: ['Caches and CDNs', 'More write capacity only', 'Fewer servers', 'Longer timeouts'], answer: 0, explain: 'Repeated reads can be served from copies.' },
      { q: '"Feed loads fast" becomes a good requirement when it says…', options: ['"very fast"', '"under 200 ms at p99"', '"faster than the competition"', '"fast on Mondays"'], answer: 1, explain: 'A number and a percentile.' },
      { q: 'Can one system have different consistency targets?', options: ['No, never', 'Yes: per operation, e.g. feeds eventual, payments strict', 'Only on weekends', 'Only with microservices'], answer: 1, explain: 'Strictness costs; use it where it matters.' }
    ],
    project: {
      id: 'rs-project',
      kind: 'decision',
      title: 'Write the requirements for a photo app',
      instructions: '<p>Write the requirements for a photo-sharing app with 10 million daily users. Agree the core, give scale numbers (make reasonable assumptions) and quality targets.</p>',
      prompts: [
        { label: 'Core features (3-4) and what is out of scope', rows: 4 },
        { label: 'Scale: users, actions per user, read/write ratio, peak factor, data size, growth', rows: 5 },
        { label: 'Quality targets: latency, availability, durability, consistency (per operation)', rows: 4 }
      ],
      checklist: [
        'I limited the core to a few features and named what is out of scope.',
        'Every scale item has a number.',
        'I stated a peak factor, not only daily totals.',
        'Latency targets have a percentile.',
        'I gave different consistency targets to different operations.'
      ],
      model: `<ul>
        <li><b>Core:</b> upload a photo, follow people, see a feed, like a photo. <b>Out:</b> comments, stories, messages, search.</li>
        <li><b>Scale:</b> 10M DAU; 10% upload 1 photo a day (1M uploads/day, about 12/s average, 40/s peak); each user views 50 photos a day (500M views/day, about 6,000/s average, 18,000/s peak); read/write about 500:1; photo about 2 MB after resizing, so 2 TB a day, about 730 TB a year; growth 50% a year.</li>
        <li><b>Quality:</b> feed p99 under 300 ms; 99.95% availability; uploaded photos never lost (replicated storage); feeds eventually consistent within 30 s; likes eventually consistent; account settings read-your-writes.</li>
      </ul>`,
      hint: 'Start from daily users, then actions per user, then convert to per second.'
    }
  });
})();
