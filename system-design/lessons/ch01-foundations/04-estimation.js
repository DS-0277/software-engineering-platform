(function () {
  window.LESSONS.push({
    id: 'estimation',
    title: 'Back-of-the-Envelope Estimation',
    summary: 'Powers of ten, the latency numbers every designer should feel, and quick ways to turn users into requests per second, storage and bandwidth.',
    sections: [
      {
        heading: 'Why rough numbers are enough',
        html: `
          <p>An estimate does not need to be right. It needs to be right to within a factor of about ten, because that is what changes a design. 300 requests per second fits on one server; 30,000 does not; 3,000,000 needs a very different system.</p>
          <p>So round aggressively. A day has 86,400 seconds: call it <b>100,000</b> (10<sup>5</sup>). A month has about 2.5 million seconds. A year has about 30 million. Then multiply powers of ten in your head.</p>
          <table class="tbl">
            <tr><th>Power</th><th>Name</th><th>Bytes</th></tr>
            <tr><td>10<sup>3</sup></td><td>thousand</td><td>kilobyte (KB)</td></tr>
            <tr><td>10<sup>6</sup></td><td>million</td><td>megabyte (MB)</td></tr>
            <tr><td>10<sup>9</sup></td><td>billion</td><td>gigabyte (GB)</td></tr>
            <tr><td>10<sup>12</sup></td><td>trillion</td><td>terabyte (TB)</td></tr>
            <tr><td>10<sup>15</sup></td><td>quadrillion</td><td>petabyte (PB)</td></tr>
          </table>`
      },
      {
        heading: 'Latency numbers to feel',
        html: `
          <p>Computers work on time scales people cannot feel. The scene below stretches time so <b>one nanosecond becomes one second</b>. Step through it and notice the jumps: memory is fast, disks are slower, and the network, especially across an ocean, is slowest of all.</p>
          <table class="tbl">
            <tr><th>Operation</th><th>Rough time</th><th>If 1 ns were 1 s</th></tr>
            <tr><td>CPU cycle / L1 cache read</td><td>~1 ns</td><td>1 second</td></tr>
            <tr><td>Main memory (RAM) read</td><td>~100 ns</td><td>under 2 minutes</td></tr>
            <tr><td>Read 1 MB sequentially from RAM</td><td>~10 µs</td><td>about 3 hours</td></tr>
            <tr><td>SSD random read</td><td>~100 µs</td><td>about a day</td></tr>
            <tr><td>Round trip inside one data centre</td><td>~0.5 ms</td><td>about 6 days</td></tr>
            <tr><td>Read 1 MB sequentially from SSD</td><td>~1 ms</td><td>about 12 days</td></tr>
            <tr><td>Hard disk seek</td><td>~10 ms</td><td>about 4 months</td></tr>
            <tr><td>Round trip Europe ↔ US</td><td>~80 ms</td><td>about 2.5 years</td></tr>
          </table>
          <p>Exact values change with hardware; the <b>ratios</b> are what matter. A cache in memory beats a database on disk; a database in the same data centre beats one across an ocean.</p>`
      },
      {
        heading: 'From users to requests per second',
        html: `
          <p>The basic recipe:</p>
          <ol>
            <li>Daily active users × actions per user per day = actions per day.</li>
            <li>Actions per day ÷ 100,000 (seconds in a day, rounded) = <b>average requests per second</b>.</li>
            <li>Average × peak factor (often 2-3, sometimes 10+) = <b>peak requests per second</b>.</li>
          </ol>
          <p><b>Example:</b> a chat app with 20 million daily users, each sending 40 messages a day. 20M × 40 = 800M messages a day. 800M ÷ 100k = 8,000 messages per second on average. With a peak factor of 3, about <b>24,000 per second</b> at peak.</p>`
      },
      {
        heading: 'Storage and bandwidth',
        html: `
          <p><b>Storage</b> = items per day × size per item × days kept (× copies for replication).</p>
          <p>A photo app storing 1 million photos a day at 2 MB each adds 2 TB a day, about 730 TB a year, and three replicas make that over 2 PB.</p>
          <p><b>Bandwidth</b> = requests per second × bytes per response. 18,000 photo views per second at 200 KB each is 3.6 GB/s, about 29 gigabits per second. That number alone tells you to use a CDN.</p>
          <p>Use the calculator below to try your own numbers.</p>`,
        tip: 'Always write your units next to each number. Most estimation mistakes are a lost "per day" or a megabit mixed up with a megabyte (8 bits per byte).'
      },
      {
        heading: 'Sanity checks',
        html: `
          <ul>
            <li><b>Per server:</b> a typical web service instance handles hundreds to a few thousand simple requests per second. A cache node handles tens of thousands or more.</li>
            <li><b>Per database:</b> a single well-tuned database primary handles thousands to tens of thousands of simple writes per second, depending on hardware and workload.</li>
            <li><b>Does it make sense?</b> If your answer says one chat message needs a petabyte, check your units.</li>
          </ul>
          <p>These are rough, order-of-magnitude figures to sanity-check a design, not promises about any product.</p>`
      }
    ],
    mistakes: [
      'Being too precise: 86,400 vs 100,000 seconds does not change any design.',
      'Forgetting the peak factor.',
      'Mixing bits and bytes (network speeds are usually in bits per second).',
      'Forgetting replication when estimating storage.'
    ],
    recap: [
      'Aim for the right power of ten, not the exact number.',
      'A day ≈ 10⁵ seconds; a year ≈ 3 × 10⁷ seconds.',
      'Memory is ~100× faster than SSD access, and a cross-ocean round trip is ~100,000× slower than a RAM read.',
      'Requests per second = daily actions ÷ 10⁵ × peak factor.',
      'Storage = items × size × retention × copies; bandwidth = requests per second × response size.'
    ],
    exercises: [
      {
        id: 'est-chat',
        kind: 'estimate',
        title: 'Chat messages per second',
        instructions: '<p>A chat app has 50 million daily users, each sending 20 messages a day. What is the <b>average</b> number of messages per second? (Use 100,000 seconds per day.)</p>',
        answer: 10000,
        range: [9000, 12000],
        unit: 'messages per second',
        steps: '50,000,000 × 20 = 1,000,000,000 messages a day. ÷ 100,000 = <b>10,000 per second</b> on average (11,574 with the exact 86,400).',
        hint: 'Messages per day divided by seconds per day.'
      },
      {
        id: 'est-photos',
        kind: 'estimate',
        title: 'Photo storage per year',
        instructions: '<p>A photo app stores 500,000 new photos a day, 3 MB each, and keeps them forever. Ignoring replication, how many <b>terabytes</b> does it add per year?</p>',
        answer: 547.5,
        range: [450, 650],
        unit: 'TB per year',
        steps: '500,000 × 3 MB = 1,500,000 MB = 1.5 TB a day. × 365 ≈ <b>550 TB a year</b>. With 3 copies, about 1.6 PB.',
        hint: 'Per day first, then × 365.'
      },
      {
        id: 'est-bw',
        kind: 'estimate',
        title: 'Video bandwidth',
        instructions: '<p>At peak, 200,000 people watch video at the same time, each at 5 megabits per second. What total bandwidth is that, in <b>gigabits per second</b>?</p>',
        answer: 1000,
        range: [900, 1100],
        unit: 'Gbit/s',
        steps: '200,000 × 5 Mbit/s = 1,000,000 Mbit/s = <b>1,000 Gbit/s</b> (1 terabit per second). Only a CDN with many edge locations can deliver that.',
        hint: '1 Gbit = 1,000 Mbit.'
      },
      {
        id: 'est-peak',
        kind: 'estimate',
        title: 'Servers for the peak',
        instructions: '<p>A ticket site averages 2,000 requests per second, with a peak factor of 5 at sale opening. Each app server handles 500 requests per second, and you keep servers below 70% busy. How many servers do you need at peak?</p>',
        answer: 29,
        range: [28, 30],
        unit: 'servers',
        steps: 'Peak: 2,000 × 5 = 10,000 requests per second. Usable per server: 500 × 0.7 = 350. 10,000 ÷ 350 ≈ 28.6, so <b>29 servers</b>.',
        hint: 'Peak load divided by the usable capacity of one server.'
      }
    ],
    quiz: [
      { q: 'Roughly how many seconds are in a day, for estimates?', options: ['10³', '10⁵', '10⁷', '10⁹'], answer: 1, explain: '86,400 ≈ 100,000.' },
      { q: 'Which is fastest?', options: ['SSD random read', 'RAM read', 'Round trip Europe to US', 'Hard disk seek'], answer: 1, explain: 'RAM: about 100 ns.' },
      { q: '1 million writes a day is about how many per second on average?', options: ['1', '10', '100', '1,000'], answer: 1, explain: '10⁶ ÷ 10⁵ = 10.' },
      { q: 'A link of 8 Gbit/s carries about how many gigabytes per second?', options: ['1', '8', '64', '0.1'], answer: 0, explain: '8 bits per byte.' },
      { q: 'An estimate is good enough when it is…', options: ['Exact to the byte', 'Within roughly a factor of ten, with units', 'Always rounded down', 'Based on last year only'], answer: 1, explain: 'That is what changes design decisions.' }
    ],
    project: {
      id: 'est-project',
      kind: 'steps',
      title: 'Estimate a video-sharing app',
      instructions: '<p>A short-video app has 100 million daily users. Work out three numbers that will shape its design.</p>',
      steps: [
        {
          id: 'est-proj-up',
          kind: 'estimate',
          title: 'Uploads per second',
          instructions: '<p>5% of daily users upload one video a day. What is the average number of uploads per second? (Use 100,000 seconds per day.)</p>',
          answer: 50,
          range: [45, 60],
          unit: 'uploads per second',
          steps: '100M × 5% = 5M uploads a day. ÷ 100,000 = <b>50 per second</b>.',
          hint: 'Uploads per day ÷ 10⁵.'
        },
        {
          id: 'est-proj-store',
          kind: 'estimate',
          title: 'Storage per day',
          instructions: '<p>Each video is stored in several qualities, 50 MB in total. How many terabytes per day do new uploads add?</p>',
          answer: 250,
          range: [220, 280],
          unit: 'TB per day',
          steps: '5,000,000 × 50 MB = 250,000,000 MB = <b>250 TB a day</b>, about 90 PB a year. Object storage, not a database.',
          hint: 'Uploads per day × 50 MB.'
        },
        {
          id: 'est-proj-views',
          kind: 'estimate',
          title: 'Views per second at peak',
          instructions: '<p>Each user watches 60 videos a day, and the evening peak is 3× the average. How many views per second at peak?</p>',
          answer: 180000,
          range: [150000, 210000],
          unit: 'views per second',
          steps: '100M × 60 = 6B views a day. ÷ 100,000 = 60,000 per second average. × 3 = <b>180,000 per second</b> at peak.',
          hint: 'Views per day ÷ 10⁵ × 3.'
        }
      ]
    }
  });
})();
