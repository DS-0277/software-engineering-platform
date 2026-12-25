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
  }
];
