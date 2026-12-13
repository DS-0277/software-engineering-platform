(function () {
  window.LESSONS.push({
    id: 'serverless',
    title: 'Serverless',
    summary: 'Small functions run by the cloud provider only when an event arrives, plus managed services for everything else. Pay per use, scale to zero, and the limits that come with it.',
    sections: [
      {
        heading: 'Nothing running until something happens',
        html: `
          <p>In <b>serverless</b> architecture you do not run servers at all. You write small <b>functions</b> and tell the cloud provider which <b>events</b> start them: an HTTP request, a file upload, a message on a queue, a timer. The provider starts a copy of the function, runs it, and charges you for the time it ran. With no events, nothing runs and you pay (almost) nothing: it <b>scales to zero</b>. With a thousand events at once, the provider runs a thousand copies.</p>
          <p>Two ideas sit under the name:</p>
          <ul>
            <li><b>Functions as a service (FaaS)</b>: AWS Lambda, Azure Functions, Google Cloud Run functions.</li>
            <li><b>Backend as a service (BaaS)</b>: managed databases, queues, sign-in, file storage, used directly instead of running your own.</li>
          </ul>`
      },
      {
        heading: 'Always-on or pay per use',
        html: `
          <p>The money question is the shape of your traffic. An always-on server costs the same whether it is busy or idle. A function costs per request and per second of compute. Drag the slider below to see where the lines cross.</p>`
      },
      {
        heading: 'The limits',
        html: `
          <ul>
            <li><b>Cold starts</b>: the first request after a quiet period waits while the provider starts a fresh copy (from tens of milliseconds to a few seconds, depending on language and size).</li>
            <li><b>Time limits</b>: a function may run only a limited time (minutes, not hours). Long jobs need splitting or another service.</li>
            <li><b>No local state</b>: each call may run on a new copy; anything to keep goes to a database, cache or storage.</li>
            <li><b>Vendor lock-in</b>: triggers, permissions and managed services are specific to one provider.</li>
            <li><b>Harder to see</b>: a request may pass ten functions and three queues. Tracing is essential.</li>
            <li><b>Cost at steady high load</b>: per-use pricing that is cheap at low traffic can be more expensive than servers when busy all the time.</li>
            <li><b>Downstream overload</b>: a thousand copies can open a thousand database connections at once.</li>
          </ul>`
      },
      {
        heading: 'Where it shines',
        html: `
          <table class="tbl">
            <tr><th>Good fit</th><th>Poor fit</th></tr>
            <tr><td>Spiky or unpredictable traffic, long idle periods</td><td>Steady, heavy traffic all day</td></tr>
            <tr><td>Event glue: resize an uploaded image, process a queue message, nightly jobs</td><td>Long-running jobs, streaming connections</td></tr>
            <tr><td>Small teams who do not want to run servers</td><td>Strict latency needs where cold starts hurt</td></tr>
            <tr><td>Prototypes and new products with unknown demand</td><td>Systems that must move between clouds easily</td></tr>
          </table>
          <p>Serverless is less a separate style than a way to <b>deploy</b> one: an event-driven or microservice design whose components happen to be functions and managed services.</p>`,
        tip: 'Treat the provider\'s limits (timeouts, memory, concurrency, payload sizes) as architecture constraints, and write them in your ADR.'
      }
    ],
    mistakes: [
      'Moving a steady, busy workload to functions and being surprised by the bill.',
      'Keeping state in a function\'s memory between calls.',
      'Letting thousands of function copies overwhelm a database with connections.',
      'Ignoring cold starts on latency-sensitive paths.',
      'No tracing, so nobody can follow a request across functions and queues.'
    ],
    recap: [
      'Serverless: functions started by events, plus managed services; no servers to run.',
      'Pay per use and scale to zero; scales out automatically.',
      'Limits: cold starts, time limits, no local state, lock-in, observability.',
      'Cheap for spiky or low traffic; can cost more than servers at steady high load.',
      'It is mainly a deployment choice for event-driven or service designs.'
    ],
    exercises: [
      {
        id: 'sl-cost',
        kind: 'estimate',
        title: 'What does a month cost?',
        instructions: `<p>A function handles <b>2 million</b> requests per month. Each run takes <b>200 ms</b> with <b>0.5 GB</b> of memory. Assume the provider charges <b>$0.20 per million requests</b> plus <b>$0.0000167 per GB-second</b> of compute, with no free tier. Roughly what is the monthly bill, in dollars?</p>`,
        answer: 3.7,
        range: [3.4, 4.1],
        unit: 'dollars per month',
        steps: 'Requests: 2 million × $0.20 per million = $0.40. Compute: 2,000,000 runs × 0.2 s × 0.5 GB = 200,000 GB-seconds; 200,000 × $0.0000167 ≈ $3.34. Total ≈ <b>$3.74</b>. A small always-on server would cost more than that every month, busy or idle.',
        hint: 'GB-seconds = runs × seconds per run × GB.'
      },
      {
        id: 'sl-fit',
        kind: 'scenario',
        type: 'sort',
        title: 'Function or server?',
        instructions: '<p>Would you run each workload as serverless functions or on always-on servers?</p>',
        buckets: ['Serverless functions', 'Always-on servers'],
        items: [
          { text: 'Make thumbnails whenever a user uploads a photo', bucket: 'Serverless functions', why: 'Short, event-triggered work with uneven volume.' },
          { text: 'A video-call server holding open connections for hours', bucket: 'Always-on servers', why: 'Long-lived connections and time limits do not mix.' },
          { text: 'A nightly job that sends 200 reminder emails', bucket: 'Serverless functions', why: 'Runs once a day; idle the rest of the time.' },
          { text: 'An API with steady 3,000 requests per second all day, every day', bucket: 'Always-on servers', why: 'Steady heavy load is usually cheaper on reserved servers or containers.' },
          { text: 'A new product\'s sign-up form with unknown demand', bucket: 'Serverless functions', why: 'Pay nothing if nobody comes, scale if many do.' }
        ],
        hint: 'Short and uneven: functions. Long, steady or connection-heavy: servers.'
      },
      {
        id: 'sl-db',
        kind: 'scenario',
        type: 'choice',
        title: 'The database fell over',
        instructions: '<p>A marketing email makes 4,000 people click at once. The function scales to 4,000 copies, each opening a database connection, and the database refuses connections. What is the best fix?</p>',
        options: [
          { text: 'Make the function run faster.', why: 'Still thousands of concurrent copies.' },
          { text: 'Limit the function\'s concurrency and put a connection pool/proxy (or a queue) between functions and the database.', why: 'Yes. Protect the downstream system from the provider\'s elasticity.' },
          { text: 'Buy a database with 4,000 cores.', why: 'Expensive and still breaks at the next spike.' },
          { text: 'Disable autoscaling of the function entirely.', why: 'Then the site cannot handle the spike at all.' }
        ],
        answer: 1,
        hint: 'Elastic front, fixed back: put something in between.'
      }
    ],
    quiz: [
      { q: 'What does "scale to zero" mean?', options: ['The app is deleted', 'With no events, nothing runs and you pay almost nothing', 'Zero errors', 'Zero latency'], answer: 1, explain: 'Idle costs nothing.' },
      { q: 'What is a cold start?', options: ['A server room problem', 'The extra delay when the provider starts a fresh copy of a function', 'A failed deployment', 'A frozen database'], answer: 1, explain: 'The first call after idle waits.' },
      { q: 'Where should a function keep state between calls?', options: ['In a global variable', 'In a database, cache or storage service', 'In the URL', 'Nowhere, state is not allowed'], answer: 1, explain: 'Each call may run on a new copy.' },
      { q: 'When can serverless cost more than servers?', options: ['At low traffic', 'At steady, heavy traffic all day', 'Never', 'Only on weekends'], answer: 1, explain: 'Per-use prices add up when always busy.' },
      { q: 'Which is a backend-as-a-service example?', options: ['Your own database on a VM', 'A managed sign-in or managed queue service', 'A laptop', 'A Git repository'], answer: 1, explain: 'You use it; you do not run it.' }
    ],
    project: {
      id: 'sl-project',
      kind: 'decision',
      title: 'A serverless photo contest',
      instructions: `<p>A city runs a yearly photo contest. For 11 months almost nothing happens. In the 2-week submission window, about 40,000 photos are uploaded (peaks on the last evening), each needing a thumbnail, a check for inappropriate content and a confirmation email. Voting runs for a week afterwards.</p>
        <p>Design it as serverless: name the functions, what triggers each, the managed services you use, and how you handle the limits.</p>`,
      prompts: [
        { label: 'Functions and their triggers', rows: 4 },
        { label: 'Managed services (storage, database, queue, sign-in)', rows: 3 },
        { label: 'How you handle cold starts, the last-evening peak and downstream limits', rows: 3 },
        { label: 'Why serverless fits (or where it does not)', rows: 2 }
      ],
      checklist: [
        'Upload to object storage via a signed URL; storage events trigger thumbnail and moderation functions.',
        'Queue between upload events and slower steps (moderation, email) to smooth the peak.',
        'Managed database for entries and votes; managed sign-in for voters.',
        'Addresses cold starts (acceptable for background steps), concurrency limits and idempotency.',
        'Explains that 11 idle months make pay-per-use far cheaper than always-on servers.'
      ],
      model: `<p><b>Functions:</b> getUploadUrl (HTTP) returns a signed URL so photos go straight to object storage; makeThumbnail (storage "object created" event); moderate (queue message, calls a managed image-moderation API); sendConfirmation (queue message); castVote (HTTP); countVotes (timer, hourly).</p>
        <p><b>Managed services:</b> object storage for photos, a managed key-value/document database for entries and votes, a queue between upload and moderation/email, managed sign-in for voters, a CDN for thumbnails.</p>
        <p><b>Limits:</b> cold starts only affect background steps and the occasional vote, which is fine; the queue absorbs the last-evening peak and moderation concurrency is capped to the API's rate limit; every function is idempotent on the photo id; one vote per user is enforced by a unique key.</p>
        <p><b>Fit:</b> for 11 months the bill is close to zero, and the provider handles the peak. Always-on servers would sit idle most of the year.</p>`,
      hint: 'Let the storage service trigger the work.'
    }
  });
})();
