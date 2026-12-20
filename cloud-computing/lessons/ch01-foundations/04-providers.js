// Cloud Computing · Chapter 1 · A tour of AWS, Azure and Google Cloud
window.LESSONS.push({
  id: "providers",
  title: "A tour of AWS, Azure and Google Cloud",
  summary: "How the three big providers organize accounts, regions, consoles and services, and how to map one to another.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A new engineer joins a company that uses AWS for its website, Azure for staff sign-in and Google Cloud for data analytics. Each console looks different and uses different words. The ideas underneath are almost the same: an account boundary, regions and zones, compute, storage, databases, networks and identity.</p><p>Learning to translate between providers is a career skill. Once you know what to look for, a new console stops being scary.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every provider gives you a <b>container for resources and billing</b> (an AWS account, an Azure subscription, a Google Cloud project), a way to group those containers (AWS Organizations, Azure management groups, Google Cloud folders and organization), and several ways to act: a web <b>console</b>, a <b>command-line interface (CLI)</b>, <b>SDKs</b> for programming languages and a raw <b>REST API</b>. All four end up calling the same API.</p><p>Accounts multiply quickly. A company with 6 teams and 3 environments each (development, staging, production) commonly ends up with 18 separate accounts or projects, so that a mistake in one cannot touch another.</p><p><strong>Resource containers</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Each provider’s API is a set of HTTPS endpoints. A CLI command such as <code>aws ec2 describe-instances</code>, <code>az vm list</code> or <code>gcloud compute instances list</code> signs a request with your credentials and sends it to a regional endpoint. The response is JSON. Because everything is an API, everything can be scripted, audited and automated.</p><p>Resources are named with provider-specific identifiers: AWS uses <b>Amazon Resource Names (ARNs)</b> such as <code>arn:aws:s3:::photos</code>, Azure uses <b>resource IDs</b> that include subscription and resource group, and Google Cloud uses names that include the project, such as <code>projects/demo/zones/us-central1-a/instances/web-1</code>.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Create an organization root and turn on multi-factor sign-in</li><li>Create separate accounts or projects per environment</li><li>Set a budget alert on each billing container</li><li>Install the CLI and run a read-only command</li></ol><p>Do not use the root or owner identity for everyday work. Create named users or single sign-on access and lock the root credentials away.</p><p>Further reading online · <a href="https://aws.amazon.com/about-aws/global-infrastructure/" target="_blank" rel="noopener">AWS · Global infrastructure</a> · <a href="https://azure.microsoft.com/en-us/explore/global-infrastructure/geographies/" target="_blank" rel="noopener">Azure · Geographies</a> · <a href="https://cloud.google.com/about/locations" target="_blank" rel="noopener">Google Cloud · Locations</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>A translation table for the core building blocks.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Resource and billing container</td><td>Account</td><td>Subscription (+ resource groups)</td><td>Project</td></tr><tr><td>Grouping and policy</td><td>AWS Organizations, OUs, SCPs</td><td>Management groups, Azure Policy</td><td>Organization, folders, Org Policy</td></tr><tr><td>Identity</td><td>IAM, IAM Identity Center</td><td>Microsoft Entra ID, Azure RBAC</td><td>Cloud IAM, Cloud Identity</td></tr><tr><td>Object storage</td><td>Amazon S3</td><td>Azure Blob Storage</td><td>Cloud Storage</td></tr><tr><td>Managed relational DB</td><td>Amazon RDS, Aurora</td><td>Azure SQL Database, Azure Database for PostgreSQL</td><td>Cloud SQL, AlloyDB</td></tr><tr><td>Private network</td><td>VPC</td><td>Virtual Network (VNet)</td><td>VPC network</td></tr><tr><td>CLI</td><td><code>aws</code></td><td><code>az</code></td><td><code>gcloud</code></td></tr></table><p>One notable difference: a Google Cloud VPC network is global, with regional subnets, while AWS VPCs and Azure VNets live in a single region.</p><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Doing everything in one account or project.</b> One bad script or leaked key can then reach production. Separate environments from day one.</li><li><b>Using the root user for daily work.</b> Root can do anything, including closing the account. Use it only for the few tasks that need it.</li><li><b>Assuming the same service name means the same behavior.</b> Limits, defaults and pricing differ. Read the specific provider’s docs.</li><li><b>Clicking in the console for production changes.</b> Console clicks are hard to review and repeat. Use infrastructure as code for anything that matters.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Learn the concept first, then the provider’s name for it.</li><li>Use the console to explore, and the CLI or code to change real environments.</li><li>Give every account or project a clear owner, environment and budget.</li></ol>`
    }
  ],
  recap: [
    "Account (AWS), subscription (Azure) and project (Google Cloud) are the basic resource and billing containers.",
    "Console, CLI, SDK and REST API all call the same underlying API.",
    "Separate environments into separate containers to limit damage.",
    "Learn the concept, then map the provider’s name to it."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "providers-math",
      title: "Count the projects",
      instructions: `<p>A company has 6 teams and each needs development, staging and production environments in separate projects. How many projects?</p>`,
      unit: "projects",
      answer: 18,
      range: [17.99, 18.01],
      steps: "6 × 3 = 18 projects.",
      hint: "Multiply teams by environments."
    },
    {
      kind: "scenario",
      type: "order",
      id: "providers-order",
      title: "Set up a fresh cloud",
      instructions: "<p>Order the first steps for a new organization.</p>",
      items: [
        "Create an organization root and turn on multi-factor sign-in",
        "Create separate accounts or projects per environment",
        "Set a budget alert on each billing container",
        "Install the CLI and run a read-only command"
      ],
      hint: "Begin with protecting the root.",
      explain: "Secure the root first, then structure, then guard rails, then tools."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "providers-sort",
      title: "Match the provider",
      instructions: "<p>Sort each service to its provider.</p>",
      buckets: ["AWS", "Azure", "Google Cloud"],
      items: [
        {
          text: "Amazon S3",
          bucket: "AWS",
          why: "S3 is AWS object storage."
        },
        {
          text: "Microsoft Entra ID",
          bucket: "Azure",
          why: "Entra ID (formerly Azure Active Directory) is Microsoft’s identity service."
        },
        {
          text: "BigQuery",
          bucket: "Google Cloud",
          why: "BigQuery is Google Cloud’s data warehouse."
        },
        {
          text: "Azure App Service",
          bucket: "Azure",
          why: "App Service is Azure’s PaaS for web apps."
        },
        {
          text: "AWS Lambda",
          bucket: "AWS",
          why: "Lambda is AWS’s serverless function service."
        },
        {
          text: "Cloud Run",
          bucket: "Google Cloud",
          why: "Cloud Run runs containers serverlessly on Google Cloud."
        }
      ],
      hint: "Look for the provider’s brand words: Amazon/AWS, Azure/Microsoft, Cloud/Big…"
    }
  ],
  quiz: [
    {
      q: "What is the Google Cloud equivalent of an AWS account as a resource and billing container?",
      options: ["A folder", "A project", "A zone"],
      answer: 1,
      explain: "Google Cloud groups resources and billing in projects."
    },
    {
      q: "Which statement about the console, CLI and SDKs is true?",
      options: [
        "They call the same API underneath",
        "Only the console can create resources",
        "The CLI bypasses permissions"
      ],
      answer: 0,
      explain: "All tools send signed API requests, so permissions apply equally."
    },
    {
      q: "Why give production its own account or project?",
      options: [
        "It is required by law",
        "To limit the damage a mistake or leaked key can do",
        "It makes resources faster"
      ],
      answer: 1,
      explain: "Separate containers form a blast-radius boundary."
    },
    {
      q: "Which provider’s VPC network is global, with regional subnets?",
      options: ["AWS", "Azure", "Google Cloud"],
      answer: 2,
      explain: "Google Cloud VPC networks are global resources."
    },
    {
      q: "What is Microsoft Entra ID?",
      options: ["Azure’s identity service", "A virtual machine type", "A database"],
      answer: 0,
      explain: "Entra ID, formerly Azure Active Directory, handles identities and sign-in."
    },
    {
      q: "When should you use the root or owner user?",
      options: [
        "For all daily work",
        "Only for the few tasks that require it",
        "For running applications"
      ],
      answer: 1,
      explain: "Lock root away and use named identities for daily work."
    },
    {
      q: "What does an AWS ARN identify?",
      options: ["A billing invoice", "A specific resource", "A region"],
      answer: 1,
      explain: "An Amazon Resource Name uniquely identifies a resource."
    }
  ],
  project: {
    id: "providers-project",
    title: "Organize a new cloud estate",
    kind: "decision",
    instructions: `<p>A startup with 3 product teams is opening its first cloud organization. Design the account or project structure and the first guard rails.</p>`,
    prompts: [
      {
        label: "What would you create, and why?",
        rows: 4
      },
      {
        label: "How would you check the guard rails work?",
        rows: 3
      }
    ],
    checklist: [
      "I separated production from non-production.",
      "I protected the root identity.",
      "I included budgets and a verification step."
    ],
    model: `<p>Create an organization with a security/logging account plus development, staging and production containers per team (9 workload containers). Turn on multi-factor sign-in, lock the root credentials away, use single sign-on groups for access and set a budget alert on each container. Verify by trying a forbidden action from a developer identity in production and confirming it is denied and logged.</p>`,
    hint: "Think blast radius: what can a single mistake reach?",
    stretch: ["How would the design change if two teams shared one service?"]
  }
});
