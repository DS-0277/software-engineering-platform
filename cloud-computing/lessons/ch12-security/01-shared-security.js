// Cloud Computing · Chapter 12 · Security in the cloud: shared responsibility and misconfiguration
window.LESSONS.push({
  id: "shared-security",
  title: "Security in the cloud: shared responsibility and misconfiguration",
  summary: "Know which security controls are yours, why misconfiguration causes most cloud breaches, and how posture management finds it.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Cloud data centers are among the best-protected buildings in the world. Yet cloud breaches happen every week. Almost all of them come from the customer side: a public storage bucket, an over-privileged access key in a repository, an unpatched VM, or a database open to the internet.</p><p>The provider secures the cloud itself (<b>security of the cloud</b>). You secure what you put in it and how you configure it (<b>security in the cloud</b>).</p>`
    },
    {
      heading: "How it works",
      html: `<p>List the security controls a workload needs: identity, network rules, encryption, patching, logging, backups and so on. Then mark which the provider runs for the service you chose. The more managed the service, the more controls move to the provider, but configuration, identity and data are always yours.</p><p>If a workload needs 40 controls and the provider handles 60% of them on a managed platform, your team still owns 16. On raw VMs the provider might handle only 30%, leaving you 28.</p><p><strong>Team-owned controls</strong> · Multiply controls by the share you keep (100 − provider %), divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The usual attack path is short: find exposed credentials or an open service, use the permissions it grants, then move sideways to data. Automated scanners sweep the whole internet for open databases and public buckets within hours of them appearing.</p><p><b>Cloud security posture management (CSPM)</b> tools continuously compare your configuration with benchmarks such as the <b>CIS Benchmarks</b> and flag risky settings: public buckets, unencrypted volumes, missing MFA, open admin ports, unused keys. Newer platforms (often called CNAPP) combine posture, workload scanning and identity analysis to show attack paths, not just single findings.</p><p><b>Guard rails</b> prevent mistakes instead of detecting them later: organization policies can block public buckets, require encryption or restrict regions everywhere, no matter who has admin in an account.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>List the controls each workload needs and who owns them</li><li>Turn on posture management across every account</li><li>Block the most dangerous settings with organization guard rails</li><li>Fix findings by severity and track them to done</li></ol><p>Prevention beats detection. A policy that makes public buckets impossible is better than an alert that fires after one appears.</p><p>Further reading online · <a href="https://www.cisecurity.org/cis-benchmarks" target="_blank" rel="noopener">CIS · Cloud benchmarks</a> · <a href="https://aws.amazon.com/compliance/shared-responsibility-model/" target="_blank" rel="noopener">AWS · Shared responsibility model</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Posture management and guard rails.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Posture management</td><td>AWS Security Hub CSPM</td><td>Microsoft Defender for Cloud</td><td>Security Command Center</td></tr><tr><td>Preventive guard rails</td><td>Service control policies, S3 Block Public Access</td><td>Azure Policy (deny effects)</td><td>Organization policy constraints</td></tr><tr><td>Configuration history</td><td>AWS Config</td><td>Azure Resource Graph, change analysis</td><td>Cloud Asset Inventory</td></tr><tr><td>Benchmarks</td><td>CIS AWS Foundations</td><td>Microsoft cloud security benchmark</td><td>CIS Google Cloud benchmark</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Assuming the provider secures everything.</b> They secure the infrastructure; your configuration is yours.</li><li><b>Turning on posture tools and ignoring findings.</b> Hundreds of open findings mean nothing improves. Triage and fix.</li><li><b>Guard rails only in production.</b> Attackers love forgotten test accounts. Apply guard rails org-wide.</li><li><b>Fixing findings by hand.</b> They come back. Fix the template or pipeline that created them.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write down the shared responsibility split for each service you use.</li><li>Enable posture management in every account and region.</li><li>Prevent the top risks with organization-wide policy.</li><li>Fix issues in code (IaC) so they stay fixed.</li></ol>`
    }
  ],
  recap: [
    "Providers secure the cloud; you secure what you build in it.",
    "Most cloud breaches come from misconfiguration and leaked credentials.",
    "Posture management finds risky settings; guard rails prevent them.",
    "More managed services shift more controls to the provider, never all."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "shared-security-math",
      title: "Count your controls",
      instructions: `<p>A workload needs 40 security controls. On a managed platform the provider handles 60%. How many does your team still own?</p>`,
      unit: "controls",
      answer: 16,
      range: [15.99, 16.01],
      steps: "40 × (100 − 60) ÷ 100 = 16.",
      hint: "Find the share you keep, then multiply."
    },
    {
      kind: "scenario",
      type: "order",
      id: "shared-security-order",
      title: "Improve posture",
      instructions: "<p>Order the steps.</p>",
      items: [
        "List the controls each workload needs and who owns them",
        "Turn on posture management across every account",
        "Block the most dangerous settings with organization guard rails",
        "Fix findings by severity and track them to done"
      ],
      hint: "Know what you own first.",
      explain: "Own → detect → prevent → fix."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "shared-security-sort",
      title: "Provider or customer?",
      instructions: "<p>On a managed database service, who is responsible?</p>",
      buckets: ["Provider", "Customer"],
      items: [
        {
          text: "Physical security of the data center",
          bucket: "Provider",
          why: "Always the provider."
        },
        {
          text: "Patching the database engine",
          bucket: "Provider",
          why: "Managed services patch the engine (in maintenance windows you choose)."
        },
        {
          text: "Deciding who can connect to the database",
          bucket: "Customer",
          why: "Access is always yours."
        },
        {
          text: "Making the database reachable from the internet or not",
          bucket: "Customer",
          why: "Network configuration is yours."
        },
        {
          text: "Replacing failed disks",
          bucket: "Provider",
          why: "Hardware belongs to the provider."
        }
      ],
      hint: "Hardware and engine vs configuration and access."
    }
  ],
  quiz: [
    {
      q: "What causes most cloud breaches?",
      options: [
        "Customer misconfiguration and leaked credentials",
        "Providers losing buildings",
        "Solar flares"
      ],
      answer: 0,
      explain: "The customer side is the usual weak point."
    },
    {
      q: "What does CSPM do?",
      options: [
        "Continuously checks configuration against best practices",
        "Encrypts traffic",
        "Hosts websites"
      ],
      answer: 0,
      explain: "Posture management finds risky settings."
    },
    {
      q: "Which is better: an alert on public buckets or a policy that blocks them?",
      options: ["The blocking policy", "The alert", "Neither"],
      answer: 0,
      explain: "Prevention stops the problem appearing."
    },
    {
      q: "What are CIS Benchmarks?",
      options: ["Consensus security configuration guidelines", "CPU speed tests", "A pricing plan"],
      answer: 0,
      explain: "Widely used hardening baselines."
    },
    {
      q: "Who secures the physical data center?",
      options: ["The provider", "The customer", "Nobody"],
      answer: 0,
      explain: "Security of the cloud."
    },
    {
      q: "Who decides who can read your data in SaaS?",
      options: ["You", "The provider", "Anyone"],
      answer: 0,
      explain: "Data access is always yours."
    },
    {
      q: "Where should a recurring misconfiguration be fixed?",
      options: ["In the IaC template or pipeline that creates it", "By hand each time", "In DNS"],
      answer: 0,
      explain: "Fix the source."
    }
  ],
  project: {
    id: "shared-security-project",
    title: "Secure a startup’s first year",
    kind: "decision",
    instructions: `<p>A 10-person startup has 4 cloud accounts, no security team and one public bucket that “has to be public” for website images. Propose the first five security controls.</p>`,
    prompts: [
      {
        label: "Which five controls, and why those?",
        rows: 4
      },
      {
        label: "How will you know they keep working?",
        rows: 3
      }
    ],
    checklist: [
      "I covered identity, guard rails and detection.",
      "I handled the legitimate public content safely.",
      "I included ongoing verification."
    ],
    model: `<p>1) SSO with MFA for everyone and no daily root use. 2) Organization guard rails: block public storage except a dedicated website bucket served through a CDN, restrict regions and protect logging. 3) Posture management in every account with weekly triage. 4) Centralized, immutable audit logs in a separate account. 5) Secret scanning in code and CI, with workloads using roles instead of keys. Verify with a monthly review of posture scores and a test attempt to create a public bucket that must be denied.</p>`,
    hint: "Think: who can sign in, what can never happen, and how would you notice?",
    stretch: ["Which control would you add when the company hires its first security engineer?"]
  }
});
