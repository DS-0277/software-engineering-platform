(function () {
  window.LESSONS.push({
    id: 'disaster-recovery',
    title: 'Multi-Region and Disaster Recovery',
    summary: 'Planning for losing a whole data centre or region: RPO and RTO, backup and restore, pilot light, warm standby and active-active, and what each costs.',
    sections: [
      {
        heading: 'RPO and RTO',
        html: `
          <p>Disaster recovery starts with two numbers the business must choose:</p>
          <ul>
            <li><b>RPO (Recovery Point Objective):</b> how much data you can afford to lose, measured in time. RPO 1 hour means losing the last hour of changes is acceptable.</li>
            <li><b>RTO (Recovery Time Objective):</b> how long you can be down. RTO 4 hours means service must be back within 4 hours.</li>
          </ul>
          <p>Smaller numbers cost more. A blog may accept RPO 24 h / RTO 1 day; a payments platform may need RPO ≈ 0 / RTO minutes.</p>`
      },
      {
        heading: 'Lose a region',
        html: `
          <p>Step through the scene: a primary region fails and each strategy recovers differently. Watch how long it takes and what data is lost.</p>`
      },
      {
        heading: 'Four strategies',
        html: `
          <table class="tbl">
            <tr><th>Strategy</th><th>What runs in the second region</th><th>Typical RPO</th><th>Typical RTO</th><th>Cost</th></tr>
            <tr><td><b>Backup and restore</b></td><td>Nothing; backups are copied there</td><td>Hours (since last backup)</td><td>Hours to a day</td><td>$</td></tr>
            <tr><td><b>Pilot light</b></td><td>Data replicated; servers off or tiny</td><td>Seconds to minutes</td><td>Tens of minutes</td><td>$$</td></tr>
            <tr><td><b>Warm standby</b></td><td>A scaled-down full copy, running</td><td>Seconds</td><td>Minutes</td><td>$$$</td></tr>
            <tr><td><b>Active-active</b></td><td>A full copy serving real traffic</td><td>≈ 0 to seconds</td><td>≈ 0 (traffic shifts)</td><td>$$$$</td></tr>
          </table>
          <p>Active-active also brings the hardest problem: data written in two regions at once (conflicts, Chapter 5). Many systems run active-active for stateless parts and reads, with each piece of data owned by one region for writes.</p>`
      },
      {
        heading: 'Make it real',
        html: `
          <ul>
            <li><b>Backups are only real if restores work.</b> Test restores regularly and time them.</li>
            <li>Keep backups <b>separate</b>: another region, another account, protected from deletion (ransomware and mistakes delete backups too).</li>
            <li>Write a <b>runbook</b> for failover, and practise it. DNS changes, credentials, capacity limits in the second region and data checks all take time.</li>
            <li>Decide who can declare a disaster and trigger failover.</li>
          </ul>`,
        tip: 'Choose RPO and RTO per system, not per company. Order history may need minutes; the marketing site can wait a day.'
      }
    ],
    mistakes: [
      'Never testing a restore.',
      'Backups in the same account and region as production.',
      'Promising RPO 0 without synchronous cross-region writes.',
      'A failover plan that only exists in someone\'s head.'
    ],
    recap: [
      'RPO = acceptable data loss; RTO = acceptable downtime.',
      'Backup/restore, pilot light, warm standby, active-active: faster recovery costs more.',
      'Active-active needs a plan for writes in two regions.',
      'Test restores and failovers; keep backups isolated.',
      'Pick RPO and RTO per system.'
    ],
    exercises: [
      {
        id: 'dr-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Match the strategy',
        instructions: '<p>Choose the cheapest strategy that meets each system\'s needs.</p>',
        buckets: ['Backup and restore', 'Pilot light', 'Warm standby', 'Active-active'],
        items: [
          { text: 'Internal wiki: RPO 24 h, RTO 2 days', bucket: 'Backup and restore', why: 'Cheapest is fine.' },
          { text: 'Online shop orders: RPO 1 min, RTO 1 h', bucket: 'Pilot light', why: 'Replicated data, servers started on failover.' },
          { text: 'Airline check-in: RPO seconds, RTO 10 min', bucket: 'Warm standby', why: 'A running scaled-down copy.' },
          { text: 'Global payments API: RPO ≈ 0, RTO ≈ 0', bucket: 'Active-active', why: 'Only active-active meets near-zero downtime.' }
        ],
        hint: 'Start cheap and move up only if needed.'
      },
      {
        id: 'dr-rpo',
        kind: 'estimate',
        title: 'Worst-case data loss',
        instructions: '<p>A database is backed up every 6 hours, and backups take 30 minutes to copy to the other region. No other replication. If the region is lost just before a new backup finishes copying, what is the worst-case RPO in hours?</p>',
        answer: 6.5,
        range: [6.4, 6.6],
        unit: 'hours',
        steps: 'The newest backup in the other region may be from 6 hours ago, and the next one has not finished copying: up to 6 + 0.5 = <b>6.5 hours</b> of data lost.',
        hint: 'Interval plus copy time.'
      }
    ],
    quiz: [
      { q: 'RPO measures…', options: ['How much data (time) you can lose', 'How long you can be down', 'Request rate', 'Cost'], answer: 0, explain: 'Recovery Point.' },
      { q: 'RTO measures…', options: ['How long until service is back', 'Data loss', 'Latency', 'Backups per day'], answer: 0, explain: 'Recovery Time.' },
      { q: 'Pilot light means…', options: ['Data replicated, servers off until needed', 'Everything running everywhere', 'Only backups', 'No second region'], answer: 0, explain: 'Small flame, quick to grow.' },
      { q: 'The hardest part of active-active is usually…', options: ['Writes to the same data in two regions', 'DNS', 'Buying servers', 'Logging'], answer: 0, explain: 'Conflicts.' },
      { q: 'A backup you have never restored is…', options: ['Untested and may not work', 'Guaranteed to work', 'Better than a tested one', 'Unnecessary'], answer: 0, explain: 'Test restores.' }
    ],
    project: {
      id: 'dr-project',
      kind: 'decision',
      title: 'A DR plan for a clinic booking system',
      instructions: '<p>A clinic booking system serves 300 clinics. Patients book online; clinics check schedules all day. Losing bookings is serious; an hour of downtime is painful but survivable.</p>',
      prompts: [
        { label: 'RPO and RTO per part of the system', rows: 3 },
        { label: 'Strategy and setup', rows: 3 },
        { label: 'Testing and runbook', rows: 3 }
      ],
      checklist: [
        'Small RPO for bookings, larger for less critical parts.',
        'A strategy whose numbers meet the targets.',
        'Isolated backups.',
        'Regular failover and restore drills with a written runbook.'
      ],
      model: `<ul>
        <li><b>Targets:</b> bookings RPO 1 min / RTO 1 h; reporting RPO 24 h / RTO 1 day.</li>
        <li><b>Strategy:</b> pilot light: asynchronous database replica in a second region, infrastructure as code to start app servers there in ~20 min, DNS failover. Nightly backups to a separate locked account.</li>
        <li><b>Testing:</b> quarterly failover drill on a copy; monthly restore test; runbook with named decision-makers.</li>
      </ul>`,
      hint: 'Different data deserves different targets.'
    }
  });
})();
