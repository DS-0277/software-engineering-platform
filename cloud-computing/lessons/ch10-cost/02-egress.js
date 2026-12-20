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
      heading: "Under the hood",
      html: `<p>Providers generally do not charge for data coming <b>in</b> (ingress) but do charge for data going <b>out</b> to the internet, between regions and sometimes between zones. Traffic inside one zone over private IPs is often free. Prices usually fall in tiers as monthly volume grows, and each provider includes some free internet egress per month.</p><p>Hidden transfer costs are common: a NAT gateway charges per GB processed, cross-zone traffic between an app and a database in another zone adds a per-GB fee in both directions on some providers, and replicating storage to another region pays inter-region rates.</p><p><b>Unit economics</b> divides cost by a business unit, such as cost per video view, per order or per active user. It tells you whether growth makes the business healthier or just bigger.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Map each transfer leg</li><li>Measure bytes on each leg</li><li>Apply its own rate</li><li>Sum and divide by completed views</li></ol><p>A CDN hit can save an origin fetch while viewer bytes still cross the edge. Avoid counting an origin saving as a free delivery.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Transfer-saving tools.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>CDN to reduce origin egress</td><td>CloudFront</td><td>Azure Front Door</td><td>Cloud CDN</td></tr><tr><td>Private access to storage (avoid NAT fees)</td><td>Gateway VPC endpoints for S3</td><td>Private endpoints / service endpoints</td><td>Private Google Access</td></tr><tr><td>Discounted dedicated egress</td><td>Direct Connect data transfer rates</td><td>ExpressRoute (metered or unlimited)</td><td>Cloud Interconnect egress rates</td></tr><tr><td>See transfer costs</td><td>Cost Explorer by usage type</td><td>Cost analysis by meter</td><td>Billing reports by SKU</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Routing storage traffic through a NAT gateway.</b> Each GB pays NAT processing. Use private endpoints for storage.</li><li><b>Chatty services split across zones or regions.</b> Every call pays transfer fees. Keep chatty pairs together.</li><li><b>Serving large downloads from the origin.</b> A CDN is often cheaper per GB and faster.</li><li><b>Ignoring cost per unit as you grow.</b> Total cost rising is fine if cost per order is falling.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Map every transfer leg and its rate.</li><li>Compress, cache and serve heavy assets from a CDN.</li><li>Keep chatty components in the same zone where resilience allows, and use private endpoints.</li><li>Track cost per business unit monthly.</li></ol>`
    }
  ],
  recap: [
    "Each viewer receives fewer bytes.",
    "The denominator should match the business outcome.",
    "Multiply the inputs and divide by 100 to estimate transfer cost ($).",
    "Ingress is usually free; egress to the internet, across regions and through NAT costs money."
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
    },
    {
      kind: "scenario",
      type: "sort",
      id: "egress-sort",
      title: "Free or billed?",
      instructions: "<p>Sort each transfer (typical pricing).</p>",
      buckets: ["Usually free", "Usually billed"],
      items: [
        {
          text: "Uploading data into object storage from the internet",
          bucket: "Usually free",
          why: "Ingress is generally free."
        },
        {
          text: "Serving videos to viewers on the internet",
          bucket: "Usually billed",
          why: "Internet egress costs."
        },
        {
          text: "Replicating a bucket to another region",
          bucket: "Usually billed",
          why: "Inter-region transfer is charged."
        },
        {
          text: "A VM pulling from storage through a NAT gateway",
          bucket: "Usually billed",
          why: "NAT processing charges per GB."
        }
      ],
      hint: "Is data leaving, crossing regions or passing NAT?"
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
    },
    {
      q: "Which direction is usually free?",
      options: ["Ingress into the cloud", "Egress to the internet", "Inter-region"],
      answer: 0,
      explain: "Providers rarely charge for incoming data."
    },
    {
      q: "Why use a private endpoint for storage from private subnets?",
      options: ["To avoid NAT processing charges and public paths", "To make files bigger", "For DNS"],
      answer: 0,
      explain: "NAT bills per GB."
    },
    {
      q: "What does unit economics measure?",
      options: ["Cost per business unit such as per order", "Total bill only", "Number of servers"],
      answer: 0,
      explain: "It shows efficiency as you grow."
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
