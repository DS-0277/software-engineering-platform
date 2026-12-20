// Cloud Computing · final exam
window.FINAL_QUIZ = {
  title: "Cloud Computing final exam",
  summary: "91 questions across all 14 chapters. Use the same simplified assumptions as the labs. Round to two decimals when needed.",
  questions: [
    {
      q: "Which observation demonstrates metered service?",
      options: [
        "A server has a short hostname",
        "A browser stores a cookie",
        "A usage report shows consumed machine-hours"
      ],
      answer: 2,
      explain: "Metering records consumption against a unit."
    },
    {
      q: "Machines = 7 · Hours running = 2. Find machine-hours (round to two decimals if needed).",
      options: ["14", "17", "11"],
      answer: 0,
      explain: "Multiply the two inputs. 7 × 2 ≈ 14 machine-hours."
    },
    {
      q: "A managed platform patches its OS. What still belongs to the app team?",
      options: [
        "Cooling the provider facility",
        "Business authorization rules",
        "Replacing failed host hardware"
      ],
      answer: 1,
      explain: "The team defines who may use its application data."
    },
    {
      q: "Apps = 10 · Tasks per app = 3. Find team tasks (round to two decimals if needed).",
      options: ["37", "30", "23"],
      answer: 1,
      explain: "Multiply the two inputs. 10 × 3 ≈ 30 team tasks."
    },
    {
      q: "A page requires two dependent network requests. How could the team remove a round trip?",
      options: [
        "Run the second before receiving required inputs",
        "Increase disk retention",
        "Return both results in one response"
      ],
      answer: 2,
      explain: "Batching lets one response contain both results."
    },
    {
      q: "Serial trips = 9 · Round trip (ms) = 80. Find ms (round to two decimals if needed).",
      options: ["893", "547", "720"],
      answer: 2,
      explain: "Multiply the two inputs. 9 × 80 ≈ 720 ms."
    },
    {
      q: "Workers survive a zone loss but checkout stops. What dependency deserves investigation?",
      options: ["A single-zone database", "The color of the dashboard", "An unrelated offline backup"],
      answer: 0,
      explain: "A required dependency can share the failed zone."
    },
    {
      q: "Zones online = 5 · Workers per zone = 4. Find workers (round to two decimals if needed).",
      options: ["20", "25", "15"],
      answer: 0,
      explain: "Multiply the two inputs. 5 × 4 ≈ 20 workers."
    },
    {
      q: "Which artifact lets a new host launch the same packaged application?",
      options: ["A routing table", "A versioned container image", "A queue acknowledgment"],
      answer: 1,
      explain: "Images package the program and its dependencies."
    },
    {
      q: "Host RAM (GiB) = 23 · GiB per replica = 3. Find replicas (round to two decimals if needed).",
      options: ["8", "6", "7"],
      answer: 2,
      explain: "Divide capacity by the request and round down. floor(23 ÷ 3) ≈ 7 replicas."
    },
    {
      q: "A function is recreated after each invocation. Which design preserves user progress?",
      options: [
        "Keep progress only in memory",
        "Keep it only on the temporary disk",
        "Write checkpoints to durable storage"
      ],
      answer: 2,
      explain: "Progress must survive execution environment replacement."
    },
    {
      q: "Events per second = 72 · Duration (tenths of a second) = 3. Find average in flight (round to two decimals if needed).",
      options: ["26.6", "21.6", "16.6"],
      answer: 1,
      explain: "Multiply the inputs and divide by 10. 72 × 3 ÷ 10 ≈ 21.6 average in flight."
    },
    {
      q: "A /24 is split into equal /26 networks. How many fit?",
      options: ["2", "4", "8"],
      answer: 1,
      explain: "Two additional prefix bits permit four subnets."
    },
    {
      q: "Subnets = 8 · Addresses each = 64. Find raw addresses (round to two decimals if needed).",
      options: ["635", "389", "512"],
      answer: 2,
      explain: "Multiply the two inputs. 8 × 64 ≈ 512 raw addresses."
    },
    {
      q: "A viewer reports seeing another customer’s dashboard. Which cache setting is suspicious?",
      options: [
        "A short TTL for public images",
        "Version names on stylesheets",
        "Shared keys for private responses"
      ],
      answer: 2,
      explain: "Different personalized responses must not share a public cache entry."
    },
    {
      q: "Reads per second = 1800 · Cache hit (%) = 80. Find origin reads/s (round to two decimals if needed).",
      options: ["360", "446", "274"],
      answer: 0,
      explain: "Multiply reads by the miss fraction. 1800 × (100-80) ÷ 100 ≈ 360 origin reads/s."
    },
    {
      q: "An archive is rarely read but must restore instantly. What should be checked before moving it?",
      options: ["Retrieval delay", "The font in the console", "Number of DNS aliases"],
      answer: 0,
      explain: "Lower storage rates can trade off against access time."
    },
    {
      q: "Data per version (GB) = 90 · Full versions = 3. Find GB retained (round to two decimals if needed).",
      options: ["335", "270", "205"],
      answer: 1,
      explain: "Multiply the two inputs. 90 × 3 ≈ 270 GB retained."
    },
    {
      q: "A buyer refreshes and sees a missing order that appears later. What should be measured?",
      options: ["Replica apply delay", "Static asset dimensions", "Worker image size"],
      answer: 0,
      explain: "A recently committed value may not yet have arrived at the follower."
    },
    {
      q: "Total reads/s = 1080 · Read replicas = 3. Find reads/s per replica (round to two decimals if needed).",
      options: ["360", "446", "274"],
      answer: 0,
      explain: "Divide the first input by the second. 1080 ÷ 3 ≈ 360 reads/s per replica."
    },
    {
      q: "A preview worker only needs to read originals. Which grant is closest to least privilege?",
      options: ["Manage every storage resource", "Read the input prefix", "Delete all source versions"],
      answer: 1,
      explain: "Scope both the action and the resources to the task."
    },
    {
      q: "Workloads = 18 · Allowed resources each = 3. Find access pairs (round to two decimals if needed).",
      options: ["67", "54", "41"],
      answer: 1,
      explain: "Multiply the two inputs. 18 × 3 ≈ 54 access pairs."
    },
    {
      q: "What evidence best validates a recovery-time target?",
      options: [
        "Timed end-to-end restoration",
        "The size of yesterday’s backup",
        "An enabled backup schedule"
      ],
      answer: 0,
      explain: "A drill includes restoration, verification and service readiness."
    },
    {
      q: "Snapshot interval (min) = 27 · Intervals since last good copy = 2. Find minutes of exposure (round to two decimals if needed).",
      options: ["67", "41", "54"],
      answer: 2,
      explain: "Multiply the two inputs. 27 × 2 ≈ 54 minutes of exposure."
    },
    {
      q: "A predictable spike arrives before new replicas can start. What helps?",
      options: ["Start scaling after the peak", "Scale ahead of the event", "Remove all spare capacity"],
      answer: 1,
      explain: "Scheduled preparation accounts for the warm-up delay."
    },
    {
      q: "Requests/s = 433 · Safe requests/s per worker = 60. Find workers required (round to two decimals if needed).",
      options: ["9", "8", "7"],
      answer: 1,
      explain: "Divide demand by safe capacity and round up. ceil(433 ÷ 60) ≈ 8 workers required."
    },
    {
      q: "A job fails on every retry because of malformed input. What keeps healthy work moving?",
      options: [
        "Retry forever without delay",
        "Stop every consumer permanently",
        "Isolate it after limited attempts"
      ],
      answer: 2,
      explain: "A dead-letter queue separates failing jobs for investigation."
    },
    {
      q: "Waiting jobs = 1080 · Net drain per second = 20. Find seconds to empty (round to two decimals if needed).",
      options: ["67", "54", "41"],
      answer: 1,
      explain: "Divide the first input by the second. 1080 ÷ 20 ≈ 54 seconds to empty."
    },
    {
      q: "Which action reduces the risk of changing a shared infrastructure module?",
      options: [
        "Skip the plan everywhere",
        "Apply to a test environment first",
        "Replace all environments simultaneously"
      ],
      answer: 1,
      explain: "A controlled trial limits the impact of mistakes."
    },
    {
      q: "Environments = 5 · Resources per environment = 4. Find managed resources (round to two decimals if needed).",
      options: ["25", "15", "20"],
      answer: 2,
      explain: "Multiply the two inputs. 5 × 4 ≈ 20 managed resources."
    },
    {
      q: "The new release receives little traffic but fails often. Which chart reveals it fastest?",
      options: [
        "Failure ratio grouped by release",
        "Total requests across versions",
        "Total database size"
      ],
      answer: 0,
      explain: "A per-version denominator exposes an unhealthy minority."
    },
    {
      q: "Requests/s = 3600 · Canary share (%) = 5. Find canary requests/s (round to two decimals if needed).",
      options: ["180", "223", "137"],
      answer: 0,
      explain: "Multiply the inputs and divide by 100. 3600 × 5 ÷ 100 ≈ 180 canary requests/s."
    },
    {
      q: "Spans A and B start together and finish before C starts. What is the total time without overhead?",
      options: ["A + B + C", "min(A,B) + C", "max(A,B) + C"],
      answer: 2,
      explain: "The slower parallel branch gates C."
    },
    {
      q: "Requests/s = 9000 · Trace sample (%) = 10. Find traces/s (round to two decimals if needed).",
      options: ["1116", "684", "900"],
      answer: 2,
      explain: "Multiply the inputs and divide by 100. 9000 × 10 ÷ 100 ≈ 900 traces/s."
    },
    {
      q: "Which indicator directly reflects checkout reliability?",
      options: [
        "Mean CPU frequency",
        "Successful valid checkouts divided by valid attempts",
        "Number of staging clusters"
      ],
      answer: 1,
      explain: "The ratio measures the customer outcome."
    },
    {
      q: "Requests in thousands = 360 · Allowed failures per thousand = 1. Find allowed failures (round to two decimals if needed).",
      options: ["446", "360", "274"],
      answer: 1,
      explain: "Multiply the two inputs. 360 × 1 ≈ 360 allowed failures."
    },
    {
      q: "A lower hourly price doubles runtime. Which comparison is useful?",
      options: [
        "Total charge for equal completed work",
        "The cheaper price alone",
        "The number of billing tags"
      ],
      answer: 0,
      explain: "Rate and duration jointly determine compute cost."
    },
    {
      q: "Worker-hours = 1080 · Cents per hour = 20. Find compute cost ($) (round to two decimals if needed).",
      options: ["268", "164", "216"],
      answer: 2,
      explain: "Multiply the inputs and divide by 100. 1080 × 20 ÷ 100 ≈ 216 compute cost ($)."
    },
    {
      q: "Two delivery paths have different rates. How should you price them?",
      options: [
        "Use the lower rate for all traffic",
        "Sum each path’s volume times its rate",
        "Multiply the two rates"
      ],
      answer: 1,
      explain: "Each leg contributes its own usage charge."
    },
    {
      q: "Outbound GB = 360 · Cents per GB = 6. Find transfer cost ($) (round to two decimals if needed).",
      options: ["26.6", "16.6", "21.6"],
      answer: 2,
      explain: "Multiply the inputs and divide by 100. 360 × 6 ÷ 100 ≈ 21.6 transfer cost ($)."
    },
    {
      q: "What must a cutover plan do before validating the final synchronized state?",
      options: ["Prevent further source writes", "Erase the destination", "Remove the replication log"],
      answer: 0,
      explain: "A moving source can invalidate an otherwise accurate comparison."
    },
    {
      q: "Remaining GB = 360 · Net copy GB/hour = 50. Find hours to catch up (round to two decimals if needed).",
      options: ["8.2", "7.2", "6.2"],
      answer: 1,
      explain: "Divide the first input by the second. 360 ÷ 50 ≈ 7.2 hours to catch up."
    },
    {
      q: "Which group can form a majority in a seven-voter configuration?",
      options: ["Three connected voters", "Two connected voters", "Four connected voters"],
      answer: 2,
      explain: "A strict majority requires more than half."
    },
    {
      q: "Voting replicas = 7 · Unavailable voters = 4. Find votes above majority (round to two decimals if needed).",
      options: ["-1", "0", "-2"],
      answer: 0,
      explain: "Subtract unavailable votes and the majority threshold from all votes. 7-4-floor(7 ÷ 2)-1 ≈ -1 votes above majority."
    },
    {
      q: "After launch, image processing slows while reads remain fast. Which signal measures pending upload delay?",
      options: ["Age of the oldest queued job", "DNS record count", "Viewer cache TTL"],
      answer: 0,
      explain: "Job age captures waiting time in the asynchronous path."
    },
    {
      q: "Viewer reads/s = 3600 · Edge hits (%) = 90. Find origin workers (round to two decimals if needed).",
      options: ["9", "7", "8"],
      answer: 2,
      explain: "Divide misses per second by 50 and round up. ceil(3600 × (100-90) ÷ 100 ÷ 50) ≈ 8 origin workers."
    },
    {
      q: "A standby has all logs but replay takes too long. What needs improvement?",
      options: ["Recovery point alone", "Recovery time", "Cache-key selection"],
      answer: 1,
      explain: "Pending logs can be intact while time to service exceeds the objective."
    },
    {
      q: "Unapplied orders = 2160 · Replay orders/s = 60. Find seconds of replay (round to two decimals if needed).",
      options: ["45", "36", "27"],
      answer: 1,
      explain: "Divide the first input by the second. 2160 ÷ 60 ≈ 36 seconds of replay."
    },
    {
      q: "A company owns servers that are idle most of the time. Which cloud benefit addresses this most directly?",
      options: ["Pooling and pay-as-you-go pricing", "Encryption at rest", "DNS caching"],
      answer: 0,
      explain: "Renting pooled capacity means paying for what you use instead of idle hardware."
    },
    {
      q: "Which is the Azure term closest to an AWS account?",
      options: ["Subscription", "Region", "Blob"],
      answer: 0,
      explain: "An Azure subscription is the main billing and resource boundary."
    },
    {
      q: "About how many minutes per 30-day month does a 99.99% target allow?",
      options: ["4.3", "43", "432"],
      answer: 0,
      explain: "0.01% of 43,200 minutes ≈ 4.3 minutes."
    },
    {
      q: "Peak load needs 10 workers spread across 2 zones. To survive losing one zone, how many must run?",
      options: ["10", "15", "20"],
      answer: 2,
      explain: "Each zone must be able to hold all 10 alone."
    },
    {
      q: "Which pricing model suits a fault-tolerant, checkpointed batch job?",
      options: ["Spot", "A 3-year commitment", "Dedicated hosts"],
      answer: 0,
      explain: "Spot is cheapest for interruptible work."
    },
    {
      q: "In Kubernetes, what gives a changing set of Pods one stable address?",
      options: ["A Service", "A node", "An image"],
      answer: 0,
      explain: "Services route to matching healthy Pods."
    },
    {
      q: "What happens during a serverless cold start?",
      options: [
        "A new execution environment starts and runs initialization code",
        "The database restarts",
        "DNS is cleared"
      ],
      answer: 0,
      explain: "Cold starts add setup time when no warm environment is free."
    },
    {
      q: "How many raw addresses does a /24 contain?",
      options: ["24", "256", "1,024"],
      answer: 1,
      explain: "2^(32−24) = 256."
    },
    {
      q: "Ten VPCs need to talk to each other. Why prefer a transit hub over a full mesh?",
      options: [
        "A mesh needs 45 links; a hub needs 10 attachments",
        "Hubs are always free",
        "Peering is deprecated"
      ],
      answer: 0,
      explain: "Mesh links grow quadratically."
    },
    {
      q: "Which load balancer can route requests by URL path?",
      options: ["Layer 7", "Layer 4", "DNS only"],
      answer: 0,
      explain: "Only HTTP-aware balancers see paths."
    },
    {
      q: "Which interface fits storing millions of photos accessed by key over HTTP?",
      options: ["Object storage", "Block storage", "A shared file system"],
      answer: 0,
      explain: "Object storage is built for blobs by key."
    },
    {
      q: "A user books a seat and immediately sees “no booking”. What is the likely cause?",
      options: ["Reading from a lagging replica", "Too much cache", "A slow CDN"],
      answer: 0,
      explain: "Read your own writes from the primary."
    },
    {
      q: "Which partition key best avoids hot partitions for a busy orders table?",
      options: ["Order ID", "Order date", "Country"],
      answer: 0,
      explain: "High-cardinality keys spread evenly."
    },
    {
      q: "At 5,000 reads/s and 98% cache hits, how many reads reach the database?",
      options: ["100", "980", "4,900"],
      answer: 0,
      explain: "2% of 5,000 = 100."
    },
    {
      q: "Which grants a VM cloud access without stored keys?",
      options: ["An attached role or managed identity", "An access key in the image", "A shared password"],
      answer: 0,
      explain: "Attached identities supply rotating tokens."
    },
    {
      q: "Which DR strategy keeps a scaled-down copy running to take over quickly?",
      options: ["Warm standby", "Backup and restore", "Cold archive"],
      answer: 0,
      explain: "Warm standby balances cost and RTO."
    },
    {
      q: "An API key was pushed to a public repo. First action?",
      options: ["Rotate it", "Rename the repo", "Wait and see"],
      answer: 0,
      explain: "Treat it as leaked."
    },
    {
      q: "A service is slow because it waits on a database, but CPU is low. What should autoscaling track?",
      options: ["Requests per target or latency", "CPU", "Disk size"],
      answer: 0,
      explain: "Scale on what users feel."
    },
    {
      q: "Why must queue consumers be idempotent?",
      options: [
        "At-least-once delivery can repeat messages",
        "Queues lose all messages",
        "It speeds up DNS"
      ],
      answer: 0,
      explain: "Duplicates happen."
    },
    {
      q: "100 events/s fan out to 4 subscribers. Deliveries per second?",
      options: ["25", "104", "400"],
      answer: 2,
      explain: "100 × 4."
    },
    {
      q: "An IaC plan shows a database will be replaced. What does that mean?",
      options: ["It will be deleted and recreated", "It will be renamed in place", "Nothing changes"],
      answer: 0,
      explain: "Replacement can lose data."
    },
    {
      q: "Which release strategy keeps the old environment running for instant rollback?",
      options: ["Blue-green", "Big bang", "Recreate"],
      answer: 0,
      explain: "Blue stays warm while green takes traffic."
    },
    {
      q: "Why build one artifact and promote it?",
      options: ["Production runs exactly what was tested", "It uses more storage", "It avoids tests"],
      answer: 0,
      explain: "Build once, deploy many."
    },
    {
      q: "Which signal best shows which downstream call made one request slow?",
      options: ["A trace", "A CPU metric", "A billing report"],
      answer: 0,
      explain: "Traces break time down by span."
    },
    {
      q: "The SLO allows 2 failures per thousand and you see 20. Burn rate?",
      options: ["10", "18", "40"],
      answer: 0,
      explain: "20 ÷ 2 = 10."
    },
    {
      q: "What is the first priority in an incident?",
      options: ["Mitigate user impact", "Assign blame", "Upgrade every library"],
      answer: 0,
      explain: "Stop the bleeding, then investigate."
    },
    {
      q: "Which costs are usually free on major clouds?",
      options: ["Data ingress", "Internet egress", "Inter-region replication"],
      answer: 0,
      explain: "Incoming data is generally not charged."
    },
    {
      q: "What makes cost data actionable for teams?",
      options: ["Tags that assign every resource an owner", "A larger invoice", "More regions"],
      answer: 0,
      explain: "Ownership enables showback and action."
    },
    {
      q: "A commitment should usually cover…",
      options: ["The steady baseline", "The highest peak", "Nothing"],
      answer: 0,
      explain: "Unused commitment is wasted money."
    },
    {
      q: "Moving a self-managed database to a managed database service is which migration strategy?",
      options: ["Replatform", "Retire", "Rehost"],
      answer: 0,
      explain: "A small change to a managed component."
    },
    {
      q: "Why are odd numbers of voters common?",
      options: [
        "An extra even voter does not add failure tolerance",
        "Even numbers are illegal",
        "Odd numbers are faster to type"
      ],
      answer: 0,
      explain: "3 and 4 both tolerate one failure."
    },
    {
      q: "What is the strongest reason for multi-cloud among these?",
      options: [
        "A concrete business driver such as an acquisition",
        "Fashion",
        "To double every pipeline"
      ],
      answer: 0,
      explain: "Have a clear reason."
    },
    {
      q: "Which is a Well-Architected pillar about environmental impact?",
      options: ["Sustainability", "Gravity", "Velocity"],
      answer: 0,
      explain: "Sustainability focuses on efficiency and footprint."
    },
    {
      q: "Who is responsible for a storage bucket accidentally made public?",
      options: ["The customer", "The provider", "The CDN"],
      answer: 0,
      explain: "Configuration is the customer’s side of shared responsibility."
    },
    {
      q: "What does a WAF primarily protect against?",
      options: ["Web attacks such as injection", "Disk failure", "High bills"],
      answer: 0,
      explain: "It filters HTTP requests."
    },
    {
      q: "Which framework applies to storing card numbers?",
      options: ["PCI DSS", "HIPAA", "GDPR only"],
      answer: 0,
      explain: "PCI DSS covers cardholder data."
    },
    {
      q: "A compromised instance is found. What comes before terminating it?",
      options: ["Isolating it and snapshotting its disks", "Rebooting it", "Nothing"],
      answer: 0,
      explain: "Preserve evidence first."
    },
    {
      q: "What does zero trust replace?",
      options: ["Trust based on network location", "Encryption", "Logging"],
      answer: 0,
      explain: "Every request is verified."
    },
    {
      q: "What should exist before the first workload is migrated?",
      options: ["A landing zone", "A finished postmortem", "A second CDN"],
      answer: 0,
      explain: "The foundation comes first."
    },
    {
      q: "In a regional failover, what prevents two writers?",
      options: ["Fencing the old writer before promotion", "A larger cache", "Longer TTLs"],
      answer: 0,
      explain: "Fencing avoids split-brain."
    },
    {
      q: "In a design interview, what comes before drawing the architecture?",
      options: ["Clarifying requirements and estimating scale", "Choosing colors", "Writing code"],
      answer: 0,
      explain: "Scope and numbers first."
    },
    {
      q: "A private VM cannot reach the internet. Which is a likely cause?",
      options: ["No route to a NAT gateway", "Too much free disk", "Low CPU"],
      answer: 0,
      explain: "Check routes, NAT, rules and DNS."
    },
    {
      q: "About how many requests per second is 8.64 million requests per day?",
      options: ["100", "1,000", "10"],
      answer: 0,
      explain: "8,640,000 ÷ 86,400 = 100."
    }
  ]
};
