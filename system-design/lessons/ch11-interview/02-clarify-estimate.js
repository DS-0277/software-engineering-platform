(function () {
  window.LESSONS.push({
    id: 'clarify-estimate',
    title: 'Clarifying Requirements and Estimating Fast',
    summary: 'A bank of questions that change designs, and fast estimation drills: daily users to requests per second, storage per year, bandwidth and servers, with numbers rounded so you can do them in your head in under a minute.',
    sections: [
      {
        heading: 'Questions that change the design',
        html: `
          <table class="tbl">
            <tr><th>Ask about</th><th>Example</th><th>Why it matters</th></tr>
            <tr><td>Users and scale</td><td>How many daily users? Global or one country?</td><td>Sizing, regions, CDN</td></tr>
            <tr><td>Core features</td><td>Which 2-3 features must work today?</td><td>Keeps scope to 45 minutes</td></tr>
            <tr><td>Read vs write</td><td>Do people read far more than they post?</td><td>Caching and replication</td></tr>
            <tr><td>Freshness</td><td>Is a few seconds of staleness acceptable?</td><td>Consistency model, async paths</td></tr>
            <tr><td>Latency</td><td>How fast must the main action feel?</td><td>Caching, precomputation</td></tr>
            <tr><td>Durability</td><td>Can we ever lose data? Which data?</td><td>Replication, queues, backups</td></tr>
            <tr><td>Special cases</td><td>Celebrities? Huge files? Spikes on events?</td><td>Hot keys, chunking, metering</td></tr>
          </table>
          <p>Ask four to six of these, then <b>state your assumptions</b> and move on. You do not need every answer.</p>`
      },
      {
        heading: 'Numbers to keep in your head',
        html: `
          <ul>
            <li>1 day ≈ <b>100,000 seconds</b> (86,400, rounded). 1 month ≈ 2.5 million seconds.</li>
            <li>1 million requests/day ≈ <b>12/s</b>. 100 M/day ≈ 1,200/s.</li>
            <li>Peak ≈ 2-5 × average (more for events).</li>
            <li>1 KB × 1 M = 1 GB; 1 KB × 1 B = 1 TB.</li>
            <li>One web server: hundreds to a few thousand simple requests/s. One SQL primary: a few thousand writes/s. One cache node: 100,000+ reads/s.</li>
          </ul>`
      },
      {
        heading: 'Estimation drills',
        html: `
          <p>The drill machine below gives you a random scenario. Say your estimate out loud in under 60 seconds, then reveal the worked answer. Aim for the right order of magnitude, not the exact number.</p>`,
        tip: 'Round aggressively: 86,400 becomes 100,000, 365 becomes 400. Interviewers care about the order of magnitude and what it implies.'
      },
      {
        heading: 'Turning numbers into decisions',
        html: `
          <p>Every estimate should end with a sentence that starts "so…":</p>
          <ul>
            <li>"40,000 reads/s and 400 writes/s, <b>so</b> reads dominate: cache and read replicas."</li>
            <li>"2 PB a year of video, <b>so</b> object storage with tiering, not a database."</li>
            <li>"250,000 location writes/s overwritten every 4 s, <b>so</b> keep current positions in memory."</li>
          </ul>`
      }
    ],
    mistakes: [
      'Asking twenty questions and never designing.',
      'Precise arithmetic that wastes minutes.',
      'Estimates that do not lead to any decision.',
      'Forgetting peak versus average.'
    ],
    recap: [
      'Ask the questions that change the design; state assumptions.',
      '1 day ≈ 100k s; 1 M/day ≈ 12/s; peak 2-5×.',
      'Round hard; aim for the order of magnitude.',
      'End every estimate with "so…".'
    ],
    exercises: [
      {
        id: 'clar-qps',
        kind: 'estimate',
        title: 'Daily users to requests per second',
        instructions: '<p>A photo app has 50 million daily users, each opening the feed 10 times a day. Peak is 3× average. What is the peak feed request rate (per second)?</p>',
        answer: 17000,
        tolerance: 0.15,
        unit: 'requests/s',
        steps: '50 M × 10 = 500 M/day ÷ 100,000 s ≈ 5,000/s (exact: 5,800/s). × 3 ≈ <b>15,000-17,000/s</b> at peak.',
        hint: 'Per day ÷ 100,000, then × 3.'
      },
      {
        id: 'clar-storage',
        kind: 'estimate',
        title: 'Storage per year',
        instructions: '<p>The same app receives 5 million photo uploads per day, average 2 MB each, stored in 3 sizes that add 50% on top. How many TB per year?</p>',
        answer: 5500,
        tolerance: 0.15,
        unit: 'TB',
        steps: '5 M × 2 MB = 10 TB/day × 1.5 = 15 TB/day × 365 ≈ <b>5,500 TB (5.5 PB)</b> per year. So: object storage with lifecycle tiering.',
        hint: 'Per day × 1.5 × 365.'
      },
      {
        id: 'clar-pick',
        kind: 'scenario',
        type: 'choice',
        title: 'The most important question',
        instructions: '<p>You are asked to "design a news feed". You have time for one more question. Which one changes the design the most?</p>',
        options: [
          { text: 'What programming language do you use?', why: 'Does not change the architecture.' },
          { text: 'Do some accounts have millions of followers?', why: 'Yes. It decides push, pull or hybrid fan-out.' },
          { text: 'What colour is the app?', why: 'Irrelevant.' },
          { text: 'Do you use cloud A or cloud B?', why: 'Rarely changes the design.' }
        ],
        answer: 1,
        hint: 'Which answer would change a box on your diagram?'
      }
    ],
    quiz: [
      { q: '1 million requests per day is about…', options: ['12 per second', '1,000 per second', '1 per second', '100 per second'], answer: 0, explain: '1 M ÷ 86,400.' },
      { q: 'A good rounding of seconds in a day is…', options: ['100,000', '1,000', '10,000,000', '60'], answer: 0, explain: '86,400 → 10⁵.' },
      { q: 'After an estimate you should…', options: ['Say what it implies for the design', 'Move on silently', 'Redo it precisely', 'Ask the interviewer to check it'], answer: 0, explain: '"So…".' },
      { q: 'How many clarifying questions is typical?', options: ['Four to six, then state assumptions', 'Twenty', 'None', 'One per minute for the whole interview'], answer: 0, explain: 'Enough to shape the design.' },
      { q: 'Peak traffic is usually…', options: ['2-5× the average, more on events', 'Equal to the average', 'Half the average', '100× always'], answer: 0, explain: 'Size for peaks.' }
    ],
    project: {
      id: 'clar-project',
      kind: 'decision',
      title: 'Your one-page cheat card',
      instructions: '<p>Build the card you will rehearse before interviews: your favourite clarifying questions and the numbers you will use.</p>',
      prompts: [
        { label: 'Six questions', rows: 4 },
        { label: 'Numbers and conversions', rows: 4 },
        { label: 'Three "so…" sentences', rows: 3 }
      ],
      checklist: [
        'Questions cover scale, features, read/write, freshness, latency, durability.',
        'Time conversions and per-server limits.',
        'Each "so" links a number to a building block.'
      ],
      model: `<ul>
        <li><b>Questions:</b> daily users and regions; the top 3 features; read:write ratio; acceptable staleness; latency target; what must never be lost.</li>
        <li><b>Numbers:</b> 1 day ≈ 100k s; 1 M/day ≈ 12/s; peak ×3; server ≈ 1k req/s; DB primary ≈ few k writes/s; cache ≈ 100k reads/s; 1 KB × 1 B = 1 TB.</li>
        <li><b>So:</b> reads ≫ writes → cache; TBs of files → object storage; overwritten firehose → memory.</li>
      </ul>`,
      hint: 'Keep it to one page.'
    }
  });
})();
