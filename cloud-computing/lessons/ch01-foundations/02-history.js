// Cloud Computing · Chapter 1 · From server rooms to the cloud
window.LESSONS.push({
  id: "history",
  title: "From server rooms to the cloud",
  summary: "Why companies stopped buying servers for every project, and the public, private, hybrid and multi-cloud ways to deploy.",
  sections: [
    {
      heading: "The problem",
      html: `<p>In 2005 a startup that wanted a website had to buy servers, wait weeks for delivery, rent space in a data center and guess how much traffic would come. Guess too low and the site crashed on launch day. Guess too high and the money sat idle in a rack. Most servers in company data centers were busy only a small fraction of the day.</p><p>Cloud computing changed the deal: instead of owning hardware, you <b>rent capacity by the hour (or second) through an API</b>. The upfront purchase, called <b>capital expenditure (CapEx)</b>, became a running bill, called <b>operating expenditure (OpEx)</b>.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A provider builds very large data centers and shares them across many customers. Because customers peak at different times, the provider can run its machines much busier than any single company could, and pass part of that saving on. Utilization is the share of time capacity does useful work.</p><p>Compare owning with renting: if a company owns 40 servers but on average only 25% of their capacity is busy, it is paying for 30 servers’ worth of idle time. Renting lets it pay for roughly the 10 it actually uses, plus headroom.</p><p><strong>Idle servers</strong> · Multiply servers by the idle percentage and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Three technologies made the cloud possible. <b>Virtualization</b> (VMware in the early 2000s, then open-source Xen and KVM) let one physical server run many isolated machines. <b>Cheap, fast networks</b> made a far-away data center feel close. <b>Automation</b> turned “rack a server” into a software call.</p><p>A short timeline: Salesforce popularized SaaS (1999). Amazon Web Services launched S3 storage and EC2 compute (2006). Google App Engine (2008) and Microsoft Azure (2010) followed. Docker containers (2013) and Kubernetes (2014) changed how apps are packaged. AWS Lambda (2014) introduced mainstream serverless functions. Today the big three, AWS, Microsoft Azure and Google Cloud, are joined by others such as Oracle Cloud, IBM Cloud and Alibaba Cloud.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>List the workloads and how busy their servers really are</li><li>Pick a deployment model for each workload</li><li>Move a low-risk workload first and measure the bill</li><li>Retire the hardware you no longer need</li></ol><p>Renting only saves money when you stop paying for what you no longer use. Moving a server to the cloud and leaving it at full size all month can cost more than owning it.</p><p>Further reading online · <a href="https://csrc.nist.gov/pubs/sp/800/145/final" target="_blank" rel="noopener">NIST · SP 800-145 definition of cloud computing</a></p>`
    },
    {
      heading: "Deployment models",
      html: `<table class="tbl"><tr><th>Model</th><th>What it means</th><th>Typical reason</th></tr><tr><td>Public cloud</td><td>Shared provider infrastructure, rented over the internet</td><td>Speed, scale and no hardware to manage</td></tr><tr><td>Private cloud</td><td>Cloud-style self-service on infrastructure dedicated to one organization</td><td>Strict control, special hardware or existing investment</td></tr><tr><td>Hybrid cloud</td><td>On-premises and public cloud connected and used together</td><td>Gradual migration, data that must stay on site, bursting</td></tr><tr><td>Multi-cloud</td><td>Using more than one public cloud provider</td><td>Best-of-breed services, regulation or negotiating power</td></tr><tr><td>Community cloud</td><td>Shared by organizations with common rules, such as government agencies</td><td>Shared compliance needs</td></tr></table><p>Sovereign clouds, run inside one country with local staff and legal controls, are a growing variant for governments and regulated industries.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>“The cloud is always cheaper.”</b> A steady, always-busy workload can cost more to rent than to own. The cloud wins on variable demand, speed and avoided operations work.</li><li><b>“The cloud is just someone else’s computer.”</b> It is someone else’s computer plus an API, metering, automation and global scale. Those extras are what you pay for.</li><li><b>Confusing hybrid with multi-cloud.</b> Hybrid mixes on-premises with cloud. Multi-cloud uses several public providers. A company can be both.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Decide per workload, not per company: some apps belong in SaaS, some in the cloud, some may stay on premises.</li><li>Compare total cost, including staff time, power, space and hardware refresh, not just server prices.</li><li>Start with a pilot workload and real measurements before a large move.</li></ol>`
    }
  ],
  recap: [
    "Cloud turns buying hardware (CapEx) into renting capacity (OpEx).",
    "Providers share huge fleets across customers, so machines stay busier.",
    "Public, private, hybrid and multi-cloud describe where workloads run.",
    "The cloud is cheapest for variable demand; steady workloads need a real comparison."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "history-math",
      title: "Count idle servers",
      instructions: `<p>A company owns 40 servers. On average 75% of their capacity sits idle. How many servers’ worth of capacity is idle?</p>`,
      unit: "servers",
      answer: 30,
      range: [29.99, 30.01],
      steps: "40 × 75 ÷ 100 = 30 servers’ worth of idle capacity.",
      hint: "Multiply the servers by the idle percentage, then divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "history-order",
      title: "Put the history in order",
      instructions: "<p>Order these milestones from earliest to latest.</p>",
      items: [
        "Salesforce popularizes SaaS",
        "AWS launches S3 and EC2",
        "Docker makes containers popular",
        "Kubernetes is released as open source"
      ],
      hint: "Begin with the oldest milestone, from 1999.",
      explain: "Salesforce (1999) → AWS S3/EC2 (2006) → Docker (2013) → Kubernetes (2014)."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "history-sort",
      title: "Name the deployment model",
      instructions: "<p>Sort each setup into its deployment model.</p>",
      buckets: ["Public", "Hybrid", "Multi-cloud"],
      items: [
        {
          text: "A startup runs everything on one provider’s VMs",
          bucket: "Public",
          why: "One public provider, nothing on premises."
        },
        {
          text: "A bank keeps its core ledger on site and runs its mobile app in a cloud",
          bucket: "Hybrid",
          why: "On-premises and cloud connected together."
        },
        {
          text: "A retailer runs analytics on one provider and its store on another",
          bucket: "Multi-cloud",
          why: "Two public providers."
        },
        {
          text: "A hospital links its on-site records system to cloud backups",
          bucket: "Hybrid",
          why: "On-premises plus cloud."
        }
      ],
      hint: "Ask: is anything on premises? Is there more than one public provider?"
    }
  ],
  quiz: [
    {
      q: "What did cloud computing mainly change about paying for servers?",
      options: [
        "Servers became free",
        "Upfront purchases (CapEx) became pay-as-you-go bills (OpEx)",
        "Companies had to buy more servers"
      ],
      answer: 1,
      explain: "Renting turns a large upfront purchase into a metered running cost."
    },
    {
      q: "Why can a provider run its servers busier than a single company?",
      options: [
        "Many customers peak at different times",
        "Providers use faster electricity",
        "Customers share passwords"
      ],
      answer: 0,
      explain: "Pooling many customers smooths out demand."
    },
    {
      q: "A company keeps a database in its own building and runs its website on a public cloud. Which model is this?",
      options: ["Multi-cloud", "Community cloud", "Hybrid cloud"],
      answer: 2,
      explain: "Hybrid combines on-premises and public cloud."
    },
    {
      q: "Which technology lets one physical server run many isolated machines?",
      options: ["Virtualization", "DNS", "Object storage"],
      answer: 0,
      explain: "A hypervisor virtualizes the hardware into multiple VMs."
    },
    {
      q: "Which launch is usually counted as the start of mainstream public cloud infrastructure?",
      options: ["Kubernetes 1.0", "AWS S3 and EC2 in 2006", "The first iPhone"],
      answer: 1,
      explain: "Amazon S3 and EC2 (2006) made storage and compute rentable by API."
    },
    {
      q: "When can renting cost more than owning?",
      options: [
        "When demand is spiky",
        "When a workload is steady and always busy, and nobody rightsizes it",
        "Never"
      ],
      answer: 1,
      explain: "Steady, fully used workloads may be cheaper to own. Variable demand favors renting."
    },
    {
      q: "What is a sovereign cloud?",
      options: [
        "A cloud with no data centers",
        "A cloud run inside one country under local legal controls",
        "A cloud only for kings"
      ],
      answer: 1,
      explain: "Sovereign clouds keep data, operations and control inside a jurisdiction."
    }
  ],
  project: {
    id: "history-project",
    title: "Should the bakery move?",
    kind: "decision",
    instructions: `<p>A bakery chain runs ordering on two servers in a back office. Traffic spikes 10× in December and the hardware is five years old. Recommend public, hybrid or staying on premises.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "What would you measure first, and how would you roll back?",
        rows: 3
      }
    ],
    checklist: [
      "I compared cost including staff time and hardware refresh, not only server prices.",
      "I addressed the December spike.",
      "I named a pilot step, a measurement and a rollback plan."
    ],
    model: `<p>Move ordering to a public cloud with autoscaling. The December spike is exactly the variable demand renting handles well, and the five-year-old hardware is due for replacement anyway. Pilot by running the cloud copy beside the old servers for a month, compare bills and error rates, and keep the old servers powered until after the first December peak.</p>`,
    hint: "Variable demand plus aging hardware is the classic case for renting.",
    stretch: [
      "What changes if the ordering database must, by contract, stay in the bakery’s own building?"
    ]
  }
});
