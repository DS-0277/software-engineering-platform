// Cloud Computing · Chapter 14 · Interview prep · Designing on the whiteboard
window.LESSONS.push({
  id: "interview-design",
  title: "Interview prep · Designing on the whiteboard",
  summary: "Run a cloud design interview: clarify, estimate, sketch the architecture, then go deep on scaling, resilience, security and cost.",
  sections: [
    {
      heading: "The problem",
      html: `<p>“Design a photo-sharing app on the cloud” or “Design a URL shortener on AWS.” Design interviews are open-ended on purpose. Candidates who jump straight to drawing boxes often build the wrong thing.</p><p>A steady framework keeps you on track: <b>clarify requirements</b>, <b>estimate scale</b>, <b>sketch a high-level design</b>, <b>go deep</b> on the hardest parts and <b>discuss trade-offs</b>.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Estimate traffic early. A day has 86,400 seconds, about 100,000 for quick math. If 500 thousand daily active users each make 20 requests a day, that is 10 million requests a day, or about 116 requests per second on average. Peaks are often 2–5× the average.</p><p>Those numbers decide everything else: a few hundred requests per second fits easily on a small autoscaled fleet; hundreds of thousands needs caching, sharding and a CDN.</p><p><strong>Average requests/s</strong> · Thousand users × requests per user per day × 1,000 ÷ 86,400.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A sensible default cloud design to start from: DNS and CDN with WAF at the edge, a load balancer, a stateless service autoscaled across three zones (containers or serverless), a managed database with high availability, a cache for hot reads, object storage for files, a queue for background work, and observability, IaC and CI/CD around it all. Then adapt it to the question.</p><p>When going deep, interviewers usually probe: <b>scaling</b> (what breaks first at 10×?), <b>resilience</b> (what happens if a zone or region fails?), <b>data</b> (consistency, partitioning, backups), <b>security</b> (identity, network, encryption) and <b>cost</b> (biggest line items and how to cut them). Name the provider services you would use, but lead with the idea.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Clarify users, features and non-functional requirements</li><li>Estimate traffic, storage and bandwidth</li><li>Sketch the high-level architecture</li><li>Go deep on bottlenecks, failures, security and cost</li></ol><p>Ask about non-functional requirements explicitly: availability target, latency, data residency, budget and expected growth. They change the design more than features do.</p><p>Further reading online · <a href="https://aws.amazon.com/architecture/" target="_blank" rel="noopener">AWS · Architecture Center</a> · <a href="https://learn.microsoft.com/en-us/azure/architecture/" target="_blank" rel="noopener">Azure · Architecture Center</a> · <a href="https://cloud.google.com/architecture" target="_blank" rel="noopener">Google Cloud · Architecture Center</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>A default building-block map to name in interviews.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Edge</td><td>Route 53, CloudFront, WAF</td><td>Azure DNS, Front Door</td><td>Cloud DNS, Cloud CDN, Cloud Armor</td></tr><tr><td>Compute</td><td>ECS/Fargate, Lambda, EKS</td><td>Container Apps, Functions, AKS</td><td>Cloud Run, GKE</td></tr><tr><td>Data</td><td>RDS/Aurora, DynamoDB, ElastiCache, S3</td><td>Azure SQL, Cosmos DB, Azure Managed Redis, Blob</td><td>Cloud SQL, Firestore, Memorystore, Cloud Storage</td></tr><tr><td>Async</td><td>SQS, SNS, EventBridge</td><td>Service Bus, Event Grid</td><td>Pub/Sub, Eventarc</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Drawing before asking questions.</b> You may design for the wrong scale or features.</li><li><b>Skipping numbers.</b> Without estimates, scaling choices are guesses.</li><li><b>Going deep on a trivial part.</b> Spend time where the system is hardest: the bottleneck.</li><li><b>Ignoring failure and security.</b> Always mention zones, backups and least privilege.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Follow clarify → estimate → sketch → deep dive → trade-offs.</li><li>Keep the whiteboard tidy: boxes, arrows and the request path.</li><li>Think aloud and check in with the interviewer.</li><li>End with a quick summary of risks and what you would do next.</li></ol>`
    }
  ],
  recap: [
    "Clarify, estimate, sketch, deep dive, trade-offs.",
    "A day is 86,400 seconds; use about 100,000 for quick math.",
    "Start from a sensible default architecture and adapt.",
    "Non-functional requirements shape the design most."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "interview-design-math",
      title: "Estimate traffic",
      instructions: `<p>500 thousand daily active users each make 20 requests per day. About how many requests per second on average?</p>`,
      unit: "requests/s",
      answer: 115.74,
      range: [114.24, 117.24],
      steps: "500,000 × 20 = 10,000,000 per day. 10,000,000 ÷ 86,400 ≈ 116 requests per second.",
      hint: "Daily requests divided by 86,400 seconds."
    },
    {
      kind: "scenario",
      type: "order",
      id: "interview-design-order",
      title: "Run the interview",
      instructions: "<p>Order the stages.</p>",
      items: [
        "Clarify users, features and non-functional requirements",
        "Estimate traffic, storage and bandwidth",
        "Sketch the high-level architecture",
        "Go deep on bottlenecks, failures, security and cost"
      ],
      hint: "Never draw first.",
      explain: "Clarify → estimate → sketch → deep dive."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "interview-design-first",
      title: "First question to ask",
      instructions: `<p>The prompt is “Design a video-sharing site.” What should you say first?</p>`,
      options: [
        {
          text: "“I’d use Kubernetes.”",
          why: "Jumps to a tool before understanding the problem."
        },
        {
          text: "“Who are the users, how many, what features matter most, and what are the availability and latency targets?”",
          why: "Correct. Clarify scope and non-functional requirements."
        },
        {
          text: "“Let me draw the database schema.”",
          why: "Too early and too detailed."
        }
      ],
      answer: 1,
      hint: "Understand before designing."
    }
  ],
  quiz: [
    {
      q: "How many seconds are in a day?",
      options: ["86,400", "3,600", "1,000,000"],
      answer: 0,
      explain: "24 × 3,600."
    },
    {
      q: "10 million requests per day is about how many per second?",
      options: ["12", "116", "1,160"],
      answer: 1,
      explain: "10,000,000 ÷ 86,400 ≈ 116."
    },
    {
      q: "What should you do first in a design interview?",
      options: ["Clarify requirements", "Pick a database", "Draw microservices"],
      answer: 0,
      explain: "Scope comes first."
    },
    {
      q: "Which requirement most often changes the design?",
      options: ["Non-functional ones like availability and latency", "Logo color", "Button text"],
      answer: 0,
      explain: "They drive architecture."
    },
    {
      q: "Where should you go deep?",
      options: ["The hardest part, usually the bottleneck", "The login button", "Nowhere"],
      answer: 0,
      explain: "Spend time where it matters."
    },
    {
      q: "Peak traffic is often…",
      options: ["2–5× the average", "Exactly the average", "Half the average"],
      answer: 0,
      explain: "Design for peaks."
    },
    {
      q: "How should you finish?",
      options: ["Summarize risks and next steps", "Stop mid-sentence", "Ask for the salary"],
      answer: 0,
      explain: "A summary shows ownership."
    }
  ],
  project: {
    id: "interview-design-project",
    title: "Design a URL shortener",
    kind: "decision",
    instructions: `<p>Design a URL shortener on the cloud: 100 million new links per month, reads 100× writes, links must redirect in under 50 ms worldwide, and must survive a region outage.</p>`,
    prompts: [
      {
        label: "Requirements, estimates and the high-level design.",
        rows: 5
      },
      {
        label: "Deep dive: scaling, failure, security and cost.",
        rows: 5
      }
    ],
    checklist: [
      "I estimated read and write rates.",
      "I used caching and a CDN or edge for redirects.",
      "I covered multi-region resilience, abuse protection and cost."
    ],
    model: `<p>Writes: 100M/month ≈ 38/s average; reads 100× ≈ 3,800/s average, peaks maybe 15,000/s. Design: API behind a load balancer on serverless containers in two regions; a globally replicated key-value store holds short code → URL; redirects served from edge functions or CDN cache with a cache in front of the store, keeping most redirects at the edge for under 50 ms. Short codes from a random 7-character base62 ID (3.5 trillion combinations) with a conditional write to avoid collisions. Failure: global DNS or anycast load balancer fails over between regions; the store replicates across regions. Security: WAF and rate limits against spam, scanning of destination URLs, least-privilege roles. Cost: mostly edge requests and the key-value store; long CDN cache times keep it low.</p>`,
    hint: "Reads dominate. Where can they be answered fastest?",
    stretch: ["How would you add click analytics without slowing redirects?"]
  }
});
