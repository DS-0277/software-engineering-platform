/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'what-it-is',
    title: 'What an agent product is',
    summary: 'Software that takes its own steps: what changes, when it pays, what the evidence says, and the workshop where you\'ll build one.',
    lessons: ['answering-to-acting', 'agent-or-workflow', 'agents-today', 'the-evidence', 'spoke-and-bell', 'agent-card']
  },
  {
    id: 'the-model-inside',
    title: 'The model inside',
    summary: 'What an agent needs from its model, what one request contains, when thinking pays, and how to stay free to change your mind.',
    lessons: ['what-an-agent-needs', 'one-request', 'thinking-effort', 'big-and-small', 'who-keeps-it', 'changing-provider']
  },
  {
    id: 'first-agent',
    title: 'Your first agent from scratch',
    summary: 'A loop, two tools, a stop sign, errors, events, a record: everything a harness does, in code you wrote yourself.',
    lessons: ['the-loop', 'second-tool', 'when-to-stop', 'when-a-call-fails', 'events', 'reading-a-run', 'the-harness']
  },
  {
    id: 'good-tools',
    title: 'Tools agents use well',
    summary: 'The same model gets twice as much done with better tools. How to cut, name, describe and test them.',
    lessons: ['tools-for-tasks', 'fewer-tools', 'result-size', 'helpful-errors', 'hundreds-of-tools', 'parallel-tools', 'tools-from-code', 'testing-tools']
  },
  {
    id: 'mcp-servers',
    title: 'Building MCP servers',
    summary: 'Offer your tools once, for every agent: your own, a colleague\'s, and the ones that don\'t exist yet.',
    lessons: ['when-a-server', 'first-server', 'more-than-tools', 'no-sessions', 'asking-back', 'signing-in', 'publish-a-server']
  },
  {
    id: 'instructions',
    title: 'Instructions and skills',
    summary: 'What an agent should always know, what it only needs now and then, and how to change either without breaking things.',
    lessons: ['writing-instructions', 'strict-or-vague', 'showing-a-run', 'skills', 'tone-and-honesty', 'changing-rules']
  },
  {
    id: 'context',
    title: 'Managing context',
    summary: 'Everything the model sees lies on one shelf. What takes up the room, what may go, and what must never get lost.',
    lessons: ['where-the-room-goes', 'keep-the-start-still', 'fetch-when-needed', 'clearing-results', 'summarising', 'files-as-a-desk', 'measuring-context']
  }
];
