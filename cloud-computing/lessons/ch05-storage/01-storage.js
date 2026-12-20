// Cloud Computing · Chapter 5 · Objects, blocks and shared files
window.LESSONS.push({
  id: "storage",
  title: "Objects, blocks and shared files",
  summary: "Pick a storage interface and account for retained versions.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Object storage retrieves a blob by key through an API. A block volume exposes addressable chunks that an operating system can format as a disk. A shared file service offers paths and directories to multiple clients. Match the interface to the application before comparing price.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A camera writes immutable clips as objects. An editor mounts a shared project directory. A database may depend on low-latency block writes. If the clip collection is 50 GB and three complete versions remain, billable logical content is 150 GB under full copying.</p><p><strong>GB retained</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Object storage spreads each object across many disks and, usually, several zones. AWS designs S3 Standard for 99.999999999% (eleven nines) <b>durability</b>, meaning lost objects should be astronomically rare. Durability (not losing data) is different from <b>availability</b> (being able to read it right now).</p><p>Objects are written whole and replaced whole; you cannot change byte 500 in place. A bucket is a flat namespace; the slashes in <code>photos/2026/cat.jpg</code> only look like folders. Since late 2020, S3 gives strong read-after-write consistency, and Azure Blob Storage and Google Cloud Storage are also strongly consistent for object reads after writes.</p><p>Block volumes are network-attached disks: the VM sees a raw device, the provider replicates its blocks within a zone. Performance is sold as IOPS (operations per second) and throughput (MB/s). File services speak NFS or SMB so many machines can share one directory tree with file locking.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Identify access patterns</li><li>Choose a storage interface</li><li>Configure retention</li><li>Test retrieval of an older version</li></ol><p>Lifecycle rules move or expire older versions. Retrieval costs and restore delays can offset cheaper archival storage.</p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>The three storage interfaces on each provider.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Object</td><td>Amazon S3</td><td>Azure Blob Storage</td><td>Cloud Storage</td></tr><tr><td>Block</td><td>Amazon EBS</td><td>Azure Managed Disks</td><td>Persistent Disk, Hyperdisk</td></tr><tr><td>Shared file (NFS/SMB)</td><td>Amazon EFS, FSx</td><td>Azure Files, Azure NetApp Files</td><td>Filestore, NetApp Volumes</td></tr><tr><td>Versioning and object lock</td><td>S3 Versioning, Object Lock</td><td>Blob versioning, immutable storage</td><td>Object Versioning, Bucket Lock</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Making a bucket public to share one file.</b> Use time-limited signed URLs instead; public buckets are a top cause of leaks.</li><li><b>Running a database on object storage.</b> Objects cannot be updated in place. Databases need block storage or a managed database.</li><li><b>Confusing durability with backup.</b> Eleven nines protects against disk failure, not against you deleting the bucket. Enable versioning and backups.</li><li><b>Listing millions of objects to find one.</b> Design keys so you can fetch directly, or keep an index in a database.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Block public access at the account level and grant access by identity or signed URL.</li><li>Turn on versioning for important buckets and lifecycle rules to expire old versions.</li><li>Choose block volumes by IOPS and throughput needs, and snapshot them on a schedule.</li></ol>`
    }
  ],
  recap: [
    "A shared filesystem exposes path operations to clients.",
    "Large immutable blobs fit object APIs.",
    "Multiply the two inputs to estimate GB retained.",
    "Durability (not losing data) is different from availability and from having backups."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "storage-math",
      title: "Calculate GB retained",
      instructions: `<p>Data per version (GB) = 40 · Full versions = 3. Find GB retained (round to two decimals if needed).</p>`,
      unit: "GB retained",
      answer: 120,
      range: [119.996, 120.004],
      steps: "Multiply the two inputs. 40 × 3 ≈ 120 GB retained.",
      hint: "Multiply the two inputs."
    },
    {
      kind: "scenario",
      type: "order",
      id: "storage-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Objects, blocks and shared files. Put the earliest action first.</p>`,
      items: [
        "Identify access patterns",
        "Choose a storage interface",
        "Configure retention",
        "Test retrieval of an older version"
      ],
      hint: "Begin with this step — Identify access patterns.",
      explain: "Lifecycle rules move or expire older versions. Retrieval costs and restore delays can offset cheaper archival storage."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "storage-share",
      title: "Share a private file",
      instructions: `<p>A teacher must share one private video with a parent for 24 hours. What is the safest way?</p>`,
      options: [
        {
          text: "Make the bucket public for a day",
          why: "Every object in the bucket becomes readable to anyone."
        },
        {
          text: "Create a signed URL that expires in 24 hours",
          why: "Correct. Access to one object, for a limited time."
        },
        {
          text: "Email the storage account keys",
          why: "Keys grant full access and never expire on their own."
        }
      ],
      answer: 1,
      hint: "Grant the smallest access for the shortest time."
    }
  ],
  quiz: [
    {
      q: "Which interface offers a mounted directory to several editors?",
      options: ["A single object key", "A DNS record", "Shared file service"],
      answer: 2,
      explain: "A shared filesystem exposes path operations to clients."
    },
    {
      q: "Data per version (GB) = 67 · Full versions = 3. Find GB retained (round to two decimals if needed).",
      options: ["249", "153", "201"],
      answer: 2,
      explain: "Multiply the two inputs. 67 × 3 ≈ 201 GB retained."
    },
    {
      q: "Which workload naturally uses an object key?",
      options: ["Updating a mounted disk sector", "Downloading a complete video", "Locking a directory"],
      answer: 1,
      explain: "Large immutable blobs fit object APIs."
    },
    {
      q: "In the lesson checklist, what follows “Choose a storage interface”?",
      options: ["Configure retention", "Identify access patterns", "Test retrieval of an older version"],
      answer: 0,
      explain: "Identify access patterns → Choose a storage interface → Configure retention → Test retrieval of an older version."
    },
    {
      q: "A program expects a raw disk to format. What fits?",
      options: ["A block volume", "An object prefix", "An HTTP cache"],
      answer: 0,
      explain: "A volume exposes block operations below filesystem semantics."
    },
    {
      q: "What does eleven nines of durability protect against?",
      options: ["Accidental deletion by you", "Losing data to hardware failure", "Slow reads"],
      answer: 1,
      explain: "Durability is about not losing bytes to failures, not about your own mistakes."
    },
    {
      q: "Can you update byte 500 of an object in place?",
      options: ["Yes, always", "No, you rewrite the object", "Only on weekends"],
      answer: 1,
      explain: "Objects are immutable units."
    },
    {
      q: "Which storage type does a VM see as a raw disk?",
      options: ["Block", "Object", "CDN"],
      answer: 0,
      explain: "Block volumes appear as devices to format."
    }
  ],
  project: {
    id: "storage-project",
    title: "A documentary archive",
    kind: "decision",
    instructions: `<p>Keep four full versions of a 30 GB collection and provide a workspace for simultaneous editing.</p>`,
    prompts: [
      {
        label: "What would you do, and why?",
        rows: 4
      },
      {
        label: "How would you test the decision and handle a failure?",
        rows: 3
      }
    ],
    checklist: [
      "My proposal answers every part of the brief.",
      "I explained my assumptions and showed any arithmetic.",
      "I included a verification step and a failure response."
    ],
    model: `<p>Budget 120 GB for versioned objects. Give editors shared file access separately. Restore a previous clip before setting an expiration policy.</p>`,
    hint: "Lifecycle rules move or expire older versions. Retrieval costs and restore delays can offset cheaper archival storage.",
    stretch: [
      "Set versions to one and then four. Assume all bytes change, with no compression or deduplication."
    ]
  }
});
