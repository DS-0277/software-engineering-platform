// Cloud Computing · Chapter 12 · Threat detection and incident response
window.LESSONS.push({
  id: "detection",
  title: "Threat detection and incident response",
  summary: "Collect audit logs, let managed services detect threats, cut false positives and respond with tested playbooks.",
  sections: [
    {
      heading: "The problem",
      html: `<p>At 2 a.m. an access key starts listing every bucket and launching large GPU machines in a region the company never uses. It is a stolen key mining cryptocurrency. Will anyone notice before morning, or before the bill arrives?</p><p>Detection needs three things: <b>logs</b> of what happened, <b>analysis</b> that spots suspicious behavior, and <b>response</b> that contains it quickly.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every API call is recorded in the provider’s audit log (who, what, when, from where). Managed threat-detection services analyze audit logs, network flow logs and DNS logs with rules and machine learning, raising findings such as “credentials used from an unusual country” or “instance talking to a known crypto-mining pool”.</p><p>Not every alert is real. If a team gets 200 alerts a day and 90% are false positives, only 20 are real, but analysts must look at all 200. Tuning and automation exist to raise that real share.</p><p><strong>Real alerts per day</strong> · Multiply alerts by the true share (100 − false positive %), divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A <b>SIEM</b> (security information and event management) system collects logs from every account and tool, correlates them and supports investigation. <b>SOAR</b> (security orchestration, automation and response) runs playbooks automatically, for example disabling a key and snapshotting an instance when a finding fires.</p><p>Cloud incident response follows the usual phases: <b>prepare</b>, <b>detect and analyze</b>, <b>contain</b>, <b>eradicate</b>, <b>recover</b> and <b>learn</b>. In the cloud, containment is fast and scriptable: revoke sessions, deactivate keys, attach a deny-all policy, isolate an instance with a quarantine security group, and snapshot disks for forensics before terminating anything.</p><p>Prepare in advance: a separate security account with read access everywhere, break-glass credentials, logs that attackers cannot delete, and playbooks rehearsed in game days.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Centralize audit, network and DNS logs in a protected account</li><li>Turn on managed threat detection in every account and region</li><li>Write and automate playbooks for the top findings</li><li>Rehearse an incident and tune noisy rules</li></ol><p>Turn detection on in every region, including ones you never use. Attackers deliberately launch resources where nobody is looking.</p><p>Further reading online · <a href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener">NIST · SP 800-61 incident handling</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Detection and response services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Audit log</td><td>AWS CloudTrail</td><td>Azure Activity log, Entra audit logs</td><td>Cloud Audit Logs</td></tr><tr><td>Managed threat detection</td><td>Amazon GuardDuty</td><td>Microsoft Defender for Cloud</td><td>Security Command Center (Event Threat Detection)</td></tr><tr><td>SIEM / SOAR</td><td>Security Lake + partners, Security Hub</td><td>Microsoft Sentinel</td><td>Google Security Operations</td></tr><tr><td>Investigation</td><td>Amazon Detective</td><td>Sentinel investigation graph</td><td>Security Operations investigation</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Detection only in “our” regions.</b> Attackers launch resources in unused regions. Enable everywhere or block those regions.</li><li><b>Logs that admins can delete.</b> An attacker with admin erases evidence. Use a separate account and immutability.</li><li><b>Terminating a compromised VM immediately.</b> Evidence is lost. Isolate and snapshot first.</li><li><b>Never tuning alerts.</b> Analysts drown in false positives and miss the real one.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Centralize immutable logs in a dedicated security account.</li><li>Enable managed threat detection everywhere.</li><li>Automate containment for well-understood findings.</li><li>Run incident game days at least twice a year.</li></ol>`
    }
  ],
  recap: [
    "Detection needs logs, analysis and response.",
    "Managed services turn audit, flow and DNS logs into findings.",
    "Contain fast: revoke, isolate, snapshot, then investigate.",
    "Tune false positives so real alerts stand out."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "detection-math",
      title: "Find the real alerts",
      instructions: `<p>A team gets 200 alerts a day and 90% are false positives. How many real alerts are there per day?</p>`,
      unit: "alerts",
      answer: 20,
      range: [19.99, 20.01],
      steps: "200 × (100 − 90) ÷ 100 = 20.",
      hint: "Multiply by the share that is real."
    },
    {
      kind: "scenario",
      type: "order",
      id: "detection-order",
      title: "Contain a stolen key",
      instructions: "<p>Order the response steps.</p>",
      items: [
        "Deactivate the key and revoke its sessions",
        "Isolate affected instances and snapshot their disks",
        "Find and remove anything the attacker created",
        "Restore normal service and write the postmortem"
      ],
      hint: "Stop the attacker first.",
      explain: "Contain → preserve evidence → eradicate → recover and learn."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "detection-sort",
      title: "Which log?",
      instructions: "<p>Which log would show this?</p>",
      buckets: ["Audit log", "Network flow log", "DNS log"],
      items: [
        {
          text: "Who deleted the production bucket",
          bucket: "Audit log",
          why: "API calls are audit events."
        },
        {
          text: "A VM sending lots of traffic to an unknown IP",
          bucket: "Network flow log",
          why: "Flows record connections."
        },
        {
          text: "An instance looking up a known malware domain",
          bucket: "DNS log",
          why: "DNS queries reveal lookups."
        },
        {
          text: "A new access key created at 2 a.m.",
          bucket: "Audit log",
          why: "Identity changes are API calls."
        }
      ],
      hint: "API action, connection or name lookup?"
    }
  ],
  quiz: [
    {
      q: "What does the provider audit log record?",
      options: ["API calls: who, what, when, from where", "Only billing", "Only CPU"],
      answer: 0,
      explain: "Audit logs trace actions."
    },
    {
      q: "What should you do before terminating a compromised VM?",
      options: ["Isolate it and snapshot its disks", "Nothing", "Delete the logs"],
      answer: 0,
      explain: "Preserve evidence."
    },
    {
      q: "Why enable detection in unused regions?",
      options: ["Attackers launch resources where nobody looks", "It is free money", "Regions require it"],
      answer: 0,
      explain: "Blind spots are targets."
    },
    {
      q: "What is a SIEM?",
      options: ["A system that collects and correlates security logs", "A VM type", "A CDN"],
      answer: 0,
      explain: "Security information and event management."
    },
    {
      q: "What does SOAR add?",
      options: ["Automated response playbooks", "More storage", "Faster DNS"],
      answer: 0,
      explain: "Orchestration and automation."
    },
    {
      q: "Which is Microsoft’s cloud SIEM?",
      options: ["Microsoft Sentinel", "GuardDuty", "Cloud Armor"],
      answer: 0,
      explain: "Sentinel."
    },
    {
      q: "Why keep logs in a separate security account?",
      options: [
        "Compromised admins in production cannot erase them",
        "It is faster",
        "It is required by DNS"
      ],
      answer: 0,
      explain: "Protect the evidence."
    }
  ],
  project: {
    id: "detection-project",
    title: "Respond to a crypto-miner",
    kind: "decision",
    instructions: `<p>At 2 a.m. threat detection reports GPU instances launched in an unused region by a CI access key. Write the response plan and the prevention plan.</p>`,
    prompts: [
      {
        label: "What do you do in the first hour?",
        rows: 4
      },
      {
        label: "What prevents it happening again?",
        rows: 3
      }
    ],
    checklist: [
      "I contained before investigating.",
      "I preserved evidence.",
      "I fixed the root cause (long-lived CI key, open regions)."
    ],
    model: `<p>First hour: deactivate the key and revoke sessions, snapshot then terminate the GPU instances, search the audit log for everything the key did (new users, keys, roles) and remove those, and check billing. Prevention: replace CI keys with OIDC federation and narrow roles, block unused regions with organization policy, set budget and anomaly alerts, and automate key deactivation for this finding type. Hold a blameless postmortem.</p>`,
    hint: "Stop the spending and the attacker first.",
    stretch: ["How would you find out how the key leaked?"]
  }
});
