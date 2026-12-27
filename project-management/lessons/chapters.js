/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'start-here',
    title: 'What project management is',
    summary: 'What makes something a project, what the person in charge really does all week, what success means, and one small project from start to finish.',
    lessons: ['project-or-not', 'what-a-pm-does', 'what-success-means', 'life-of-a-project', 'first-small-project']
  },
  {
    id: 'ways-of-working',
    title: 'Choosing a way of working',
    summary: 'Planning ahead, learning as you go, or a mix of both: how each one works, and how to find out which one a project needs.',
    lessons: ['planning-ahead', 'learning-as-you-go', 'agile-in-one-lesson', 'mixing-the-two', 'which-one-fits', 'well-known-guides']
  },
  {
    id: 'starting',
    title: 'Starting a project',
    summary: 'From a wish to a project with a purpose, a price, a mandate and a team that knows what it is there for.',
    lessons: ['problem-first', 'business-case', 'worth-the-money', 'project-charter', 'decision-rights', 'the-kickoff', 'go-wait-stop']
  },
  {
    id: 'stakeholders',
    title: 'Stakeholders and communication',
    summary: 'The people around a project: finding them, understanding them, and telling each of them what they need to know, also when it is bad news.',
    lessons: ['finding-stakeholders', 'mapping-stakeholders', 'winning-support', 'communication-plan', 'good-meetings', 'updates-people-read', 'bad-news']
  },
  {
    id: 'scope',
    title: 'Scope and requirements',
    summary: 'Finding out what people need, writing it down so that everybody understands the same, drawing a line around it, and keeping that line.',
    lessons: ['asking-what-people-need', 'clear-requirements', 'scope-statement', 'breakdown-structure', 'acceptance-criteria', 'priorities', 'scope-creep', 'fix-scope']
  },
  {
    id: 'estimating',
    title: 'Estimating',
    summary: 'Saying how long something takes and what it costs, honestly, with a range, and without pretending to see the future.',
    lessons: ['why-estimates-go-wrong', 'ranges', 'from-the-top', 'from-the-bottom', 'three-point-estimates', 'estimating-as-a-team', 'fix-estimates']
  },
  {
    id: 'schedule',
    title: 'Building a schedule',
    summary: 'From a list of tasks to a plan that shows what waits for what, which path decides the end, and what to do when it takes too long.',
    lessons: ['tasks-and-links', 'network-diagram', 'critical-path', 'spare-time', 'gantt-and-milestones', 'calendars-and-people', 'finishing-sooner', 'hard-deadlines', 'fix-schedules']
  },
  {
    id: 'trusted-dates',
    title: 'Dates you can trust',
    summary: 'Why good plans end late, how to calculate with thousands of possible projects, and how to promise a date you can keep.',
    lessons: ['why-late', 'simulate-schedule', 'buffers', 'rolling-wave', 'promising-dates']
  },
  {
    id: 'budget',
    title: 'Budget and cost',
    summary: 'What a project costs, how you build a budget from its tasks, when the money is needed, and what to do when it isn\'t enough.',
    lessons: ['kinds-of-cost', 'build-the-budget', 'reserves', 'cost-over-time', 'cash-flow', 'final-cost']
  },
  {
    id: 'earned-value',
    title: 'Earned value',
    summary: 'Three numbers that tell you, halfway through, whether the project is on time and on budget, and where it will end.',
    lessons: ['three-numbers', 'ahead-or-behind', 'where-will-it-end', 'earned-schedule', 'measuring-done', 'fix-earned-value']
  },
  {
    id: 'risk',
    title: 'Risk',
    summary: 'What could go wrong, or surprisingly right: finding it, ranking it, putting a price on it, and doing something about it in time.',
    lessons: ['risk-issue-assumption', 'finding-risks', 'describe-and-rank', 'money-on-risk', 'responding', 'opportunities', 'living-register', 'fix-risks']
  },
  {
    id: 'quality',
    title: 'Quality',
    summary: 'What "good" means, how to prevent mistakes instead of finding them, how to get to their causes, and how to improve step by step.',
    lessons: ['what-quality-means', 'prevent-and-check', 'finding-causes', 'normal-or-not', 'improve-process']
  },
  {
    id: 'suppliers',
    title: 'Suppliers and contracts',
    summary: 'Doing it yourself or buying it, finding the right partner, putting the right things into the contract, and getting on with each other afterwards.',
    lessons: ['make-or-buy', 'choosing-a-supplier', 'kinds-of-contract', 'working-with-suppliers', 'software-suppliers']
  },
  {
    id: 'agile',
    title: 'Agile foundations',
    summary: 'Why short loops beat long plans when nobody knows yet what is right, and what agile isn\'t.',
    lessons: ['where-agile-came-from', 'short-loops', 'output-or-outcome', 'smallest-useful-version', 'agile-myths']
  },
  {
    id: 'scrum',
    title: 'Scrum',
    summary: 'The best-known agile framework from the inside: three roles, five events, three artifacts, and how to fill them with life instead of only holding the meetings.',
    lessons: ['whole-of-scrum', 'who-does-what', 'sprint-goal', 'sprint-planning', 'daily-scrum', 'sprint-review', 'retrospective', 'artifacts-and-done', 'fix-scrum']
  },
  {
    id: 'user-stories',
    title: 'Backlogs and user stories',
    summary: 'From a vague wish to a small, clear piece of work that helps somebody, in the right order.',
    lessons: ['user-stories', 'given-when-then-examples', 'splitting-work', 'ordering-backlog', 'refinement', 'story-points', 'story-maps']
  },
  {
    id: 'kanban-flow',
    title: 'Kanban and flow',
    summary: 'See the work, start less, finish more. How to make things flow instead of piling up.',
    lessons: ['see-the-work', 'limit-the-work', 'littles-law', 'flow-charts', 'bottleneck', 'urgent-work', 'scrum-or-kanban']
  },
  {
    id: 'agile-forecasting',
    title: 'Tracking and forecasting agile work',
    summary: '"When will it be ready?" An honest answer from past data, and how to keep numbers from doing harm.',
    lessons: ['velocity', 'burndown-burnup', 'when-ready', 'delivery-measures', 'when-measures-go-bad']
  },
  {
    id: 'several-teams',
    title: 'Several teams and hybrid projects',
    summary: 'When one team isn\'t enough, and when an agile app has to be ready for a fixed opening day.',
    lessons: ['team-dependencies', 'light-coordination', 'safe', 'hybrid-plan', 'agile-fixed-price', 'moving-to-agile']
  },
  {
    id: 'leading-people',
    title: 'Leading people',
    summary: 'Projects are done by people who usually don\'t work for you. How to lead them anyway.',
    lessons: ['leading-without-power', 'how-teams-grow', 'motivation-safety', 'responsibility-raci', 'conflict', 'feedback-coaching', 'negotiation', 'remote-teams']
  },
  {
    id: 'on-track',
    title: 'Keeping a project on track',
    summary: 'The plan meets reality. How to see early where things are drifting, decide quickly and, if necessary, turn a project round.',
    lessons: ['the-baseline', 'honest-status', 'logs', 'handling-change', 'steering-meetings', 'early-warnings', 'rescuing-a-project', 'fix-reports']
  },
  {
    id: 'software-projects',
    title: 'Software projects',
    summary: 'What makes software different, and what a project manager has to understand about it without programming.',
    lessons: ['why-software-is-different', 'working-with-engineers', 'technical-debt', 'unknown-work', 'bugs-support-new', 'planning-a-release', 'security-privacy', 'data-ai-projects']
  },
  {
    id: 'project-tools',
    title: 'Project tools',
    summary: 'Boards, planners, spreadsheets, dashboards and wikis: what each is good for, practised in tools in the style of the well-known ones.',
    lessons: ['choosing-a-tool', 'boards-jira-style', 'finding-work', 'planners-ms-project', 'plans-in-spreadsheets', 'dashboards', 'where-knowledge-lives']
  },
  {
    id: 'ai-sustainability-ethics',
    title: 'AI, sustainability and ethics',
    summary: 'Three topics that are in every project today: how to work with an AI assistant, how to use less, and how to stay honest under pressure.',
    lessons: ['ai-assistant', 'checking-ai', 'automating-routine', 'sustainable-projects', 'ethics']
  },
  {
    id: 'closing',
    title: 'Closing a project',
    summary: 'Handing over so that it works without you, learning something from it, finishing the details, and asking a year later whether it helped.',
    lessons: ['handover', 'lessons-used', 'finishing-details', 'did-it-help', 'stopping-early']
  },
  {
    id: 'programmes-portfolios',
    title: 'Programmes and portfolios',
    summary: 'From one project to many: which ones to do, how many at the same time, and how they serve the same goal.',
    lessons: ['three-levels', 'choosing-projects', 'capacity', 'okrs', 'the-pmo']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five whole projects, from the first page to the last. Everything from the course, but this time nobody tells you which chapter it is.',
    lessons: ['capstone-cafe', 'capstone-app', 'capstone-hybrid', 'capstone-rescue', 'capstone-your-project']
  },
  {
    id: 'interviews-and-exam',
    title: 'Interview prep and final exam',
    summary: 'Clear answers, honest stories, cases, a portfolio, certifications, and the final exam with 100 questions.',
    lessons: ['concept-questions', 'star-stories', 'case-interviews', 'portfolio', 'certifications', 'review-and-exam']
  }
];
