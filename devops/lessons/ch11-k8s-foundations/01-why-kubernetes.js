window.LESSONS.push({
  id: 'why-kubernetes',
  title: 'Why Kubernetes, and when not to',
  summary: 'What one machine cannot do, which simpler choices exist, and the real price of a cluster.',
  sections: [
    {
      heading: 'When one raft is no longer enough',
      html: `
<p>Compose runs the café on one server. That works well for a long time. Then come questions that one server cannot answer:</p>
<ul><li>The server is broken. Who starts the containers somewhere else, at three in the morning?</li><li>At noon, five copies of the API are needed, at night one. Who counts?</li><li>A new version should replace the old one without a break, on eight servers. Who does it, in which order?</li><li>Forty services, twelve teams. Who may do what, and where?</li></ul>
<p><b>Kubernetes</b> (short: K8s, "K, eight letters, s") answers these questions for a group of servers, a <b>cluster</b>. You describe what you want, and it takes care of it, day and night.</p>
`
    },
    {
      heading: 'The price',
      html: `
<p>Kubernetes is not a program that you install and forget. It is a platform that wants to be looked after:</p>
<ul><li><b>Knowledge.</b> This course needs nine chapters for it, and there is a reason.</li><li><b>Upgrades.</b> Three new versions a year, each supported for about 14 months.</li><li><b>Extra parts.</b> Networking, certificates, monitoring, storage, secrets: you have to choose and care for each of them.</li><li><b>Money.</b> The control plane, reserve capacity, and above all working hours.</li></ul>
`
    },
    {
      heading: 'The simpler choices',
      html: `
<div class="tbl"><table><tr><th>Choice</th><th>Fits when</th></tr><tr><td><b>One server with Compose</b></td><td>One team, a few services, a short break at night is all right</td></tr><tr><td><b>A platform service</b>: Cloud Run, Azure Container Apps, AWS App Runner or ECS with Fargate</td><td>You have containers, but do not want to look after servers</td></tr><tr><td><b>Managed Kubernetes</b>: EKS, AKS, GKE</td><td>Many services and teams, or tools that expect Kubernetes</td></tr><tr><td><b>Kubernetes of your own</b></td><td>Special rules, your own data centre, and people who do nothing else</td></tr></table></div>
`,
      tip: 'A good reason for Kubernetes is a problem you have. "Everybody uses it" and "it looks good on a CV" are reasons of other people.'
    }
  ],
  exercises: [
    {
      id: 'why-kubernetes-1',
      title: 'The bakery with one server',
      instructions: `<p>A bakery runs a website and a small order service on one server with Compose. It was down for twenty minutes in the last year. A consultant recommends a cluster with three servers. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, but only with a single node', why: 'That is all the effort and none of the benefit.' },
      { text: 'No containers at all', why: 'The containers are not the problem.' },
      { text: 'Yes, twenty minutes are too much', why: 'A cluster would not automatically prevent them, and a team without experience will at first cause more breaks.' },
      { text: 'Not now: keep the server, improve backup and restart, and think again when a concrete problem appears', why: 'The effort would be many times the benefit.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Which problem does Kubernetes solve that Compose does not?', options: ['Building images', 'Moving containers to another server when one fails', 'Reading logs', 'Setting environment variables'], answer: 1, explain: 'Compose knows only one machine.' },
    { q: 'What is usually the greatest cost of a cluster?', options: ['The licence', 'The electricity', 'The working time of the people who look after it', 'The domain name'], answer: 2, explain: 'Kubernetes itself is free. Knowledge and care are not.' },
    { q: 'A team with three developers has two containers and little experience with servers. What suits them best?', options: ['Kubernetes of their own', 'A platform service that runs containers', 'Three virtual machines with Ansible', 'A mainframe'], answer: 1, explain: 'They keep the containers and leave the servers to somebody else.' }
  ],
  project:
  {
    id: 'why-kubernetes-p',
    title: 'Does the café need Kubernetes?',
    instructions: `<p>Harbour Café now has: a website, an API, a worker and a database, two developers, one server with Compose. Next year, twelve more cafés will join, each with its own menu, and at noon there will be about eight times as much traffic. Write a recommendation.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does the café have today, what will it need in a year?', placeholder: 'Facts and numbers', rows: 4 }, { label: 'Three possible ways, with one advantage and one disadvantage each |', placeholder: '', rows: 4 }, { label: 'Your recommendation, and the point at which you would decide again', placeholder: 'A sign you can measure', rows: 4 }],
    checklist: ['At least one way without Kubernetes is examined seriously', 'The working time appears in the comparison', 'There is a measurable sign for deciding again'],
    model: `<p><b>Today:</b> four containers, about 50 requests per second at noon, one short break per quarter. <b>In a year:</b> 13 cafés, about 400 requests per second at noon, almost nothing at night, no breaks during opening hours.</p>
<p><b>Ways:</b></p>
<ol><li>A larger server with Compose. Cheap and familiar. One broken server still stops 13 cafés.</li><li>A platform service such as Cloud Run, with a managed database. Scales with noon and night by itself. Less freedom, some dependence on one provider.</li><li>Managed Kubernetes. Everything is possible. Two developers would spend perhaps one day a week on it.</li></ol>
<p><b>Recommendation:</b> way 2 now. We decide again when we have more than about 15 services, or a third team, or need something the platform does not offer. Because we already have containers, moving later is a matter of days, not months.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
