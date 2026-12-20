// Cloud Computing · Chapter 12 · Compliance, privacy and data residency
window.LESSONS.push({
  id: "compliance",
  title: "Compliance, privacy and data residency",
  summary: "Understand SOC 2, ISO 27001, PCI DSS, HIPAA and GDPR at a practical level, inherit provider certifications and keep audit evidence.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A health-tech startup wants to sell to hospitals. The first question in every deal: “Are you HIPAA compliant? Do you have SOC 2? Where is our data stored?” Without answers, the sale stalls.</p><p><b>Compliance</b> means showing, with evidence, that you meet a set of rules. Some rules are laws (GDPR, HIPAA), some are industry standards (PCI DSS for card payments) and some are audited frameworks customers ask for (SOC 2, ISO 27001).</p>`
    },
    {
      heading: "How it works",
      html: `<p>Cloud providers are certified against many frameworks, and you <b>inherit</b> their controls for the infrastructure. You still must prove your own: access reviews, encryption settings, logging, change management and incident response.</p><p>Evidence often means logs kept for a long time. If you produce 20 GB of audit logs per day and must keep them for 365 days, you store 7,300 GB (about 7.3 TB), so plan cheaper storage classes for older logs.</p><p><strong>GB of logs retained</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><table class="tbl"><tr><th>Framework</th><th>What it covers</th><th>Who asks for it</th></tr><tr><td>SOC 2</td><td>Audited controls for security, availability, confidentiality and privacy over time</td><td>B2B customers, especially in the US</td></tr><tr><td>ISO/IEC 27001</td><td>A certified information security management system</td><td>Customers worldwide</td></tr><tr><td>PCI DSS</td><td>Protecting payment card data</td><td>Anyone storing or processing card numbers</td></tr><tr><td>HIPAA</td><td>Protecting US health information</td><td>US healthcare providers and their vendors</td></tr><tr><td>GDPR</td><td>Personal data of people in the EU: lawful use, rights, transfers</td><td>Anyone handling EU residents’ data</td></tr></table></p><p><b>Data residency</b> means keeping data in specific locations; <b>data sovereignty</b> means it is also governed by that country’s laws and operators. Region choice, replication settings, backups and support access all matter. Many companies reduce scope by keeping regulated data in as few systems as possible, for example by using a payment provider so card numbers never touch their servers.</p><p>For HIPAA, a US provider signs a <b>Business Associate Agreement (BAA)</b> covering eligible services; you must use only those services for health data. Provider compliance portals let you download audit reports to give to your own auditors.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Identify which frameworks and laws apply</li><li>Map where regulated data lives and shrink that scope</li><li>Turn on continuous compliance checks and immutable audit logs</li><li>Collect evidence and run regular access reviews</li></ol><p>Compliance is a floor, not a ceiling. Passing an audit does not mean you are secure; it means you met a defined set of controls at a point in time.</p><p>Further reading online · <a href="https://aws.amazon.com/compliance/programs/" target="_blank" rel="noopener">AWS · Compliance programs</a> · <a href="https://servicetrust.microsoft.com/" target="_blank" rel="noopener">Microsoft · Service Trust Portal</a> · <a href="https://cloud.google.com/security/compliance" target="_blank" rel="noopener">Google Cloud · Compliance resource center</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Compliance helpers.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Audit reports download</td><td>AWS Artifact</td><td>Service Trust Portal</td><td>Compliance Reports Manager</td></tr><tr><td>Continuous compliance checks</td><td>AWS Audit Manager, Config conformance packs</td><td>Defender for Cloud regulatory compliance</td><td>Security Command Center compliance, Assured Workloads</td></tr><tr><td>Data residency controls</td><td>Region restrictions via SCPs, AWS European Sovereign Cloud</td><td>Azure Policy allowed locations, EU Data Boundary</td><td>Assured Workloads, resource location constraint</td></tr><tr><td>Immutable audit logs</td><td>CloudTrail + S3 Object Lock</td><td>Activity log export to immutable storage</td><td>Cloud Audit Logs + Bucket Lock</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Assuming the provider’s certification covers you.</b> It covers their part. Your configuration and processes need their own evidence.</li><li><b>Using a service not covered by the BAA for health data.</b> Only eligible services may hold protected health information.</li><li><b>Copying production data to dev.</b> Regulated data spreads into uncontrolled places. Use masked or synthetic data.</li><li><b>Collecting evidence by hand the week before the audit.</b> Automate evidence collection continuously.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Minimize where regulated data lives.</li><li>Enforce allowed regions with policy.</li><li>Keep audit logs immutable, centralized and long enough.</li><li>Automate controls and evidence; review access quarterly.</li></ol>`
    }
  ],
  recap: [
    "Compliance proves with evidence that you meet defined rules.",
    "You inherit provider certifications for infrastructure, not for your own controls.",
    "Shrink scope by limiting where regulated data lives.",
    "Residency is about location; sovereignty adds legal control."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "compliance-math",
      title: "Size log retention",
      instructions: `<p>You produce 20 GB of audit logs per day and must keep them for 365 days. How many GB is that?</p>`,
      unit: "GB",
      answer: 7300,
      range: [7299.99, 7300.01],
      steps: "20 × 365 = 7,300 GB.",
      hint: "Multiply daily volume by days."
    },
    {
      kind: "scenario",
      type: "order",
      id: "compliance-order",
      title: "Prepare for an audit",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Identify which frameworks and laws apply",
        "Map where regulated data lives and shrink that scope",
        "Turn on continuous compliance checks and immutable audit logs",
        "Collect evidence and run regular access reviews"
      ],
      hint: "Know the rules first.",
      explain: "Rules → scope → controls → evidence."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "compliance-sort",
      title: "Match the framework",
      instructions: "<p>Which framework is most relevant?</p>",
      buckets: ["PCI DSS", "HIPAA", "GDPR"],
      items: [
        {
          text: "Storing card numbers for subscriptions",
          bucket: "PCI DSS",
          why: "Card data."
        },
        {
          text: "A US clinic’s patient records",
          bucket: "HIPAA",
          why: "US health information."
        },
        {
          text: "Newsletter sign-ups from people in France",
          bucket: "GDPR",
          why: "EU personal data."
        },
        {
          text: "Letting EU users download all their personal data",
          bucket: "GDPR",
          why: "Data subject rights."
        }
      ],
      hint: "What kind of data and whose?"
    }
  ],
  quiz: [
    {
      q: "What does inheriting provider compliance mean?",
      options: [
        "Their certified controls cover the infrastructure layer",
        "You are fully compliant automatically",
        "You pay no fees"
      ],
      answer: 0,
      explain: "You still prove your own controls."
    },
    {
      q: "Which framework covers card payment data?",
      options: ["PCI DSS", "HIPAA", "ISO 9001"],
      answer: 0,
      explain: "PCI DSS protects cardholder data."
    },
    {
      q: "What is a BAA?",
      options: ["An agreement covering HIPAA-eligible services", "A billing alert", "A backup tool"],
      answer: 0,
      explain: "Business Associate Agreement."
    },
    {
      q: "How can you shrink PCI scope?",
      options: [
        "Use a payment provider so card numbers never reach your servers",
        "Store cards in logs",
        "Encrypt nothing"
      ],
      answer: 0,
      explain: "Tokenization moves card data out."
    },
    {
      q: "Where can you download AWS audit reports?",
      options: ["AWS Artifact", "Route 53", "Lambda"],
      answer: 0,
      explain: "Artifact provides compliance reports."
    },
    {
      q: "What is data residency?",
      options: ["Keeping data in specific locations", "Data on a laptop", "Data in RAM"],
      answer: 0,
      explain: "Location requirements."
    },
    {
      q: "Does passing an audit mean you are secure?",
      options: [
        "Not necessarily; it shows defined controls were met",
        "Yes, forever",
        "Audits are optional"
      ],
      answer: 0,
      explain: "Compliance is a floor."
    }
  ],
  project: {
    id: "compliance-project",
    title: "Win the hospital deal",
    kind: "decision",
    instructions: `<p>A startup sells a scheduling app to European and US hospitals. Hospitals ask for SOC 2, HIPAA readiness and EU data residency. The app runs in one US region and stores patient names and appointment notes.</p>`,
    prompts: [
      {
        label: "What architecture and process changes would you make?",
        rows: 4
      },
      {
        label: "What evidence would you show the hospitals?",
        rows: 3
      }
    ],
    checklist: [
      "I addressed residency with region design.",
      "I covered HIPAA-eligible services and a BAA.",
      "I planned SOC 2 evidence collection."
    ],
    model: `<p>Deploy a separate EU stack in an EU region for EU hospitals, with policy blocking other regions and backups kept in the EU. Sign the provider’s BAA and use only eligible services for US patient data. Minimize stored notes, encrypt with customer-managed keys, centralize immutable audit logs, use SSO with MFA and quarterly access reviews. Start a SOC 2 Type II observation period with automated evidence collection. Show hospitals the provider audit reports, your SOC 2 report when ready, a data-flow diagram and your region policy.</p>`,
    hint: "Two jurisdictions, two stacks.",
    stretch: ["How would you handle an EU hospital whose support engineer is in the US?"]
  }
});
