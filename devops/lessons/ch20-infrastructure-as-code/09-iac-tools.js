window.LESSONS.push({
  id: 'iac-tools',
  title: 'Terraform, OpenTofu, Pulumi and the clouds\' own tools',
  summary: 'One idea, several tools, and one licence question that split a community.',
  sections: [
    {
      heading: 'How one became two',
      html: `
<p><b>Terraform</b> by HashiCorp made infrastructure as code popular. In <b>2023</b>, the company changed the licence: from open source to the *Business Source License*, which does not allow offering a competing product with it. Many companies did not like this. From the last free version, the community made <b>OpenTofu</b>, now under the roof of the Linux Foundation. HashiCorp has belonged to IBM since 2025.</p>
<p>For your daily work, the two are still almost the same: the same language, the same providers, the same state (as long as you do not use the special features of one of them). OpenTofu can encrypt the state. Terraform has its own functions around HashiCorp's cloud service.</p>
`
    },
    {
      heading: 'Programming instead of describing',
      html: `
<p><b>Pulumi</b> uses ordinary programming languages: TypeScript, Python, Go and others. You have real loops, functions and test tools. The price: a "clever" program is harder to read than a simple list, and the plan becomes even more important. Similar for Terraform was the CDKTF, which was discontinued in December 2025.</p>
`,
      examples: [
        { caption: 'The same server with Pulumi', noRun: true, lang: 'ts', code: `const api = new harbour.Server("api", {
  image: "img-ubuntu-2604",
  size: "medium",
});

export const address = api.privateIp;` }
      ]
    },
    {
      heading: 'The clouds\' own tools',
      html: `
<p>AWS has <b>CloudFormation</b> (and CDK on top of it), Azure has <b>Bicep</b>. They know new functions of their cloud early, and the cloud itself looks after the state. But they only know this one cloud. And <b>Crossplane</b> goes yet another way: the infrastructure becomes objects in Kubernetes, with a control loop.</p>
`
    }
  ],
  exercises: [
    {
      id: 'iac-tools-1',
      title: 'Which tool fits?',
      instructions: `<p>Four teams ask you for advice. Harbour Café comes first: two clouds, DNS at a third company, GitHub repositories should also be described. Nobody wants to depend on one company's licence.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'OpenTofu', why: 'Many providers in one language, open licence, large community. A good first choice.' },
      { text: 'Shell scripts with the clouds\' command lines', why: 'Steps instead of a goal, and no plan.' },
      { text: 'Crossplane', why: 'Possible, but it needs a Kubernetes cluster with its care, only to describe three DNS entries.' },
      { text: 'CloudFormation', why: 'Only knows AWS.' }
    ],
      answer: 0
    },
    {
      id: 'iac-tools-2',
      title: 'A team with one language',
      instructions: `<p>Twelve TypeScript developers, no one for operations. The infrastructure consists of many similar parts, whose number depends on data from another system.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Pulumi', why: 'They stay in their language and can really program the logic. The plan must still be read.' },
      { text: 'OpenTofu with 400 lines of nested loops', why: 'It works, but HCL is not made for much logic.' },
      { text: 'By hand, it is only a few parts', why: '"Many similar parts" is exactly the case in which hands make mistakes.' },
      { text: 'Bicep', why: 'Only for Azure, and one more language to learn.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why did OpenTofu come into being?', options: ['Terraform was too slow', 'Terraform changed its licence in 2023', 'For Kubernetes', 'Because of a new language'], answer: 1, explain: 'The community continued from the last open version.' },
    { q: 'What is an advantage of the clouds\' own tools?', options: ['They work with all clouds', 'The cloud looks after the state itself, and new functions arrive early', 'They have no plan', 'They are always cheaper'], answer: 1, explain: 'The price is being tied to one cloud.' },
    { q: 'What stays equally important with all of these tools?', options: ['The programming language', 'The colour of the output', 'Reading what is about to happen before it happens', 'The number of files'], answer: 2, explain: 'Preview, plan, change set: the name is different, the task is the same.' }
  ],
  project:
  {
    id: 'iac-tools-p',
    title: 'Recommendation for the café',
    instructions: `<p>Write a short recommendation for the café: which tool, and why not the other three?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Our situation', placeholder: 'People, clouds, skills', rows: 4 }, { label: 'Recommendation |', placeholder: '', rows: 4 }, { label: 'Why not the others?', placeholder: 'One sentence each, fair', rows: 4 }, { label: 'How would we get out again?', placeholder: 'What would a change cost?', rows: 4 }],
    checklist: ['The licence is mentioned', 'The disadvantages of your recommendation are named'],
    model: `<p><b>Situation:</b> three people who know a bit of everything. One cloud, plus DNS and GitHub. About 40 resources.</p>
<p><b>Recommendation:</b> OpenTofu. One language for all three providers, open licence, many examples (those for Terraform fit too). State encrypted in a bucket.</p>
<p><b>Not the others:</b> Terraform would do the same, but the licence could change again. Pulumi would be good if we had complicated logic; we have a list. Bicep and CloudFormation do not know our DNS provider.</p>
<p><b>Disadvantages:</b> we have to look after the state ourselves, and HCL is one more language.</p>
<p><b>Getting out:</b> back to Terraform within a day, as long as we do not use encryption. To Pulumi, there is a tool that translates the code; about a week for us.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
