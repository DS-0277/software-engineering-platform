(function () {
  window.LESSONS.push({
    id: 'slos-alerts',
    title: 'SLOs, Alerts and On-Call',
    summary: 'Defining reliability as users see it: SLIs and SLOs, error budgets, golden signals and the RED and USE methods, burn-rate alerts, and avoiding alert fatigue on call.',
    sections: [
      {
        heading: 'SLIs, SLOs and error budgets',
        html: `
          <ul>
            <li><b>SLI</b> (service level indicator): a measurement of what users experience, usually as a ratio: <i>good requests ÷ all requests</i>. "Checkout requests that succeed within 1 second."</li>
            <li><b>SLO</b> (objective): the target for the SLI over a window: "99.9% over 30 days".</li>
            <li><b>Error budget:</b> what the SLO allows to fail: 0.1% of requests over 30 days. If you have budget left, you can ship fast and take risks; if it is spent, you slow down and fix reliability.</li>
          </ul>
          <p>An SLA is a contract with customers, with penalties; SLOs are internal and should be stricter than any SLA.</p>`
      },
      {
        heading: 'What to measure',
        html: `
          <ul>
            <li><b>Golden signals:</b> latency, traffic, errors, saturation.</li>
            <li><b>RED</b> (for request-driven services): Rate, Errors, Duration.</li>
            <li><b>USE</b> (for resources such as CPU, disks, pools): Utilisation, Saturation, Errors.</li>
          </ul>
          <p>Alert on <b>symptoms users feel</b> (errors, latency), and use causes (CPU, queue length) on dashboards to diagnose.</p>`
      },
      {
        heading: 'Tune burn-rate alerts',
        html: `
          <p>A <b>burn rate</b> is how fast you are spending the error budget: burn rate 1 spends exactly the budget over the window; 14.4 spends a 30-day budget in about 2 days. Good alerts page a human when the burn rate is high over both a long and a short window (so the alert is real and still happening), and send a ticket for slow burns.</p>
          <p>Use the chart below: an incident burns budget; adjust the alert threshold and window and see whether it pages in time, too late, or for noise.</p>`
      },
      {
        heading: 'On-call that people can survive',
        html: `
          <ul>
            <li>Every page must be <b>urgent, actionable and real</b>. If the response is "ignore it", delete or change the alert.</li>
            <li>Each alert links to a <b>runbook</b>: what it means, how to check, how to mitigate.</li>
            <li>Track pages per shift; too many cause <b>alert fatigue</b>, and real alerts get missed.</li>
            <li>Blameless post-incident reviews turn incidents into fixes.</li>
          </ul>`,
        tip: '100% is the wrong reliability target. Users cannot tell 99.99% from 100%, and chasing it stops all change.'
      }
    ],
    mistakes: [
      'SLOs on server metrics (CPU) instead of user experience.',
      'Paging on every spike, causing alert fatigue.',
      'An SLO of 100%.',
      'Alerts with no runbook or owner.'
    ],
    recap: [
      'SLIs measure user experience; SLOs set targets; error budgets allow failure.',
      'Use golden signals, RED for services and USE for resources.',
      'Alert on symptoms; diagnose with causes.',
      'Burn-rate alerts on two windows page for real, ongoing problems.',
      'Every page should be urgent, actionable and have a runbook.'
    ],
    exercises: [
      {
        id: 'slo-budget',
        kind: 'estimate',
        title: 'Error budget in minutes',
        instructions: '<p>An availability SLO is 99.9% over 30 days. How many minutes of full downtime does the error budget allow?</p>',
        answer: 43.2,
        range: [43, 43.4],
        unit: 'minutes',
        steps: '30 days = 43,200 minutes. 0.1% of that = <b>43.2 minutes</b>.',
        hint: '0.001 × minutes in 30 days.'
      },
      {
        id: 'slo-design',
        kind: 'decision',
        title: 'SLOs and alerts for checkout',
        instructions: '<p>Write SLIs, SLOs and alert rules for an online shop\'s checkout.</p>',
        prompts: [
          { label: 'SLIs (as good ÷ total)', rows: 3 },
          { label: 'SLOs and windows', rows: 2 },
          { label: 'Alerts: what pages, what tickets', rows: 3 }
        ],
        checklist: [
          'Availability and latency SLIs measured where users are (load balancer or client).',
          'SLOs below 100% with a 28-30 day window.',
          'Fast-burn page on two windows; slow-burn ticket.',
          'Runbook linked from each alert.'
        ],
        model: `<ul>
          <li><b>SLIs:</b> checkout requests not 5xx ÷ all; checkout requests faster than 1.5 s ÷ all (at the load balancer).</li>
          <li><b>SLOs:</b> 99.9% availability, 99% under 1.5 s, over 30 days.</li>
          <li><b>Alerts:</b> page if burn rate &gt; 14 over 1 h and &gt; 14 over 5 min; ticket if &gt; 3 over 6 h and over 30 min. Each links the checkout runbook.</li>
        </ul>`,
        hint: 'Measure what users get.'
      }
    ],
    quiz: [
      { q: 'An SLI is…', options: ['A measurement of user experience', 'A contract', 'A server', 'A log format'], answer: 0, explain: 'Usually good ÷ total.' },
      { q: 'An error budget of 0.1% means…', options: ['0.1% of requests may fail in the window', 'No failures allowed', '10% may fail', 'Downtime is free'], answer: 0, explain: 'From a 99.9% SLO.' },
      { q: 'RED stands for…', options: ['Rate, Errors, Duration', 'Read, Edit, Delete', 'Retry, Error, Delay', 'Region, Edge, DNS'], answer: 0, explain: 'For request-driven services.' },
      { q: 'A good page is…', options: ['Urgent, actionable and real', 'Sent for every CPU spike', 'Sent by email weekly', 'Ignored usually'], answer: 0, explain: 'Otherwise it causes fatigue.' },
      { q: 'Burn rate 1 means…', options: ['The budget will be used exactly by the end of the window', 'No errors', 'The budget is gone now', 'One error per second'], answer: 0, explain: 'Higher means faster.' }
    ],
    project: {
      id: 'slo-project',
      kind: 'decision',
      title: 'Fix a noisy on-call rotation',
      instructions: '<p>On-call engineers get 40 pages a week. Most are "CPU above 80%" and "disk above 70%", which resolve themselves. Last month a real outage was missed in the noise. Propose changes.</p>',
      prompts: [
        { label: 'Which alerts to remove, downgrade or keep', rows: 3 },
        { label: 'New alerts based on SLOs', rows: 3 },
        { label: 'Process changes', rows: 2 }
      ],
      checklist: [
        'Cause-based alerts moved to dashboards or tickets.',
        'Symptom-based burn-rate pages added.',
        'Every remaining page has a runbook.',
        'Pages per shift tracked and reviewed.'
      ],
      model: `<ul>
        <li><b>Remove/downgrade:</b> CPU and disk alerts become tickets (disk) or dashboard panels (CPU); disk pages only when predicted full within 4 hours.</li>
        <li><b>Add:</b> SLO burn-rate pages for checkout, login and search availability and latency.</li>
        <li><b>Process:</b> weekly review of every page; any page that needed no action is changed within a week.</li>
      </ul>`,
      hint: 'Page on what users feel.'
    }
  });
})();
