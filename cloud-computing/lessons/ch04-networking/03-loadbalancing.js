// Cloud Computing · Chapter 4 · Load balancers and health checks
window.LESSONS.push({
  id: "loadbalancing",
  title: "Load balancers and health checks",
  summary: "Spread traffic across healthy servers, choose between layer 4 and layer 7 balancing and tune health checks.",
  sections: [
    {
      heading: "The problem",
      html: `<p>One server can only handle so many requests, and it can fail. A <b>load balancer</b> gives users a single address and spreads requests across many servers (called <b>targets</b> or backends). It constantly checks which targets are healthy and only sends traffic to those.</p><p>Load balancers are also where many teams terminate HTTPS, route by URL path, and hand off to autoscaling.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>layer 4</b> (network) load balancer forwards TCP or UDP connections without reading their content. It is very fast and keeps source addresses. A <b>layer 7</b> (application) load balancer understands HTTP: it can route <code>/api</code> to one group and <code>/images</code> to another, add headers, terminate TLS and apply a web firewall.</p><p>Traffic per target is simply total requests divided by healthy targets. At 1,200 requests per second over 4 healthy targets each gets 300. If one fails its health check, the other 3 each take 400.</p><p><strong>Requests/s per target</strong> · Divide the first input by the second.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Health checks probe each target every few seconds, for example <code>GET /healthz</code> expecting HTTP 200. A target is marked unhealthy after several failures in a row (the <b>unhealthy threshold</b>) and healthy again after several successes. Short intervals detect failures fast but can flap on brief hiccups.</p><p>Algorithms include <b>round robin</b> (take turns), <b>least outstanding requests</b> (send to the least busy) and <b>hashing</b> (same client or key to the same target). <b>Connection draining</b> (deregistration delay) lets in-flight requests finish before a target is removed during deploys. <b>Sticky sessions</b> pin a user to one target with a cookie, which helps legacy apps but unbalances load and loses sessions when that target dies.</p><p>A good health endpoint checks that the process can serve requests, but avoids checking every downstream dependency: if the shared database hiccups, a deep check can mark every target unhealthy at once and take the whole service down.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Choose layer 4 or layer 7 for the traffic type</li><li>Register targets in at least two zones</li><li>Configure a lightweight health check and thresholds</li><li>Enable connection draining and test a target failure</li></ol><p>Load balancers themselves are managed and redundant across zones on all major providers, but they have quotas and can need pre-warming or gradual ramp for sudden enormous spikes on some services.</p><p>Further reading online · <a href="https://cloud.google.com/load-balancing/docs/load-balancing-overview" target="_blank" rel="noopener">Google Cloud · Load balancing overview</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Load balancer families.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Layer 7 (HTTP/HTTPS)</td><td>Application Load Balancer</td><td>Application Gateway, Front Door (global)</td><td>Application Load Balancer (regional or global)</td></tr><tr><td>Layer 4 (TCP/UDP)</td><td>Network Load Balancer</td><td>Azure Load Balancer</td><td>Network Load Balancer (proxy or passthrough)</td></tr><tr><td>Global entry</td><td>Global Accelerator</td><td>Front Door, cross-region Load Balancer</td><td>Global external Application Load Balancer</td></tr><tr><td>Target group</td><td>Target group</td><td>Backend pool</td><td>Backend service / instance group</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Health checks that test every dependency.</b> A shared database blip marks all targets unhealthy. Keep liveness shallow.</li><li><b>No connection draining during deploys.</b> Users get errors as targets disappear mid-request.</li><li><b>Relying on sticky sessions for state.</b> Sessions vanish with the target. Store sessions in a shared cache or database.</li><li><b>Targets in one zone only.</b> A zone outage removes every target. Register targets in several zones.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use layer 7 for web apps (routing, TLS, WAF); layer 4 for raw TCP/UDP or extreme throughput.</li><li>Keep health checks fast and shallow, with sensible thresholds.</li><li>Leave N+1 headroom so the remaining targets can absorb a failure.</li><li>Watch per-target error rates, not only the total.</li></ol>`
    }
  ],
  recap: [
    "A load balancer gives one address and spreads traffic over healthy targets.",
    "Layer 4 forwards connections; layer 7 understands HTTP and can route by path.",
    "Health checks remove failing targets; keep them shallow.",
    "Connection draining protects in-flight requests during deploys."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "loadbalancing-math",
      title: "Share the load",
      instructions: `<p>1,200 requests per second arrive and 3 targets are healthy. How many requests per second does each target get?</p>`,
      unit: "requests/s",
      answer: 400,
      range: [399.99, 400.01],
      steps: "1,200 ÷ 3 = 400 requests per second per target.",
      hint: "Divide total requests by healthy targets."
    },
    {
      kind: "scenario",
      type: "order",
      id: "loadbalancing-order",
      title: "Set up a load balancer",
      instructions: "<p>Order the setup steps.</p>",
      items: [
        "Choose layer 4 or layer 7 for the traffic type",
        "Register targets in at least two zones",
        "Configure a lightweight health check and thresholds",
        "Enable connection draining and test a target failure"
      ],
      hint: "Pick the type first.",
      explain: "Type → targets → health → drain and test."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "loadbalancing-sort",
      title: "Layer 4 or layer 7?",
      instructions: "<p>Sort each need.</p>",
      buckets: ["Layer 4", "Layer 7"],
      items: [
        {
          text: "Route /api and /images to different groups",
          bucket: "Layer 7",
          why: "Path routing needs HTTP awareness."
        },
        {
          text: "Forward a game’s UDP traffic",
          bucket: "Layer 4",
          why: "UDP is not HTTP."
        },
        {
          text: "Apply a web application firewall",
          bucket: "Layer 7",
          why: "WAF rules inspect HTTP requests."
        },
        {
          text: "Pass through raw TCP for a database protocol",
          bucket: "Layer 4",
          why: "No HTTP to understand."
        }
      ],
      hint: "Does the balancer need to read HTTP?"
    }
  ],
  quiz: [
    {
      q: "What does a layer 7 load balancer understand that layer 4 does not?",
      options: ["HTTP requests such as paths and headers", "IP addresses", "Electricity"],
      answer: 0,
      explain: "Layer 7 works with application protocols."
    },
    {
      q: "What happens to a target that fails several health checks?",
      options: ["It stops receiving traffic", "It is deleted forever", "It gets more traffic"],
      answer: 0,
      explain: "Unhealthy targets are taken out of rotation."
    },
    {
      q: "Why keep health checks shallow?",
      options: [
        "A shared dependency failure could mark every target unhealthy",
        "Deep checks are illegal",
        "They use less DNS"
      ],
      answer: 0,
      explain: "Deep checks can cause a total outage."
    },
    {
      q: "What does connection draining do?",
      options: [
        "Lets in-flight requests finish before removing a target",
        "Deletes logs",
        "Compresses traffic"
      ],
      answer: 0,
      explain: "It avoids cutting requests during deploys."
    },
    {
      q: "What is a downside of sticky sessions?",
      options: ["Uneven load and lost sessions when the target dies", "They are faster", "They need IPv6"],
      answer: 0,
      explain: "Pinning users unbalances load."
    },
    {
      q: "1,000 requests/s over 4 targets; one fails. How many per survivor?",
      options: ["250", "333", "500"],
      answer: 1,
      explain: "1,000 ÷ 3 ≈ 333."
    },
    {
      q: "Which algorithm sends to the least busy target?",
      options: ["Round robin", "Least outstanding requests", "Random DNS"],
      answer: 1,
      explain: "It accounts for slow requests."
    }
  ],
  project: {
    id: "loadbalancing-project",
    title: "Balance a school portal",
    kind: "decision",
    instructions: `<p>A school portal has a web front end, an /api path served by a separate service and a WebSocket chat. Exam day brings 5× normal traffic. Design the load balancing.</p>`,
    prompts: [
      {
        label: "What would you set up, and why?",
        rows: 4
      },
      {
        label: "How would you test failure and exam-day load?",
        rows: 3
      }
    ],
    checklist: [
      "I chose the right layer for each path.",
      "I set health checks and draining.",
      "I planned capacity and a failure test."
    ],
    model: `<p>Use a layer 7 load balancer with path rules: / to the web group, /api to the API group, and the chat route with WebSocket support and a long idle timeout. Register targets in three zones, use a shallow /healthz check (3 failures to remove, 2 successes to add) and 30 seconds of connection draining. Autoscale each group and keep N+1 headroom. Before exam day, load test at 5× traffic and terminate one target and one zone’s targets to confirm traffic shifts without errors.</p>`,
    hint: "Different paths can go to different target groups.",
    stretch: ["How would you protect the login page from a flood of password guesses?"]
  }
});
