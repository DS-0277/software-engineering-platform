/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'what-is-ux',
    title: 'What UX and UI are',
    summary: 'Why some screens annoy us, who works on that, and how the work goes.',
    lessons: ['nine-minutes', 'ux-ui-neighbours', 'useful-usable', 'how-design-goes', 'meet-lantern', 'design-brief']
  },
  {
    id: 'how-people-work',
    title: 'How people see, think and act',
    summary: 'Eight facts about people that every screen has to live with.',
    lessons: ['looking-not-reading', 'belongs-together', 'seven-things', 'too-many-choices', 'reaching-target', 'mental-models', 'slips-mistakes', 'feelings-trust']
  },
  {
    id: 'judging',
    title: 'Judging a design',
    summary: 'Principles that have lasted for thirty years, and how to use them without guessing.',
    lessons: ['show-status', 'passengers-language', 'let-people-back', 'ten-principles', 'expert-review', 'beyond-like']
  },
  {
    id: 'planning-research',
    title: 'Planning research',
    summary: 'Which questions are worth asking, whom to ask, and how to do it fairly.',
    lessons: ['need-to-know', 'right-method', 'finding-people', 'doing-it-fairly', 'small-plan']
  },
  {
    id: 'talking-watching',
    title: 'Talking, watching and asking',
    summary: 'Interviews, observation, diaries, surveys and numbers.',
    lessons: ['good-questions', 'first-interview', 'watching-people', 'diaries', 'good-surveys', 'what-numbers-show', 'other-products', 'useful-notes']
  },
  {
    id: 'making-sense',
    title: 'Making sense of it',
    summary: 'From a wall full of notes to personas, journeys, problem statements and user stories.',
    lessons: ['notes-to-themes', 'useful-findings', 'helpful-personas', 'job-to-be-done', 'journey-map', 'behind-counter', 'one-clear-problem', 'user-stories']
  },
  {
    id: 'ideas',
    title: 'From problem to ideas',
    summary: 'Many ideas, a good choice, and a quick test of the riskiest guess.',
    lessons: ['many-ideas', 'workshop', 'storyboards', 'choosing', 'riskiest-guess', 'design-sprint']
  },
  {
    id: 'structure',
    title: 'Organising information',
    summary: 'What there is, what it\'s called, and where people look for it.',
    lessons: ['content-inventory', 'card-sorting', 'labels', 'site-map', 'tree-testing', 'navigation', 'search-filters']
  },
  {
    id: 'flows',
    title: 'User flows and interaction',
    summary: 'The way through a product, screen by screen and moment by moment.',
    lessons: ['user-flow', 'unhappy-paths', 'fewer-clearer', 'smart-defaults', 'action-response', 'first-visit', 'pause-resume']
  },
  {
    id: 'wireframes',
    title: 'Sketches and wireframes',
    summary: 'From the first line on paper to a screen that can be discussed.',
    lessons: ['sketching', 'flow-to-wireframe', 'content-order', 'real-content', 'fidelity', 'early-feedback']
  },
  {
    id: 'words',
    title: 'Words in the interface',
    summary: 'The cheapest part of a design, and often the most effective.',
    lessons: ['words-design', 'plain-words', 'button-words', 'error-messages', 'voice-tone', 'help-texts', 'word-list']
  },
  {
    id: 'prototypes',
    title: 'Prototypes and usability tests',
    summary: 'Build a façade, watch five people, repair, and watch again.',
    lessons: ['prototype-question', 'linking-screens', 'test-tasks', 'test-session', 'remote-tests', 'five-people', 'what-to-fix', 'test-again']
  },
  {
    id: 'layout',
    title: 'Layout and spacing',
    summary: 'How size, place and empty space tell people where to look.',
    lessons: ['visual-hierarchy', 'alignment', 'white-space', 'spacing-scale', 'grids', 'adaptive-layout', 'rescue-screen']
  },
  {
    id: 'type',
    title: 'Type',
    summary: 'Most of an interface is text. So most of the design is type.',
    lessons: ['letter-parts', 'readable-text', 'type-scale', 'choosing-type', 'pairing-type', 'type-details', 'type-on-screens']
  },
  {
    id: 'colour',
    title: 'Colour',
    summary: 'Contrast that can be measured, colours with a job, and dark mode.',
    lessons: ['describing-colour', 'contrast', 'palette', 'colour-meaning', 'colour-vision', 'dark-mode', 'colour-mood']
  },
  {
    id: 'look',
    title: 'Icons, style and mockups',
    summary: 'Icons, pictures, depth, and turning a wireframe into a high-fidelity mockup.',
    lessons: ['icons', 'drawing-icon', 'photos', 'depth', 'styles', 'direction', 'mockup']
  },
  {
    id: 'motion',
    title: 'Motion',
    summary: 'What motion is for, time and easing, and when it hurts.',
    lessons: ['why-motion', 'easing', 'moving-screens', 'small-moments', 'motion-hurts', 'describing-motion']
  },
  {
    id: 'elements',
    title: 'Buttons, menus and dialogs',
    summary: 'Buttons, menus and dialogs, each with all of its states.',
    lessons: ['buttons', 'button-states', 'choices', 'menus-tabs', 'dialogs', 'notifications', 'cards']
  },
  {
    id: 'forms',
    title: 'Forms',
    summary: 'Ask less, help more, and handle errors, payment and signing in.',
    lessons: ['ask-less', 'labels-order', 'right-field', 'help-typing', 'form-errors', 'paying', 'signing-in']
  },
  {
    id: 'states',
    title: 'Every state',
    summary: 'Empty, loading, partial, error, full: the screens nobody drew.',
    lessons: ['every-state', 'empty-screens', 'waiting', 'no-signal', 'our-fault', 'extremes']
  },
  {
    id: 'tables',
    title: 'Lists, tables and dashboards',
    summary: 'Lists, tables and dashboards for passengers and staff.',
    lessons: ['list-cards-table', 'readable-tables', 'working-rows', 'phone-tables', 'dashboard', 'dense-calm']
  },
  {
    id: 'devices',
    title: 'Phones, tablets and other screens',
    summary: 'From watch to wall: phones, tablets, ticket machines and big displays.',
    lessons: ['thumbs', 'gestures', 'apple', 'google', 'many-sizes', 'web-or-app', 'machines-displays', 'watch-voice']
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    summary: 'Design that works for eyes, ears, hands and heads of every kind.',
    lessons: ['left-out', 'the-rules', 'the-law', 'seeing-help', 'hearing-screen', 'no-mouse', 'thinking-reading', 'sound-video', 'check-plan']
  },
  {
    id: 'cultures',
    title: 'Languages, ages and cultures',
    summary: 'Design for longer words, other scripts, other habits and other devices.',
    lessons: ['words-grow', 'other-scripts', 'names-dates-money', 'old-young', 'slow-phones']
  },
  {
    id: 'honest',
    title: 'Honest design',
    summary: 'Help people decide, don\'t trick them.',
    lessons: ['help-push', 'deceptive', 'privacy', 'easy-leave', 'attention', 'who-harmed']
  },
  {
    id: 'figma-draw',
    title: 'Figma: drawing screens',
    summary: 'Frames, auto layout, fill and hug, styles, and the other tools.',
    lessons: ['figma-tour', 'frames-shapes', 'auto-layout', 'fill-hug', 'grids-wrap', 'styles-plugins', 'other-tools']
  },
  {
    id: 'figma-parts',
    title: 'Figma: components, variables, prototypes',
    summary: 'One original, many copies, and a prototype you can click.',
    lessons: ['components', 'variants', 'slots-nested', 'variables', 'modes', 'figma-prototype', 'together', 'dev-ready']
  },
  {
    id: 'systems',
    title: 'Design systems',
    summary: 'Tokens, parts, guidance, and the people who look after them.',
    lessons: ['more-than-kit', 'count-mess', 'tokens', 'lasting-names', 'one-component', 'guidance', 'run-system', 'public-systems']
  },
  {
    id: 'browser',
    title: 'Design in the browser',
    summary: 'HTML and CSS for designers: what things are, how they look, and how they adapt.',
    lessons: ['html-things', 'css-looks', 'css-box', 'flexbox', 'css-grid', 'adapting', 'css-tokens', 'states-motion-css']
  },
  {
    id: 'ai-design',
    title: 'Designing with AI, and for AI',
    summary: 'What it\'s good for, what you have to check, and how to design features that can be wrong.',
    lessons: ['ai-good-for', 'ai-research', 'words-to-screen', 'usual-look', 'code-prototypes', 'ai-system', 'ai-features', 'who-made']
  },
  {
    id: 'developers',
    title: 'Working with developers',
    summary: 'From the first question to the last pixel: designing together instead of throwing it over the wall.',
    lessons: ['early-often', 'hand-over', 'cannot-build', 'check-built', 'design-sprints', 'design-debt']
  },
  {
    id: 'after-launch',
    title: 'After the launch',
    summary: 'Measuring whether it helps, listening every week, and improving without starting from scratch.',
    lessons: ['better-means', 'how-it-felt', 'reading-behaviour', 'ab-tests', 'listen-weekly', 'improve-or-restart']
  },
  {
    id: 'at-work',
    title: 'Design at work',
    summary: 'Presenting, criticising, negotiating, calculating: what happens around the screen.',
    lessons: ['presenting', 'critique', 'boss-blue', 'worth', 'freelance', 'careers']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five projects that bring everything together: the booking, a storm, a rescue, a small system, and a product of your own.',
    lessons: ['full-booking', 'storm-day', 'repair-everyone', 'small-system', 'own-product']
  },
  {
    id: 'finish',
    title: 'Portfolio, interview and final exam',
    summary: 'Telling what you\'ve done so that people read it, and answering when they ask.',
    lessons: ['case-study', 'portfolio', 'interview-questions', 'whiteboard-task', 'design-final-exam']
  }
];
