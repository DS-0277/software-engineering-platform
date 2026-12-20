// Cloud Computing · Chapter 6 · Secrets, keys and rotation
window.LESSONS.push({
  id: "secrets",
  title: "Secrets, keys and rotation",
  summary: "Keep passwords and API keys out of code, store them in a secrets manager, rotate them and audit who reads them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>An app needs a database password, a payment API key and a signing key. A developer puts them in a config file, it gets committed to Git, and a public fork leaks them. Automated scanners find exposed keys on public repositories within minutes.</p><p>A <b>secret</b> is any value that grants access. Secrets belong in a <b>secrets manager</b>: an encrypted store with access control, audit logs, versioning and automatic rotation.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The app’s identity (an attached role) is allowed to read only the secrets it needs. At startup or on demand it fetches the current value through an API and keeps it in memory. <b>Rotation</b> creates a new value, updates the system that checks it (for example the database user’s password), switches the app over and retires the old value.</p><p>Rotation work grows with the number of secrets. Twenty secrets rotated four times a year is 80 rotations: too many to do by hand, which is why rotation must be automated.</p><p><strong>Rotations per year</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Secrets managers encrypt each value with a key from KMS and log every read. Versions with labels such as <code>current</code> and <code>previous</code> allow a rotation to overlap: the database accepts both passwords for a short window so running instances do not break.</p><p>Even better than rotating a secret is not having one. Many managed services accept identity-based authentication: a function can connect to a database using its role and a short-lived token instead of a password (for example IAM database authentication or Entra ID authentication).</p><p>Encryption keys are a special kind of secret that usually never leave the KMS or a hardware security module (HSM). Apps ask KMS to encrypt or decrypt small data keys; they never see the master key itself.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Find every secret in code, config and CI</li><li>Move each into a secrets manager with narrow access</li><li>Replace any exposed secret with a new one</li><li>Automate rotation and alert on unusual reads</li></ol><p>If a secret was ever committed, treat it as leaked even after deleting the commit: rotate it. Git history and forks keep copies.</p><p>Further reading online · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">OWASP · Secrets Management Cheat Sheet</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Where secrets and keys live.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Secrets manager</td><td>AWS Secrets Manager, Parameter Store</td><td>Azure Key Vault (secrets)</td><td>Secret Manager</td></tr><tr><td>Key management</td><td>AWS KMS</td><td>Azure Key Vault (keys), Managed HSM</td><td>Cloud KMS</td></tr><tr><td>Certificates</td><td>AWS Certificate Manager</td><td>Key Vault certificates, App Service certificates</td><td>Certificate Manager</td></tr><tr><td>Passwordless DB auth</td><td>IAM database authentication</td><td>Microsoft Entra authentication</td><td>IAM database authentication</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Secrets in environment files committed to Git.</b> Scan repos and block commits with secret scanners.</li><li><b>One shared secret for every service.</b> A leak exposes everything. Give each service its own.</li><li><b>Printing secrets in logs or error messages.</b> Logs are widely readable. Mask secret values.</li><li><b>Rotating by hand once a year.</b> Manual rotation is forgotten. Automate it.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Prefer identity-based access over stored secrets wherever a service supports it.</li><li>Store remaining secrets in a manager, readable only by the workloads that need them.</li><li>Automate rotation with overlapping versions.</li><li>Turn on secret scanning in your code host and CI.</li></ol>`
    }
  ],
  recap: [
    "Secrets never belong in code or images.",
    "A secrets manager stores, encrypts, audits and rotates secrets.",
    "Any secret that was ever committed must be rotated.",
    "Identity-based access removes secrets altogether."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "secrets-math",
      title: "Count rotations",
      instructions: `<p>A team has 20 secrets and rotates each 4 times a year. How many rotations per year?</p>`,
      unit: "rotations",
      answer: 80,
      range: [79.99, 80.01],
      steps: "20 × 4 = 80.",
      hint: "Multiply secrets by rotations per year."
    },
    {
      kind: "scenario",
      type: "order",
      id: "secrets-order",
      title: "Clean up secrets",
      instructions: "<p>Order the clean-up steps.</p>",
      items: [
        "Find every secret in code, config and CI",
        "Move each into a secrets manager with narrow access",
        "Replace any exposed secret with a new one",
        "Automate rotation and alert on unusual reads"
      ],
      hint: "Start by finding them.",
      explain: "Find → move → replace exposed → automate."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "secrets-leak",
      title: "A key was committed",
      instructions: `<p>A developer committed an API key, noticed an hour later and deleted the commit. What now?</p>`,
      options: [
        {
          text: "Nothing; the commit is gone",
          why: "History, forks and scanners may already have it."
        },
        {
          text: "Rotate the key immediately and check its usage logs",
          why: "Correct. Treat it as leaked."
        },
        {
          text: "Make the repository private",
          why: "Too late; copies may exist."
        }
      ],
      answer: 1,
      hint: "Assume anything pushed is copied."
    }
  ],
  quiz: [
    {
      q: "Where should a database password live?",
      options: ["In a secrets manager", "In the source code", "In the container image"],
      answer: 0,
      explain: "Secrets managers encrypt, control and audit access."
    },
    {
      q: "A secret was committed and then removed. Is it safe?",
      options: ["Yes", "No, rotate it", "Only if the repo is private"],
      answer: 1,
      explain: "Copies may exist."
    },
    {
      q: "Why use overlapping secret versions during rotation?",
      options: [
        "Running instances keep working while switching",
        "It saves storage",
        "It is required by law"
      ],
      answer: 0,
      explain: "Both values work briefly."
    },
    {
      q: "What is better than rotating a password?",
      options: [
        "Not having one, by using identity-based auth",
        "Writing it down",
        "Making it longer only"
      ],
      answer: 0,
      explain: "Short-lived tokens from roles remove stored secrets."
    },
    {
      q: "Do apps normally see the KMS master key?",
      options: ["Yes", "No, KMS encrypts and decrypts for them", "Only at night"],
      answer: 1,
      explain: "Master keys stay inside KMS or an HSM."
    },
    {
      q: "What should never contain secrets?",
      options: ["Logs", "A secrets manager", "KMS"],
      answer: 0,
      explain: "Mask secrets in logs."
    },
    {
      q: "Which is Google Cloud’s secrets service?",
      options: ["Secret Manager", "Key Vault", "Parameter Store"],
      answer: 0,
      explain: "Secret Manager."
    }
  ],
  project: {
    id: "secrets-project",
    title: "Fix a leaky app",
    kind: "decision",
    instructions: `<p>A school app has its database password and email API key in a config file in Git, shared by three services. Plan the fix.</p>`,
    prompts: [
      {
        label: "What would you change, in what order?",
        rows: 4
      },
      {
        label: "How would you verify nothing broke and nothing leaks again?",
        rows: 3
      }
    ],
    checklist: [
      "I rotated the exposed secrets.",
      "I separated secrets per service with narrow access.",
      "I prevented future leaks."
    ],
    model: `<p>Immediately create new values for both secrets and revoke the old ones, since they are in Git history. Store them in a secrets manager, one per service, readable only by that service’s role; switch the database connection to identity-based auth where supported. Remove the values from config, add secret scanning to the repo and CI, and enable automatic rotation. Verify with a deploy to staging, then check audit logs show reads only from the expected roles.</p>`,
    hint: "Assume the old values are already public.",
    stretch: ["How would you rotate the database password with zero downtime?"]
  }
});
