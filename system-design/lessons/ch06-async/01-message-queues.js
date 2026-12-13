(function () {
  window.LESSONS.push({
    id: 'message-queues',
    title: 'Message Queues',
    summary: 'Putting work in a queue instead of doing it now: producers and consumers, decoupling, smoothing spikes, competing workers, acknowledgements and visibility timeouts, and how to size the workers.',
    sections: [
      {
        heading: 'Do it later',
        html: `
          <p>Some work does not need to finish before the user gets an answer: sending the receipt email, resizing the uploaded photo, generating the PDF invoice. A <b>message queue</b> lets the web server (the <b>producer</b>) drop a message describing the job and reply at once. <b>Workers</b> (consumers) take messages from the queue and do the work in the background.</p>
          <p>What you get:</p>
          <ul>
            <li><b>Faster responses:</b> the user waits for "saved", not for the email.</li>
            <li><b>Decoupling:</b> the producer does not know or care which worker handles the job, or whether workers are briefly down.</li>
            <li><b>Smoothing spikes:</b> a burst of 50,000 jobs waits in the queue while a steady pool of workers drains it.</li>
            <li><b>Retries:</b> a failed job goes back to the queue instead of being lost.</li>
          </ul>`
      },
      {
        heading: 'See a queue absorb a spike',
        html: `
          <p>Step through the scene: a flash sale, a queue that grows, workers that keep a steady pace, a crashed worker whose job comes back, and autoscaled workers catching up.</p>`
      },
      {
        heading: 'How a queue hands out work',
        html: `
          <ul>
            <li><b>Competing consumers:</b> many workers read the same queue; each message goes to one of them. Add workers to go faster.</li>
            <li><b>Acknowledgement:</b> a worker takes a message, does the job, then <b>acks</b> it; only then is it deleted.</li>
            <li><b>Visibility timeout:</b> while a worker holds a message, it is hidden from others. If the worker crashes and never acks, the message reappears after the timeout and another worker tries. That is why jobs may run <b>more than once</b> (lesson 4).</li>
            <li><b>Ordering:</b> most queues give roughly first-in-first-out, not a strict order, once several workers run in parallel.</li>
          </ul>`
      },
      {
        heading: 'Size the workers',
        html: `
          <p>The rule is simple: over a long period, workers must process jobs at least as fast as they arrive, or the queue grows forever. Use the sizing lab: choose the number of workers and watch the queue depth over a day with a lunchtime spike.</p>
          <p>Watch two numbers in production: <b>queue depth</b> (how many messages wait) and <b>age of the oldest message</b> (how late the work is). The second is what users feel.</p>`,
        tip: 'Scale workers on queue depth or oldest-message age, not on CPU. Workers waiting on an email API show low CPU while the queue explodes.'
      }
    ],
    mistakes: [
      'Doing slow, optional work (emails, thumbnails) inside the request.',
      'Deleting a message before the job finishes, so a crash loses it.',
      'Sizing workers for the average and being surprised that the queue never drains after peaks.',
      'Alerting on CPU instead of queue age.'
    ],
    recap: [
      'Queues let producers hand off work and reply immediately.',
      'They decouple services, smooth spikes and enable retries.',
      'Workers ack after finishing; un-acked messages reappear after a visibility timeout.',
      'Jobs can therefore run more than once.',
      'Workers must keep up on average; watch the oldest message\'s age.'
    ],
    exercises: [
      {
        id: 'mq-drain',
        kind: 'estimate',
        title: 'Drain by morning',
        instructions: '<p>A nightly import drops 1,440,000 jobs into a queue at midnight. Each job takes a worker 2 seconds. How many workers are needed to finish by 4 a.m.?</p>',
        answer: 200,
        tolerance: 0.05,
        unit: 'workers',
        steps: 'One worker does 3,600 s ÷ 2 s = 1,800 jobs per hour, 7,200 in 4 hours. 1,440,000 ÷ 7,200 = <b>200</b> workers.',
        hint: 'Jobs one worker can do in 4 hours.'
      },
      {
        id: 'mq-what',
        kind: 'scenario',
        type: 'sort',
        title: 'Now or later?',
        instructions: '<p>In an online shop, which work belongs in the request and which in a queue?</p>',
        buckets: ['In the request', 'In a queue'],
        items: [
          { text: 'Checking the card is authorised', bucket: 'In the request', why: 'The user needs the answer to continue.' },
          { text: 'Sending the order confirmation email', bucket: 'In a queue', why: 'Can be a few seconds late.' },
          { text: 'Updating recommendations based on the purchase', bucket: 'In a queue', why: 'Nobody waits for it.' },
          { text: 'Saving the order', bucket: 'In the request', why: 'The user must know it is saved.' },
          { text: 'Generating a PDF invoice', bucket: 'In a queue', why: 'Slow and optional for the reply.' }
        ],
        hint: 'Does the user need it before the page loads?'
      }
    ],
    quiz: [
      { q: 'A message reappears in the queue when…', options: ['A worker takes it and does not ack before the visibility timeout', 'It is processed successfully', 'The queue is full', 'Never'], answer: 0, explain: 'So another worker can retry it.' },
      { q: 'Competing consumers means…', options: ['Many workers share one queue; each message goes to one of them', 'Every worker gets every message', 'Workers compete for CPU', 'Only one worker is allowed'], answer: 0, explain: 'Add workers to scale.' },
      { q: 'The best signal for scaling workers is…', options: ['Queue depth or oldest message age', 'Worker CPU', 'Disk space', 'The time of day'], answer: 0, explain: 'It measures how late the work is.' },
      { q: 'A queue helps with traffic spikes by…', options: ['Holding the burst while workers drain it steadily', 'Dropping extra requests', 'Making workers faster', 'Caching answers'], answer: 0, explain: 'The queue is a buffer.' },
      { q: 'Why can a job run twice?', options: ['A worker may crash after doing the work but before acking', 'Queues copy every message', 'Users click twice', 'It cannot'], answer: 0, explain: 'Plan for it with idempotency.' }
    ],
    project: {
      id: 'mq-project',
      kind: 'decision',
      title: 'Queue the photo pipeline',
      instructions: '<p>A photo-sharing app receives 300 uploads per second at peak (60 on average). Each upload needs 4 resized versions (0.5 s of CPU each) and a content-safety check by an external API (1 s, can fail). Design the queueing.</p>',
      prompts: [
        { label: 'Queues and workers', rows: 3 },
        { label: 'Worker count and how it scales', rows: 2 },
        { label: 'What the user sees before processing finishes', rows: 2 }
      ],
      checklist: [
        'Upload saved and acknowledged before processing.',
        'Separate queues (or worker pools) for resizing and the external check.',
        'Worker counts computed from rates and job times, scaled on queue age.',
        'Retries for the external API and a plan for repeated failures.',
        'A placeholder or "processing" state for the user.'
      ],
      model: `<ul>
        <li><b>Flow:</b> upload to object storage → message to <i>resize</i> queue and <i>safety</i> queue.</li>
        <li><b>Workers:</b> resize needs 300 × 2 s CPU = 600 CPU-seconds per second at peak (≈ 600 cores); average 120. Autoscale on oldest-message age (target under 10 s). Safety workers are I/O-bound: 300 concurrent calls, few machines.</li>
        <li><b>User:</b> sees the original photo immediately with a "processing" badge; it is hidden from others until the safety check passes.</li>
      </ul>`,
      hint: 'CPU work and waiting on an API scale differently.'
    }
  });
})();
