// Cloud Computing · Chapter 4 · Connecting networks: peering, VPNs and private links
window.LESSONS.push({
  id: "connectivity",
  title: "Connecting networks: peering, VPNs and private links",
  summary: "Connect cloud networks to each other and to an office, compare full mesh with hub-and-spoke, and reach managed services privately.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company has separate VPCs for its web app, payments, analytics and shared tools, plus an office data center. Services in one network need to call services in another, and nothing sensitive should cross the public internet.</p><p>There are several tools: <b>peering</b> (connect two networks directly), a <b>transit hub</b> (connect many networks through one router), <b>site-to-site VPN</b> (an encrypted tunnel over the internet), a <b>dedicated interconnect</b> (a private physical link) and <b>private endpoints</b> (reach a managed service through a private IP).</p>`
    },
    {
      heading: "How it works",
      html: `<p>Peering is not <i>transitive</i>: if A peers with B and B with C, A still cannot reach C through B. Connecting every network to every other network (a <b>full mesh</b>) needs n × (n − 1) ÷ 2 links. Six networks need 15 peerings; twenty need 190. A <b>hub-and-spoke</b> design connects each network once to a central hub, so it needs only n attachments and is easier to secure and inspect.</p><p>If each link costs something to run and manage, say $10 a month in effort and fees, a 6-network mesh costs $150 a month, and it grows quadratically.</p><p><strong>Mesh cost ($/month)</strong> · Count links as a × (a − 1) ÷ 2, then multiply by the cost per link.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A site-to-site VPN uses IPsec to build encrypted tunnels between a cloud VPN gateway and the office router. Routes are exchanged dynamically with <b>BGP</b>, the internet’s routing protocol, so new subnets appear automatically. VPNs ride the public internet, so throughput and latency vary; providers usually offer two tunnels for redundancy.</p><p>A dedicated interconnect is a physical fiber link from your router in a colocation facility to the provider’s edge. It gives steady latency and higher bandwidth (1 to 100 Gbps) and often lower data-transfer rates, but takes weeks to provision. Traffic on it is private but not automatically encrypted; add MACsec or IPsec if required.</p><p>A <b>private endpoint</b> places a network interface with a private IP inside your subnet that leads straight to a managed service such as object storage or a database. Traffic never leaves the provider network, and you can block public access to the service completely.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Draw every network and its address range</li><li>Confirm no address ranges overlap</li><li>Choose peering, a transit hub or a VPN for each connection</li><li>Add routes and firewall rules, then test allowed and denied paths</li></ol><p>Overlapping ranges are the most common blocker. Two networks that both use <code>10.0.0.0/16</code> cannot be routed to each other without address translation.</p><p>Further reading online · <a href="https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html" target="_blank" rel="noopener">AWS · Transit Gateway</a> · <a href="https://learn.microsoft.com/en-us/azure/architecture/networking/architecture/hub-spoke" target="_blank" rel="noopener">Azure · Hub-spoke topology</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Connectivity options by provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Network-to-network</td><td>VPC peering</td><td>VNet peering</td><td>VPC Network Peering</td></tr><tr><td>Transit hub</td><td>Transit Gateway, Cloud WAN</td><td>Virtual WAN, hub VNet</td><td>Network Connectivity Center</td></tr><tr><td>Site-to-site VPN</td><td>Site-to-Site VPN</td><td>VPN Gateway</td><td>Cloud VPN (HA VPN)</td></tr><tr><td>Dedicated link</td><td>Direct Connect</td><td>ExpressRoute</td><td>Cloud Interconnect</td></tr><tr><td>Private access to managed services</td><td>PrivateLink, VPC endpoints</td><td>Private Link, private endpoints</td><td>Private Service Connect</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Expecting peering to be transitive.</b> A-B and B-C does not give A-C. Use a hub with routing for that.</li><li><b>Building a full mesh as networks grow.</b> Links grow as n². Move to hub-and-spoke early.</li><li><b>Relying on a single VPN tunnel.</b> Use the provider’s redundant tunnels and test failover.</li><li><b>Reaching storage over the public internet from private subnets.</b> Use private endpoints and block public access.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Plan non-overlapping address ranges across all clouds and offices.</li><li>Use hub-and-spoke with central inspection once you have more than a handful of networks.</li><li>Start with VPN, move to dedicated interconnect for steady high bandwidth.</li><li>Reach managed services through private endpoints.</li></ol>`
    }
  ],
  recap: [
    "Peering links two networks directly and is not transitive.",
    "A full mesh needs n(n−1)/2 links; hub-and-spoke needs n.",
    "VPNs are encrypted tunnels over the internet; interconnects are private physical links.",
    "Private endpoints reach managed services without touching the public internet."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "connectivity-math",
      title: "Count mesh links",
      instructions: `<p>Six VPCs must all reach each other with direct peering. How many peering links are needed?</p>`,
      unit: "links",
      answer: 15,
      range: [14.99, 15.01],
      steps: "6 × 5 ÷ 2 = 15 links.",
      hint: "Use n × (n − 1) ÷ 2."
    },
    {
      kind: "scenario",
      type: "order",
      id: "connectivity-order",
      title: "Connect two networks",
      instructions: "<p>Order the steps to connect networks safely.</p>",
      items: [
        "Draw every network and its address range",
        "Confirm no address ranges overlap",
        "Choose peering, a transit hub or a VPN for each connection",
        "Add routes and firewall rules, then test allowed and denied paths"
      ],
      hint: "Start with the map.",
      explain: "Map → check overlaps → choose → route and test."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "connectivity-pick",
      title: "Pick the connection",
      instructions: `<p>A factory needs a steady 10 Gbps, low-jitter link to the cloud for years. Which option fits best?</p>`,
      options: [
        {
          text: "Site-to-site VPN over the internet",
          why: "Possible as a backup, but internet paths vary in latency and throughput."
        },
        {
          text: "A dedicated interconnect",
          why: "Correct. Private, steady and high bandwidth for long-term use."
        },
        {
          text: "VPC peering",
          why: "Peering connects cloud networks to each other, not to a factory."
        }
      ],
      answer: 1,
      hint: "Steady, high bandwidth, long term."
    }
  ],
  quiz: [
    {
      q: "A peers with B, B peers with C. Can A reach C through B with plain peering?",
      options: ["Yes", "No", "Only on weekends"],
      answer: 1,
      explain: "Peering is not transitive."
    },
    {
      q: "How many links does a full mesh of 10 networks need?",
      options: ["10", "45", "100"],
      answer: 1,
      explain: "10 × 9 ÷ 2 = 45."
    },
    {
      q: "What does a hub-and-spoke design need for n networks?",
      options: ["n attachments", "n² links", "No routes"],
      answer: 0,
      explain: "Each spoke attaches once to the hub."
    },
    {
      q: "What do VPN tunnels run over?",
      options: ["The public internet, encrypted", "A private fiber", "Bluetooth"],
      answer: 0,
      explain: "IPsec encrypts traffic over the internet."
    },
    {
      q: "Which protocol commonly exchanges routes over VPNs and interconnects?",
      options: ["BGP", "SMTP", "FTP"],
      answer: 0,
      explain: "BGP shares routes dynamically."
    },
    {
      q: "What is a private endpoint?",
      options: [
        "A private IP in your subnet that leads to a managed service",
        "A public IP",
        "A VPN user"
      ],
      answer: 0,
      explain: "Traffic stays on the provider network."
    },
    {
      q: "What most often blocks connecting two networks?",
      options: ["Overlapping address ranges", "Different VM sizes", "Different regions"],
      answer: 0,
      explain: "Overlaps make routing ambiguous."
    }
  ],
  project: {
    id: "connectivity-project",
    title: "Connect a growing estate",
    kind: "decision",
    instructions: `<p>A company has 8 VPCs today and will have 20 next year, plus two offices. Security wants to inspect traffic between payments and everything else.</p>`,
    prompts: [
      {
        label: "Which topology and connections would you use, and why?",
        rows: 4
      },
      {
        label: "How would you test it?",
        rows: 3
      }
    ],
    checklist: [
      "I compared mesh growth with hub-and-spoke.",
      "I placed inspection where the requirement asks.",
      "I covered office connectivity and testing."
    ],
    model: `<p>Use hub-and-spoke with a transit hub (Transit Gateway, Virtual WAN or Network Connectivity Center). A full mesh would need 190 peerings at 20 VPCs. Route payments traffic through a firewall in the hub for inspection. Connect offices with redundant site-to-site VPN now and plan an interconnect if bandwidth grows. Test with allowed and denied connection checks from each spoke, and fail one VPN tunnel to confirm failover.</p>`,
    hint: "Count the links at 20 networks.",
    stretch: ["How would you handle two VPCs that already overlap at 10.0.0.0/16?"]
  }
});
