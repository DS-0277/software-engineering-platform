// Cloud Computing · Chapter 3 · Serverless functions and concurrency
window.LESSONS.push({
  id: "functions",
  title: "Serverless functions and concurrency",
  summary: "Estimate how many executions overlap when events arrive continuously.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Uploading a photograph can trigger a short function to build a thumbnail. The platform starts execution environments and manages the servers. A cold start adds setup time when no warm environment is available. Durable state belongs outside the function.</p>`
    },
    {
      heading: "How it works",
      html: `<p>At steady state, average concurrent work equals completed events per second times average seconds per event. At 40 per second and 0.3 seconds each, about 12 overlap. A concurrency ceiling may queue or reject excess work depending on the event source.</p><p><strong>Average in flight</strong> · Multiply the inputs and divide by 10.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>When an event arrives and no warm environment is free, the platform must find a host, start a lightweight micro-VM or sandbox (AWS uses Firecracker micro-VMs), load your code, start the language runtime and run your initialization code. That whole sequence is the <b>cold start</b>, from tens of milliseconds to a few seconds depending on language, package size and settings.</p><p>After the call finishes, the environment stays warm for a while and can serve the next event, so code outside the handler (database connections, loaded models) is reused. Each environment handles <b>one event at a time</b> on many platforms, which is why concurrency equals rate × duration. Some platforms (such as Cloud Run and Azure Functions on some plans) let one instance serve several requests at once.</p><p>Functions are billed by invocation count plus duration multiplied by memory (GB-seconds). Doubling memory often also gives more CPU, so a function can finish faster and cost about the same.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Receive the upload event</li><li>Derive a stable output key</li><li>Write the thumbnail durably</li><li>Acknowledge successful processing</li></ol><p>Average concurrency hides bursts. Retried events can also create repeat writes, so use a stable event key.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Each provider offers functions and a container-based serverless option.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Functions</td><td>AWS Lambda</td><td>Azure Functions</td><td>Cloud Run functions</td></tr><tr><td>Serverless containers</td><td>App Runner, Fargate</td><td>Azure Container Apps</td><td>Cloud Run</td></tr><tr><td>Reduce cold starts</td><td>Provisioned concurrency, SnapStart</td><td>Premium/Flex plans with always-ready instances</td><td>Minimum instances</td></tr><tr><td>Typical maximum run time</td><td>Up to 15 minutes</td><td>Depends on plan; unbounded on some</td><td>Up to 60 minutes for services; longer for jobs</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Opening a new database connection on every call.</b> Create it outside the handler so warm environments reuse it, or use a connection proxy.</li><li><b>Using functions for long, steady, heavy work.</b> A busy all-day workload is often cheaper on containers or VMs.</li><li><b>Letting a function flood a small database.</b> Thousands of concurrent environments can exhaust connections. Cap concurrency.</li><li><b>Keeping state in local memory or disk between calls.</b> The next event may land on another environment. Store state outside.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep handlers small and fast; move heavy setup outside the handler.</li><li>Set a concurrency limit that downstream systems can survive.</li><li>Make handlers idempotent with a stable event key, since retries happen.</li><li>Measure memory settings: more memory can mean faster and similar cost.</li></ol>`
    }
  ],
  recap: [
    "Cold environments need setup before handler code runs.",
    "Temporary resources disappear with the execution environment.",
    "Multiply the inputs and divide by 10 to estimate average in flight.",
    "A cold start is the setup time for a new environment; warm environments reuse code outside the handler."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "functions-math",
      title: "Calculate average in flight",
      instructions: `<p>Events per second = 32 · Duration (tenths of a second) = 3. Find average in flight (round to two decimals if needed).</p>`,
      unit: "average in flight",
      answer: 9.6,
      range: [9.596, 9.604],
      steps: "Multiply the inputs and divide by 10. 32 × 3 ÷ 10 ≈ 9.6 average in flight.",
      hint: "Multiply the inputs and divide by 10."
    },
    {
      kind: "scenario",
      type: "order",
      id: "functions-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Serverless functions and concurrency. Put the earliest action first.</p>`,
      items: [
        "Receive the upload event",
        "Derive a stable output key",
        "Write the thumbnail durably",
        "Acknowledge successful processing"
      ],
      hint: "Begin with this step — Receive the upload event.",
      explain: "Average concurrency hides bursts. Retried events can also create repeat writes, so use a stable event key."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "functions-fit",
      title: "Is serverless a good fit?",
      instructions: "<p>Which workload is the best fit for serverless functions?</p>",
      options: [
        {
          text: "A video encoder busy 24 hours a day at full CPU.",
          why: "Steady heavy work is usually cheaper on VMs or containers."
        },
        {
          text: "Resizing images when users upload them, a few hundred times an hour with bursts.",
          why: "Correct. Short, event-driven and spiky."
        },
        {
          text: "A game server holding thousands of open connections for hours.",
          why: "Long-lived connections and state suit servers or containers."
        }
      ],
      answer: 1,
      hint: "Look for short, spiky, event-driven work."
    }
  ],
  quiz: [
    {
      q: "What can add latency on the first invocation?",
      options: ["Runtime initialization", "An already warm environment", "A smaller response header"],
      answer: 0,
      explain: "Cold environments need setup before handler code runs."
    },
    {
      q: "Events per second = 54 · Duration (tenths of a second) = 3. Find average in flight (round to two decimals if needed).",
      options: ["20.2", "16.2", "12.2"],
      answer: 1,
      explain: "Multiply the inputs and divide by 10. 54 × 3 ÷ 10 ≈ 16.2 average in flight."
    },
    {
      q: "Where should a thumbnail survive worker replacement?",
      options: ["A local temporary file only", "Durable object storage", "A variable in memory"],
      answer: 1,
      explain: "Temporary resources disappear with the execution environment."
    },
    {
      q: "In the lesson checklist, what follows “Derive a stable output key”?",
      options: [
        "Write the thumbnail durably",
        "Receive the upload event",
        "Acknowledge successful processing"
      ],
      answer: 0,
      explain: "Receive the upload event → Derive a stable output key → Write the thumbnail durably → Acknowledge successful processing."
    },
    {
      q: "Duration doubles at fixed throughput. Which resource demand doubles on average?",
      options: ["Size of each input", "Concurrent executions", "Number of regions"],
      answer: 1,
      explain: "Longer residence time increases overlapping work."
    },
    {
      q: "What causes a cold start?",
      options: ["Starting a new execution environment", "Running out of disk", "A DNS lookup"],
      answer: 0,
      explain: "New environments must start the runtime and your initialization code."
    },
    {
      q: "Where should a database connection be created in a function?",
      options: [
        "Inside the handler on every call",
        "Outside the handler, reused by warm calls",
        "In the event payload"
      ],
      answer: 1,
      explain: "Warm environments reuse initialization code."
    },
    {
      q: "How are functions typically billed?",
      options: ["Per server per month", "Invocations plus duration × memory", "Only by data transfer"],
      answer: 1,
      explain: "Requests and GB-seconds are the main meters."
    }
  ],
  project: {
    id: "functions-project",
    title: "Thumbnail rush",
    kind: "decision",
    instructions: `<p>A steady 80 events per second each take 0.25 seconds. Is a ceiling of 20 enough for a burst? Propose a buffer.</p>`,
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
    model: `<p>Average demand is 20 slots, leaving no margin. Buffer events in a queue, monitor oldest age and cap concurrency to protect storage. Test a burst at double rate.</p>`,
    hint: "Average concurrency hides bursts. Retried events can also create repeat writes, so use a stable event key.",
    stretch: [
      "Keep throughput fixed. Compare 2 and 8 tenths of a second. Watch demand for execution slots grow."
    ]
  }
});
