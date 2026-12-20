// Cloud Computing · Chapter 10 · Data transfer and unit economics
window.LESSONS.push({
  id: "egress",
  title: "Data transfer and unit economics",
  summary: "Estimate the effect of media size and delivery volume on a bill.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Egress is data leaving a defined boundary. Different routes can have different rates. A media service may pay for origin-to-edge transfer and edge-to-viewer delivery. Account for each hop using its own contract. Here GB means one billion bytes.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Ten thousand 5 MB downloads send 50 GB. At 8 cents per GB, that leg costs $4. Divide total delivery cost by successful views to compare formats. The lab assumes one flat rate and excludes free tiers.</p><p><strong>Transfer cost ($)</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Map each transfer leg</li><li>Measure bytes on each leg</li><li>Apply its own rate</li><li>Sum and divide by completed views</li></ol><p>A CDN hit can save an origin fetch while viewer bytes still cross the edge. Avoid counting an origin saving as a free delivery.</p>`
    }
  ],
  recap: [
    "Each viewer receives fewer bytes.",
    "The denominator should match the business outcome.",
    "Multiply the inputs and divide by 100 to estimate transfer cost ($)."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "egress-math",
      title: "Calculate transfer cost ($)",
      instructions: `<p>Outbound GB = 160 · Cents per GB = 6. Find transfer cost ($) (round to two decimals if needed).</p>`,
      unit: "transfer cost ($)",
      answer: 9.6,
      range: [9.596, 9.604],
      steps: "Multiply the inputs and divide by 100. 160 × 6 ÷ 100 ≈ 9.6 transfer cost ($).",
      hint: "Multiply the inputs and divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "egress-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Data transfer and unit economics. Put the earliest action first.</p>`,
      items: [
        "Map each transfer leg",
        "Measure bytes on each leg",
        "Apply its own rate",
        "Sum and divide by completed views"
      ],
      hint: "Begin with this step — Map each transfer leg.",
      explain: "A CDN hit can save an origin fetch while viewer bytes still cross the edge. Avoid counting an origin saving as a free delivery."
    }
  ],
  quiz: [
    {
      q: "What reduces viewer bytes at fixed view count?",
      options: ["Smaller encoded media", "More origin replicas", "Longer DNS TTL"],
      answer: 0,
      explain: "Each viewer receives fewer bytes."
    },
    {
      q: "Outbound GB = 270 · Cents per GB = 6. Find transfer cost ($) (round to two decimals if needed).",
      options: ["20.2", "12.2", "16.2"],
      answer: 2,
      explain: "Multiply the inputs and divide by 100. 270 × 6 ÷ 100 ≈ 16.2 transfer cost ($)."
    },
    {
      q: "What denominator measures delivery cost per completed view?",
      options: ["Running VMs", "Number of regions", "Completed views"],
      answer: 2,
      explain: "The denominator should match the business outcome."
    },
    {
      q: "In the lesson checklist, what follows “Measure bytes on each leg”?",
      options: ["Apply its own rate", "Map each transfer leg", "Sum and divide by completed views"],
      answer: 0,
      explain: "Map each transfer leg → Measure bytes on each leg → Apply its own rate → Sum and divide by completed views."
    },
    {
      q: "Cache hits rise while viewer bytes stay constant. Which charge may remain unchanged?",
      options: [
        "Origin fetch charges tied to misses",
        "Flat-rate viewer egress per GB at the same volume",
        "Origin requests tied to misses"
      ],
      answer: 1,
      explain: "The delivery leg still carries the same bytes."
    }
  ],
  project: {
    id: "egress-project",
    title: "A mobile streaming plan",
    kind: "decision",
    instructions: `<p>Deliver 20,000 clips of 10 MB at 6 cents per GB. Compare a 6 MB encode using decimal units.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "How would you test the decision and handle a failure?",
        rows: 3
      }
    ],
    checklist: [
      "My proposal answers every part of the brief.",
      "I explained my assumptions and showed any arithmetic.",
      "I included a verification step and a failure response."
    ],
    model: `<p>Original traffic is 200 GB or $12. The new format sends 120 GB or $7.20. Savings are $4.80 before encoding costs. Check mobile quality and completion rate.</p>`,
    hint: "A CDN hit can save an origin fetch while viewer bytes still cross the edge. Avoid counting an origin saving as a free delivery.",
    stretch: [
      "Compare halving outbound bytes with halving the rate. Try both together and explain the combined effect."
    ]
  }
});
