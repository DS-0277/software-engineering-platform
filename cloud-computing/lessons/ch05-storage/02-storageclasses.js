// Cloud Computing · Chapter 5 · Storage classes and lifecycle rules
window.LESSONS.push({
  id: "storageclasses",
  title: "Storage classes and lifecycle rules",
  summary: "Match how often data is read to a storage class, and let lifecycle rules move and expire data automatically.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A school stores 50 TB of lesson videos. New videos are watched constantly for a month, rarely after a year, and old exam recordings must be kept for seven years but almost never opened. Keeping everything in the fastest, most expensive class wastes money every month.</p><p>Object stores offer <b>storage classes</b>: cheaper per GB the less often you read, but with retrieval fees, minimum storage periods and sometimes hours of restore time.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Monthly storage cost is GB stored × price per GB-month. With an illustrative 2 cents per GB-month for a hot class, 5,000 GB costs $100 a month. An archive class at around 0.1 cents would cost about $5, but each restore would add retrieval charges and delay.</p><p>A <b>lifecycle rule</b> says, for example: move objects to an infrequent-access class after 30 days, to archive after 365 days, and delete after 7 years. The provider applies it automatically.</p><p><strong>Monthly storage ($)</strong> · Multiply the inputs and divide by 100.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Cheaper classes trade storage price for access price. Infrequent-access classes keep millisecond reads but charge per GB retrieved and have a minimum storage duration (often 30 days); deleting early still bills the minimum. Archive classes may store data on denser, slower media and need a <b>restore</b> step that takes minutes to hours before you can read the object.</p><p>Intelligent tiering (S3 Intelligent-Tiering, Google Cloud Storage Autoclass, Azure Blob lifecycle with last-access tracking) watches each object’s access and moves it automatically, for a small monitoring fee per object. It is useful when access patterns are unknown.</p><p>Many tiny objects are a trap: per-object fees and minimum object sizes (for example 128 KB billing minimums in some infrequent classes) can make a cheap class expensive. Bundle small files before archiving.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Measure how often each kind of data is read</li><li>Map each access pattern to a storage class</li><li>Write lifecycle rules for transitions and expiry</li><li>Test restoring an archived object and time it</li></ol><p>Check legal retention first. Some records must be kept for a fixed period and protected from deletion with object lock (write once, read many), even by administrators.</p><p>Further reading online · <a href="https://aws.amazon.com/s3/storage-classes/" target="_blank" rel="noopener">Amazon S3 · Storage classes</a> · <a href="https://cloud.google.com/storage/docs/storage-classes" target="_blank" rel="noopener">Google Cloud Storage · Storage classes</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Storage classes from hot to cold.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Hot (frequent)</td><td>S3 Standard</td><td>Hot tier</td><td>Standard</td></tr><tr><td>Infrequent</td><td>S3 Standard-IA, One Zone-IA</td><td>Cool tier</td><td>Nearline (30-day minimum)</td></tr><tr><td>Rare</td><td>S3 Glacier Instant Retrieval</td><td>Cold tier</td><td>Coldline (90-day minimum)</td></tr><tr><td>Archive</td><td>S3 Glacier Flexible Retrieval, Deep Archive</td><td>Archive tier (rehydrate before reading)</td><td>Archive (365-day minimum)</td></tr><tr><td>Automatic</td><td>S3 Intelligent-Tiering</td><td>Lifecycle rules with last-access time</td><td>Autoclass</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Archiving data that is read often.</b> Retrieval fees and delays outweigh the storage saving.</li><li><b>Ignoring minimum storage durations.</b> Deleting 10 days after moving to a 90-day class still bills 90 days.</li><li><b>Archiving millions of tiny files.</b> Per-object fees dominate. Bundle them first.</li><li><b>Never testing a restore.</b> Archive restores can take hours. Know the time before an emergency.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write lifecycle rules on day one for every bucket with growing data.</li><li>Use intelligent tiering when access patterns are unknown.</li><li>Protect legal records with object lock and retention policies.</li><li>Review the bill split by storage class quarterly.</li></ol>`
    }
  ],
  recap: [
    "Storage classes trade cheaper storage for higher access cost and delay.",
    "Lifecycle rules move and delete objects automatically by age.",
    "Minimum durations and per-object fees can surprise you.",
    "Archive restores can take hours; test them."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "storageclasses-math",
      title: "Price a month of storage",
      instructions: `<p>5,000 GB sits in a class priced at 2 cents per GB-month. What is the monthly cost in dollars?</p>`,
      unit: "$",
      answer: 100,
      range: [99.99, 100.01],
      steps: "5,000 × 2 ÷ 100 = $100.",
      hint: "Multiply GB by cents, then divide by 100."
    },
    {
      kind: "scenario",
      type: "order",
      id: "storageclasses-order",
      title: "Plan a lifecycle",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Measure how often each kind of data is read",
        "Map each access pattern to a storage class",
        "Write lifecycle rules for transitions and expiry",
        "Test restoring an archived object and time it"
      ],
      hint: "Measure access first.",
      explain: "Measure → map → automate → test restore."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "storageclasses-sort",
      title: "Pick a class",
      instructions: "<p>Sort each dataset to a class.</p>",
      buckets: ["Hot", "Infrequent", "Archive"],
      items: [
        {
          text: "This week’s lesson videos",
          bucket: "Hot",
          why: "Watched constantly."
        },
        {
          text: "Last year’s lessons, opened a few times a month",
          bucket: "Infrequent",
          why: "Occasional access with fast reads."
        },
        {
          text: "Seven-year-old exam recordings kept for law",
          bucket: "Archive",
          why: "Almost never read."
        },
        {
          text: "Website images",
          bucket: "Hot",
          why: "Read on every page view."
        }
      ],
      hint: "How often is it read?"
    }
  ],
  quiz: [
    {
      q: "What do cheaper storage classes usually add?",
      options: ["Retrieval fees and minimum durations", "Faster reads", "Free deletes"],
      answer: 0,
      explain: "Lower storage prices come with access costs."
    },
    {
      q: "What does a lifecycle rule do?",
      options: ["Automatically moves or deletes objects by age", "Encrypts traffic", "Creates VMs"],
      answer: 0,
      explain: "It automates transitions and expiry."
    },
    {
      q: "Why bundle tiny files before archiving?",
      options: [
        "Per-object fees and minimum sizes add up",
        "Archives reject small files",
        "It is faster to type"
      ],
      answer: 0,
      explain: "Many tiny objects cost more than expected."
    },
    {
      q: "When is intelligent tiering most useful?",
      options: ["When access patterns are unknown", "Never", "Only for databases"],
      answer: 0,
      explain: "It moves objects based on observed access."
    },
    {
      q: "What must you do before reading an object in an archive class?",
      options: ["Often restore or rehydrate it, which can take hours", "Nothing", "Delete it"],
      answer: 0,
      explain: "Archive tiers are offline-like."
    },
    {
      q: "Which protects records from deletion for a fixed period?",
      options: ["Object lock / retention policy", "A CDN", "A NAT gateway"],
      answer: 0,
      explain: "WORM retention blocks deletes."
    },
    {
      q: "Deleting an object 10 days after moving it to a 90-day class bills…",
      options: ["10 days", "90 days", "Nothing"],
      answer: 1,
      explain: "The minimum duration applies."
    }
  ],
  project: {
    id: "storageclasses-project",
    title: "Tame a video archive",
    kind: "decision",
    instructions: `<p>A media club stores 200 TB of videos. 5% are watched weekly, 20% a few times a year, and the rest never, but must be kept 10 years. Design storage classes and lifecycle rules.</p>`,
    prompts: [
      {
        label: "What classes and rules would you set, and why?",
        rows: 4
      },
      {
        label: "How would you check savings and restore times?",
        rows: 3
      }
    ],
    checklist: [
      "I matched classes to access frequency.",
      "I covered retention and deletion.",
      "I tested restore time and tracked cost."
    ],
    model: `<p>Keep new uploads in the hot class for 30 days, then move to infrequent access; move objects not read for a year to archive; protect them with a 10-year retention policy and expire them after 10 years. Bundle small clips first. Compare the bill by storage class each month and run a quarterly restore drill, timing how long an archived video takes to become playable.</p>`,
    hint: "Three access groups, three classes.",
    stretch: [
      "How would you handle a sudden request to show a 9-year-old video at an event tomorrow?"
    ]
  }
});
