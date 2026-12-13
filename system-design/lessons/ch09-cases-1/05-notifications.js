(function () {
  var start = {
    nodes: [
      { id: 'svc', type: 'service', x: 40, y: 160, label: 'Product services' },
      { id: 'sms', type: 'external', x: 320, y: 60, label: 'SMS provider' },
      { id: 'mail', type: 'external', x: 320, y: 160, label: 'Email provider' },
      { id: 'push', type: 'external', x: 320, y: 260, label: 'Push service' }
    ],
    edges: [{ from: 'svc', to: 'sms' }, { from: 'svc', to: 'mail' }, { from: 'svc', to: 'push' }]
  };
  var ref = {
    nodes: [
      { id: 'svc', type: 'service', x: 20, y: 160, label: 'Product services' },
      { id: 'ns', type: 'service', x: 200, y: 160, label: 'Notification API' },
      { id: 'prefs', type: 'db', x: 200, y: 300, label: 'Preferences + templates' },
      { id: 'q', type: 'queue', x: 400, y: 160, label: 'Priority queues' },
      { id: 'w1', type: 'worker', x: 600, y: 60, label: 'SMS workers' },
      { id: 'w2', type: 'worker', x: 600, y: 160, label: 'Email workers' },
      { id: 'w3', type: 'worker', x: 600, y: 260, label: 'Push workers' },
      { id: 'sms', type: 'external', x: 800, y: 60, label: 'SMS provider' },
      { id: 'mail', type: 'external', x: 800, y: 160, label: 'Email provider' },
      { id: 'push', type: 'external', x: 800, y: 260, label: 'Push service' }
    ],
    edges: [{ from: 'svc', to: 'ns', mode: 'async' }, { from: 'ns', to: 'prefs' }, { from: 'ns', to: 'q', mode: 'async' }, { from: 'q', to: 'w1', mode: 'async' }, { from: 'q', to: 'w2', mode: 'async' }, { from: 'q', to: 'w3', mode: 'async' }, { from: 'w1', to: 'sms' }, { from: 'w2', to: 'mail' }, { from: 'w3', to: 'push' }]
  };

  window.LESSONS.push({
    id: 'notifications',
    title: 'Case Study: Notification System',
    summary: 'Design a notification platform used by every product team: channels (push, email, SMS), user preferences and quiet hours, priorities, rate limits per user, retries and deduplication, and tracking delivery.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> product services ask to notify a user about an event; the platform picks channels from the user\'s preferences; templates per language; priorities (a security code now, a weekly digest whenever); quiet hours; per-user frequency caps; delivery tracking (sent, delivered, opened).</p>
          <p><b>Non-functional:</b> urgent notifications within seconds; no duplicates; one provider\'s outage must not stop the others; at least-once delivery with deduplication; 10 M notifications per minute during campaigns.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>Normal: 2,000 notifications/s; campaigns: <b>170,000/s</b> for a few minutes.</li>
            <li>Providers have their own rate limits (an SMS provider might allow 500/s per account), so the platform must queue and pace.</li>
            <li>Cost: SMS costs cents each; email fractions of a cent; push is almost free. Channel choice is a cost decision too.</li>
          </ul>`
      },
      {
        heading: 'High-level design',
        html: `
          <p>Step through the pipeline: a request is accepted and stored, preferences decide the channels, messages wait in priority queues, channel workers call the providers with retries, and the results are tracked.</p>`
      },
      {
        heading: 'Deep dive: priorities, retries and duplicates',
        html: `
          <ul>
            <li><b>Priority queues:</b> separate queues (or topics) for critical, normal and bulk; workers always drain critical first. A marketing campaign must never delay a login code.</li>
            <li><b>Per-channel workers:</b> each channel has its own pool and pacing, so a slow SMS provider only slows SMS (bulkheads).</li>
            <li><b>Retries:</b> transient provider errors retried with backoff; after the limit, fall back to another channel or provider, then a DLQ.</li>
            <li><b>Deduplication:</b> callers send an idempotency key (for example, "order-81-shipped"); the platform ignores repeats.</li>
            <li><b>Respecting the user:</b> preferences, unsubscribes, quiet hours (hold until morning unless critical) and frequency caps are checked before queueing.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Provider outage:</b> circuit breaker per provider, failover to a secondary provider.</li>
            <li><b>Campaign spikes:</b> queues absorb them; workers scale on queue age; bulk messages are paced to provider limits.</li>
            <li><b>At 10x:</b> partition queues by user id, move preference checks to a cached service, and add regional providers.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Every product team calling providers directly with its own retry logic.',
      'One queue for everything, so campaigns delay security codes.',
      'No deduplication, so retries send the same SMS twice.',
      'Ignoring quiet hours and frequency caps.'
    ],
    recap: [
      'One platform owns channels, preferences, templates and tracking.',
      'Priority queues keep critical messages fast.',
      'Per-channel workers isolate slow providers.',
      'Retries with fallback; idempotency keys stop duplicates.',
      'Check preferences, quiet hours and caps before sending.'
    ],
    exercises: [
      {
        id: 'ntf-design',
        kind: 'design',
        title: 'Build the notification platform',
        instructions: '<p>Product services call providers directly. Put a <b>notification API</b> in between (reached asynchronously), with a <b>preferences database</b>, a <b>queue</b>, and one <b>worker pool per channel</b> (at least 3 workers) calling the providers.</p>',
        palette: ['service', 'db', 'queue', 'stream', 'worker', 'external', 'cache'],
        starter: start,
        rubric: [
          { text: 'Product services no longer call providers directly', noEdge: ['service', 'external'], why: 'Route everything through the platform.' },
          { text: 'A notification API reads preferences', edge: ['service', 'db'], why: 'Add a preferences store.' },
          { text: 'Notifications are queued', asyncEdge: ['service', ['queue', 'stream']], why: 'Queue between the API and workers.' },
          { text: 'At least 3 channel worker pools', has: 'worker', min: 3, why: 'One pool per channel.' },
          { text: 'Workers call the providers', edge: ['worker', 'external'], why: 'Connect each worker to its provider.' }
        ],
        reference: ref,
        referenceNote: '<p>The API checks preferences and caps, then enqueues by priority; each channel\'s workers pace and retry calls to their provider, with fallbacks.</p>',
        hint: 'Remove the direct arrows to providers first.'
      },
      {
        id: 'ntf-pace',
        kind: 'estimate',
        title: 'Pacing a campaign',
        instructions: '<p>A campaign needs to send 3.6 million SMS. The provider allows 400 messages per second on your account. How many hours will it take at full speed?</p>',
        answer: 2.5,
        range: [2.4, 2.6],
        unit: 'hours',
        steps: '3,600,000 ÷ 400 = 9,000 s = <b>2.5 hours</b>. Plan campaigns around provider limits, and keep capacity for urgent messages.',
        hint: 'Messages ÷ rate, then to hours.'
      }
    ],
    quiz: [
      { q: 'Why separate priority queues?', options: ['Bulk campaigns must not delay urgent messages', 'To save storage', 'Providers require it', 'For encryption'], answer: 0, explain: 'Critical first.' },
      { q: 'Per-channel worker pools give…', options: ['Isolation: a slow SMS provider only slows SMS', 'Faster email always', 'Cheaper SMS', 'Fewer templates'], answer: 0, explain: 'Bulkheads.' },
      { q: 'Duplicates are prevented by…', options: ['Idempotency keys from callers', 'Sending twice', 'Longer timeouts', 'Bigger queues'], answer: 0, explain: 'Repeat requests are ignored.' },
      { q: 'A non-critical message during quiet hours should…', options: ['Be held until morning', 'Be sent anyway', 'Be deleted', 'Be sent by SMS'], answer: 0, explain: 'Respect the user.' },
      { q: 'If an SMS provider is down, a good platform…', options: ['Opens a breaker and fails over to another provider or channel', 'Retries forever', 'Drops all messages', 'Stops email too'], answer: 0, explain: 'Fallbacks.' }
    ],
    project: {
      id: 'ntf-project',
      kind: 'decision',
      title: 'Notifications for a bank',
      instructions: '<p>A bank sends: login codes, fraud alerts, transaction alerts, statements and marketing. Design priorities, channels and rules.</p>',
      prompts: [
        { label: 'Priority and channel per notification type', rows: 4 },
        { label: 'Rules (preferences, quiet hours, caps) and exceptions', rows: 3 },
        { label: 'Failure handling and tracking', rows: 2 }
      ],
      checklist: [
        'Codes and fraud alerts critical, multi-channel fallback.',
        'Marketing respects opt-outs, quiet hours and caps.',
        'Security messages bypass quiet hours but not channel safety.',
        'Delivery tracked for audits.'
      ],
      model: `<ul>
        <li><b>Critical:</b> login codes (SMS, fallback voice), fraud alerts (push + SMS). <b>Normal:</b> transaction alerts (push, email fallback). <b>Bulk:</b> statements (email), marketing (email/push, opt-in only).</li>
        <li><b>Rules:</b> critical ignores quiet hours; marketing max 2/week, never 21:00-08:00 local time.</li>
        <li><b>Failure:</b> two SMS providers with breakers; every send recorded with status for audit; DLQ reviewed daily.</li>
      </ul>`,
      hint: 'What happens if a fraud alert is late?'
    }
  });
})();
