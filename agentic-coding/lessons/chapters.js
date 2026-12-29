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
  },
  {
    id: 'good-tasks',
    title: 'Giving a good task',
    summary: 'Most bad results begin with the wish. Say the result, point at an example, show the evidence, and choose the right model.',
    lessons: ['result-not-steps', 'right-size', 'point-at-example', 'reporting-a-bug', 'pictures-logs-links', 'let-it-ask', 'model-and-effort']
  },
  {
    id: 'context',
    title: 'Context',
    summary: 'What lies in front of the agent decides what it can do. Too little, and it guesses. Too much, and it loses the thread.',
    lessons: ['what-it-sees', 'finding-code', 'full-shelf', 'one-session', 'current-docs', 'handover', 'readable-project']
  },
  {
    id: 'project-instructions',
    title: 'Project instructions',
    summary: 'One file that every session reads first. What belongs in it, why short beats long, and how it learns from mistakes.',
    lessons: ['agents-and-claude-md', 'what-belongs', 'short-beats-long', 'folder-rules', 'agent-memory', 'rules-that-learn']
  },
  {
    id: 'plans-and-specs',
    title: 'Plans and specifications',
    summary: 'Think first, then build. When a plan pays, how to read it critically, and how one page of examples becomes tests.',
    lessons: ['plan-or-do', 'reading-a-plan', 'one-page-spec', 'examples-to-tests', 'spec-to-tasks', 'spec-tools', 'wrong-spec']
  },
  {
    id: 'checks',
    title: 'Checks the agent can run',
    summary: 'An agent that can measure its own work finds its own mistakes. How to build such checks, and how to keep them honest.',
    lessons: ['no-check-no-finished', 'tests-first', 'tests-that-test-nothing', 'types-linters-builds', 'looking-at-the-page', 'protecting-tests', 'errors-for-agents', 'one-command']
  },
  {
    id: 'reviewing',
    title: 'Reviewing agent code',
    summary: 'You sign for it. An order for reading, the faults that agents typically make, and how you stay awake.',
    lessons: ['you-sign', 'order-of-reading', 'typical-faults', 'too-much-code', 'second-agent', 'large-changes', 'approval-fatigue']
  },
  {
    id: 'trouble',
    title: 'When it goes wrong',
    summary: 'Spotting trouble early, starting again at the right moment, looking for causes instead of guessing, and learning something from it.',
    lessons: ['signs-of-trouble', 'correct-or-restart', 'debugging', 'bad-change', 'not-the-agent', 'learning-from-it']
  },
  {
    id: 'permissions',
    title: 'Permissions and safe rooms',
    summary: 'What can go wrong, which modes there are, how to write exact rules, and where bold work belongs.',
    lessons: ['what-can-go-wrong', 'permission-modes', 'allow-ask-forbid', 'requests-and-guarantees', 'sandboxes', 'containers-and-cloud', 'production-away']
  },
  {
    id: 'security',
    title: 'Security',
    summary: 'When a text gives orders, when a package lies, and when generated code has holes. How to stay curious without being gullible.',
    lessons: ['text-that-orders', 'dangerous-three', 'secrets', 'packages', 'trusting-a-repo', 'trusting-addons', 'holes-in-code']
  },
  {
    id: 'connecting',
    title: 'Connecting tools',
    summary: 'Issues, databases, designs, error reports: how an agent gets to them, what each connection costs, and when a simple command is enough.',
    lessons: ['command-line-first', 'mcp-in-use', 'what-connections-cost', 'bringing-work-in', 'lightest-connection']
  },
  {
    id: 'skills',
    title: 'Skills, commands and plugins',
    summary: 'Whatever you explain for the third time belongs in a file that the agent picks up by itself. How to write it, test it and share it.',
    lessons: ['when-a-skill', 'writing-a-skill', 'will-it-trigger', 'scripts-in-skills', 'testing-a-skill', 'plugins']
  },
  {
    id: 'hooks',
    title: 'Hooks',
    summary: 'Small programs that run at fixed moments, whether the agent thinks of it or not. For everything that has to happen without fail.',
    lessons: ['always-not-usually', 'tidy-after-each-edit', 'stop-a-dangerous-step', 'not-finished-until-green', 'when-hooks-hurt']
  },
  {
    id: 'subagents',
    title: 'Subagents',
    summary: 'Helpers with a desk of their own: when they save space and time, how to brief them, and what they cost.',
    lessons: ['a-second-desk', 'good-and-bad-uses', 'brief-a-helper', 'your-own-helper-types', 'what-helpers-cost']
  },
  {
    id: 'several-agents',
    title: 'Several agents at once',
    summary: 'What can run side by side, how each gets a place of its own, how the results come together, and why you\'ll be the narrow place.',
    lessons: ['side-by-side', 'worktrees', 'cloud-agents', 'bringing-it-together', 'teams-and-swarms', 'you-are-the-bottleneck']
  },
  {
    id: 'long-runs',
    title: 'Long runs and automation',
    summary: 'Agents that work for hours, in scripts, in the pipeline and at night: with goals, notes and limits, so that the morning brings a good surprise.',
    lessons: ['towards-a-goal', 'notes-for-long-work', 'limits-for-runs', 'agents-in-scripts', 'agents-in-the-pipeline', 'on-a-schedule', 'morning-review']
  },
  {
    id: 'existing-code',
    title: 'Code that already exists',
    summary: 'Most projects are older than you are in them. Reading maps, securing before changing, small steps, and knowing what to leave alone.',
    lessons: ['map-of-code', 'tests-before-changes', 'refactoring-in-steps', 'upgrades-and-migrations', 'very-large-projects', 'leaving-things-alone']
  },
  {
    id: 'interfaces',
    title: 'Interfaces with agents',
    summary: 'An agent can write a page quickly. That it looks good, works in every state and can be used by everybody: that\'s up to you, and this is how.',
    lessons: ['sketch-to-screen', 'avoiding-the-usual-look', 'see-compare-repair', 'every-state', 'everyone-can-use-it', 'phone-apps']
  },
  {
    id: 'data-and-services',
    title: 'Data and services',
    summary: 'Databases, interfaces between programs, payments, accounts: the places where a mistake is expensive, and where a clear agreement beforehand saves the most.',
    lessons: ['data-model', 'changing-live-data', 'api-contract', 'outside-services', 'accounts-and-access', 'adding-an-ai-feature']
  },
  {
    id: 'market-day',
    title: 'Market Day, from idea to launch',
    summary: 'The whole way once, in one go: a page of ideas, a skeleton, rules, the first slice, the hard rules, sign-in, polish, launch and the first Saturday.',
    lessons: ['idea-on-one-page', 'stack-and-skeleton', 'ground-rules', 'first-slice', 'stock-and-closing', 'stallholders-sign-in', 'making-it-pleasant', 'ready-for-launch', 'first-saturday']
  },
  {
    id: 'in-a-team',
    title: 'Working in a team',
    summary: 'The same set-up for everybody, pull requests that can be reviewed, clear rules on data, and people who keep learning.',
    lessons: ['shared-setup', 'agent-pull-requests', 'reviews-narrow', 'privacy-and-licences', 'bringing-along', 'juniors']
  },
  {
    id: 'cost-and-results',
    title: 'Cost and results',
    summary: 'Where tokens and money go, how to spend less, and how to find out honestly whether it helps.',
    lessons: ['where-tokens-go', 'spending-less', 'measuring-honestly', 'comparing-tools', 'what-to-report']
  },
  {
    id: 'staying-good',
    title: 'Staying good at this',
    summary: 'Keep your own skills, learn faster with an agent, know what to hand over, and stay calm while everything changes.',
    lessons: ['skills-that-fade', 'learning-with-agent', 'what-to-hand-over', 'keeping-up', 'old-advice']
  },
  {
    id: 'capstones',
    title: 'Capstones',
    summary: 'Five pieces of work without a hand to hold: a feature, a rescue, a set-up, an afternoon with three agents, and your own product.',
    lessons: ['ticket-to-merge', 'rescue-a-mess', 'set-up-new-project', 'three-agents', 'your-own-product']
  },
  {
    id: 'interview-and-exam',
    title: 'Interview and final exam',
    summary: 'Questions about how you work with agents, live coding, a portfolio that shows judgement, and 100 questions to finish with.',
    lessons: ['interview-questions', 'live-coding', 'showing-your-work', 'review-and-final-exam']
  }
];
