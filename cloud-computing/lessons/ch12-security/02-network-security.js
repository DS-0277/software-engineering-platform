// Cloud Computing · Chapter 12 · Network security: firewalls, WAF, DDoS and zero trust
window.LESSONS.push({
  id: "network-security",
  title: "Network security: firewalls, WAF, DDoS and zero trust",
  summary: "Layer network defenses from the edge to each workload, and move from trusting networks to verifying every request.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A web app gets bot traffic, SQL injection attempts and the occasional flood of millions of requests. Inside, an attacker who compromises one server tries to reach the database. One firewall at the front door is not enough.</p><p><b>Defense in depth</b> layers protections: DDoS protection and a <b>web application firewall (WAF)</b> at the edge, network rules around each tier, private endpoints for data, and identity checks on every request.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Attack surface grows with every open port and every source allowed to reach it. If 5 ports are open and each accepts traffic from 4 source ranges, there are 20 port-source openings to defend. Closing unused ports and narrowing sources shrinks it fast.</p><p>A WAF inspects HTTP requests and blocks known attack patterns (the OWASP Top 10, such as injection and cross-site scripting), bad bots and abusive rates. DDoS protection absorbs floods at the provider’s huge edge before they reach you.</p><p><strong>Port-source openings</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Security groups and their equivalents are stateful allow-lists attached to each workload. Referencing other groups (“app tier may reach the database tier on 5432”) is better than IP ranges because it follows instances as they scale. <b>Micro-segmentation</b> applies such rules between every service, so one compromised server cannot reach everything.</p><p><b>Zero trust</b> means “never trust, always verify”: being inside the network grants nothing. Every request is authenticated and authorized based on identity, device health and context. In practice: identity-aware proxies instead of VPNs for staff, mutual TLS between services, short-lived credentials and private endpoints for data.</p><p>Admin access to servers moves away from open SSH or RDP ports to <b>session managers</b> and bastion services that require identity and log every session.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Put DDoS protection and a WAF in front of public endpoints</li><li>Allow only required ports between tiers</li><li>Keep data tiers private behind private endpoints</li><li>Replace open admin ports with identity-aware access</li></ol><p>Start WAF rules in count (log-only) mode, check what they would block, then switch to block, so you do not lock out real users.</p><p>Further reading online · <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP · Top 10</a> · <a href="https://csrc.nist.gov/pubs/sp/800/207/final" target="_blank" rel="noopener">NIST · SP 800-207 Zero Trust Architecture</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Network security services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Web application firewall</td><td>AWS WAF</td><td>Azure WAF (Front Door, Application Gateway)</td><td>Cloud Armor</td></tr><tr><td>DDoS protection</td><td>AWS Shield (Standard, Advanced)</td><td>Azure DDoS Protection</td><td>Cloud Armor (including Adaptive Protection)</td></tr><tr><td>Network firewall service</td><td>AWS Network Firewall</td><td>Azure Firewall</td><td>Cloud Next Generation Firewall</td></tr><tr><td>Identity-aware admin access</td><td>Systems Manager Session Manager, Verified Access</td><td>Azure Bastion, Entra Private Access</td><td>Identity-Aware Proxy (IAP)</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>SSH or RDP open to the whole internet.</b> Bots try passwords within minutes. Use session managers or IAP.</li><li><b>Flat networks where everything can reach everything.</b> One compromise spreads everywhere. Segment tiers and services.</li><li><b>WAF straight to block mode.</b> You may block real users. Count first, then block.</li><li><b>Relying only on the network.</b> Zero trust requires identity on every request too.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Layer edge protection, tier rules, private data and identity checks.</li><li>Reference security groups instead of IP ranges inside the cloud.</li><li>Use identity-aware access for admins; no open management ports.</li><li>Review rules regularly and remove unused openings.</li></ol>`
    }
  ],
  recap: [
    "Defense in depth layers edge, network and identity controls.",
    "WAFs block web attacks; DDoS protection absorbs floods at the edge.",
    "Attack surface grows with open ports times allowed sources.",
    "Zero trust verifies every request, regardless of network location."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "network-security-math",
      title: "Measure attack surface",
      instructions: `<p>5 ports are open and each allows traffic from 4 source ranges. How many port-source openings is that?</p>`,
      unit: "openings",
      answer: 20,
      range: [19.99, 20.01],
      steps: "5 × 4 = 20.",
      hint: "Multiply ports by sources."
    },
    {
      kind: "scenario",
      type: "order",
      id: "network-security-order",
      title: "Harden a web app",
      instructions: "<p>Order the hardening steps from the edge inward.</p>",
      items: [
        "Put DDoS protection and a WAF in front of public endpoints",
        "Allow only required ports between tiers",
        "Keep data tiers private behind private endpoints",
        "Replace open admin ports with identity-aware access"
      ],
      hint: "Start at the edge.",
      explain: "Edge → tiers → data → admin access."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "network-security-ssh",
      title: "Admin access",
      instructions: "<p>Engineers need shell access to app servers. Which is safest?</p>",
      options: [
        {
          text: "Open port 22 to 0.0.0.0/0 with strong passwords",
          why: "Exposed to every bot on the internet."
        },
        {
          text: "A session manager or identity-aware proxy with MFA and logging",
          why: "Correct. No open ports, identity-based and audited."
        },
        {
          text: "Share one SSH key in a team chat",
          why: "Shared, unaudited and easy to leak."
        }
      ],
      answer: 1,
      hint: "Can you remove the open port entirely?"
    }
  ],
  quiz: [
    {
      q: "What does a WAF inspect?",
      options: ["HTTP requests for attack patterns", "Disk usage", "Billing"],
      answer: 0,
      explain: "It blocks web attacks such as injection."
    },
    {
      q: "What does zero trust mean?",
      options: [
        "Never trust by network location; verify every request",
        "Trust everyone inside the VPC",
        "Turn off security"
      ],
      answer: 0,
      explain: "Identity and context decide access."
    },
    {
      q: "Why reference security groups instead of IPs inside the cloud?",
      options: ["Rules follow instances as they scale", "IPs are illegal", "It is slower"],
      answer: 0,
      explain: "Group references stay correct as fleets change."
    },
    {
      q: "What is micro-segmentation?",
      options: ["Fine-grained rules between services to limit spread", "Splitting bills", "Small VMs"],
      answer: 0,
      explain: "It limits lateral movement."
    },
    {
      q: "How should you introduce new WAF rules?",
      options: ["Count mode first, then block", "Block immediately", "Never use rules"],
      answer: 0,
      explain: "Avoid blocking real users."
    },
    {
      q: "Where is a DDoS flood best absorbed?",
      options: ["At the provider’s edge", "On your database", "On a laptop"],
      answer: 0,
      explain: "The edge has enormous capacity."
    },
    {
      q: "Which Google Cloud service provides identity-aware admin access?",
      options: ["IAP", "Cloud CDN", "BigQuery"],
      answer: 0,
      explain: "Identity-Aware Proxy."
    }
  ],
  project: {
    id: "network-security-project",
    title: "Lock down a store",
    kind: "decision",
    instructions: `<p>An online store has a load balancer, app VMs with SSH open to the internet, and a database reachable from any VM in the VPC. It was recently hit by a bot flood and an injection attempt.</p>`,
    prompts: [
      {
        label: "What layers would you add or change?",
        rows: 4
      },
      {
        label: "How would you test them without hurting customers?",
        rows: 3
      }
    ],
    checklist: [
      "I protected the edge.",
      "I segmented tiers and secured admin access.",
      "I tested safely."
    ],
    model: `<p>Add DDoS protection and a WAF with managed OWASP rules, bot control and rate limits in front of the load balancer (count mode for a week, then block). Close SSH and use a session manager with MFA. Allow app VMs to reach the database only on its port and only from the app security group; move the database behind a private endpoint. Test with a staging copy: run a scanner and injection payloads, verify blocks in WAF logs, and confirm a non-app VM cannot reach the database.</p>`,
    hint: "Edge, tiers, admin, data.",
    stretch: ["How would mutual TLS between services add protection?"]
  }
});
