// Cloud Computing · Chapter 1 · Cloud computing on demand
window.LESSONS.push({
  id: "meter",
  title: "Cloud computing on demand",
  summary: "Rent a render farm for one afternoon and release it before dinner.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A film club has one laptop and a deadline. A cloud provider pools physical machines and exposes a catalog over a network. With self-service provisioning the club can request virtual machines (VMs) through an API, a programmatic interface, and release them after rendering. Metering records usage. Elasticity means capacity can shrink again.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A machine-hour measures one running VM for one hour. Four machines for two hours consume eight machine-hours. Parallel frames might finish sooner, but a serial editing step still takes as long. With a fixed hourly rate, multiply the result by the rate to price compute.</p><p><strong>Machine-hours</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Behind the catalog sits a fleet of physical servers in data centers the provider owns. When your API call arrives, a <b>control plane</b> (the provider’s management software) checks your permissions and quotas, picks a host with free capacity, asks that host’s hypervisor to carve out a VM, attaches a boot disk copied from an <b>image</b>, wires up a virtual network card and starts the clock on a meter.</p><p>Every resource gets an identifier and a billing record. The <b>data plane</b> is the part that does the actual work: the running VM, the disk reads, the packets. Control-plane calls (create, resize, delete) are usually rate-limited and can fail on their own, which is why scripts that create many resources retry politely.</p><p>The five traits the U.S. National Institute of Standards and Technology (NIST) uses to define cloud computing all appear in this one request: <b>on-demand self-service</b> (no ticket to a person), <b>broad network access</b> (an API over the network), <b>resource pooling</b> (many tenants share the fleet), <b>rapid elasticity</b> (grow and shrink quickly) and <b>measured service</b> (the meter).</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Estimate frame time on one VM</li><li>Request the fleet sized from the estimate</li><li>Render and verify the output</li><li>Release resources and inspect the bill</li></ol><p>Deleting compute can leave paid disks and snapshots behind. Check each meter after cleanup.</p><p>Further reading online · <a href="https://www.nist.gov/publications/nist-definition-cloud-computing" target="_blank" rel="noopener">NIST · The definition of cloud computing</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>The first thing you rent on any provider is usually a virtual machine. Each provider bills it per second or per minute after a short minimum.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Virtual machine</td><td>Amazon EC2 instance</td><td>Azure Virtual Machine</td><td>Compute Engine VM</td></tr><tr><td>Machine image</td><td>Amazon Machine Image (AMI)</td><td>Managed image / Compute Gallery</td><td>Image / image family</td></tr><tr><td>Attached disk</td><td>EBS volume</td><td>Managed disk</td><td>Persistent Disk / Hyperdisk</td></tr><tr><td>See the bill</td><td>Billing and Cost Management, Cost Explorer</td><td>Cost Management + Billing</td><td>Cloud Billing reports</td></tr><tr><td>Free trial</td><td>AWS Free Tier</td><td>Azure free account</td><td>Google Cloud Free Program</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Stopping a VM and thinking the bill stops.</b> A stopped VM usually stops the compute meter, but its disks, reserved public IP addresses and snapshots keep charging.</li><li><b>Leaving a test fleet running over the weekend.</b> Elasticity only saves money if someone (or a schedule) actually scales in. Set an auto-shutdown or a budget alert.</li><li><b>Assuming twice the machines means half the time.</b> Only the parallel part of a job speeds up. Serial steps such as final editing stay the same length.</li><li><b>Hitting a quota on launch day.</b> New accounts have low default limits on vCPUs and public IPs. Request increases days ahead.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Tag every resource with an owner and a purpose when you create it, so the bill tells a story later.</li><li>Script your fleet (CLI or infrastructure as code) so creating and deleting are both one command.</li><li>Set a budget alert before your first experiment, not after the first surprise.</li><li>After cleanup, look at the billing console for disks, snapshots and addresses that survived.</li></ol>`
    }
  ],
  recap: [
    "Returning unused capacity is the scale-in half of elasticity.",
    "Provisioning allocates a machine. Workload speed needs a separate measurement.",
    "Multiply the two inputs to estimate machine-hours.",
    "A control plane turns your API call into a running VM and a billing record; the data plane does the work."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "meter-math",
      title: "Calculate machine-hours",
      instructions: `<p>Machines = 3 · Hours running = 2. Find machine-hours (round to two decimals if needed).</p>`,
      unit: "machine-hours",
      answer: 6,
      range: [5.996, 6.004],
      steps: "Multiply the two inputs. 3 × 2 ≈ 6 machine-hours.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "meter-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Cloud computing on demand. Put the earliest action first.</p>`,
      items: [
        "Estimate frame time on one VM",
        "Request the fleet sized from the estimate",
        "Render and verify the output",
        "Release resources and inspect the bill"
      ],
      hint: "Begin with this step — Estimate frame time on one VM.",
      explain: "Deleting compute can leave paid disks and snapshots behind. Check each meter after cleanup."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "meter-cleanup",
      title: "Find the leftover charge",
      instructions: `<p>The film club deleted all four render VMs on Sunday night, but next month’s bill still shows a small daily charge. Which is the most likely cause?</p>`,
      options: [
        {
          text: "The deleted VMs are still running in another region.",
          why: "Deleting a VM stops its compute meter everywhere. Look for resources that outlive the VM."
        },
        {
          text: "Snapshots and unattached disks kept from the render job.",
          why: "Correct. Storage has its own billing lifetime, independent of the VM that created it."
        },
        {
          text: "The provider charges a fee for deleting machines.",
          why: "Providers do not charge to delete a VM."
        }
      ],
      answer: 1,
      hint: "Which resources have a lifetime separate from the VM?"
    }
  ],
  quiz: [
    {
      q: "Which feature lets a team shrink capacity after a festival?",
      options: ["Encryption", "Elasticity", "Replication"],
      answer: 1,
      explain: "Returning unused capacity is the scale-in half of elasticity."
    },
    {
      q: "Machines = 5 · Hours running = 2. Find machine-hours (round to two decimals if needed).",
      options: ["11", "9", "10"],
      answer: 2,
      explain: "Multiply the two inputs. 5 × 2 ≈ 10 machine-hours."
    },
    {
      q: "What does an API request to create a VM change?",
      options: ["The duration of each frame", "Provisioned resources", "The hourly price"],
      answer: 1,
      explain: "Provisioning allocates a machine. Workload speed needs a separate measurement."
    },
    {
      q: "In the lesson checklist, what follows “Request the fleet sized from the estimate”?",
      options: [
        "Estimate frame time on one VM",
        "Release resources and inspect the bill",
        "Render and verify the output"
      ],
      answer: 2,
      explain: "Estimate frame time on one VM → Request the fleet sized from the estimate → Render and verify the output → Release resources and inspect the bill."
    },
    {
      q: "A stopped job still has a bill. What do you inspect first?",
      options: ["Video resolution", "DNS lookup time", "Retained storage"],
      answer: 2,
      explain: "A resource can have a billing lifetime independent of the job."
    },
    {
      q: "Which part of a provider handles your “create VM” API call?",
      options: ["The data plane", "The control plane", "The CDN"],
      answer: 1,
      explain: "The control plane manages resources: it checks permissions and quotas and asks a host to create the VM."
    },
    {
      q: "Which NIST trait describes “no ticket to a human, just an API call”?",
      options: ["Resource pooling", "Measured service", "On-demand self-service"],
      answer: 2,
      explain: "On-demand self-service means you provision capacity yourself, without human interaction at the provider."
    },
    {
      q: "A new account cannot start 50 VMs at once. What is the most likely reason?",
      options: [
        "A default service quota",
        "The region is full of other customers",
        "VMs can only be created one per hour"
      ],
      answer: 0,
      explain: "New accounts start with low limits. Request quota increases before a big launch."
    }
  ],
  project: {
    id: "meter-project",
    title: "A weekend animation",
    kind: "decision",
    instructions: `<p>Finish 12 independent one-hour frames in three hours. Assume no startup delay. Include cleanup.</p>`,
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
    model: `<p>Run four VMs for three hours, assigning three frames to each. Verify all 12 outputs in persistent storage before deleting the workers and unused disks. Check for 12 machine-hours on the meter.</p>`,
    hint: "Deleting compute can leave paid disks and snapshots behind. Check each meter after cleanup.",
    stretch: [
      "Compare 2 × 6 with 6 × 2. Why is the meter unchanged even though the deadline might move?"
    ]
  }
});
