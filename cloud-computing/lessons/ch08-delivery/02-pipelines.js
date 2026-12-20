// Cloud Computing · Chapter 8 · CI/CD pipelines
window.LESSONS.push({
  id: "pipelines",
  title: "CI/CD pipelines",
  summary: "Build, test and deploy every change automatically, with artifacts, environments and approvals.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team deploys by logging into servers and copying files. Each release takes an afternoon, steps get skipped, and nobody is sure which version is running. A <b>pipeline</b> automates the path from a code change to production so every release runs the same steps.</p><p><b>Continuous integration (CI)</b> builds and tests every change as it is pushed. <b>Continuous delivery (CD)</b> keeps the main branch always deployable and deploys through environments, often with an approval before production. <b>Continuous deployment</b> goes all the way to production automatically.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A typical pipeline: on a pull request, build, run unit tests and scan; on merge, build an immutable <b>artifact</b> (a container image tagged with the commit), deploy it to staging, run integration tests, then promote the <i>same</i> artifact to production.</p><p>Pipelines cost time and runner minutes. A team deploying 20 times a day with a 15-minute pipeline uses 300 pipeline minutes a day. Faster pipelines mean faster feedback and cheaper builds.</p><p><strong>Pipeline minutes per day</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Pipelines run on <b>runners</b>: short-lived VMs or containers that check out the code, run the steps and are thrown away. Caching dependencies and Docker layers between runs, running tests in parallel and only rebuilding what changed are the biggest speed-ups.</p><p>Pipelines are powerful, so they are a security target. Use <b>OIDC federation</b> to get short-lived cloud credentials instead of stored keys, give each environment its own deploy role, require review for pipeline changes, pin third-party actions to exact versions and sign artifacts so production only runs what CI built.</p><p><b>GitOps</b> is a variant of CD for Kubernetes and similar platforms: the desired state lives in a Git repository, and an agent in the cluster (such as Argo CD or Flux) pulls and applies it. The DevOps course covers it in depth.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Build and test every pull request</li><li>Produce one versioned artifact on merge</li><li>Deploy that artifact to staging and run integration tests</li><li>Promote the same artifact to production with checks</li></ol><p>Build once, deploy many. Rebuilding for each environment means production runs something that was never tested.</p><p>Further reading online · <a href="https://dora.dev/" target="_blank" rel="noopener">Google Cloud · DORA research on software delivery</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>CI/CD services.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Build</td><td>CodeBuild</td><td>Azure Pipelines</td><td>Cloud Build</td></tr><tr><td>Pipeline orchestration</td><td>CodePipeline</td><td>Azure Pipelines (YAML)</td><td>Cloud Build triggers, Cloud Deploy</td></tr><tr><td>Artifact storage</td><td>ECR, CodeArtifact</td><td>Azure Artifacts, Container Registry</td><td>Artifact Registry</td></tr><tr><td>Common third-party</td><td>GitHub Actions, GitLab CI</td><td>GitHub Actions, GitLab CI</td><td>GitHub Actions, GitLab CI</td></tr></table><p>Many teams use GitHub Actions or GitLab CI with any cloud, federating into each provider with OIDC.</p><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Rebuilding per environment.</b> Build once and promote the same artifact.</li><li><b>Long-lived admin keys in pipeline secrets.</b> Use OIDC federation and per-environment roles.</li><li><b>Flaky tests that everyone ignores.</b> Fix or quarantine them; ignored failures hide real ones.</li><li><b>Slow pipelines nobody optimizes.</b> Cache dependencies and parallelize tests.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep the main branch deployable and deploy small changes often.</li><li>Make pipelines fast: under about 10–15 minutes from merge to staging.</li><li>Track the four DORA metrics: deployment frequency, lead time, change failure rate and time to restore.</li><li>Treat the pipeline definition as code, reviewed like any other change.</li></ol>`
    }
  ],
  recap: [
    "CI builds and tests every change; CD deploys through environments.",
    "Build one artifact and promote it unchanged.",
    "Secure pipelines with OIDC federation and pinned dependencies.",
    "Small, frequent, fast releases reduce risk."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "pipelines-math",
      title: "Count pipeline minutes",
      instructions: `<p>A team deploys 20 times a day and each pipeline run takes 15 minutes. How many pipeline minutes per day?</p>`,
      unit: "minutes",
      answer: 300,
      range: [299.99, 300.01],
      steps: "20 × 15 = 300 minutes.",
      hint: "Multiply deploys by minutes per run."
    },
    {
      kind: "scenario",
      type: "order",
      id: "pipelines-order",
      title: "Ship a change",
      instructions: "<p>Order the pipeline stages.</p>",
      items: [
        "Build and test every pull request",
        "Produce one versioned artifact on merge",
        "Deploy that artifact to staging and run integration tests",
        "Promote the same artifact to production with checks"
      ],
      hint: "Test before merge.",
      explain: "PR checks → artifact → staging → production."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "pipelines-creds",
      title: "Pipeline credentials",
      instructions: "<p>How should a pipeline get permission to deploy to production?</p>",
      options: [
        {
          text: "A long-lived admin key stored as a secret",
          why: "Over-privileged and leakable."
        },
        {
          text: "OIDC federation to a production deploy role, gated by an approval",
          why: "Correct. Short-lived, scoped and reviewed."
        },
        {
          text: "The team lead’s personal login",
          why: "Never use personal credentials in automation."
        }
      ],
      answer: 1,
      hint: "Short-lived and scoped."
    }
  ],
  quiz: [
    {
      q: "What does CI do?",
      options: ["Builds and tests every change", "Only deploys on Fridays", "Monitors CPU"],
      answer: 0,
      explain: "Continuous integration checks each change."
    },
    {
      q: "Why build once and promote?",
      options: ["Production runs exactly what was tested", "It saves disk only", "It is required by DNS"],
      answer: 0,
      explain: "Rebuilding risks differences."
    },
    {
      q: "What is GitOps?",
      options: [
        "Desired state in Git, pulled and applied by an agent",
        "Emailing patches",
        "A Git hosting company"
      ],
      answer: 0,
      explain: "Agents like Argo CD reconcile from Git."
    },
    {
      q: "Which is a DORA metric?",
      options: ["Change failure rate", "Number of developers", "Office size"],
      answer: 0,
      explain: "DORA tracks frequency, lead time, failure rate and restore time."
    },
    {
      q: "How do you speed up a slow pipeline?",
      options: [
        "Cache dependencies and parallelize tests",
        "Add more manual steps",
        "Rebuild everything twice"
      ],
      answer: 0,
      explain: "Caching and parallelism help most."
    },
    {
      q: "Why pin third-party pipeline actions to exact versions?",
      options: [
        "A changed action could inject malicious code",
        "It is prettier",
        "Pins are faster to type"
      ],
      answer: 0,
      explain: "Supply-chain safety."
    },
    {
      q: "Which is Google Cloud’s build service?",
      options: ["Cloud Build", "CodeBuild", "Azure Pipelines"],
      answer: 0,
      explain: "Cloud Build."
    }
  ],
  project: {
    id: "pipelines-project",
    title: "Automate a manual release",
    kind: "decision",
    instructions: `<p>A team of 6 deploys once a month by hand over a weekend. Releases often break. Design a pipeline and a path to deploying weekly or faster.</p>`,
    prompts: [
      {
        label: "What pipeline stages and safeguards would you add?",
        rows: 4
      },
      {
        label: "How would you measure improvement?",
        rows: 3
      }
    ],
    checklist: [
      "I built once and promoted the same artifact.",
      "I added tests, approvals and secure credentials.",
      "I chose measurable outcomes."
    ],
    model: `<p>Add CI on every pull request (build, unit tests, security scan). On merge, build one container image tagged with the commit, deploy to staging, run integration and smoke tests, then promote to production after an approval, using a canary and automatic rollback. Use OIDC-federated deploy roles per environment. Start weekly, then daily. Track the DORA metrics: deployment frequency, lead time, change failure rate and time to restore.</p>`,
    hint: "Smaller, more frequent releases are safer.",
    stretch: ["What would you need before removing the manual approval?"]
  }
});
