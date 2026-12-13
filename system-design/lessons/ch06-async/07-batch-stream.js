(function () {
  window.LESSONS.push({
    id: 'batch-stream',
    title: 'Batch vs Stream Processing',
    summary: 'Processing data in large scheduled batches or continuously as events arrive: freshness, cost and complexity, windows and late data, and the lambda and kappa shapes. (The Data Engineering shelf goes deeper.)',
    sections: [
      {
        heading: 'Two ways to process data',
        html: `
          <p><b>Batch processing</b> collects data and processes it all at once on a schedule: the nightly sales report, the weekly invoice run, retraining a model every Sunday. It is simple, efficient and easy to rerun, but results are as old as the last run.</p>
          <p><b>Stream processing</b> handles each event (or small group) as it arrives: fraud scoring within 100 ms, a live leaderboard, alerting when an error rate spikes. Results are fresh, but the system runs all the time and must cope with late, duplicate and out-of-order events.</p>`
      },
      {
        heading: 'Freshness against cost and complexity',
        html: `
          <p>Use the slider below: move from a daily batch to real-time streaming and watch freshness, cost and operational complexity change.</p>`
      },
      {
        heading: 'Windows and late data',
        html: `
          <p>Streams never end, so aggregates are computed over <b>windows</b>:</p>
          <ul>
            <li><b>Tumbling:</b> fixed, non-overlapping (sales per minute).</li>
            <li><b>Sliding:</b> overlapping (errors in the last 5 minutes, updated every 10 s).</li>
            <li><b>Session:</b> grouped by activity with gaps (one user visit).</li>
          </ul>
          <p>Events arrive late: a phone was offline and uploads an hour of taps. Should they count in the window when they <i>happened</i> (event time) or when they <i>arrived</i> (processing time)? Usually event time, with a <b>watermark</b>: "we think all events up to 12:05 have arrived". Results may be emitted early and corrected when late data turns up.</p>`
      },
      {
        heading: 'Lambda and kappa',
        html: `
          <ul>
            <li><b>Lambda:</b> run both a batch layer (accurate, slow) and a speed layer (fresh, approximate), and merge them. Two code paths to keep in agreement.</li>
            <li><b>Kappa:</b> only a stream; to recompute, replay the event log through a new version of the stream job. One code path, needs a replayable log (lesson 3).</li>
          </ul>
          <p>Many systems simply mix: streaming for the few things that must be fresh, batch for everything else.</p>`,
        tip: 'Ask "how fresh must this be, really?" A dashboard looked at once a morning does not need a streaming pipeline.'
      }
    ],
    mistakes: [
      'Building real-time streaming for reports nobody reads more than daily.',
      'Using processing time for business metrics, so offline devices skew results.',
      'Ignoring late and duplicate events in stream jobs.',
      'Running lambda architecture without a plan to keep both paths consistent.'
    ],
    recap: [
      'Batch: scheduled, simple, efficient, stale between runs.',
      'Stream: continuous, fresh, more complex and always on.',
      'Windows (tumbling, sliding, session) aggregate endless streams.',
      'Event time plus watermarks handles late data.',
      'Lambda runs batch and stream; kappa replays a log through one stream job.'
    ],
    exercises: [
      {
        id: 'bvs-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Batch or stream?',
        instructions: '<p>Choose the processing style for each.</p>',
        buckets: ['Batch', 'Stream'],
        items: [
          { text: 'Monthly payroll', bucket: 'Batch', why: 'Runs on a schedule by nature.' },
          { text: 'Blocking a fraudulent card payment', bucket: 'Stream', why: 'Must happen within the payment.' },
          { text: 'Yesterday\'s sales report for the morning meeting', bucket: 'Batch', why: 'Daily freshness is enough.' },
          { text: 'Alert when checkout errors exceed 2% for 5 minutes', bucket: 'Stream', why: 'Needs to fire within minutes.' },
          { text: 'Rebuilding product recommendations', bucket: 'Batch', why: 'Daily or hourly is fine.' }
        ],
        hint: 'How quickly does the result lose value?'
      },
      {
        id: 'bvs-window',
        kind: 'scenario',
        type: 'choice',
        title: 'Which window?',
        instructions: '<p>A game wants "points scored per player per match", where a match ends after 2 minutes with no activity. Which window fits?</p>',
        options: [
          { text: 'Tumbling 1-minute windows', why: 'Would cut matches into minutes.' },
          { text: 'Session windows with a 2-minute gap', why: 'Yes. Activity grouped until a quiet gap.' },
          { text: 'Sliding 5-minute windows', why: 'Overlapping, not per match.' },
          { text: 'No window', why: 'A stream needs some boundary.' }
        ],
        answer: 1,
        hint: 'A match is defined by activity and a gap.'
      }
    ],
    quiz: [
      { q: 'The main advantage of batch processing is…', options: ['Simplicity and efficiency', 'Freshness', 'Always-on results', 'Handling late data automatically'], answer: 0, explain: 'Run, finish, rerun if needed.' },
      { q: 'A watermark says…', options: ['Events up to this event time have probably arrived', 'The data is copyrighted', 'The window is empty', 'The job crashed'], answer: 0, explain: 'Used to close windows.' },
      { q: 'Kappa architecture recomputes by…', options: ['Replaying the log through a new stream job', 'Running a parallel batch layer', 'Restoring a backup', 'Asking users'], answer: 0, explain: 'One code path.' },
      { q: 'Errors in the last 5 minutes, updated every 10 seconds, is a…', options: ['Sliding window', 'Tumbling window', 'Session window', 'Batch job'], answer: 0, explain: 'Overlapping windows.' },
      { q: 'Business metrics should usually use…', options: ['Event time', 'Processing time', 'Server boot time', 'Random time'], answer: 0, explain: 'When it happened, not when it arrived.' }
    ],
    project: {
      id: 'bvs-project',
      kind: 'decision',
      title: 'Freshness plan for a delivery platform',
      instructions: '<p>A food delivery platform wants: live courier positions on a map, surge pricing per area every minute, daily restaurant payouts, and a weekly business review dashboard.</p>',
      prompts: [
        { label: 'Batch or stream for each, and why', rows: 4 },
        { label: 'Windows and late data for the streaming parts', rows: 3 }
      ],
      checklist: [
        'Courier map and surge pricing streamed.',
        'Payouts and weekly dashboard as batch.',
        'Surge uses 1-minute windows per area, event time, with a watermark.',
        'Late GPS points handled (dropped for the map, counted for analytics).'
      ],
      model: `<ul>
        <li><b>Stream:</b> courier positions (latest per courier, sub-second); surge pricing (tumbling 1-minute windows of orders and free couriers per area, event time, 10 s watermark).</li>
        <li><b>Batch:</b> daily payouts (exact, rerunnable, audited); weekly dashboard from the warehouse.</li>
        <li><b>Late data:</b> stale positions are ignored by the map; all points land in the warehouse for later analysis.</li>
      </ul>`,
      hint: 'Only two of the four need to be fresh.'
    }
  });
})();
