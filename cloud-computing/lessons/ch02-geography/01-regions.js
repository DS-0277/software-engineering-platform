// Cloud Computing · Chapter 2 · Regions and latency
window.LESSONS.push({
  id: "regions",
  title: "Regions and latency",
  summary: "Trace a browser conversation across a geographic boundary.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A region groups infrastructure in a geographic area. A zone is an isolation boundary within a region. A customer waiting for a page pays for each dependent network round trip. Domain name resolution can locate a destination, but it cannot shorten the physical path.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Round-trip time (RTT) includes travel out and back. For sequential calls, add each RTT. Parallel requests can overlap. Measure real user percentiles and check data-location constraints before choosing the closest eligible region.</p><p><strong>Ms</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Light in optical fiber travels at roughly 200,000 km per second, about two thirds of its speed in a vacuum. That sets a hard floor: a 6,000 km cable cannot carry a round trip in less than about 60 ms, before any routing, queuing or server time. Real paths zig-zag between cities and undersea cables, so measured round trips are usually longer.</p><p>A single page often needs several dependent trips: a DNS lookup, a TCP handshake, a TLS handshake and then the request itself. Newer protocols such as TLS 1.3 and HTTP/3 (built on QUIC) cut handshake trips, and connection reuse avoids repeating them. Each trip you remove saves a full RTT.</p><p>Choosing a region is also a legal and product decision. Data residency rules may require that personal data stay in a country or bloc, and not every service or machine type exists in every region. New services often appear in a few large regions first.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Identify permitted regions</li><li>Measure RTT from users to those regions</li><li>Benchmark the complete request in the best candidates</li><li>Roll out and monitor real users</li></ol><p>An edge cache helps repeatable reads. A write that needs the distant database can still cross the ocean.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Every provider lets you pick a region per resource. Some services are global.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Region</td><td>Region (e.g. eu-west-1)</td><td>Region (e.g. westeurope), grouped into geographies</td><td>Region (e.g. europe-west1)</td></tr><tr><td>Paired or backup region concept</td><td>Pick your own second region</td><td>Region pairs in many geographies</td><td>Pick your own; multi-region storage options</td></tr><tr><td>Global DNS routing by latency</td><td>Route 53 latency-based routing</td><td>Azure Traffic Manager, Azure Front Door</td><td>Cloud DNS routing policies, global external load balancer</td></tr><tr><td>Measure latency</td><td>CloudWatch Internet Monitor</td><td>Azure Network Watcher</td><td>Network Intelligence Center</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Picking the region closest to the engineering team.</b> Pick the region closest to most users, within the regions the law allows.</li><li><b>Putting the database in one region and the app in another.</b> Every query then crosses a long link. Keep chatty components together.</li><li><b>Assuming every service exists in every region.</b> Check service and machine-type availability before committing.</li><li><b>Testing latency only from the office.</b> Measure from real user locations, using percentiles such as p95, not averages.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Shortlist regions by law and service availability, then rank by measured user latency and price.</li><li>Cut round trips: batch calls, reuse connections and enable modern protocols.</li><li>Cache static and repeatable content at the edge to hide distance.</li></ol>`
    }
  ],
  recap: [
    "Round-trip time includes both directions.",
    "The calls overlap and the slower completion sets the elapsed time.",
    "Multiply the two inputs to estimate ms.",
    "Distance sets a physical latency floor; each dependent round trip pays it again."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "regions-math",
      title: "Calculate ms",
      instructions: `<p>Serial trips = 4 · Round trip (ms) = 80. Find ms (round to two decimals if needed).</p>`,
      unit: "ms",
      answer: 320,
      range: [319.996, 320.004],
      steps: "Multiply the two inputs. 4 × 80 ≈ 320 ms.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "regions-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Regions and latency. Put the earliest action first.</p>`,
      items: [
        "Identify permitted regions",
        "Measure RTT from users to those regions",
        "Benchmark the complete request in the best candidates",
        "Roll out and monitor real users"
      ],
      hint: "Begin with this step — Identify permitted regions.",
      explain: "An edge cache helps repeatable reads. A write that needs the distant database can still cross the ocean."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "regions-pick",
      title: "Choose a region",
      instructions: `<p>A health app’s users are mostly in Germany and France. EU law requires their health data to stay in the EU. The team is in Singapore. Where should the main deployment go?</p>`,
      options: [
        {
          text: "Singapore, so the team gets fast console access.",
          why: "Console speed matters little; user latency and the law matter most."
        },
        {
          text: "An EU region such as Frankfurt or Paris.",
          why: "Correct. Close to users and inside the required legal area."
        },
        {
          text: "A US region because it has the most services.",
          why: "This likely breaks the data-residency requirement."
        }
      ],
      answer: 1,
      hint: "Start from the legal requirement, then user location."
    }
  ],
  quiz: [
    {
      q: "Which measurement includes the return journey?",
      options: ["One-way delay", "Bytes stored", "RTT"],
      answer: 2,
      explain: "Round-trip time includes both directions."
    },
    {
      q: "Serial trips = 6 · Round trip (ms) = 80. Find ms (round to two decimals if needed).",
      options: ["595", "365", "480"],
      answer: 2,
      explain: "Multiply the two inputs. 6 × 80 ≈ 480 ms."
    },
    {
      q: "Two independent 80 ms calls run together with no contention. Ideal elapsed time?",
      options: ["160 ms", "80 ms", "40 ms"],
      answer: 1,
      explain: "The calls overlap and the slower completion sets the elapsed time."
    },
    {
      q: "In the lesson checklist, what follows “Measure RTT from users to those regions”?",
      options: [
        "Identify permitted regions",
        "Benchmark the complete request in the best candidates",
        "Roll out and monitor real users"
      ],
      answer: 1,
      explain: "Identify permitted regions → Measure RTT from users to those regions → Benchmark the complete request in the best candidates → Roll out and monitor real users."
    },
    {
      q: "A closer region cannot hold the records. What comes first?",
      options: ["Choose the lowest RTT anyway", "Filter by placement constraints", "Copy to every edge"],
      answer: 1,
      explain: "Location requirements narrow the eligible set before latency comparisons."
    },
    {
      q: "About how fast does light travel in optical fiber?",
      options: ["300,000 km/s", "200,000 km/s", "20,000 km/s"],
      answer: 1,
      explain: "Roughly two thirds of the speed of light in a vacuum."
    },
    {
      q: "What should decide the shortlist of regions first?",
      options: [
        "Data-residency rules and service availability",
        "The cheapest region worldwide",
        "Where the CEO lives"
      ],
      answer: 0,
      explain: "Legal and service constraints come before latency and price."
    },
    {
      q: "Why does TLS 1.3 make first page loads faster?",
      options: [
        "It compresses images",
        "It needs fewer handshake round trips",
        "It moves data centers closer"
      ],
      answer: 1,
      explain: "Fewer dependent round trips means less waiting."
    }
  ],
  project: {
    id: "regions-project",
    title: "A map for commuters",
    kind: "decision",
    instructions: `<p>Compare four sequential calls at 90 ms with two batched calls at 90 ms. Recommend one and identify a risk.</p>`,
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
    model: `<p>Batch the calls to reduce network wait from 360 to 180 ms. Check payload size and processing time because larger responses may eat into the saving.</p>`,
    hint: "An edge cache helps repeatable reads. A write that needs the distant database can still cross the ocean.",
    stretch: [
      "Compare five trips at 80 ms with two at 80 ms. Exclude server work. Then halve RTT instead."
    ]
  }
});
