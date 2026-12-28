window.LESSONS.push({
  id: 'beyond-features-tools',
  title: 'Choosing non-functional tools',
  summary: 'Load, security, accessibility and device tools.',
  sections: [
    {
      heading: 'One tool for each worry',
      html: `
<div class="tbl"><table><tr><th>Worry</th><th>Common tools</th></tr><tr><td><b>Too slow, too many</b></td><td>k6, Gatling, JMeter, Locust. For pages: Lighthouse</td></tr><tr><td><b>Holes in packages</b></td><td>Dependabot, Trivy, <code>npm audit</code></td></tr><tr><td><b>Holes in the code</b></td><td>CodeQL, Semgrep</td></tr><tr><td><b>Holes in the running system</b></td><td>OWASP ZAP (free), Burp Suite</td></tr><tr><td><b>Broken data</b></td><td>Fuzzers: Jazzer, Atheris, those built into Go and Rust</td></tr><tr><td><b>Accessibility</b></td><td>axe, WAVE, Lighthouse, and a screen reader</td></tr><tr><td><b>Many devices</b></td><td>BrowserStack, Firebase Test Lab, AWS Device Farm</td></tr></table></div>
<p>Begin with what costs nothing and runs by itself: package scan, axe, Lighthouse. Load tests come before the first rush. The penetration test comes when real customers' data are at stake.</p>
`,
      tip: 'Every tool needs a border from which it turns red. A report that\'s only "interesting" is no longer opened after three weeks.'
    }
  ],
  exercises: [
    {
      id: 'beyond-features-tools-1',
      title: 'When is it worth it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['From the first day', 'Before the first rush', 'With real customers\' data'],
      items: [
      { text: 'Package scan', bucket: 'From the first day', why: 'Costs nothing, runs by itself.' },
      { text: 'Load test', bucket: 'Before the first rush', why: 'Before the fair, not after it.' },
      { text: 'Penetration test', bucket: 'With real customers\' data', why: 'Now something is at stake.' },
      { text: 'axe in the pipeline', bucket: 'From the first day', why: 'Cheap if you never let it pile up.' },
      { text: 'Waiting page tried out', bucket: 'Before the first rush', why: 'For the case that it\'s more than expected.' },
      { text: 'Restore under the clock', bucket: 'With real customers\' data', why: 'From here on, it hurts.' }
    ]
    }
  ],
  quiz: [
    { q: 'With which kind of tool do you begin?', options: ['The most expensive', 'Free checks that run by themselves, such as a package scan and axe', 'A penetration test for $20,000'], answer: 1, explain: 'They catch the simple things from the first day on.' },
    { q: 'What does every non-functional tool need?', options: ['A border from which it turns red', 'A beautiful report', 'Its own server'], answer: 0, explain: 'Otherwise nobody looks at it after three weeks.' },
    { q: 'You expect 300 visitors. Is a tool for 100,000 better?', options: ['Yes, always', 'Only if it\'s free', 'Not necessarily. Other properties count more'], answer: 2, explain: 'Choose for your own rush.' }
  ],
  project:
  {
    id: 'beyond-features-tools-p',
    title: 'Your three worries',
    instructions: `<p>Put together a small plan for everything that isn't a function.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three worries about your product that aren\'t about functions', placeholder: '...', rows: 4 }, { label: '2. One tool or method for each', placeholder: '...', rows: 4 }, { label: '3. From which number on does it turn red?', placeholder: '...', rows: 4 }, { label: '4. How often does it run?', placeholder: '...', rows: 4 }, { label: '5. What did you try out, and what came out?', placeholder: '...', rows: 4 }],
    checklist: ['One of them runs by itself', 'Each has a border', 'One has been tried out'],
    model: `<p><b>Worries:</b> addresses get out. Older members can't manage it. The host disappears.</p>
<p><b>Methods:</b> rights table as tests. Three people, one task. Restore.</p>
<p><b>Red:</b> one "no" that becomes a "yes". Fewer than 2 of 3. More than a day.</p>
<p><b>How often:</b> every change. Twice a year. Every quarter.</p>
<p><b>Tried:</b> axe. Seven findings, repaired in an hour.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
