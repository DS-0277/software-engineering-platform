/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'devops',
    title: 'What DevOps is',
    summary: 'Why building and running software belong together, how to measure it, and the café you will take to production.',
    lessons: ['the-wall', 'delivery-loop', 'measuring-delivery', 'culture-and-roles', 'meet-harbour-cafe']
  },
  {
    id: 'linux',
    title: 'Linux for operators',
    summary: 'Find your way on a server without a screen: text tools, permissions, processes, services, disks and SSH.',
    lessons: ['first-login', 'text-tools', 'permissions', 'processes', 'services', 'resources', 'ssh', 'linux-tickets']
  },
  {
    id: 'scripting',
    title: 'Shell scripting',
    summary: 'Turn commands you type into scripts you can trust: variables, decisions, loops, and scripts that fail safely.',
    lessons: ['first-script', 'decisions-loops', 'fail-safely', 'json-yaml', 'bash-or-python']
  },
  {
    id: 'networking',
    title: 'Networking for operators',
    summary: 'Ports, names, proxies, certificates and firewalls: just enough networking to find out why something cannot connect.',
    lessons: ['ports', 'dns', 'reverse-proxy', 'tls', 'firewalls']
  },
  {
    id: 'git-delivery',
    title: 'Git for delivery teams',
    summary: 'Branching strategies, protected branches, versions and releases, and one repository or many.',
    lessons: ['branching', 'protected-branches', 'versions', 'repositories']
  },
  {
    id: 'ci',
    title: 'CI/CD: continuous integration with GitHub Actions',
    summary: 'Pipelines that check every change: jobs, tests, speed, shared code, secrets and runners, with a real workflow checker in the page.',
    lessons: ['what-is-ci', 'first-workflow', 'test-order', 'faster-pipelines', 'sharing-pipelines', 'pipeline-secrets', 'runners', 'gitlab-jenkins', 'ci-break-fix']
  },
  {
    id: 'cd',
    title: 'CI/CD: artifacts and continuous delivery',
    summary: 'Build once and deliver safely: environments, approvals, canary and blue-green releases, database changes, feature flags and the way back.',
    lessons: ['build-once', 'environments', 'delivery-deployment', 'release-strategies', 'database-changes', 'feature-flags', 'rolling-back']
  },
  {
    id: 'containers',
    title: 'How containers really work',
    summary: 'A container is not a small machine, but a Linux process with a private view and fixed limits. Take one apart, build one by hand, and see what Docker adds.',
    lessons: ['vms-to-containers', 'namespaces', 'cgroups', 'overlay', 'by-hand', 'docker-stack']
  },
  {
    id: 'docker-images',
    title: 'Building Docker images',
    summary: 'Write Dockerfiles that are fast to build, small, safe, and stop when they are told to. Then give the images names that can be trusted.',
    lessons: ['first-dockerfile', 'build-cache', 'multi-stage', 'base-images', 'startup-signals', 'platforms', 'tags-registries', 'dockerfile-break-fix']
  },
  {
    id: 'docker-run',
    title: 'Running Docker containers',
    summary: 'Start, watch and stop containers, keep their data, connect them, describe a whole application in one file, and take away the rights nobody needs.',
    lessons: ['container-lifecycle', 'docker-volumes', 'docker-networks', 'docker-compose', 'compose-dev', 'container-hardening', 'docker-break-fix']
  },
  {
    id: 'k8s-foundations',
    title: 'Kubernetes foundations',
    summary: 'What Kubernetes does and what it costs, how it compares wish and reality over and over, and what happens between kubectl apply and a running container.',
    lessons: ['why-kubernetes', 'desired-state', 'cluster-parts', 'kubectl-manifests', 'k8s-pods', 'labels-namespaces', 'what-happens-apply']
  },
  {
    id: 'k8s-workloads',
    title: 'Kubernetes workloads',
    summary: 'Deployments, probes, updates without a break, databases with their own disks, and jobs that end.',
    lessons: ['k8s-deployments', 'k8s-rollouts', 'k8s-probes', 'k8s-shutdown', 'k8s-statefulsets', 'k8s-jobs', 'workloads-break-fix']
  },
  {
    id: 'k8s-networking',
    title: 'Kubernetes networking',
    summary: 'How pods find each other, how guests get in from outside, and how to draw walls inside the cluster.',
    lessons: ['pod-addresses', 'k8s-services', 'k8s-dns', 'gateway-api', 'ingress-migration', 'network-policies', 'network-break-fix']
  },
  {
    id: 'k8s-config-storage',
    title: 'Configuration and storage',
    summary: 'Settings and secrets from outside, disks that outlive the pod, and restoring them when it counts.',
    lessons: ['configmaps', 'k8s-secrets', 'k8s-volumes', 'k8s-backups', 'databases-on-k8s']
  },
  {
    id: 'k8s-scaling',
    title: 'Scheduling and scaling',
    summary: 'How pods find a place, how the café survives the lunch rush, and how to empty a server without anybody noticing.',
    lessons: ['requests-limits', 'placing-pods', 'scaling-pods', 'right-sizing', 'scaling-nodes', 'node-maintenance']
  },
  {
    id: 'k8s-security',
    title: 'Kubernetes security',
    summary: 'Who may do what, what a pod may do, which rules nobody gets around, and how an attacker thinks.',
    lessons: ['k8s-rbac', 'pod-security', 'policy-as-code', 'k8s-attack-paths']
  },
  {
    id: 'k8s-operations',
    title: 'Running and fixing a cluster',
    summary: 'Where clusters come from, how they get new versions, and how to find out calmly what is broken, even at three in the morning.',
    lessons: ['cluster-options', 'cluster-upgrades', 'k8s-troubleshooting', 'pods-wont-start', 'sick-clusters', 'operators-crds', 'cluster-break-fix']
  },
  {
    id: 'helm-kustomize',
    title: 'Helm and Kustomize',
    summary: 'One description, many environments: with templates that you fill in, or with patches that you lay over it.',
    lessons: ['copy-paste-problem', 'first-chart', 'chart-templates', 'sharing-charts', 'kustomize-overlays']
  },
  {
    id: 'gitops',
    title: 'GitOps and progressive delivery',
    summary: 'Git says what should be, the cluster fetches it by itself, and a new version has to prove itself before everybody gets it.',
    lessons: ['gitops-idea', 'argo-cd', 'gitops-repos', 'gitops-secrets', 'automatic-canaries', 'flux-and-choosing']
  },
  {
    id: 'infrastructure-as-code',
    title: 'Infrastructure as code',
    summary: 'Networks, servers and databases described in files: planned, reviewed, repeated, and never again clicked together by hand.',
    lessons: ['clicking-to-code', 'first-configuration', 'tofu-expressions', 'tofu-state', 'tofu-modules', 'safe-changes', 'tofu-pipelines', 'tofu-tests', 'iac-tools', 'tofu-break-fix']
  },
  {
    id: 'configuring-machines',
    title: 'Configuring machines',
    summary: 'From an empty server to a working one: with Ansible, and with finished images that are replaced instead of repaired.',
    lessons: ['ansible-basics', 'ansible-roles', 'machine-images']
  },
  {
    id: 'observability',
    title: 'Observability',
    summary: 'Metrics, logs and traces: three ways to ask a system you cannot see how it is doing, and an alarm that rings only when it must.',
    lessons: ['why-observe', 'prometheus-metrics', 'promql', 'grafana-dashboards', 'logs', 'traces-otel', 'alerting', 'observe-break-fix']
  },
  {
    id: 'reliability',
    title: 'Reliability and incidents',
    summary: 'How reliable is reliable enough, who gets up at night, and what makes a bad night useful.',
    lessons: ['slos', 'on-call', 'running-incidents', 'blameless-reviews', 'load-testing', 'chaos-engineering', 'disaster-recovery']
  },
  {
    id: 'supply-chain',
    title: 'Securing the supply chain',
    summary: 'Your café is made of a thousand parts that others have built. How to know what is inside, who made it, and what to do when one of them is poisoned.',
    lessons: ['security-in-pipeline', 'managing-secrets', 'scanning-images', 'sbom-signing', 'pipeline-attacks']
  },
  {
    id: 'platforms-cost-ai',
    title: 'Platforms, cost and AI',
    summary: 'Make the right way the easy way, know what it costs, and let machines help without handing them the keys.',
    lessons: ['platform-engineering', 'cloud-cost', 'ai-in-operations']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five larger jobs without step-by-step instructions. All that you have learned, together, as in real life.',
    lessons: ['capstone-pipeline', 'capstone-kubernetes', 'capstone-environments', 'capstone-gitops', 'capstone-bad-night']
  },
  {
    id: 'interviews',
    title: 'Interview prep and final exam',
    summary: 'Show what you can do: answer clearly, search aloud, design on a whiteboard. And at the end, 100 questions.',
    lessons: ['concept-questions', 'troubleshooting-interviews', 'design-interviews', 'certifications', 'devops-review']
  }
];
