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
  },
  {
    id: 'planning',
    title: 'Planning and checking',
    summary: 'When a plan helps, how it survives a surprise, and why "are you sure?" isn\'t a check.',
    lessons: ['need-a-plan', 'todo-tool', 'splitting-a-job', 'plan-meets-reality', 'checking-own-work', 'several-ways', 'finish-line']
  },
  {
    id: 'memory',
    title: 'Memory',
    summary: 'What an agent should still know next month, who decides that, and how it learns to forget.',
    lessons: ['worth-remembering', 'writing-memory', 'finding-memory', 'facts-change', 'forgetting', 'learning-from-runs', 'testing-memory']
  },
  {
    id: 'knowledge',
    title: 'Finding knowledge',
    summary: 'Letting the agent search for itself, search again, show where it\'s from, and admit when it doesn\'t know.',
    lessons: ['search-tool', 'search-again', 'right-source', 'show-source', 'enough-or-not']
  },
  {
    id: 'long-work',
    title: 'Work that lasts for days',
    summary: 'Saving after each step, starting again after a crash, ordering only once, and waiting for a parcel until Thursday.',
    lessons: ['run-is-a-record', 'save-points', 'never-twice', 'waiting', 'waking-up', 'durable-engines', 'fresh-run']
  },
  {
    id: 'people',
    title: 'People in charge',
    summary: 'Who decides what, how a "yes" stays worth something, and how an agent earns more freedom.',
    lessons: ['who-decides', 'real-approvals', 'good-question', 'handing-over', 'undo', 'earning-freedom']
  },
  {
    id: 'permissions',
    title: 'Identity and permissions',
    summary: 'For whom the agent acts, what it can get at, and why the lock belongs in the code.',
    lessons: ['acting-for', 'least-access', 'rules-in-code', 'hidden-keys', 'customers-apart', 'audit-trail']
  },
  {
    id: 'sandboxes',
    title: 'Sandboxes and running code',
    summary: 'Why agents write programs, and in what kind of room those are allowed to run.',
    lessons: ['why-code', 'three-rooms', 'files-in-out', 'network-rules', 'choosing-sandbox']
  },
  {
    id: 'attacks',
    title: 'Attacks and defences',
    summary: 'Orders in emails, poisoned memories, quiet leaks, and designs that hold even when the model falls for them.',
    lessons: ['danger-map', 'hidden-orders', 'designs-that-hold', 'poisoned-memory', 'poisoned-tools', 'quiet-leaks', 'chain-reactions', 'attack-yourself']
  },
  {
    id: 'testing',
    title: 'Testing agents',
    summary: 'From the first twenty tasks to a check before every release.',
    lessons: ['plain-parts', 'tasks-trials-graders', 'first-twenty', 'judge-the-result', 'once-or-always', 'pretend-customer', 'model-as-judge', 'clean-world', 'before-release']
  },
  {
    id: 'faults',
    title: 'Finding and fixing faults',
    summary: 'From a red number to its cause, and to a test that keeps watch.',
    lessons: ['read-failures', 'sort-causes', 'one-change', 'replay', 'new-model', 'complaint-to-test']
  },
  {
    id: 'teams',
    title: 'Teams of agents',
    summary: 'When several agents help, and what goes wrong between them.',
    lessons: ['one-first', 'lead-and-helpers', 'briefs-and-reports', 'passing-on', 'shared-board', 'maker-checker', 'between-agents', 'team-bill']
  },
  {
    id: 'other-firms',
    title: 'Agents in other companies',
    summary: 'How agents from different firms find each other, work together, and pay.',
    lessons: ['a2a-basics', 'finding-an-agent', 'job-between-firms', 'agents-that-pay', 'trust-at-the-border']
  },
  {
    id: 'research',
    title: 'A research agent',
    summary: 'From a question to a report in which every sentence has a source.',
    lessons: ['question-to-plan', 'wide-then-deep', 'weighing-sources', 'report-with-proof', 'testing-research']
  },
  {
    id: 'browser',
    title: 'Browser and computer agents',
    summary: 'Seeing a page, clicking, checking, and knowing when to stop.',
    lessons: ['seeing-a-page', 'click-type-check', 'changing-pages', 'signing-in-limits', 'getting-unstuck', 'is-there-an-api']
  },
  {
    id: 'voice',
    title: 'Voice agents',
    summary: 'An agent on the phone: hearing, speaking, and doing things at the same time.',
    lessons: ['two-pipelines', 'taking-turns', 'working-while-talking', 'names-and-numbers', 'to-a-person', 'testing-calls']
  },
  {
    id: 'paperwork',
    title: 'Data and paperwork agents',
    summary: 'Questions to a database, invoices, and a Monday report that only says what matters.',
    lessons: ['question-to-query', 'numbers-you-can-check', 'reading-invoices', 'matching', 'monday-report']
  },
  {
    id: 'coding-agent',
    title: 'A tiny coding agent',
    summary: 'Reading, changing, testing: what makes a coding agent, in a hundred lines.',
    lessons: ['list-read-search', 'changing-a-file', 'run-the-checks', 'coding-limits', 'beside-the-real-ones']
  },
  {
    id: 'frameworks',
    title: 'Frameworks and platforms',
    summary: 'The same Pip in eight frameworks, next to yours.',
    lessons: ['what-a-framework-gives', 'claude-agent-sdk', 'openai-agents-sdk', 'langgraph', 'google-adk', 'microsoft-agent-framework', 'lighter-choices', 'hosted-agents', 'choosing']
  },
  {
    id: 'interface',
    title: 'The screen around the agent',
    summary: 'What people see, while it works and afterwards.',
    lessons: ['more-than-chat', 'showing-progress', 'live-updates', 'checkable-results', 'bad-moments', 'where-it-lives']
  },
  {
    id: 'operations',
    title: 'Running it every day',
    summary: 'From "it works on my computer" to Monday morning, nine o\'clock.',
    lessons: ['live-parts', 'many-at-once', 'seeing-every-step', 'cost-per-job', 'quicker', 'careful-launch', 'what-to-watch', 'a-bad-day']
  },
  {
    id: 'trust',
    title: 'Rules, trust and value',
    summary: 'Saying what it is, handling data with care, standing by mistakes, and whether it\'s worth it.',
    lessons: ['say-its-ai', 'which-rules', 'personal-data', 'who-answers', 'worth-it']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five projects that bring everything together: Pip complete, a rescue, a defence, a team, and an agent of your own.',
    lessons: ['pip-complete', 'rescue-an-agent', 'hold-the-door', 'small-team', 'your-own-agent']
  },
  {
    id: 'interview',
    title: 'Interview and final exam',
    summary: 'Questions about agents, a design at the whiteboard, a portfolio with honest numbers, and 100 questions to finish with.',
    lessons: ['agent-questions', 'agent-on-a-whiteboard', 'showing-an-agent', 'agents-final-exam']
  }
];
