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
      heading: "Operational checklist",
      html: `<ol><li>Identify access patterns</li><li>Choose a storage interface</li><li>Configure retention</li><li>Test retrieval of an older version</li></ol><p>Lifecycle rules move or expire older versions. Retrieval costs and restore delays can offset cheaper archival storage.</p>`
    }
  ],
  recap: [
    "A shared filesystem exposes path operations to clients.",
    "Large immutable blobs fit object APIs.",
    "Multiply the two inputs to estimate GB retained."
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
