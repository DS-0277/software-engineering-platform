// Cloud Computing · Chapter 9 · Alerting, on-call and incident response
window.LESSONS.push({
  id: "alerting",
  title: "Alerting, on-call and incident response",
  summary: "Page people only for what users feel, use burn-rate alerts, run incidents calmly and learn with blameless postmortems.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team gets 200 alerts a week: CPU high, disk 80%, a single failed health check. Most need no action, so people start ignoring them, and then miss the one that mattered. This is <b>alert fatigue</b>.</p><p>Good alerting pages a human only when users are being hurt, or soon will be, and something must be done now. Everything else becomes a ticket or a dashboard.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Alert on <b>symptoms</b> (users see errors or slowness) rather than <b>causes</b> (CPU is high). The best symptom alerts use the error budget’s <b>burn rate</b>: how fast you are spending it compared with the allowed pace. A burn rate of 1 spends exactly the budget over the window. A burn rate of 14.4 would spend a 30-day budget in about two days.</p><p>Burn rate is the observed failure rate divided by the allowed one. If the SLO allows 1 failure per thousand and you see 10 per thousand, the burn rate is 10.</p><p><strong>Burn rate</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Multi-window burn-rate alerts reduce noise: page if the burn rate is high over both a long window (1 hour) and a short one (5 minutes), so a brief blip does not page but a real, ongoing problem does, and the page clears quickly once fixed. Slower burns become tickets.</p><p>During an incident, roles keep things calm: an <b>incident commander</b> coordinates and decides, a <b>communications lead</b> updates stakeholders and a status page, and <b>responders</b> investigate. The first goal is to <b>mitigate</b> (roll back, fail over, shed load), not to find the root cause.</p><p>Afterwards, a <b>blameless postmortem</b> records the timeline, impact, contributing factors and action items. It asks how the system allowed the mistake, not who made it, so people share what really happened.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Detect the problem from a symptom alert</li><li>Declare an incident and assign a commander</li><li>Mitigate impact, for example by rolling back</li><li>Write a blameless postmortem with action items</li></ol><p>Every page should have a <b>runbook</b>: a short document saying what the alert means, how to check it and the first safe actions to take.</p><p>Further reading online · <a href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">Google SRE workbook · Alerting on SLOs</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Alerting and incident tools.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Alarms and alerts</td><td>CloudWatch alarms</td><td>Azure Monitor alerts</td><td>Cloud Monitoring alerting policies</td></tr><tr><td>Notification routing</td><td>Amazon SNS, AWS Chatbot</td><td>Action groups</td><td>Notification channels</td></tr><tr><td>Incident management</td><td>AWS Systems Manager Incident Manager</td><td>Azure Monitor + third-party</td><td>Third-party (PagerDuty, Opsgenie and others)</td></tr><tr><td>Provider status</td><td>AWS Health Dashboard</td><td>Azure Service Health</td><td>Google Cloud Service Health</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Paging on causes like CPU or disk.</b> High CPU without user impact is not an emergency. Page on symptoms.</li><li><b>Alerts without runbooks.</b> The on-call person wastes time at 3 a.m. guessing.</li><li><b>Hunting for root cause before mitigating.</b> Stop the bleeding first: roll back or fail over.</li><li><b>Postmortems that blame a person.</b> People hide details next time. Fix the system.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Page on SLO burn rate with multi-window alerts; ticket slower burns.</li><li>Every alert is actionable and has a runbook.</li><li>Run incidents with clear roles and regular updates.</li><li>Hold blameless postmortems and track action items to done.</li></ol>`
    }
  ],
  recap: [
    "Page on user-facing symptoms, not on causes.",
    "Burn rate = observed failure rate ÷ allowed failure rate.",
    "Mitigate first, investigate later.",
    "Blameless postmortems fix systems, not people."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "alerting-math",
      title: "Calculate burn rate",
      instructions: `<p>The SLO allows 1 failed request per thousand. Right now 10 per thousand fail. What is the burn rate?</p>`,
      unit: "×",
      answer: 10,
      range: [9.99, 10.01],
      steps: "10 ÷ 1 = 10. The budget is being spent ten times faster than allowed.",
      hint: "Divide observed by allowed."
    },
    {
      kind: "scenario",
      type: "order",
      id: "alerting-order",
      title: "Handle an incident",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Detect the problem from a symptom alert",
        "Declare an incident and assign a commander",
        "Mitigate impact, for example by rolling back",
        "Write a blameless postmortem with action items"
      ],
      hint: "Detection comes first.",
      explain: "Detect → declare → mitigate → learn."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "alerting-sort",
      title: "Page or ticket?",
      instructions: "<p>Sort each alert.</p>",
      buckets: ["Page now", "Ticket"],
      items: [
        {
          text: "Checkout errors burning the budget 14× fast for an hour",
          bucket: "Page now",
          why: "Users are hurt and the budget will be gone soon."
        },
        {
          text: "Disk on a log server at 70% and growing slowly",
          bucket: "Ticket",
          why: "Needs action this week, not at 3 a.m."
        },
        {
          text: "CPU at 90% but latency and errors normal",
          bucket: "Ticket",
          why: "No user impact."
        },
        {
          text: "Login success rate dropped from 99.9% to 80%",
          bucket: "Page now",
          why: "Severe user impact."
        }
      ],
      hint: "Are users hurt right now?"
    }
  ],
  quiz: [
    {
      q: "What should page an engineer at night?",
      options: ["User-facing symptoms that need action now", "Any CPU spike", "Every log line"],
      answer: 0,
      explain: "Page only on urgent, actionable impact."
    },
    {
      q: "Burn rate 1 means…",
      options: ["The budget lasts exactly the window", "The budget is gone", "No errors"],
      answer: 0,
      explain: "Spending at the allowed pace."
    },
    {
      q: "Why use two windows for burn-rate alerts?",
      options: [
        "To avoid paging on brief blips and clear quickly after fixes",
        "To double the pages",
        "Required by law"
      ],
      answer: 0,
      explain: "Long and short windows together."
    },
    {
      q: "What is the first goal during an incident?",
      options: ["Mitigate user impact", "Find who caused it", "Write the postmortem"],
      answer: 0,
      explain: "Stop the bleeding first."
    },
    {
      q: "What does a runbook contain?",
      options: ["What an alert means and first safe actions", "Employee salaries", "Source code only"],
      answer: 0,
      explain: "Runbooks guide responders."
    },
    {
      q: "What makes a postmortem blameless?",
      options: ["It focuses on system causes, not individuals", "Nobody writes it", "It is secret"],
      answer: 0,
      explain: "People share honestly when not blamed."
    },
    {
      q: "Who coordinates during an incident?",
      options: ["The incident commander", "The newest engineer", "The cloud provider"],
      answer: 0,
      explain: "One person coordinates and decides."
    }
  ],
  project: {
    id: "alerting-project",
    title: "Fix a noisy pager",
    kind: "decision",
    instructions: `<p>An on-call engineer received 60 pages last week. Only 3 needed action. The service has an availability SLO of 99.9%.</p>`,
    prompts: [
      {
        label: "What alerts would you remove, change or add?",
        rows: 4
      },
      {
        label: "How would you know the change worked?",
        rows: 3
      }
    ],
    checklist: [
      "I replaced cause alerts with symptom alerts.",
      "I used burn-rate paging and ticketed slow burns.",
      "I added runbooks and a success measure."
    ],
    model: `<p>Turn CPU, disk and single-health-check alerts into tickets or dashboards. Add multi-window burn-rate pages on the availability SLO: page at about 14× burn over 1 hour (confirmed over 5 minutes) and 6× over 6 hours; send 1× burns over 3 days as tickets. Write a runbook for each remaining page. Measure pages per week and the share that needed action; aim for few pages, nearly all actionable.</p>`,
    hint: "Most pages were not about users.",
    stretch: [
      "How would you handle a dependency that you do not control, such as a payment provider?"
    ]
  }
});
