(function () {
  window.LESSONS.push({
    id: 'autoscaling',
    title: 'Autoscaling',
    summary: 'Adding and removing servers automatically: metric-based, scheduled and predictive scaling, warm-up time, cool-downs, and how to avoid flapping.',
    sections: [
      {
        heading: 'Following the load',
        html: `
          <p>An <b>autoscaler</b> watches a metric and changes the number of instances to keep it near a target. "Keep average CPU at 60%": if CPU climbs to 80%, it adds instances; if it drops to 30%, it removes some.</p>
          <p>Three styles:</p>
          <ul>
            <li><b>Metric-based (reactive):</b> scale on CPU, requests per instance, queue length or latency. Simple, but it always reacts <i>after</i> the load arrives.</li>
            <li><b>Scheduled:</b> "at 08:30 on weekdays, run at least 20". Great for known patterns: school mornings, a TV show, a sale.</li>
            <li><b>Predictive:</b> forecast tomorrow from past weeks and scale ahead. Works well for regular daily cycles.</li>
          </ul>`
      },
      {
        heading: 'Tune an autoscaler',
        html: `<p>The simulation runs one day of traffic for a shopping site, with a morning rise, a lunch peak and a sharp evening spike. Tune the target, the warm-up time and the minimum size, and watch capacity follow the load. Red areas are minutes when load exceeded capacity.</p>`
      },
      {
        heading: 'Warm-up and the lag',
        html: `
          <p>New instances are not useful instantly. A machine has to boot, the app has to start, caches have to fill: often 1-5 minutes, sometimes more. During that <b>warm-up</b>, the existing instances carry the extra load. That is why the target is not 95%: the headroom absorbs the rise while new instances start.</p>
          <p>For sudden spikes (a push notification to a million users) reactive scaling is simply too slow. Combine it with a scheduled or pre-warmed minimum, and with load shedding (Chapter 7) for what is left.</p>`
      },
      {
        heading: 'Avoiding flapping',
        html: `
          <p><b>Flapping</b> is scaling up, then down, then up again every few minutes. It wastes money and causes constant churn. Prevent it with:</p>
          <ul>
            <li><b>Cool-down periods:</b> after a change, wait before the next one.</li>
            <li><b>Asymmetry:</b> scale up quickly, scale down slowly (for example, only after 15 minutes below target).</li>
            <li><b>Sensible limits:</b> a minimum that covers the baseline and losing a zone, and a maximum that protects your budget and your database.</li>
          </ul>`,
        tip: 'Scale on the metric that actually limits you. If the service waits on a queue, scale workers on queue length, not CPU.'
      }
    ],
    mistakes: [
      'Setting the target so high that there is no headroom during warm-up.',
      'Relying only on reactive scaling for known, sudden spikes.',
      'Scaling down as fast as scaling up, causing flapping.',
      'Having no maximum: a bug or attack scales you into a huge bill or overwhelms the database.'
    ],
    recap: [
      'Autoscalers keep a metric near a target by adding or removing instances.',
      'Reactive, scheduled and predictive scaling complement each other.',
      'Warm-up time is why headroom matters.',
      'Scale up fast, down slowly; set a minimum and a maximum.'
    ],
    exercises: [
      {
        id: 'as-target',
        kind: 'estimate',
        title: 'Instances for a target',
        instructions: '<p>Load is 3,600 requests per second. Each instance handles 200 per second at 100% CPU. The autoscaler targets 60% CPU. How many instances will it run?</p>',
        answer: 30,
        range: [30, 30],
        unit: 'instances',
        steps: 'At 60%, each instance takes 120 requests per second. 3,600 ÷ 120 = <b>30 instances</b>.',
        hint: 'Capacity at the target, per instance.'
      },
      {
        id: 'as-warm',
        kind: 'estimate',
        title: 'Survive the warm-up',
        instructions: '<p>30 instances run at 60% target (120 req/s each, 200 max). Load suddenly jumps 40%. New instances take 4 minutes to warm up. During those minutes, how busy (in %) are the existing 30?</p>',
        answer: 84,
        range: [82, 86],
        unit: '% CPU',
        steps: 'New load: 3,600 × 1.4 = 5,040. Per instance: 5,040 ÷ 30 = 168 of 200 = <b>84%</b>. Busy but alive. With an 80% target, they would be at 112%: overloaded.',
        hint: 'New total load ÷ 30, compared with 200.'
      },
      {
        id: 'as-metric',
        kind: 'scenario',
        type: 'choice',
        title: 'Which metric?',
        instructions: '<p>Workers take jobs from a queue and spend most of their time waiting on an external API, so their CPU is always around 10%. The queue grows to 200,000 jobs at peak. What should the autoscaler watch?</p>',
        options: [
          { text: 'CPU', why: 'It stays at 10% whatever the backlog, so the autoscaler never scales up.' },
          { text: 'Queue length (or the age of the oldest job)', why: 'Yes. That is the signal that the workers are falling behind.' },
          { text: 'Disk space', why: 'Unrelated to the backlog.' },
          { text: 'The number of developers online', why: 'Not a load signal.' }
        ],
        answer: 1,
        hint: 'What actually tells you the workers are behind?'
      }
    ],
    quiz: [
      { q: 'Reactive autoscaling always…', options: ['Acts after the load arrives', 'Predicts the future', 'Runs on a schedule', 'Avoids warm-up'], answer: 0, explain: 'It reacts to a metric.' },
      { q: 'Why not target 95% CPU?', options: ['No headroom to absorb load while new instances warm up', 'CPUs break at 95%', 'It costs more', 'Autoscalers forbid it'], answer: 0, explain: 'Latency also explodes near 100%.' },
      { q: 'Flapping is…', options: ['Scaling up and down repeatedly in a short time', 'A type of load balancer', 'A health check', 'A DNS record'], answer: 0, explain: 'Prevent with cool-downs and slow scale-down.' },
      { q: 'A TV advert airs at 20:00 every Saturday. Best approach?', options: ['Scheduled scaling before 20:00, plus reactive scaling', 'Reactive only', 'Never scale', 'Scale down at 20:00'], answer: 0, explain: 'Known spikes deserve a schedule.' },
      { q: 'Why set a maximum instance count?', options: ['To protect the budget and downstream systems like the database', 'Because clouds have no limits', 'To make scaling faster', 'It is not needed'], answer: 0, explain: 'Bugs and attacks can trigger endless scaling.' }
    ],
    project: {
      id: 'as-project',
      kind: 'decision',
      title: 'Autoscaling for exam season',
      instructions: '<p>An online exam platform is quiet most days. On exam days, 80,000 students log in within 10 minutes of the 09:00 start; instances take 3 minutes to warm up. Write the scaling policy.</p>',
      prompts: [
        { label: 'Scheduled or predictive part', rows: 3 },
        { label: 'Reactive part (metric, target, scale-up and scale-down rules)', rows: 3 },
        { label: 'Limits and protection', rows: 3 }
      ],
      checklist: [
        'Capacity for 09:00 is in place and warm before 08:50.',
        'Reactive scaling uses a metric that matches the bottleneck, with headroom.',
        'Scale-down is slow, and not during the exam.',
        'A minimum covers zone loss; a maximum protects the database.'
      ],
      model: `<ul>
        <li><b>Scheduled:</b> from the exam calendar, raise the minimum to the full exam-day size at 08:30, so instances are warm by 08:50; keep it until the last exam ends.</li>
        <li><b>Reactive:</b> requests per instance with a 60% target; scale up after 1 minute above target; scale down only after 20 minutes below, and never during an exam window.</li>
        <li><b>Limits:</b> minimum 3 per zone always; maximum sized to what the database can take; a waiting-room page if logins exceed that.</li>
      </ul>`,
      hint: 'The spike is known in advance.'
    }
  });
})();
