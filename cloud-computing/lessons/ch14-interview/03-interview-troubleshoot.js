// Cloud Computing · Chapter 14 · Interview prep · Troubleshooting scenarios
window.LESSONS.push({
  id: "interview-troubleshoot",
  title: "Interview prep · Troubleshooting scenarios",
  summary: "Work through “the site is slow” and “I cannot connect” scenarios out loud with a calm, layered method.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Many cloud and DevOps interviews include a scenario: “Users say the site is slow since this morning. What do you do?” or “A VM in a private subnet cannot reach the internet. Why?”. There is no single answer; the interviewer wants to see a calm, structured method.</p><p>A reliable approach: <b>scope the impact</b>, <b>check what changed</b>, <b>follow the request path layer by layer</b>, <b>form and test hypotheses</b>, then <b>mitigate</b> and explain how you would prevent it next time.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Timeouts compound along a request path. If a page makes 4 dependent calls in sequence and each has a 5-second timeout, a single stuck dependency chain can make a user wait up to 20 seconds. Short, sensible timeouts, retries with backoff and fallbacks keep failures fast and contained.</p><p>In an interview, noticing this kind of compounding shows real operational experience.</p><p><strong>Worst-case wait (s)</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Scenario: a private VM cannot reach the internet.</b> Walk the path: Does the subnet’s route table send <code>0.0.0.0/0</code> to a NAT gateway? Is the NAT gateway in a public subnet with a route to an internet gateway? Do security group outbound rules allow the traffic? Do network ACLs allow both directions, including return ports? Does DNS resolution work? Test each layer with simple tools: <code>nslookup</code>, <code>curl -v</code>, the provider’s reachability analyzer and flow logs.</p><p><b>Scenario: the site got slow this morning.</b> Scope: all users or one region? All pages or one? Check the deploy history and config changes first; most incidents follow a change. Look at the golden signals (latency, traffic, errors, saturation) per tier. Open a trace from a slow request to find the slow span. Mitigate first (roll back, scale out, fail over), then find the root cause.</p><p><b>Scenario: costs doubled overnight.</b> Use cost explorer grouped by service, account and usage type; check anomaly alerts; look for new resources in unexpected regions (possible compromise), runaway autoscaling, log volume spikes or a data-transfer loop.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Scope the impact: who, what and since when</li><li>Check recent changes: deploys, config, traffic</li><li>Follow the request path layer by layer with data</li><li>Mitigate, then find the root cause and prevent it</li></ol><p>Say your reasoning out loud, including what you would rule out and why. Interviewers score the method, not just the final answer.</p><p>Further reading online · <a href="https://sre.google/sre-book/effective-troubleshooting/" target="_blank" rel="noopener">Google SRE book · Effective troubleshooting</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Troubleshooting tools worth naming.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Network path check</td><td>VPC Reachability Analyzer</td><td>Network Watcher connection troubleshoot</td><td>Connectivity Tests</td></tr><tr><td>Flow logs</td><td>VPC Flow Logs</td><td>Virtual network flow logs</td><td>VPC Flow Logs</td></tr><tr><td>Change history</td><td>AWS Config, CloudTrail</td><td>Activity log, Change Analysis</td><td>Cloud Audit Logs, Asset Inventory</td></tr><tr><td>Traces and metrics</td><td>CloudWatch, X-Ray</td><td>Azure Monitor, Application Insights</td><td>Cloud Monitoring, Cloud Trace</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Guessing a cause immediately.</b> Scope and gather data first.</li><li><b>Ignoring recent changes.</b> Most incidents follow a deploy or config change.</li><li><b>Fixing the root cause before mitigating.</b> Restore service first, then investigate.</li><li><b>Long timeouts everywhere.</b> They make one slow dependency stall the whole request.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Scope → changes → layer-by-layer path → hypotheses → mitigate → prevent.</li><li>Use data at each step: logs, metrics, traces, flow logs.</li><li>Set short timeouts with retries, backoff and fallbacks.</li><li>Close with how you would prevent it: alerts, tests, guard rails.</li></ol>`
    }
  ],
  recap: [
    "Use a calm, layered method and say it out loud.",
    "Check recent changes early.",
    "Timeouts compound along dependent calls.",
    "Mitigate first, then find and prevent the root cause."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "interview-troubleshoot-math",
      title: "Add up timeouts",
      instructions: `<p>A page makes 4 dependent calls in sequence, each with a 5-second timeout. What is the worst-case wait in seconds?</p>`,
      unit: "s",
      answer: 20,
      range: [19.99, 20.01],
      steps: "4 × 5 = 20 seconds.",
      hint: "Multiply calls by the timeout."
    },
    {
      kind: "scenario",
      type: "order",
      id: "interview-troubleshoot-order",
      title: "Troubleshoot calmly",
      instructions: "<p>Order the method.</p>",
      items: [
        "Scope the impact: who, what and since when",
        "Check recent changes: deploys, config, traffic",
        "Follow the request path layer by layer with data",
        "Mitigate, then find the root cause and prevent it"
      ],
      hint: "Know the impact first.",
      explain: "Scope → changes → path → mitigate and prevent."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "interview-troubleshoot-sort",
      title: "Where is the fault?",
      instructions: "<p>A private VM cannot download updates. Sort each finding.</p>",
      buckets: ["Blocks traffic", "Not the cause"],
      items: [
        {
          text: "The subnet route table has no 0.0.0.0/0 route to the NAT gateway",
          bucket: "Blocks traffic",
          why: "Without a route, packets have nowhere to go."
        },
        {
          text: "The VM has 70% free disk space",
          bucket: "Not the cause",
          why: "Disk space does not stop connections."
        },
        {
          text: "The network ACL denies return traffic on high ports",
          bucket: "Blocks traffic",
          why: "Stateless ACLs need rules for replies."
        },
        {
          text: "The VM’s CPU is at 5%",
          bucket: "Not the cause",
          why: "Low CPU is fine."
        }
      ],
      hint: "Does it affect the network path?"
    }
  ],
  quiz: [
    {
      q: "What should you check early when “the site got slow this morning”?",
      options: [
        "Recent deploys and config changes",
        "The office Wi-Fi password",
        "Nothing until tomorrow"
      ],
      answer: 0,
      explain: "Most incidents follow a change."
    },
    {
      q: "A private VM needs internet access. Which route is required?",
      options: ["0.0.0.0/0 to a NAT gateway", "0.0.0.0/0 to the database", "No routes"],
      answer: 0,
      explain: "NAT provides outbound access."
    },
    {
      q: "Why must network ACLs allow return ports?",
      options: ["They are stateless", "They are stateful", "They only filter DNS"],
      answer: 0,
      explain: "Replies are separate packets to stateless rules."
    },
    {
      q: "What are the four golden signals?",
      options: ["Latency, traffic, errors, saturation", "CPU, RAM, disk, fan", "Red, green, blue, alpha"],
      answer: 0,
      explain: "From Google SRE practice."
    },
    {
      q: "First priority during an outage?",
      options: ["Mitigate impact", "Write documentation", "Refactor code"],
      answer: 0,
      explain: "Restore service first."
    },
    {
      q: "Costs doubled overnight with new resources in an unused region. Most worrying cause?",
      options: ["Compromised credentials", "A slow CDN", "A DNS TTL"],
      answer: 0,
      explain: "Attackers often launch resources in unused regions."
    },
    {
      q: "3 sequential calls with 10-second timeouts can make a user wait up to…",
      options: ["10 s", "30 s", "3 s"],
      answer: 1,
      explain: "3 × 10 = 30 seconds."
    }
  ],
  project: {
    id: "interview-troubleshoot-project",
    title: "Talk through an outage",
    kind: "decision",
    instructions: `<p>Scenario: after a Friday deploy, checkout error rates jump from 0.1% to 8% in one region only. Write what you would say and do, step by step, as if in an interview.</p>`,
    prompts: [
      {
        label: "Your step-by-step approach out loud.",
        rows: 5
      },
      {
        label: "How you would prevent it next time.",
        rows: 3
      }
    ],
    checklist: [
      "I scoped impact and checked the deploy first.",
      "I mitigated before root-causing.",
      "I proposed concrete prevention."
    ],
    model: `<p>Scope: one region, checkout only, since the deploy. Since a deploy coincides, I would roll back or shift traffic to healthy regions immediately to mitigate. Then compare the new and old versions in that region: error logs, traces of failing checkouts and config differences (for example a region-specific secret or endpoint missing). Confirm the hypothesis in staging. Prevention: canary releases per region with automatic rollback on error-rate burn, config validation in the pipeline, and an alert on checkout error budget burn.</p>`,
    hint: "A deploy plus one region narrows things fast.",
    stretch: ["What would you check if rolling back did not fix it?"]
  }
});
