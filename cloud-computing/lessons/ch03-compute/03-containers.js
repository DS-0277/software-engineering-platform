// Cloud Computing · Chapter 3 · Running containers: managed services and Kubernetes basics
window.LESSONS.push({
  id: "containers",
  title: "Running containers: managed services and Kubernetes basics",
  summary: "Run container images on managed services, and meet just enough Kubernetes to recognize Pods, Deployments, Services and nodes.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team has packaged its app as a container image. Now it needs something to start the containers, restart them when they crash, spread them across zones, roll out new versions and route traffic to them. That “something” is a <b>container orchestrator</b>.</p><p>You can pick a fully managed service where you hand over an image and get a URL (Cloud Run, Azure Container Apps, AWS App Runner or ECS on Fargate), or a managed <b>Kubernetes</b> cluster when you need its ecosystem and portability. This lesson keeps Kubernetes light; the DevOps course goes deeper.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Kubernetes groups machines into a <b>cluster</b>. Each machine is a <b>node</b>. The smallest unit you run is a <b>Pod</b>: one or more containers that share a network address. A <b>Deployment</b> keeps a desired number of Pod replicas running, and a <b>Service</b> gives them one stable address. You describe the desired state in YAML; controllers keep reality matching it.</p><p>Capacity is nodes × Pods per node. Five nodes that each fit 8 Pods (by their CPU and memory requests) can hold 40 Pods, before leaving headroom for a node failure or a rolling update.</p><p><strong>Pod capacity</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The <b>control plane</b> (API server, scheduler, controllers and the etcd database) stores desired state and makes decisions. On managed Kubernetes (EKS, AKS, GKE) the provider runs the control plane for you. Each node runs a <b>kubelet</b> agent that starts containers through a container runtime such as containerd.</p><p>When you apply a Deployment, a controller creates Pods, the scheduler assigns each Pod to a node with enough free requested CPU and memory, and the kubelet starts it. If a node dies, controllers notice the missing Pods and create replacements elsewhere. This loop of “observe, compare, act” is called <b>reconciliation</b>.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Push a versioned image to a registry</li><li>Choose a managed container service or a Kubernetes cluster</li><li>Declare replicas, resource requests and health checks</li><li>Expose the app and test a rolling update</li></ol><p>Start with the simplest managed option that meets your needs. Kubernetes is powerful but brings real operational work: upgrades, add-ons, networking and security policies.</p><p>Further reading online · <a href="https://kubernetes.io/docs/concepts/overview/" target="_blank" rel="noopener">Kubernetes · Concepts overview</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>From “just run my container” to full Kubernetes.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Serverless containers</td><td>App Runner, ECS on Fargate</td><td>Azure Container Apps</td><td>Cloud Run</td></tr><tr><td>Provider’s own orchestrator</td><td>Amazon ECS</td><td>Azure Container Apps (built on Kubernetes)</td><td>Cloud Run</td></tr><tr><td>Managed Kubernetes</td><td>Amazon EKS</td><td>AKS</td><td>GKE (Standard and Autopilot)</td></tr><tr><td>Hands-off node management</td><td>EKS with Fargate or Auto Mode</td><td>AKS Automatic</td><td>GKE Autopilot</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Choosing Kubernetes for one small app.</b> A serverless container service is usually simpler and cheaper to run.</li><li><b>Skipping health checks.</b> Without readiness and liveness checks, traffic reaches broken Pods and crashed ones are not restarted promptly.</li><li><b>Not setting resource requests.</b> The scheduler cannot place Pods sensibly and nodes become overloaded.</li><li><b>Leaving no spare capacity.</b> Rolling updates and node failures need room for extra Pods.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Prefer serverless containers until you need Kubernetes features.</li><li>Always set requests, limits, readiness and liveness checks.</li><li>Spread replicas across zones and keep one node’s worth of spare capacity.</li></ol>`
    }
  ],
  recap: [
    "An orchestrator starts, restarts, places and updates containers for you.",
    "Kubernetes basics: cluster, node, Pod, Deployment, Service.",
    "Managed Kubernetes runs the control plane; you still own workloads and upgrades.",
    "Pick the simplest managed option that meets your needs."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "containers-math",
      title: "Count Pod capacity",
      instructions: `<p>A cluster has 5 nodes. Each node fits 8 Pods by their resource requests. How many Pods fit in total?</p>`,
      unit: "Pods",
      answer: 40,
      range: [39.99, 40.01],
      steps: "5 × 8 = 40 Pods.",
      hint: "Multiply nodes by Pods per node."
    },
    {
      kind: "scenario",
      type: "order",
      id: "containers-order",
      title: "Ship a container",
      instructions: "<p>Order the steps to run a containerized app.</p>",
      items: [
        "Push a versioned image to a registry",
        "Choose a managed container service or a Kubernetes cluster",
        "Declare replicas, resource requests and health checks",
        "Expose the app and test a rolling update"
      ],
      hint: "The image must exist first.",
      explain: "Image → platform → declaration → exposure and test."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "containers-sort",
      title: "Name the Kubernetes object",
      instructions: "<p>Sort each description to the Kubernetes object.</p>",
      buckets: ["Pod", "Deployment", "Service"],
      items: [
        {
          text: "Keeps three replicas of version 2 running",
          bucket: "Deployment",
          why: "Deployments manage replica count and rollouts."
        },
        {
          text: "Gives a stable address to a changing set of Pods",
          bucket: "Service",
          why: "Services route to healthy matching Pods."
        },
        {
          text: "One or more containers sharing a network address",
          bucket: "Pod",
          why: "The smallest runnable unit."
        },
        {
          text: "Rolls out a new image gradually",
          bucket: "Deployment",
          why: "Rolling updates are managed by the Deployment."
        }
      ],
      hint: "Which object keeps count, which routes, which actually runs?"
    }
  ],
  quiz: [
    {
      q: "What is a Kubernetes Pod?",
      options: [
        "A physical server",
        "One or more containers sharing a network address",
        "A load balancer"
      ],
      answer: 1,
      explain: "Pods are the smallest unit Kubernetes schedules."
    },
    {
      q: "Which object keeps a desired number of replicas running?",
      options: ["Service", "Deployment", "Node"],
      answer: 1,
      explain: "Deployments reconcile replica counts and versions."
    },
    {
      q: "On managed Kubernetes, who runs the control plane?",
      options: ["The provider", "Each Pod", "Nobody"],
      answer: 0,
      explain: "EKS, AKS and GKE manage the control plane."
    },
    {
      q: "What is reconciliation?",
      options: [
        "A billing process",
        "Controllers continuously making actual state match desired state",
        "Merging Git branches"
      ],
      answer: 1,
      explain: "Observe, compare and act in a loop."
    },
    {
      q: "A team runs one small web container. What should it try first?",
      options: [
        "A self-managed Kubernetes cluster",
        "A serverless container service",
        "Bare-metal servers"
      ],
      answer: 1,
      explain: "The simplest managed option usually wins for small apps."
    },
    {
      q: "Why keep spare capacity in a cluster?",
      options: [
        "For rolling updates and node failures",
        "To lower the bill",
        "Kubernetes requires 50% idle"
      ],
      answer: 0,
      explain: "New Pods need room while old ones still run."
    },
    {
      q: "Which service is Google Cloud’s managed Kubernetes?",
      options: ["GKE", "EKS", "AKS"],
      answer: 0,
      explain: "Google Kubernetes Engine."
    }
  ],
  project: {
    id: "containers-project",
    title: "Pick a container platform",
    kind: "decision",
    instructions: `<p>A school builds three small web services in containers. Two engineers maintain everything. One service must keep a WebSocket connection open for live quizzes.</p>`,
    prompts: [
      {
        label: "Which platform would you choose and why?",
        rows: 4
      },
      {
        label: "What health checks and capacity would you set?",
        rows: 3
      }
    ],
    checklist: [
      "I weighed operational effort for a two-person team.",
      "I checked the WebSocket requirement against the platform.",
      "I set health checks and spare capacity."
    ],
    model: `<p>Use a serverless container service such as Cloud Run or Azure Container Apps, which supports WebSockets with a suitable request timeout, rather than running Kubernetes with two engineers. Set readiness checks on each service, at least two instances across zones for the quiz service and a minimum instance count during class hours to avoid cold starts.</p>`,
    hint: "Two engineers cannot run a lot of platform.",
    stretch: ["At what point would moving to managed Kubernetes be worth it?"]
  }
});
