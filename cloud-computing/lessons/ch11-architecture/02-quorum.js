// Cloud Computing · Chapter 11 · Replication, quorums and partitions
window.LESSONS.push({
  id: "quorum",
  title: "Replication, quorums and partitions",
  summary: "Explore when a majority can still accept writes.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A distributed system can lose communication between groups of replicas. In a majority-based consensus system a leader needs acknowledgments from a majority, including itself, to commit under the simplified stable-membership model. Two majorities must overlap.</p>`
    },
    {
      heading: "How it works",
      html: `<p>For N voters a majority is floor(N ÷ 2) + 1. Five voters need three. If two are offline the margin is zero, just enough. A negative margin means the remaining group cannot form a majority. The model assumes all remaining voters can communicate.</p><p><strong>Votes above majority</strong> · Subtract unavailable votes and the majority threshold from all votes.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Count configured voters</li><li>Compute the majority threshold</li><li>Count reachable voters in the leader group</li><li>Compare reachable votes with the threshold</li></ol><p>Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads.</p>`
    }
  ],
  recap: [
    "Two subsets larger than half cannot be disjoint.",
    "Three votes meet the threshold. Two do not.",
    "Subtract unavailable votes and the majority threshold from all votes to estimate votes above majority."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "quorum-math",
      title: "Calculate votes above majority",
      instructions: `<p>Voting replicas = 7 · Unavailable voters = 2. Find votes above majority (round to two decimals if needed).</p>`,
      unit: "votes above majority",
      answer: 1,
      range: [0.996, 1.004],
      steps: "Subtract unavailable votes and the majority threshold from all votes. 7-2-floor(7 ÷ 2)-1 ≈ 1 votes above majority.",
      hint: "Subtract unavailable votes and the majority threshold from all votes."
    },
    {
      kind: "scenario",
      type: "order",
      id: "quorum-order",
      title: "Sequence the work",
      instructions: `<p>Reconstruct the operational checklist for Replication, quorums and partitions. Put the earliest action first.</p>`,
      items: [
        "Count configured voters",
        "Compute the majority threshold",
        "Count reachable voters in the leader group",
        "Compare reachable votes with the threshold"
      ],
      hint: "Begin with this step — Count configured voters.",
      explain: "Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads."
    }
  ],
  quiz: [
    {
      q: "What property do two strict majorities share?",
      options: ["Every voter", "At least one voter", "No members"],
      answer: 1,
      explain: "Two subsets larger than half cannot be disjoint."
    },
    {
      q: "Voting replicas = 7 · Unavailable voters = 3. Find votes above majority (round to two decimals if needed).",
      options: ["0", "1", "-1"],
      answer: 0,
      explain: "Subtract unavailable votes and the majority threshold from all votes. 7-3-floor(7 ÷ 2)-1 ≈ 0 votes above majority."
    },
    {
      q: "Which side can commit in a stable five-voter split of three and two with a functioning leader on the larger side?",
      options: ["The three-voter side", "Both sides", "The two-voter side"],
      answer: 0,
      explain: "Three votes meet the threshold. Two do not."
    },
    {
      q: "In the lesson checklist, what follows “Compute the majority threshold”?",
      options: [
        "Count configured voters",
        "Count reachable voters in the leader group",
        "Compare reachable votes with the threshold"
      ],
      answer: 1,
      explain: "Count configured voters → Compute the majority threshold → Count reachable voters in the leader group → Compare reachable votes with the threshold."
    },
    {
      q: "Why might moving from three voters to four leave fault tolerance unchanged?",
      options: [
        "Majority increases from two to three",
        "Every voter becomes optional",
        "Four voters need only two votes"
      ],
      answer: 0,
      explain: "Both groups can lose one voter while retaining a majority."
    }
  ],
  project: {
    id: "quorum-project",
    title: "Place five voters",
    kind: "decision",
    instructions: `<p>Place five voters across three zones to survive any one zone loss. Explain why 3, 1, 1 is risky.</p>`,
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
    model: `<p>Use 2, 2, 1 so the largest loss leaves three connected voters. Losing the group of three in 3, 1, 1 leaves two, below majority. Test leader replacement during the drill.</p>`,
    hint: "Quorum arithmetic alone does not implement consensus. Leader election, log ordering and membership rules matter. Asynchronous followers can serve older reads.",
    stretch: [
      "Start with five voters. Remove two and then three. Compare three voters with four when one voter fails."
    ]
  }
});
