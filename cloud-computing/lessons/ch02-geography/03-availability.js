// Cloud Computing · Chapter 2 · Availability math and SLAs
window.LESSONS.push({
  id: "availability",
  title: "Availability math and SLAs",
  summary: "Turn percentages like 99.9% into minutes of downtime, and see how chaining services lowers availability while redundancy raises it.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A shop’s checkout calls a web server, an API, a payment service and a database. Each is “99.9% available”. Is checkout 99.9% available? No. If any one of them is down, checkout fails, so the downtimes add up.</p><p>Providers publish a <b>service level agreement (SLA)</b> per service: a promised availability, usually with service credits if they miss it. Your job is to combine those numbers into a realistic promise for your own users.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Convert availability to downtime first. A 30-day month has 43,200 minutes. At 99.9% availability, 0.1% may be down: about 43 minutes per month. At 99.99%, about 4.3 minutes.</p><p>For components in a chain (all must work), downtime roughly adds. Four components each allowed 43 minutes can together be down about 172 minutes. For redundant copies (any one is enough), availability improves sharply: two independent 99% copies fail together only 1% × 1% = 0.01% of the time, so the pair is 99.99% available.</p><p><strong>Chain downtime (minutes/month)</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Exact math for a chain multiplies availabilities: 0.999 × 0.999 × 0.999 × 0.999 ≈ 0.996, or 99.6%. For parallel copies, multiply the <i>unavailabilities</i> and subtract from one: 1 − (0.01 × 0.01) = 0.9999. The adding shortcut works well when numbers are close to 100%.</p><p><table class="tbl"><tr><th>Availability</th><th>Downtime per 30-day month</th><th>Downtime per year</th></tr><tr><td>99% (“two nines”)</td><td>7.2 hours</td><td>3.65 days</td></tr><tr><td>99.9% (“three nines”)</td><td>43.2 minutes</td><td>8.8 hours</td></tr><tr><td>99.95%</td><td>21.6 minutes</td><td>4.4 hours</td></tr><tr><td>99.99% (“four nines”)</td><td>4.3 minutes</td><td>52.6 minutes</td></tr><tr><td>99.999% (“five nines”)</td><td>26 seconds</td><td>5.3 minutes</td></tr></table></p><p>The independence assumption is the weak spot. Two copies in the same zone, behind the same switch or deployed by the same faulty script are not independent, and their combined availability is much worse than the formula says.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Draw the request path and list every component it needs</li><li>Look up or measure each component’s availability</li><li>Combine chained and redundant parts</li><li>Compare the result with what you promise users</li></ol><p>An SLA is a financial promise, not a guarantee. A service credit of 10% of a monthly fee rarely covers the business cost of an outage, so design for the availability you need, not the credit you might receive.</p><p>Further reading online · <a href="https://sre.google/sre-book/embracing-risk/" target="_blank" rel="noopener">Google SRE book · Embracing risk</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Typical published SLAs (check the current documents; numbers depend on configuration).</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Single VM</td><td>EC2 single instance SLA</td><td>Single VM with premium SSD SLA</td><td>Compute Engine instance SLA</td></tr><tr><td>VMs across zones</td><td>Higher SLA for instances across 2+ AZs</td><td>99.99% for VMs across 2+ zones</td><td>99.99% for multi-zone instances</td></tr><tr><td>Object storage</td><td>S3 Standard SLA</td><td>Blob Storage SLA by redundancy option</td><td>Cloud Storage SLA by location type</td></tr><tr><td>Where to read them</td><td>AWS Service Level Agreements page</td><td>Azure SLA documents</td><td>Google Cloud SLA page</td></tr></table><p>Notice the pattern: spreading across zones raises the SLA. The provider is doing the same parallel math you just learned.</p><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Promising users the SLA of your best component.</b> Your service is only as available as the chain of everything it needs.</li><li><b>Counting two copies as independent when they share a zone or deploy pipeline.</b> Shared fate breaks the parallel formula.</li><li><b>Chasing five nines everywhere.</b> Each extra nine costs a lot. Match the target to what users actually need.</li><li><b>Ignoring planned maintenance.</b> Downtime for deploys and migrations counts against users even if the SLA excludes it.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Shorten the critical path: fewer required dependencies means fewer chances to fail.</li><li>Add redundancy to the weakest link first; it gives the biggest gain.</li><li>Make non-critical dependencies optional, with timeouts and fallbacks, so they leave the chain.</li><li>Set internal targets slightly above what you promise externally.</li></ol>`
    }
  ],
  recap: [
    "99.9% availability allows about 43 minutes of downtime per 30-day month.",
    "Chained components multiply availabilities, so downtime roughly adds.",
    "Independent redundant copies multiply unavailabilities, so availability rises sharply.",
    "An SLA is a financial promise; design for the availability you need."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "availability-math",
      title: "Add up chain downtime",
      instructions: `<p>Checkout needs 4 components in a chain. Each may be down 43 minutes per month. Roughly how many minutes per month can checkout be down?</p>`,
      unit: "minutes",
      answer: 172,
      range: [171.5, 172.5],
      steps: "4 × 43 = 172 minutes. In a chain, downtimes roughly add.",
      hint: "Multiply the number of components by each one’s downtime."
    },
    {
      kind: "estimate",
      id: "availability-parallel",
      title: "Two copies in parallel",
      instructions: `<p>Two independent copies are each 99% available. What is the availability of the pair, in percent?</p>`,
      unit: "%",
      answer: 99.99,
      range: [99.98899999999999, 99.991],
      steps: "Both fail together 1% × 1% = 0.01% of the time. 100 − 0.01 = 99.99%.",
      hint: "Multiply the chances of failure, then subtract from 100%."
    },
    {
      kind: "scenario",
      type: "order",
      id: "availability-order",
      title: "Calculate a promise",
      instructions: "<p>Order the steps for setting an availability target.</p>",
      items: [
        "Draw the request path and list every component it needs",
        "Look up or measure each component’s availability",
        "Combine chained and redundant parts",
        "Compare the result with what you promise users"
      ],
      hint: "Begin by drawing the path.",
      explain: "Draw → measure → combine → compare."
    }
  ],
  quiz: [
    {
      q: "About how much downtime does 99.9% allow in a 30-day month?",
      options: ["4.3 minutes", "43 minutes", "7.2 hours"],
      answer: 1,
      explain: "0.1% of 43,200 minutes is about 43 minutes."
    },
    {
      q: "Three components in a chain are each 99.9% available. The chain is about…",
      options: ["99.97%", "99.7%", "99.99%"],
      answer: 1,
      explain: "0.999³ ≈ 0.997, so about 99.7%."
    },
    {
      q: "Two independent copies are each 90% available. The pair is…",
      options: ["99%", "81%", "95%"],
      answer: 0,
      explain: "1 − (0.1 × 0.1) = 0.99."
    },
    {
      q: "Why might two “redundant” copies fail together?",
      options: [
        "They share a zone, network or deploy pipeline",
        "Redundancy always fails",
        "They use different code"
      ],
      answer: 0,
      explain: "Shared fate breaks independence."
    },
    {
      q: "What does an SLA usually give you when the provider misses it?",
      options: ["A full refund of business losses", "Service credits", "Nothing at all"],
      answer: 1,
      explain: "SLAs typically pay credits on the service fee."
    },
    {
      q: "Which change improves a chain’s availability most cheaply?",
      options: [
        "Adding redundancy to the weakest link",
        "Adding a new required dependency",
        "Making every part five nines"
      ],
      answer: 0,
      explain: "The weakest link dominates chained downtime."
    },
    {
      q: "Which helps remove a dependency from the critical chain?",
      options: ["A timeout plus a fallback when it is not essential", "A larger VM", "A longer DNS TTL"],
      answer: 0,
      explain: "Optional dependencies with fallbacks no longer break the whole request."
    }
  ],
  project: {
    id: "availability-project",
    title: "Promise an uptime",
    kind: "decision",
    instructions: `<p>A ticketing site’s purchase path uses a load balancer (99.99%), a single-zone app VM (99.5%), and a managed database (99.95%). Marketing wants to promise 99.9%. Is it realistic, and what would you change?</p>`,
    prompts: [
      {
        label: "Calculate the current availability and recommend changes.",
        rows: 4
      },
      {
        label: "How would you verify the new design meets the target?",
        rows: 3
      }
    ],
    checklist: [
      "I combined the chain correctly.",
      "I targeted the weakest link.",
      "I included a verification method."
    ],
    model: `<p>Current chain: 0.9999 × 0.995 × 0.9995 ≈ 0.9944, about 99.4%, below 99.9%. The single-zone VM is the weak link. Run app VMs in at least two zones behind the load balancer: two 99.5% copies give about 99.9975%. The chain becomes about 0.9999 × 0.99997 × 0.9995 ≈ 99.94%. Verify with a zone-failure game day and by measuring successful purchases per month.</p>`,
    hint: "Find the smallest number in the chain.",
    stretch: [
      "What if both VM copies are deployed by the same script at the same time? How would you protect against a bad deploy?"
    ]
  }
});
