// Cloud Computing · Chapter 4 · Private networks and subnets
window.LESSONS.push({
  id: "subnets",
  title: "Private networks and subnets",
  summary: "Partition a virtual network into address ranges and choose routes.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A virtual private cloud is a logically isolated network. A subnet occupies a non-overlapping address range inside it. In IPv4 a /24 prefix fixes 24 of 32 bits, leaving 2⁸ or 256 addresses. A /26 leaves 64. Providers can reserve some of those addresses.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A route selects a next hop for a destination prefix. A network access rule separately decides whether traffic is permitted. An outbound address translation gateway can let private workers initiate internet connections without giving each a public address.</p><p><strong>Raw addresses</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>An IPv4 address is 32 bits. CIDR notation such as <code>10.0.0.0/16</code> says the first 16 bits are fixed, leaving 16 bits, or 65,536 addresses, for the network. Each extra prefix bit halves the block: a /17 has 32,768, a /24 has 256. Private ranges reserved for internal use are <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code>.</p><p>Providers reserve a few addresses in every subnet: AWS and Azure keep 5, Google Cloud keeps 4 (network, gateway and broadcast-style addresses). A /28 with 16 raw addresses gives AWS only 11 usable ones.</p><p>A <b>public subnet</b> has a route to an internet gateway, so resources with public IPs can be reached. A <b>private subnet</b> has no such route; its workers reach the internet outbound only through a <b>NAT gateway</b>. Firewall rules come in two flavors: <b>stateful</b> rules (security groups, network security groups, VPC firewall rules) remember a connection and allow the reply automatically; <b>stateless</b> rules (AWS network ACLs) check every packet in each direction.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Choose the parent range</li><li>Carve non-overlapping subnets</li><li>Attach routes and access rules</li><li>Test intended and denied connections</li></ol><p>Free addresses in another subnet cannot automatically be assigned in a full subnet.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Same ideas, slightly different scopes.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Private network</td><td>VPC (regional)</td><td>Virtual network, VNet (regional)</td><td>VPC network (global)</td></tr><tr><td>Subnet scope</td><td>One availability zone</td><td>Whole region (spans zones)</td><td>Whole region</td></tr><tr><td>Instance firewall</td><td>Security groups (stateful)</td><td>Network security groups (stateful)</td><td>VPC firewall rules and policies (stateful)</td></tr><tr><td>Outbound internet for private workers</td><td>NAT gateway</td><td>NAT Gateway</td><td>Cloud NAT</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Choosing a small range like a /24 for the whole network.</b> You run out of room for new subnets. Start with a /16 and carve smaller subnets.</li><li><b>Overlapping ranges with the office or another VPC.</b> Overlapping networks cannot be peered or routed cleanly. Plan a company-wide address map.</li><li><b>Putting databases in public subnets.</b> Keep data tiers private; only load balancers belong in public subnets.</li><li><b>Opening <code>0.0.0.0/0</code> on SSH or RDP.</b> Use a bastion, a session manager or an identity-aware proxy instead.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep a central IP address plan so networks never overlap.</li><li>Use one subnet per tier per zone: public (load balancers), private (apps), isolated (data).</li><li>Default deny inbound; allow only the ports and sources each tier needs.</li><li>Plan IPv6 too; it removes address scarcity for new designs.</li></ol>`
    }
  ],
  recap: [
    "Four variable bits give 2⁴ addresses.",
    "Reachability depends on both routing and permission.",
    "Multiply the two inputs to estimate raw addresses.",
    "Public subnets route to an internet gateway; private subnets reach out only through NAT."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "subnets-math",
      title: "Calculate raw addresses",
      instructions: `<p>Subnets = 2 · Addresses each = 64. Find raw addresses (round to two decimals if needed).</p>`,
      unit: "raw addresses",
      answer: 128,
      range: [127.996, 128.004],
      steps: "Multiply the two inputs. 2 × 64 ≈ 128 raw addresses.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "subnets-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Private networks and subnets. Put the earliest action first.</p>`,
      items: [
        "Choose the parent range",
        "Carve non-overlapping subnets",
        "Attach routes and access rules",
        "Test intended and denied connections"
      ],
      hint: "Begin with this step — Choose the parent range.",
      explain: "Free addresses in another subnet cannot automatically be assigned in a full subnet."
    },
    {
      kind: "estimate",
      id: "subnets-cidr",
      title: "Count a /20",
      instructions: "<p>How many raw IPv4 addresses are in a /20 block?</p>",
      unit: "addresses",
      answer: 4096,
      range: [4095.99, 4096.01],
      steps: "32 − 20 = 12 free bits. 2¹² = 4,096 addresses.",
      hint: "Subtract the prefix from 32 and raise 2 to that power."
    }
  ],
  quiz: [
    {
      q: "How many raw addresses does an IPv4 /28 contain?",
      options: ["16", "28", "256"],
      answer: 0,
      explain: "Four variable bits give 2⁴ addresses."
    },
    {
      q: "Subnets = 4 · Addresses each = 64. Find raw addresses (round to two decimals if needed).",
      options: ["317", "195", "256"],
      answer: 2,
      explain: "Multiply the two inputs. 4 × 64 ≈ 256 raw addresses."
    },
    {
      q: "A valid route exists but a rule denies traffic. What happens?",
      options: ["The route overrides the rule", "Traffic is blocked", "A new subnet appears"],
      answer: 1,
      explain: "Reachability depends on both routing and permission."
    },
    {
      q: "In the lesson checklist, what follows “Carve non-overlapping subnets”?",
      options: [
        "Choose the parent range",
        "Test intended and denied connections",
        "Attach routes and access rules"
      ],
      answer: 2,
      explain: "Choose the parent range → Carve non-overlapping subnets → Attach routes and access rules → Test intended and denied connections."
    },
    {
      q: "Two private networks must connect but overlap. What must be resolved?",
      options: ["Too many DNS records", "A cache miss", "Ambiguous address ranges"],
      answer: 2,
      explain: "A destination in both ranges needs unambiguous routing or an explicit translation plan."
    },
    {
      q: "How many raw addresses does a /16 contain?",
      options: ["256", "65,536", "4,096"],
      answer: 1,
      explain: "2^(32−16) = 65,536."
    },
    {
      q: "How does a private worker download updates from the internet?",
      options: ["Through a NAT gateway", "It cannot ever", "By becoming public"],
      answer: 0,
      explain: "NAT allows outbound connections without inbound exposure."
    },
    {
      q: "What does “stateful” mean for a firewall rule?",
      options: [
        "Replies to allowed connections are allowed automatically",
        "It stores files",
        "It only works in one state"
      ],
      answer: 0,
      explain: "Stateful rules track connections."
    }
  ],
  project: {
    id: "subnets-project",
    title: "Two-zone address plan",
    kind: "decision",
    instructions: `<p>Split 10.0.0.0/24 into four equal subnets. Assign an entry and worker subnet per zone.</p>`,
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
    model: `<p>Use /26 prefixes starting at .0, .64, .128 and .192. Give the first pair to A and the second to B. Route public entry traffic separately and subtract provider reservations before counting workers.</p>`,
    hint: "Free addresses in another subnet cannot automatically be assigned in a full subnet.",
    stretch: [
      "Try four 64-address blocks. Compare their total with a /24. Use powers of two for valid equal-size IPv4 blocks."
    ]
  }
});
