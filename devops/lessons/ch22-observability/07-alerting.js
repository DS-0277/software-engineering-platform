window.LESSONS.push({
  id: 'alerting',
  title: 'Alerts worth waking for',
  summary: 'An alarm at three in the morning must be true, urgent, and something a person can do something about.',
  sections: [
    {
      heading: 'Symptoms, not causes',
      html: `
<p>"CPU at 90 %" wakes somebody, and then nothing is wrong: the nightly report is running. "5 % of the orders fail" is always worth getting up for, whatever the reason. So:</p>
<ul><li><b>Wake people</b> (page) for what guests notice: errors, slowness, no orders any more.</li><li><b>A ticket</b> for what will become a problem: disk full in four days, certificate running out.</li><li><b>Nothing</b> for what is only interesting. That is what the dashboard is for.</li></ul>
<p>Too many alarms are worse than too few: whoever is woken five times for nothing no longer reads the sixth.</p>
`
    },
    {
      heading: 'A rule',
      html: `
<p><code>for: 5m</code> means: only when it has been true for five minutes without a break. This swallows short hiccups. It costs five minutes, though. A long window in <code>rate</code> has a similar effect.</p>
`,
      examples: [
        { caption: 'rules.yaml', noRun: true, lang: 'yaml', code: `groups:
  - name: cafe
    rules:
      - alert: OrdersFail
        expr: |
          sum(rate(http_requests_total{route="/orders",code="500"}[5m]))
          / sum(rate(http_requests_total{route="/orders"}[5m])) > 0.05
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "More than 5 % of the orders fail"
          runbook: "https://wiki.example/runbooks/orders-fail"` }
      ]
    },
    {
      heading: 'Who gets it, and how often?',
      html: `
<p>Prometheus finds that something is wrong. The <b>Alertmanager</b> decides what happens with it:</p>
<ul><li><b>Group</b>: 40 pods are gone. One message, not forty (<code>group_by</code>).</li><li><b>Route</b>: <code>severity: page</code> to the phone, <code>severity: ticket</code> to the board.</li><li><b>Silence</b>: during maintenance, for a limited time.</li><li><b>Inhibit</b>: if the whole cluster is down, the 30 alarms of its services say nothing new.</li></ul>
`,
      tip: 'Every alarm needs a <b>runbook</b>: What does it mean? What do I look at first? What can I do? If nobody can write this, the alarm is not finished.'
    }
  ],
  exercises: [
    {
      id: 'alerting-1',
      title: 'To the right person',
      instructions: `<p>Complete <code>alertmanager.yml</code>:</p>
<ol><li>Everything goes to the receiver <code>board</code> by default, grouped by <code>alertname</code>.</li><li><code>severity="page"</code> goes to <code>phone</code>.</li><li>But: alarms of the team <code>kitchen</code> (<code>team="kitchen"</code>) with <code>severity="page"</code> go to <code>kitchen-phone</code>.</li><li>Test each one: <code>amtool config routes test --config.file=alertmanager.yml severity=page team=kitchen</code></li></ol>`,
      kind: 'ops',
      files: {
      'alertmanager.yml': `route:
  receiver: board
  group_by: [alertname]
  routes: []

receivers:
  - name: board
  - name: phone
  - name: kitchen-phone
`
    },
      open: ["alertmanager.yml"],
      boards: [],
      world: function () { return {cwd: 'cafe'}; },
      goals: [
      { t: 'The file is correct', f: function (w, h) { return (h.sh('amtool check-config alertmanager.yml').code === 0 && h.yml('alertmanager.yml')[0].route.routes.length > 0); } },
      { t: 'A normal page goes to the phone', f: function (w, h) { return (/^phone$/m.test(h.sh('amtool config routes test --config.file=alertmanager.yml severity=page').out)); } },
      { t: 'Those of the kitchen go to the kitchen', f: function (w, h) { return (/^kitchen-phone$/m.test(h.sh('amtool config routes test --config.file=alertmanager.yml severity=page team=kitchen').out)); } },
      { t: 'A ticket goes to the board, also from the kitchen', f: function (w, h) { return (/^board$/m.test(h.sh('amtool config routes test --config.file=alertmanager.yml severity=ticket team=kitchen').out) && h.yml('alertmanager.yml')[0].route.routes.length > 0); } }
    ],
      hint: 'The first route that fits wins. So the more specific one comes first (or inside the other).',
      solution: { files: {
      'alertmanager.yml': `route:
  receiver: board
  group_by: [alertname]
  routes:
    - matchers: ['severity="page"', 'team="kitchen"']
      receiver: kitchen-phone
    - matchers: ['severity="page"']
      receiver: phone

receivers:
  - name: board
  - name: phone
  - name: kitchen-phone
`
    }, run: `amtool check-config alertmanager.yml
amtool config routes test --config.file=alertmanager.yml severity=page team=kitchen
amtool config routes test --config.file=alertmanager.yml severity=page
amtool config routes test --config.file=alertmanager.yml severity=ticket team=kitchen` }
    },
    {
      id: 'alerting-2',
      title: 'Wake somebody, write a ticket, or nothing?',
      instructions: `<p>What should happen in each case?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wake', 'Ticket', 'Nothing'],
      items: [
      { text: '8 % of the orders have been failing for five minutes', bucket: 'Wake', why: 'Guests notice it, and it does not go away by itself.' },
      { text: 'No order for 15 minutes, on a Friday at noon', bucket: 'Wake', why: 'Something is broken, even if everything looks green.' },
      { text: 'The disk will be full in four days', bucket: 'Ticket', why: 'Important, but not tonight.' },
      { text: 'The certificate runs out in 20 days', bucket: 'Ticket', why: 'Somebody should look at why it was not renewed automatically.' },
      { text: 'The processor is at 90 % while the report is being calculated', bucket: 'Nothing', why: 'It is working. That is what it is for.' },
      { text: 'One of three pods was restarted once', bucket: 'Nothing', why: 'Kubernetes has already dealt with it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>for: 5m</code> in a rule do?', options: ['The alarm rings for five minutes', 'The condition must be true for five minutes without a break before it rings', 'The query looks five minutes ahead', 'The alarm is repeated every five minutes'], answer: 1, explain: 'Short hiccups are swallowed, but real trouble is reported five minutes later.' },
    { q: 'Which alarm is worth waking somebody for?', options: ['A pod was restarted', 'CPU above 80 %', 'More than 5 % of the orders fail', 'A new version has been released'], answer: 2, explain: 'It is noticeable for guests, urgent, and somebody can do something.' },
    { q: '40 pods are lost at the same time. How do you avoid 40 messages?', options: ['Longer thresholds', 'By grouping in the Alertmanager', 'With fewer pods', 'By switching the phone off'], answer: 1, explain: 'One message with a list helps. Forty hide each other.' }
  ],
  project:
  {
    id: 'alerting-p',
    title: 'An alarm with its own test',
    instructions: `<p>Rules are code, so test them. In <code>rules.yaml</code>, write the alarm <code>QueueStuck</code>: the queue <code>orders</code> is longer than 50 for 10 minutes, <code>severity: page</code>, with <code>summary</code> and <code>runbook</code>.</p>
<p>Then complete <code>rules_test.yaml</code>, and run <code>promtool test rules rules_test.yaml</code>. It should check two cases:</p>
<ol><li>The queue is at 80 for 15 minutes: the alarm rings.</li><li>The queue is at 80 for only 5 minutes, then at 2: it does not ring at 15 minutes.</li></ol>`,
    kind: 'ops',
    files: {
    'rules.yaml': `groups:
  - name: worker
    rules: []
`,
    'rules_test.yaml': `rule_files:
  - rules.yaml

evaluation_interval: 1m

tests:
  - interval: 1m
    input_series:
      - series: 'orders_queue_length{queue="orders"}'
        values: '80x20'          # 80, twenty times more
    alert_rule_test:
      - eval_time: 15m
        alertname: QueueStuck
        exp_alerts:
          - exp_labels:
              severity: page
              queue: orders

  # the second case: values '80x5 2x15', exp_alerts: []
`
  },
    open: ["rules.yaml","rules_test.yaml"],
    boards: [],
    world: function () { return {cwd: 'cafe'}; },
    goals: [
    { t: 'The rule is complete', f: function (w, h) { return ((r => r && r.for === '10m' && r.labels.severity === 'page' && r.annotations.summary && r.annotations.runbook)(h.yml('rules.yaml')[0].groups[0].rules.filter(r => r.alert === 'QueueStuck')[0])); } },
    { t: 'Two cases are tested', f: function (w, h) { return (h.yml('rules_test.yaml')[0].tests.length >= 2 && h.yml('rules_test.yaml')[0].tests.some(t => t.alert_rule_test[0].exp_alerts.length === 0)); } },
    { t: 'Both pass', f: function (w, h) { return (h.ran(/promtool test rules/) && h.sh('promtool test rules rules_test.yaml').code === 0); } }
  ],
    solution: { files: {
    'rules.yaml': `groups:
  - name: worker
    rules:
      - alert: QueueStuck
        expr: orders_queue_length{queue="orders"} > 50
        for: 10m
        labels:
          severity: page
        annotations:
          summary: "More than 50 orders have been waiting for ten minutes"
          runbook: "https://wiki.example/runbooks/queue-stuck"
`,
    'rules_test.yaml': `rule_files:
  - rules.yaml

evaluation_interval: 1m

tests:
  - interval: 1m
    input_series:
      - series: 'orders_queue_length{queue="orders"}'
        values: '80x20'
    alert_rule_test:
      - eval_time: 15m
        alertname: QueueStuck
        exp_alerts:
          - exp_labels:
              severity: page
              queue: orders
            exp_annotations:
              summary: "More than 50 orders have been waiting for ten minutes"
              runbook: "https://wiki.example/runbooks/queue-stuck"

  - interval: 1m
    input_series:
      - series: 'orders_queue_length{queue="orders"}'
        values: '80x5 2x15'
    alert_rule_test:
      - eval_time: 15m
        alertname: QueueStuck
        exp_alerts: []
`
  }, run: `promtool check rules rules.yaml
promtool test rules rules_test.yaml` }
  }
});
