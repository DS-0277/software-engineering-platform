(function () {
  window.LESSONS.push({
    id: 'deployment',
    title: 'Deployment Strategies',
    summary: 'Shipping changes without outages: rolling updates, blue-green, canary releases, feature flags and dark launches, and fast rollback.',
    sections: [
      {
        heading: 'Most outages start with a change',
        html: `
          <p>Deploys and configuration changes cause a large share of incidents. Good deployment strategies do not prevent every bad change; they <b>limit how many users it reaches</b> and make <b>undoing it fast</b>.</p>
          <table class="tbl">
            <tr><th>Strategy</th><th>How</th><th>Strength</th><th>Cost</th></tr>
            <tr><td><b>Rolling</b></td><td>Replace instances a few at a time</td><td>Simple, no extra capacity</td><td>Old and new run together; rollback is another rollout</td></tr>
            <tr><td><b>Blue-green</b></td><td>Run a full new copy (green) beside the old (blue), switch traffic at once</td><td>Instant switch and instant rollback</td><td>Double capacity during the switch</td></tr>
            <tr><td><b>Canary</b></td><td>Send 1%, then 10%, then 50% of traffic to the new version, watching metrics</td><td>Bad versions hurt few users</td><td>Needs good metrics and automation</td></tr>
          </table>`
      },
      {
        heading: 'Run a canary',
        html: `
          <p>Step through a canary release: traffic shifts in stages while error rates are compared; a bad version is caught at 10% and rolled back automatically.</p>`
      },
      {
        heading: 'Feature flags and dark launches',
        html: `
          <ul>
            <li><b>Feature flags</b> separate <i>deploying</i> code from <i>releasing</i> a feature. Code ships switched off, then is turned on for staff, then 5% of users, then everyone. Turning it off is a click, not a deploy.</li>
            <li><b>Dark launches</b> run new code on real traffic without showing results: for example, a new search engine receives copies of real queries and its results are compared but not shown.</li>
            <li><b>Database changes</b> need care: use <i>expand and contract</i>: add the new column (expand), deploy code that writes both, backfill, switch reads, then remove the old column (contract). Each step is backward-compatible, so any deploy can be rolled back.</li>
          </ul>`,
        tip: 'Practise rollback until it is boring. The worst time to learn how to roll back is during an outage.'
      }
    ],
    mistakes: [
      'Deploying to 100% at once with no way back.',
      'Canaries without automatic comparison of metrics.',
      'Database migrations that the previous version of the code cannot work with.',
      'Leaving hundreds of old feature flags in the code.'
    ],
    recap: [
      'Changes cause most incidents; limit their reach and make rollback fast.',
      'Rolling updates are simple; blue-green switches at once; canaries expose a few users first.',
      'Feature flags separate deploy from release.',
      'Dark launches test on real traffic invisibly.',
      'Database changes go expand, migrate, contract.'
    ],
    exercises: [
      {
        id: 'dep-pick',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick a strategy',
        instructions: '<p>Choose the best approach for each change.</p>',
        buckets: ['Canary', 'Blue-green', 'Feature flag'],
        items: [
          { text: 'A risky rewrite of the pricing service', bucket: 'Canary', why: 'Expose a few users, compare metrics.' },
          { text: 'A new checkout design that marketing wants to switch on at 9:00 on launch day', bucket: 'Feature flag', why: 'Deploy earlier, release on cue.' },
          { text: 'A runtime upgrade where you need an instant, complete rollback', bucket: 'Blue-green', why: 'Switch back at once.' },
          { text: 'A recommendation algorithm to try on 5% of users', bucket: 'Feature flag', why: 'Targeted release.' }
        ],
        hint: 'Who should see it, and how fast must you undo it?'
      },
      {
        id: 'dep-order',
        kind: 'scenario',
        type: 'order',
        title: 'Rename a column safely',
        instructions: '<p>You must rename <code>users.fullname</code> to <code>users.display_name</code> with no downtime. Order the steps.</p>',
        items: ['Add the new column display_name', 'Deploy code that writes both columns', 'Backfill display_name from fullname for old rows', 'Deploy code that reads display_name', 'Stop writing and drop fullname'],
        hint: 'Expand, migrate, contract.'
      }
    ],
    quiz: [
      { q: 'A canary release…', options: ['Sends a small share of traffic to the new version first', 'Replaces everything at once', 'Never uses metrics', 'Runs only at night'], answer: 0, explain: 'Then increases if healthy.' },
      { q: 'Blue-green\'s main strength is…', options: ['Instant switch and instant rollback', 'No extra capacity', 'Gradual exposure', 'No databases'], answer: 0, explain: 'Two full environments.' },
      { q: 'Feature flags let you…', options: ['Release or hide a feature without deploying', 'Skip testing', 'Avoid code', 'Delete servers'], answer: 0, explain: 'Deploy ≠ release.' },
      { q: 'Expand and contract is used for…', options: ['Backward-compatible database changes', 'Scaling servers', 'DNS updates', 'Logging'], answer: 0, explain: 'Every step can be rolled back.' },
      { q: 'A dark launch…', options: ['Runs new code on real traffic without showing results to users', 'Launches at night', 'Turns off monitoring', 'Deletes old code'], answer: 0, explain: 'Safe real-world testing.' }
    ],
    project: {
      id: 'dep-project',
      kind: 'decision',
      title: 'A release process for a banking app API',
      instructions: '<p>A banking API deploys twice a week. The last bad deploy took 3 hours to roll back. Design the new release process.</p>',
      prompts: [
        { label: 'Stages and traffic percentages', rows: 3 },
        { label: 'Metrics compared and automatic rollback rules', rows: 3 },
        { label: 'Handling database changes and flags', rows: 2 }
      ],
      checklist: [
        'Canary stages with bake time.',
        'Automatic comparison of error rate and latency with the old version.',
        'Rollback in minutes, rehearsed.',
        'Expand/contract migrations; flags for risky features.'
      ],
      model: `<ul>
        <li><b>Stages:</b> staff only → 1% for 30 min → 10% for 1 h → 50% → 100%; never on Friday afternoons.</li>
        <li><b>Rules:</b> roll back automatically if canary error rate &gt; 1.5× baseline or p99 &gt; 1.3× baseline for 5 minutes.</li>
        <li><b>Data:</b> expand/contract migrations in separate releases; new features behind flags, enabled per customer group.</li>
      </ul>`,
      hint: 'Small exposure, automatic decisions.'
    }
  });
})();
