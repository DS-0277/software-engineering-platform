// Cloud Computing · Chapter 3 · VMs, images and containers
window.LESSONS.push({
  id: "packing",
  title: "VMs, images and containers",
  summary: "Fit services onto hosts without exhausting their memory.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A hypervisor divides a host into VMs with guest operating systems. Containers package processes and dependencies in images while sharing a host kernel. A running container is an instance of an image. A scheduler places instances using declared resource requests.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Start from allocatable memory after system overhead. Divide by each replica request and round down. A 14 GiB budget holds four 3 GiB replicas with 2 GiB left. A GiB is 2³⁰ bytes. CPU, placement constraints and real peak usage may lower the safe count.</p><p><strong>Replicas</strong> · Divide capacity by the request and round down.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A <b>hypervisor</b> (such as KVM, Xen, Hyper-V or AWS Nitro) gives each VM virtual CPUs, memory and devices, and its own full operating system kernel. Modern hypervisors offload networking and storage to dedicated hardware cards, so VMs get close to bare-metal speed.</p><p>A <b>container</b> is an ordinary process that the host kernel isolates using <b>namespaces</b> (its own view of processes, network and files) and limits using <b>cgroups</b> (caps on CPU and memory). There is no second kernel, which is why containers start in milliseconds and pack densely, and also why a kernel bug can matter to every container on a host.</p><p>A container <b>image</b> is a stack of read-only layers plus metadata, stored in a <b>registry</b>. Layers are shared: ten images built from the same base download that base once. A scheduler places containers by <b>requests</b> (what it reserves) and enforces <b>limits</b> (what the process may use).</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Measure peak memory</li><li>Set a request from the measurement</li><li>Schedule onto eligible hosts</li><li>Observe evictions under load</li></ol><p>A request guides placement. A memory limit can cause termination when exceeded. Measure peaks before tightening either.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Each provider has a registry and several ways to run containers.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Container registry</td><td>Amazon ECR</td><td>Azure Container Registry</td><td>Artifact Registry</td></tr><tr><td>Run containers without managing servers</td><td>AWS Fargate (with ECS or EKS), App Runner</td><td>Azure Container Apps, Container Instances</td><td>Cloud Run</td></tr><tr><td>Managed Kubernetes</td><td>Amazon EKS</td><td>Azure Kubernetes Service (AKS)</td><td>Google Kubernetes Engine (GKE)</td></tr><tr><td>VM image</td><td>AMI</td><td>Compute Gallery image</td><td>Custom image</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Setting requests far below real usage.</b> The scheduler overpacks the host and containers get killed or throttled under load.</li><li><b>Building huge images with compilers and caches inside.</b> Use multi-stage builds and small base images; they pull and start faster and have fewer vulnerabilities.</li><li><b>Using the <code>latest</code> tag in production.</b> It can change underneath you. Pin an exact version or image digest.</li><li><b>Writing data into the container’s own filesystem.</b> It disappears when the container is replaced. Use a volume or a managed store.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Measure peak memory and CPU, then set requests near typical use and limits with headroom.</li><li>Build small images, scan them for vulnerabilities and pin them by digest.</li><li>Choose VMs for strong isolation or custom kernels, containers for density and fast deploys.</li></ol>`
    }
  ],
  recap: [
    "The kernel isolates processes while each container has its own process environment.",
    "The remaining fraction cannot satisfy another full request.",
    "Divide capacity by the request and round down to estimate replicas.",
    "Containers share the host kernel; VMs each run their own kernel on a hypervisor."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "packing-math",
      title: "Calculate replicas",
      instructions: `<p>Host RAM (GiB) = 11 · GiB per replica = 3. Find replicas (round to two decimals if needed).</p>`,
      unit: "replicas",
      answer: 3,
      range: [2.996, 3.004],
      steps: "Divide capacity by the request and round down. floor(11 ÷ 3) ≈ 3 replicas.",
      hint: "Divide capacity by the request and round down."
    },
    {
      kind: "scenario",
      type: "order",
      id: "packing-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for VMs, images and containers. Put the earliest action first.</p>`,
      items: [
        "Measure peak memory",
        "Set a request from the measurement",
        "Schedule onto eligible hosts",
        "Observe evictions under load"
      ],
      hint: "Begin with this step — Measure peak memory.",
      explain: "A request guides placement. A memory limit can cause termination when exceeded. Measure peaks before tightening either."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "packing-sort",
      title: "VM or container?",
      instructions: "<p>Sort each statement.</p>",
      buckets: ["VM", "Container"],
      items: [
        {
          text: "Runs its own operating system kernel",
          bucket: "VM",
          why: "Each VM boots a full guest OS."
        },
        {
          text: "Isolated using namespaces and cgroups",
          bucket: "Container",
          why: "Containers are isolated processes on a shared kernel."
        },
        {
          text: "Usually starts in milliseconds to a second",
          bucket: "Container",
          why: "No OS boot is needed."
        },
        {
          text: "Best choice for a custom kernel module",
          bucket: "VM",
          why: "Containers cannot load their own kernel."
        },
        {
          text: "Packaged as layered images in a registry",
          bucket: "Container",
          why: "Container images are layer stacks."
        }
      ],
      hint: "Ask whether there is a second kernel."
    }
  ],
  quiz: [
    {
      q: "Which layer do typical containers on the same host share?",
      options: ["Private process memory", "Writable application data", "OS kernel"],
      answer: 2,
      explain: "The kernel isolates processes while each container has its own process environment."
    },
    {
      q: "Host RAM (GiB) = 17 · GiB per replica = 3. Find replicas (round to two decimals if needed).",
      options: ["6", "4", "5"],
      answer: 2,
      explain: "Divide capacity by the request and round down. floor(17 ÷ 3) ≈ 5 replicas."
    },
    {
      q: "Why round down during packing?",
      options: ["Only complete replicas fit", "Memory bills always round down", "CPU becomes unlimited"],
      answer: 0,
      explain: "The remaining fraction cannot satisfy another full request."
    },
    {
      q: "In the lesson checklist, what follows “Set a request from the measurement”?",
      options: ["Measure peak memory", "Schedule onto eligible hosts", "Observe evictions under load"],
      answer: 1,
      explain: "Measure peak memory → Set a request from the measurement → Schedule onto eligible hosts → Observe evictions under load."
    },
    {
      q: "A deployment has enough total RAM but no single host fits the next replica. Why?",
      options: ["A slow DNS resolver", "Fragmented free capacity", "Expired object retention"],
      answer: 1,
      explain: "A replica must fit on an individual eligible node."
    },
    {
      q: "What do containers on one host share?",
      options: ["The host kernel", "Nothing", "A hypervisor per container"],
      answer: 0,
      explain: "Containers are processes on a shared kernel."
    },
    {
      q: "Which Linux feature caps a container’s memory?",
      options: ["cgroups", "DNS", "iptables only"],
      answer: 0,
      explain: "Control groups (cgroups) limit resources."
    },
    {
      q: "Why avoid the latest tag in production?",
      options: ["It is slower", "It can point to a different image later", "Registries reject it"],
      answer: 1,
      explain: "Pin an exact version or digest for repeatable deploys."
    }
  ],
  project: {
    id: "packing-project",
    title: "Pack the gallery",
    kind: "decision",
    instructions: `<p>Fit seven 3 GiB replicas on identical hosts with 10 GiB allocatable each. Explain the unused capacity.</p>`,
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
    model: `<p>Each host fits three. Use three hosts and spread replicas 3, 2 and 2. Nine GiB remain across hosts, but no host can pool spare memory with another.</p>`,
    hint: "A request guides placement. A memory limit can cause termination when exceeded. Measure peaks before tightening either.",
    stretch: ["Set memory to 14 and requests to 3. Raise memory until one more replica fits."]
  }
});
