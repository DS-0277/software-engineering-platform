window.LESSONS.push({
  id: 'slos',
  title: 'SLOs you can run',
  summary: 'From a promise to guests, to a number, to a query that decides whether you may release today.',
  sections: [
    {
      heading: '100 % is the wrong goal',
      html: `
<p>Nobody notices the difference between 99.99 % and 100 %: the guest's own phone fails more often. But each additional nine costs roughly ten times the effort, and stops every change. So you decide <b>together</b> how good is good enough:</p>
<ul><li><b>SLI</b> (indicator): what you measure. "Share of the requests to <code>/orders</code> that succeed within one second."</li><li><b>SLO</b> (objective): what you want. "99.5 % of them, over 30 days."</li><li><b>Error budget</b>: what is left. 0.5 % <b>may</b> fail. With a million orders, those are 5000.</li><li><b>SLA</b>: a contract with a penalty. Always weaker than your own SLO, so that you notice first.</li></ul>
`
    },
    {
      heading: 'In minutes',
      html: `
<div class="tbl"><table><tr><th>SLO</th><th>Complete outage allowed in 30 days</th></tr><tr><td>99 %</td><td>7 hours 12 minutes</td></tr><tr><td>99.5 %</td><td>3 hours 36 minutes</td></tr><tr><td>99.9 %</td><td>43 minutes</td></tr><tr><td>99.99 %</td><td>4 minutes 19 seconds</td></tr></table></div>
<p>At 99.99 %, nobody can get up, read and repair in time. This needs machines that switch over by themselves.</p>
`
    },
    {
      heading: 'The budget decides',
      html: `
<p>An SLO that has no consequences is a decoration. So agree beforehand:</p>
<ul><li><b>Budget left</b>: release, try things out, practise failures.</li><li><b>Budget nearly used up</b>: only small, careful changes.</li><li><b>Budget gone</b>: only repairs and stability, until there is budget again.</li></ul>
<p>That ends the eternal quarrel "faster!" against "safer!". Both look at the same number.</p>
`
    },
    {
      heading: 'Burn rate',
      html: `
<p>How fast is the budget being used up? <b>Burn rate 1</b> means: exactly used up at the end of the 30 days. <b>14.4</b> means: 2 % of the budget in a single hour, everything gone in about two days. That is worth waking somebody for:</p>
<p>The long window (1 h) makes sure that it matters. The short one (5 min) makes sure that it is <b>still</b> going on, so the alarm stops soon after the repair.</p>
`,
      examples: [
        { caption: 'Alarm by burn rate, for an SLO of 99.5 %', noRun: true, lang: 'yaml', code: `- alert: BudgetBurnsFast
  expr: |
    job:orders:errors1h > (14.4 * 0.005)
    and
    job:orders:errors5m > (14.4 * 0.005)` }
      ],
      tip: 'Measure as close to the guests as possible, such as at the load balancer. An API that is not running at all counts no errors.'
    }
  ],
  exercises: [
    {
      id: 'slos-1',
      title: 'From promise to alarm',
      instructions: `<p>The promise: "99.5 % of all requests to <code>/orders</code> succeed." On the board you see three hours: a strong outage and a harmless hiccup.</p>
<ol><li>In <code>queries.txt</code>: <code>sli:</code> the share of <b>successful</b> requests to <code>/orders</code> in the last 3 hours (<code>[3h]</code>). <code>burn:</code> the present burn rate: error rate of the last hour, divided by the 0.005 that are allowed.</li><li>In <code>rules.yaml</code>: complete the alarm. It should ring when the burn rate is above 14.4 in the last hour <b>and</b> in the last 5 minutes.</li></ol>`,
      kind: 'ops',
      files: {
      'queries.txt': `sli:
burn:
`,
      'rules.yaml': `groups:
  - name: slo
    rules:
      - alert: BudgetBurnsFast
        expr: |
          sum(rate(http_requests_total{route="/orders",code="500"}[1h]))
          / sum(rate(http_requests_total{route="/orders"}[1h])) > 0.005
        labels:
          severity: page
`
    },
      open: ["queries.txt","rules.yaml"],
      boards: ["metrics","alerts"],
      world: function () { return {cwd: 'cafe', trouble: [[-3600, -1200, 'orders fail']], ...CAFE.watch({ err: function (t, r) { return r !== '/orders' ? 0.001 : t > -3600 && t < -1200 ? 0.35 : t > -8000 && t < -7940 ? 0.3 : 0.001; } })}; },
      goals: [
      { t: 'The SLI as a query', f: function (w, h) { return (Math.abs((OPS.list(h.ask('sli').result)[0] || {}).v - h.prom('1 - sum(rate(http_requests_total{route="/orders",code="500"}[3h])) / sum(rate(http_requests_total{route="/orders"}[3h]))')) < 0.0005); } },
      { t: 'The burn rate', f: function (w, h) { return (h.same('burn', 'sum(rate(http_requests_total{route="/orders",code="500"}[1h])) / sum(rate(http_requests_total{route="/orders"}[1h])) / 0.005')); } },
      { t: 'The rule has two windows and the right threshold', f: function (w, h) { return (/\[1h\]/.test(h.file('rules.yaml')) && /\[5m\]/.test(h.file('rules.yaml')) && /\band\b/.test(h.file('rules.yaml')) && h.sh('promtool check rules rules.yaml').code === 0); } },
      { t: 'The outage is reported within 15 minutes, the hiccup is not', f: function (w, h) { return ((s => !s.error && !s.missed.length && !s.wrong && s.late <= 900)(OPS.alertScore(w, h.file('rules.yaml')))); } }
    ],
      query: 'sum(rate(http_requests_total{route="/orders",code="500"}[5m])) / sum(rate(http_requests_total{route="/orders"}[5m]))',
      solution: { files: {
      'queries.txt': `sli: 1 - sum(rate(http_requests_total{route="/orders",code="500"}[3h])) / sum(rate(http_requests_total{route="/orders"}[3h]))
burn: sum(rate(http_requests_total{route="/orders",code="500"}[1h])) / sum(rate(http_requests_total{route="/orders"}[1h])) / 0.005
`,
      'rules.yaml': `groups:
  - name: slo
    rules:
      - alert: BudgetBurnsFast
        expr: |
          (sum(rate(http_requests_total{route="/orders",code="500"}[1h]))
          / sum(rate(http_requests_total{route="/orders"}[1h])) > 14.4 * 0.005)
          and
          (sum(rate(http_requests_total{route="/orders",code="500"}[5m]))
          / sum(rate(http_requests_total{route="/orders"}[5m])) > 14.4 * 0.005)
        labels:
          severity: page
`
    }, run: `promtool check rules rules.yaml` }
    }
  ],
  quiz: [
    { q: 'What is an error budget?', options: ['Money for repairs', 'The share of failures that the SLO allows', 'The number of mistakes a person may make', 'A list of known errors'], answer: 1, explain: 'With an SLO of 99.9 %, the budget is 0.1 %. It may be spent, for example on releases.' },
    { q: 'The budget for this month is used up. What happens in a team that takes SLOs seriously?', options: ['Somebody gets a warning', 'The SLO is lowered quietly', 'New features wait, stability comes first', 'Nothing'], answer: 2, explain: 'And this was agreed beforehand, not in the middle of the quarrel.' },
    { q: 'Why does the alarm look at a long and a short window?', options: ['For two different teams', 'The long one shows that it matters, the short one that it is still going on', 'Because Prometheus requires two', 'So that it rings twice'], answer: 1, explain: 'With only the long window, it would continue to ring for an hour after the repair.' }
  ],
  project:
  {
    id: 'slos-p',
    title: 'An SLO for the café',
    instructions: `<p>Write an SLO that both the kitchen and the programmers could sign.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do guests notice?', placeholder: 'One sentence, without technical words', rows: 4 }, { label: 'The SLI', placeholder: 'What is counted, where is it measured?', rows: 4 }, { label: 'The goal and the period', placeholder: 'And why not a nine more?', rows: 4 }, { label: 'What happens when the budget is gone? |', placeholder: '', rows: 4 }],
    checklist: ['The SLI is a share: good events divided by all events', 'The consequence is concrete'],
    model: `<p><b>Guests notice:</b> Whether their order goes through, without waiting for long.</p>
<p><b>SLI:</b> Orders answered successfully within one second, divided by all orders. Measured at the load balancer.</p>
<p><b>Goal:</b> 99.5 % over 30 days. That is 3.6 hours of outage. For 99.9 %, somebody would have to be on duty at night, which three people cannot do, and the bakery opens at seven.</p>
<p><b>Budget gone:</b> No new features until the last 7 days are above the goal again. Repairs and changes for stability are allowed. Exceptions are decided by the kitchen <b>and</b> the team lead together, in writing.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
