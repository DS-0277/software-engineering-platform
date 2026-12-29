/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'what-it-is',
    title: 'What agentic coding is',
    summary: 'You say what you want and how you\'ll know it\'s right. The agent does the typing. This chapter shows how that works, what the evidence says, and where it goes wrong.',
    lessons: ['autocomplete-to-agents', 'one-turn', 'model-and-harness', 'what-evidence-says', 'vibe-or-engineering', 'meet-market-day']
  },
  {
    id: 'the-tools',
    title: 'The tools',
    summary: 'Claude Code, Codex, Grok Build, Copilot and the rest: where they live, what sets them apart, and how to choose one without regret. The details are from December 2026 and will age. The questions won\'t.',
    lessons: ['where-agents-live', 'claude-code', 'codex', 'grok-build', 'github-copilot', 'wider-field', 'choosing-one', 'plans-tokens-limits']
  },
  {
    id: 'first-session',
    title: 'Your first session',
    summary: 'One whole session from start to end: a safe place, a question, a small change, reading it, saying yes and no, stopping, and coming back tomorrow.',
    lessons: ['safe-place', 'ask-first', 'first-change', 'reading-a-diff', 'yes-no-always', 'stop-steer-undo', 'ending-and-returning']
  },
  {
    id: 'git-safety-net',
    title: 'Git as your safety net',
    summary: 'Agents are quick, and so are their mistakes. With Git, every mistake has a way back. Five habits that you\'ll use every day.',
    lessons: ['commit-before-asking', 'branch-per-task', 'checkpoints', 'small-commits', 'getting-it-back']
  }
];
