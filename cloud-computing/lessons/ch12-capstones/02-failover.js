// Cloud Computing · Chapter 12 · Capstone · Recover a regional service
window.LESSONS.push({
  id: "failover",
  title: "Capstone · Recover a regional service",
  summary: "Plan failover without accepting conflicting writes or losing recent orders.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A second region holds a warm standby with reduced compute and replicated data. A recovery controller must prevent the previous writer from accepting changes before promoting a replacement. A routing change alone cannot stop existing connections to the previous writer.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Separate logs durably received but not applied from records never copied. Only the former can be replayed. With 1,200 available orders at 60 per second, replay adds 20 seconds. Add detection, fencing, promotion, validation and traffic movement to estimate downtime.</p><p><strong>Seconds of replay</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Fence the old writer</li><li>Replay the available log to the validated point</li><li>Promote and test the standby</li><li>Redirect production traffic</li></ol><p>Failback is another migration. Rebuild the old region from the new source of truth and verify consistency before moving writes again.</p>`
    }
  ],
  recap: [
    "Fencing removes the old writer’s ability to commit.",
    "Replay requires a surviving record of the change.",
    "Divide the first input by the second to estimate seconds of replay."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "failover-math",
      title: "Calculate seconds of replay",
      instructions: `<p>Unapplied orders = 960 · Replay orders/s = 60. Find seconds of replay (round to two decimals if needed).</p>`,
      unit: "seconds of replay",
      answer: 16,
      range: [15.996, 16.004],
      steps: "Divide the first input by the second. 960 ÷ 60 ≈ 16 seconds of replay.",
      hint: "Divide the first input by the second."
    },
    {
      kind: "scenario",
      type: "order",
      id: "failover-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Capstone · Recover a regional service. Put the earliest action first.</p>`,
      items: [
        "Fence the old writer",
        "Replay the available log to the validated point",
        "Promote and test the standby",
        "Redirect production traffic"
      ],
      hint: "Begin with this step — Fence the old writer.",
      explain: "Failback is another migration. Rebuild the old region from the new source of truth and verify consistency before moving writes again."
    }
  ],
  quiz: [
    {
      q: "What prevents two regions accepting incompatible writes?",
      options: [
        "Reduce the DNS TTL alone",
        "Send writes to both without coordination",
        "Fence the old writer before promotion"
      ],
      answer: 2,
      explain: "Fencing removes the old writer’s ability to commit."
    },
    {
      q: "Unapplied orders = 1620 · Replay orders/s = 60. Find seconds of replay (round to two decimals if needed).",
      options: ["33", "21", "27"],
      answer: 2,
      explain: "Divide the first input by the second. 1620 ÷ 60 ≈ 27 seconds of replay."
    },
    {
      q: "Which records can standby replay recover?",
      options: [
        "Entries never copied anywhere accessible",
        "Future customer orders",
        "Durably received unapplied entries"
      ],
      answer: 2,
      explain: "Replay requires a surviving record of the change."
    },
    {
      q: "In the lesson checklist, what follows “Replay the available log to the validated point”?",
      options: ["Fence the old writer", "Promote and test the standby", "Redirect production traffic"],
      answer: 1,
      explain: "Fence the old writer → Replay the available log to the validated point → Promote and test the standby → Redirect production traffic."
    },
    {
      q: "What if the newest surviving log is 40 seconds behind a 15-second RPO?",
      options: [
        "Declare success if replay is fast",
        "Escalate the data-loss breach",
        "Count only replay duration"
      ],
      answer: 1,
      explain: "Fast recovery cannot restore missing records."
    }
  ],
  project: {
    id: "failover-capstone",
    title: "Regional recovery exercise",
    kind: "steps",
    instructions: `<p>RTO is 120 seconds and RPO is 15 seconds. Other recovery steps total 75 seconds. Replay 1,800 orders at 60 per second. The newest surviving log is 10 seconds behind. Give a go or no-go and a failback plan.</p>`,
    steps: [
      {
        id: "failover-gate-0",
        title: "Measure replay time",
        instructions: `<p>Replay 1,800 received orders at 60 orders/s. How many seconds does replay take?</p>`,
        kind: "estimate",
        answer: 30,
        hint: "Divide orders by throughput.",
        steps: "1,800 ÷ 60 = 30 seconds.",
        tolerance: 0
      },
      {
        id: "failover-gate-1",
        title: "Find the time margin",
        instructions: `<p>Other steps take 75 seconds. How many seconds remain under a 120-second RTO after replay?</p>`,
        kind: "estimate",
        answer: 15,
        hint: "Subtract all recovery work.",
        steps: "120 − 75 − 30 = 15 seconds.",
        tolerance: 0
      },
      {
        id: "failover-gate-2",
        title: "Stress the standby",
        instructions: `<p>Replay throughput drops to 30 orders/s. By how many seconds does the drill now exceed the RTO?</p>`,
        kind: "estimate",
        answer: 15,
        hint: "Recompute replay duration before adding other work.",
        steps: "75 + 1,800 ÷ 30 − 120 = 15 seconds over target.",
        tolerance: 0
      },
      {
        id: "failover-project",
        title: "Write the operational review",
        kind: "decision",
        instructions: `<p>RTO is 120 seconds and RPO is 15 seconds. Other recovery steps total 75 seconds. Replay 1,800 orders at 60 per second. The newest surviving log is 10 seconds behind. Give a go or no-go and a failback plan.</p>`,
        prompts: [
          {
            label: "What would you do, and why?",
            rows: 4
          },
          {
            label: "How would you test the decision and handle a failure?",
            rows: 3
          },
          {
            label: "What would you change after the slower replay drill?"
          }
        ],
        checklist: [
          "My proposal answers every part of the brief.",
          "I explained my assumptions and showed any arithmetic.",
          "I included a verification step and a failure response."
        ],
        model: `<p>Replay takes 30 seconds for 105 total. Ten seconds of exposure fits the RPO. Proceed only after fencing and integrity checks. Validate order IDs and balances, shift traffic gradually and rebuild the old primary from the new one before controlled failback.</p><p>Replay needs at least 1,800 ÷ 45 = 40 orders per second. Increase tested replay capacity above that threshold or reduce the other 75 seconds, then repeat the drill.</p>`,
        hint: "Failback is another migration. Rebuild the old region from the new source of truth and verify consistency before moving writes again.",
        stretch: [
          "Set 1,200 orders and a rate of 60. Halve replay throughput. How much of a 90-second recovery window remains for all other operations?"
        ]
      }
    ]
  }
});
