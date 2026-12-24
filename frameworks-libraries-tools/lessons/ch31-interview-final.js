// Frameworks, Libraries & Tools · Chapter 31 · Interview prep and final exam

window.LESSONS.push({
  id: 'fwinterview',
  title: 'Framework and tooling interview questions',
  summary: 'The questions interviewers really ask about frameworks and tools: React, Vue and Angular, backend layers, SSR versus CSR, mobile choices, and dependency and Git scenarios, with a method for answering and model answers to practise against.',
  sections: [
    { heading: 'The problem', html: `<p>Framework interviews rarely ask you to recite an API. They ask <b>why</b>: why a component re-renders, why the server should render this page, why the bug only appears after a fresh install, how you would undo a bad commit that is already on main. Candidates who learned only the syntax freeze; candidates who understand the model behind each tool can reason their way to a good answer, even for a framework they have used less.</p><p>This lesson collects the common questions from every part of the course and gives you a method, model answers and a Git and dependency lab to practise the "what would you type?" scenarios.</p>` },
    { heading: 'How it works', html: `<p>A strong answer has four beats. Practise saying them out loud:</p><ol><li><b>Define</b> the idea in one sentence ("React re-renders a component when its state, its props or a context it reads change").</li><li><b>Explain the mechanism</b> underneath ("it calls the function again, diffs the new element tree against the old one and updates only what changed").</li><li><b>Give a trade-off or a pitfall</b> ("so an object literal created in render is a new prop every time, which defeats <code>memo</code>").</li><li><b>Tie it to real work</b> ("on the sales dashboard I moved the filter into the URL and the chart stopped re-fetching").</li></ol><p>The question bank below is grouped the way interviews are: <b>frontend frameworks</b> (React, Vue, Angular), <b>rendering</b> (CSR, SSR, SSG, ISR, hydration), <b>backend</b> (layers, middleware, ORMs, validation, auth), <b>mobile</b> (native, Kotlin Multiplatform, React Native, Flutter), and <b>everyday tooling</b> (lockfiles, semver, bundlers, linters, tests, Git). Flip through the cards, answer before you reveal, and mark the ones you need to revisit.</p>` },
    { heading: 'Under the hood', html: `<p>Most framework questions reduce to a handful of models you met in this course:</p><ul><li><b>Inversion of control</b> (Chapter 1): a framework calls your code. Lifecycles, hooks, decorators, middleware and dependency injection are all the framework deciding <i>when</i> your code runs.</li><li><b>Reactivity</b> (Chapters 9 to 11): React re-runs components and diffs; Vue tracks which reactive values each effect read and re-runs only those; Angular signals do the same, with zone-based change detection as the older path.</li><li><b>Where code runs</b> (Chapter 13): on the server at build time (SSG), on the server per request (SSR), on a schedule (ISR), or in the browser (CSR). Hydration attaches event handlers to server HTML.</li><li><b>The request pipeline</b> (Chapters 16 to 19): middleware, routing, validation, controller, service, repository; errors are mapped to HTTP at one edge.</li><li><b>Resolution</b> (Chapters 3 and 4): semver ranges plus a lockfile decide which code is installed; Git is a graph of snapshots, so "undo" means either moving a branch pointer (local history) or adding a new commit (shared history).</li></ul><p>When you are unsure, name the model, then reason from it. Interviewers value that more than a memorised answer.</p>` },
    { heading: 'Worked example', html: `<p><b>Question:</b> "Our product page is slow to show anything on mobile and ranks badly in search. It is a React SPA. What would you do?"</p><p><b>Answer, in four beats:</b></p><ol><li><b>Define:</b> "In client-side rendering the browser downloads an empty HTML shell, then the JavaScript bundle, then fetches data, and only then paints. Search engines and slow phones both see a blank page first."</li><li><b>Mechanism:</b> "With server rendering, the HTML arrives already filled in, so the first paint does not wait for the bundle. The client then hydrates it to make it interactive. A product page changes rarely, so static generation with revalidation (ISR) gives the speed of a static file with fresh-enough data."</li><li><b>Trade-off:</b> "Server rendering costs server work and brings hydration pitfalls: anything that differs between server and browser, like <code>Date.now()</code> or <code>window</code>, causes mismatch warnings. Personal parts, like the basket, stay client-side."</li><li><b>Real work:</b> "I would move to Next.js or React Router's framework mode, render product pages statically with a revalidate time of a few minutes, keep the basket as a client component, then measure LCP before and after."</li></ol><p>The same shape works for a Git question ("revert, because the commit is on a shared branch, and a reset plus force push would rewrite history that others pulled") or a dependency question ("the lockfile was not committed, so CI resolved a newer minor version").</p>` },
    { heading: 'In real tools', html: `<ul><li><b>React</b>: re-render triggers, keys in lists, <code>useEffect</code> dependencies and cleanup, <code>useMemo</code> and <code>memo</code>, context versus a store, Server Components versus client components.</li><li><b>Vue</b>: <code>ref</code> versus <code>reactive</code>, <code>computed</code> versus <code>watch</code>, props down and emits up, Pinia, the Composition API versus the Options API.</li><li><b>Angular</b>: modules versus standalone components, dependency injection and providers, signals versus RxJS, change detection, route guards, reactive forms.</li><li><b>Backend</b>: middleware order, where validation lives, the N+1 query problem, transactions, sessions versus JWTs, idempotency, problem+json errors.</li><li><b>Mobile</b>: native versus cross-platform, state in SwiftUI (<code>@State</code>, <code>@Observable</code>) and Compose (<code>remember</code>, <code>ViewModel</code>), offline-first sync, app store releases.</li><li><b>Tooling and Git</b>: lockfiles and <code>npm ci</code>, semver ranges, dependencies versus devDependencies, bundling and tree shaking, <code>git revert</code> versus <code>git reset</code>, <code>git bisect</code>, merge versus rebase.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Answering with an API list.</b> "useEffect, useMemo, useCallback" says nothing; explain the model and one pitfall.</li><li><b>Framework tribalism.</b> "Angular is bad" is a red flag. Say what each is good at and when you would pick it.</li><li><b>Pretending.</b> If you have not used Nuxt, say so, then reason from what you know about Next.js and Vue. Interviewers forgive gaps, not bluffing.</li><li><b>Destructive Git answers.</b> Suggesting <code>git push --force</code> on main, or deleting <code>node_modules</code> and the lockfile "to be safe", tells the interviewer you have not worked on a team.</li><li><b>Skipping the "why now?"</b> When asked to choose a tool, start with the constraints (team, deadline, users, hosting), not the tool.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use the four beats: define, mechanism, trade-off, real work.</li><li>Keep a story bank from your capstones: a performance fix, a bug you bisected, an upgrade you planned, a layer you refactored.</li><li>Draw while you talk: a request pipeline, a component tree or a commit graph makes your answer easier to follow.</li><li>For "which would you choose?", list the constraints first, give two options, pick one and say what would change your mind.</li><li>For Git and dependency scenarios, prefer the safe, reversible command and say why.</li><li>Practise out loud with the cards below until each answer takes under two minutes.</li></ol>` }
  ],
  recap: ['Answer in four beats: define, mechanism, trade-off, real work.', 'Most questions reduce to inversion of control, reactivity, where code runs, the request pipeline and resolution.', 'Pick rendering by how personal and how fresh a page is, and whether search matters.', 'On shared branches, undo with git revert, never reset plus force push.', 'Lockfiles and npm ci make installs repeatable; runtime imports belong in dependencies.'],
  exercises: [
    {
      id: 'ivw-render', title: 'Pick a rendering strategy',
      instructions: '<p>Interviewers often ask "which rendering strategy would you use for this page?". Write <code>chooseRendering(page)</code>. A page has <code>personal</code> (true when it shows data for the signed-in user), <code>changes</code> (<code>\'never\'</code>, <code>\'hourly\'</code> or <code>\'live\'</code>) and <code>seo</code> (true when it must rank in search). Return:</p><ul><li><code>\'SSR\'</code> for a personal page that needs SEO, or a live page that needs SEO;</li><li><code>\'CSR\'</code> for a personal page without SEO, or a live page without SEO;</li><li><code>\'SSG\'</code> for a page that never changes;</li><li><code>\'ISR\'</code> for a page that changes hourly.</li></ul><p>Check <code>personal</code> first: a personal page is never cached as one file for everyone.</p>',
      starter: `function chooseRendering(page) {
  return 'CSR';
}`,
      solution: `function chooseRendering(page) {
  if (page.personal || page.changes === 'live') return page.seo ? 'SSR' : 'CSR';
  if (page.changes === 'never') return 'SSG';
  return 'ISR';
}`,
      tests: `
        test('about page', () => assertEqual(chooseRendering({ personal: false, changes: 'never', seo: true }), 'SSG'));
        test('product page', () => assertEqual(chooseRendering({ personal: false, changes: 'hourly', seo: true }), 'ISR'));
        test('account settings', () => assertEqual(chooseRendering({ personal: true, changes: 'live', seo: false }), 'CSR'));
        test('personal page with SEO', () => assertEqual(chooseRendering({ personal: true, changes: 'hourly', seo: true }), 'SSR'));
        test('live scores with SEO', () => assertEqual(chooseRendering({ personal: false, changes: 'live', seo: true }), 'SSR'));
        test('live admin chart', () => assertEqual(chooseRendering({ personal: false, changes: 'live', seo: false }), 'CSR'));
      `,
      hint: 'Personal or live pages cannot be one cached file: they are SSR or CSR depending on SEO.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ivw-same-idea', title: 'Same idea, three frameworks',
      instructions: '<p>"How would you do this in Vue or Angular?" is a classic follow-up. Put each API under the framework it belongs to.</p>',
      buckets: ['React', 'Vue', 'Angular'],
      items: [
        { text: 'useState for a counter', bucket: 'React', why: 'React hook for local state.' },
        { text: 'useMemo for a derived total', bucket: 'React', why: 'Memoises a value during render.' },
        { text: 'ref() for a counter', bucket: 'Vue', why: 'Vue\'s reactive value with .value.' },
        { text: 'computed() inside <script setup>', bucket: 'Vue', why: 'Vue\'s cached derived value.' },
        { text: 'signal() in a standalone component', bucket: 'Angular', why: 'Angular signals hold reactive state.' },
        { text: 'An @Injectable service provided in root', bucket: 'Angular', why: 'Angular dependency injection.' }
      ],
      hint: 'Hooks start with use; Vue has ref and computed; Angular has signals and services.'
    }
  ],
  quiz: [
    { q: 'An interviewer asks why a memoised child still re-renders. The best first answer is:', options: ['A new object or function is created on every parent render, so its props are never equal', 'memo is broken in React 19', 'Children always re-render'], answer: 0, explain: 'Referential equality; stabilise with useMemo or useCallback, or pass primitives.' },
    { q: 'A bad commit is already on the shared main branch. The safe undo is:', options: ['git revert <sha>, then push', 'git reset --hard HEAD~1, then git push --force', 'Delete the repository and clone again'], answer: 0, explain: 'Revert adds a new commit and keeps shared history intact.' },
    { q: 'The app works locally but crashes in production with "Cannot find module \'zod\'". Likely cause:', options: ['zod is in devDependencies, and production installs omit them', 'zod does not support production', 'The bundler deleted it'], answer: 0, explain: 'Runtime imports belong in dependencies.' },
    { q: 'Which page suits static generation best?', options: ['An "About us" page', 'A user\'s order history', 'Live football scores'], answer: 0, explain: 'Same for everyone and rarely changes.' },
    { q: 'Asked "React Native or Flutter?", a strong answer starts with:', options: ['The team\'s skills, the native feel needed and the code to share', 'Whichever is newer', 'Whichever has more GitHub stars'], answer: 0, explain: 'Constraints first, then options.' }
  ],
  project: {
    id: 'ivw-project', title: 'Your interview story bank',
    kind: 'decision',
    instructions: '<p>Write the stories you will tell in interviews. For each, use the four beats: the situation, the mechanism you understood, the trade-off you weighed, and the result.</p>',
    prompts: [{ label: 'A frontend story (rendering, state or performance) and a backend story (layers, validation or auth).', rows: 5 }, { label: 'A Git or dependency story, and your answer to "which framework would you choose for…?".', rows: 5 }],
    checklist: ['Each story names a real tool and a real problem.', 'Each explains the mechanism, not just the fix.', 'Each includes a trade-off you considered.', 'One Git story uses a safe, reversible command.', 'Your framework choice starts from constraints.', 'Each answer takes under two minutes out loud.'],
    model: '<p><b>Frontend:</b> the dashboard re-fetched on every filter change because the filter lived in component state and the query key lacked it; moving filters into the URL and the key fixed caching and made views shareable. <b>Backend:</b> pickup-time checks lived in the controller and were duplicated in a job; moving them into the service made one rule with one test. <b>Git:</b> a price bug appeared between releases; <code>git bisect run npm test</code> found the commit in five steps, and <code>git revert</code> undid it on main without rewriting history. <b>Choice:</b> for a content site with a small React team, Next.js with ISR, because SEO and speed matter and the team already knows React; Astro would be my pick if there were almost no interactivity.</p>',
    hint: 'Situation, mechanism, trade-off, result.'
  }
});

window.LESSONS.push({
  id: 'fwfinalreview',
  title: 'Final review and the final exam',
  summary: 'A map of the whole course, a self-check to find your weak chapters, cross-chapter practice that mixes tools from every part, and then the final exam: over 200 questions from all 31 chapters.',
  sections: [
    { heading: 'The problem', html: `<p>You have met a lot of tools: shells and Git, package managers and bundlers, linters and test runners, five frontend frameworks, backends in several languages, data and API libraries, native and cross-platform mobile, developer tools, and five capstones. Real work mixes them all at once: a single bug can involve a lockfile, a bundler setting, a server component and a Git history. This lesson pulls the course together so you can see the whole map, find the gaps in your own knowledge, and then take the final exam.</p>` },
    { heading: 'How it works', html: `<p>The course has five parts:</p><ol><li><b>Part 1, the everyday toolbox</b> (Chapters 1 to 7): what frameworks and libraries are, the terminal and environment, Git, package managers, build tools, code quality and testing.</li><li><b>Part 2, web frontend</b> (Chapters 8 to 15): how frontend frameworks work, React, Vue, Angular, Svelte and others, meta-frameworks like Next.js and Nuxt, state and data fetching, styling and UI kits.</li><li><b>Part 3, backend</b> (Chapters 16 to 20): how backend frameworks work, Node.js and Python frameworks, APIs and data access, and backends in other languages.</li><li><b>Part 4, mobile</b> (Chapters 21 to 27): mobile foundations, SwiftUI, Jetpack Compose, cross-platform options, Flutter in depth for mobile, web and desktop, React Native with Expo, and Kotlin Multiplatform.</li><li><b>Part 5, putting it together</b> (Chapters 28 to 31): developer tools, choosing, upgrading and building your own, capstones, and this chapter.</li></ol><p>Use the self-check below: rate each chapter honestly, and it lists the ones to revise first, with links. Then take the final exam. It draws questions from every chapter; pass with 70% or more.</p>` },
    { heading: 'Under the hood', html: `<p>A few ideas run through every part of the course, and most exam questions test one of them:</p><ul><li><b>Who calls whom.</b> Libraries are called by you; frameworks call you. This explains hooks, lifecycles, middleware, decorators and dependency injection.</li><li><b>Repeatable environments.</b> Version managers, lockfiles, <code>npm ci</code>, <code>uv sync</code>, containers for local services and CI all aim at "works on my machine" becoming "works everywhere".</li><li><b>Fast feedback.</b> Type checkers, linters, formatters, unit tests, hot reload and previews catch mistakes seconds after you make them.</li><li><b>State and where it lives.</b> Component state, stores, the server cache, the URL, the database and the device all hold state; choosing the right home prevents most bugs.</li><li><b>Boundaries.</b> Server and client, controller and service, shared and platform code, your code and a dependency. Good apps keep each boundary narrow and explicit.</li></ul>` },
    { heading: 'Worked example', html: `<p><b>One bug, five chapters.</b> After a Friday deploy, the bakery's order page shows prices with too many decimals, only in production.</p><ol><li><b>Git (Chapter 3):</b> <code>git log --oneline v2.3.0..v2.4.0</code> shows twelve commits; <code>git bisect run npm test</code> fails to find it, because the tests pass. So the cause is not in our code.</li><li><b>Packages (Chapter 4):</b> <code>git diff v2.3.0 v2.4.0 -- package-lock.json</code> shows that a currency formatting library moved from 4.2.1 to 4.3.0. The range was <code>^4.2.1</code> and someone ran <code>npm update</code>.</li><li><b>Build (Chapter 5):</b> the production build uses a different locale bundle than the dev server, which explains why only production was affected.</li><li><b>Testing (Chapter 7):</b> add a test that formats a price with the production locale; it fails, which proves the cause.</li><li><b>Upgrading (Chapter 29):</b> pin 4.2.1 for now, open an issue upstream with a minimal reproduction, and let Renovate propose 4.3.1 when the fix lands.</li></ol><p>None of these steps is hard. Knowing which tool to reach for, in which order, is the skill this course builds.</p>` },
    { heading: 'In real tools', html: `<ul><li><b>Toolbox:</b> zsh or PowerShell, Git, nvm or fnm, pnpm, uv, Vite, ESLint, Ruff, Prettier, Vitest, pytest, Playwright.</li><li><b>Frontend:</b> React, Vue, Angular, Svelte, Next.js, Nuxt, TanStack Query, Pinia, Tailwind CSS, shadcn/ui.</li><li><b>Backend:</b> Express, Fastify, NestJS, FastAPI, Django, Prisma, SQLAlchemy, Zod, Pydantic, Spring Boot, ASP.NET Core, Go and Rust frameworks.</li><li><b>Mobile:</b> SwiftUI and SwiftData, Jetpack Compose and Room, Kotlin Multiplatform, React Native with Expo, Flutter, Tauri and Electron.</li><li><b>Everyday:</b> Bruno and curl, Storybook, Turborepo and Nx, Sentry, feature flags, date-fns, Renovate, AI assistants.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Revising only your favourite part.</b> The exam covers all 31 chapters; the self-check shows you where to spend time.</li><li><b>Memorising flags.</b> Questions test what a command does and when to use it, not the exact spelling of every option.</li><li><b>Reading questions too fast.</b> Words like "shared branch", "production" and "personal page" usually decide the answer.</li><li><b>Treating a fail as final.</b> You can retake the exam; revise the chapters it shows you missed, then try again.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Rate every chapter honestly in the self-check, then revise the lowest first.</li><li>Redo one exercise or lab from each weak chapter; doing beats re-reading.</li><li>For each exam question, find the key word before looking at the options.</li><li>Keep building: pick one capstone and extend it with a tool you have not used yet.</li><li>Keep this course as a reference: the labs and widgets are there when you meet a tool at work.</li></ol><p>When you are ready, <a href="#/final">take the final exam</a>.</p>` }
  ],
  recap: ['The course runs from the toolbox through frontend, backend and mobile to putting it together.', 'Who calls whom, repeatable environments, fast feedback, state and boundaries run through every part.', 'Real bugs cross many tools; knowing which to reach for, in which order, is the skill.', 'Rate your chapters, revise the weakest, then take the exam.', 'The final exam has over 200 questions; pass with 70%.'],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'fin-which-tool', title: 'Which kind of tool?',
      instructions: '<p>A mix of tools from every part of the course. Put each one in the job it does.</p>',
      buckets: ['Install and lock dependencies', 'Build and bundle', 'Check code quality', 'Run tests'],
      items: [
        { text: 'pnpm', bucket: 'Install and lock dependencies', why: 'A package manager with a strict node_modules and a lockfile.' },
        { text: 'uv', bucket: 'Install and lock dependencies', why: 'Python projects, environments and uv.lock.' },
        { text: 'Vite', bucket: 'Build and bundle', why: 'Dev server plus a Rollup-based production build.' },
        { text: 'esbuild', bucket: 'Build and bundle', why: 'A very fast bundler and transpiler.' },
        { text: 'ESLint', bucket: 'Check code quality', why: 'Finds likely bugs and style problems in JS and TS.' },
        { text: 'Ruff', bucket: 'Check code quality', why: 'A fast Python linter and formatter.' },
        { text: 'Vitest', bucket: 'Run tests', why: 'Unit and component tests for Vite projects.' },
        { text: 'Playwright', bucket: 'Run tests', why: 'End-to-end tests in real browsers.' }
      ],
      hint: 'Does it fetch code, transform code, judge code or run code?'
    },
    {
      id: 'fin-readiness', title: 'What should I revise first?',
      instructions: '<p>The self-check in this lesson rates each chapter from 1 (lost) to 3 (confident). Write <code>revisionPlan(ratings, limit)</code>. <code>ratings</code> is an array of <code>{ chapter, rating }</code>. Return up to <code>limit</code> chapter numbers to revise: only chapters rated below 3, lowest rating first, and for equal ratings the lower chapter number first (earlier chapters are foundations). Do not change the input array.</p>',
      starter: `function revisionPlan(ratings, limit) {
  return [];
}`,
      solution: `function revisionPlan(ratings, limit) {
  return ratings
    .filter(r => r.rating < 3)
    .slice()
    .sort((a, b) => a.rating - b.rating || a.chapter - b.chapter)
    .slice(0, limit)
    .map(r => r.chapter);
}`,
      tests: `
        const r = [{ chapter: 9, rating: 2 }, { chapter: 4, rating: 3 }, { chapter: 17, rating: 1 }, { chapter: 3, rating: 2 }, { chapter: 22, rating: 1 }];
        test('lowest first, then by chapter', () => assertEqual(revisionPlan(r, 3), [17, 22, 3]));
        test('limit larger than the list', () => assertEqual(revisionPlan(r, 10), [17, 22, 3, 9]));
        test('all confident', () => assertEqual(revisionPlan([{ chapter: 1, rating: 3 }], 5), []));
        test('input unchanged', () => { revisionPlan(r, 2); assertEqual(r[0], { chapter: 9, rating: 2 }); });
      `,
      hint: 'Filter, sort by rating then chapter, slice, map.'
    }
  ],
  quiz: [
    { q: 'Tests pass, but production shows a bug after a deploy. A good second place to look is:', options: ['The lockfile diff between the two releases', 'The README', 'The colour theme'], answer: 0, explain: 'A dependency may have changed under a caret range.' },
    { q: 'Which idea explains hooks, middleware and lifecycles?', options: ['A framework calls your code (inversion of control)', 'Libraries are always faster', 'Everything is a class'], answer: 0, explain: 'Who calls whom.' },
    { q: 'What makes an install repeatable on every machine and in CI?', options: ['A committed lockfile plus npm ci or uv sync', 'Deleting node_modules each time', 'Using the latest versions'], answer: 0, explain: 'Exact versions from the lockfile.' },
    { q: 'The best way to revise a weak chapter is:', options: ['Redo an exercise or lab from it', 'Read the summary again', 'Skip it'], answer: 0, explain: 'Doing beats re-reading.' },
    { q: 'The final exam pass mark is:', options: ['70%', '50%', '100%'], answer: 0, explain: 'Pass with 70% or more; you can retake it.' }
  ],
  project: {
    id: 'fin-project', title: 'Your next build',
    kind: 'decision',
    instructions: '<p>Plan what you will build next to keep these skills alive. Pick one capstone to extend, or a new app, and choose its tools with reasons.</p>',
    prompts: [{ label: 'What you will build, for whom, and the stack you choose (with one reason per choice).', rows: 5 }, { label: 'Your toolbox: package manager, build, lint, tests, CI, and how you will release it.', rows: 4 }],
    checklist: ['The app solves a real problem for a real user.', 'Each stack choice has a reason based on constraints.', 'Lockfile, linter, formatter and tests from day one.', 'CI runs lint, types, tests and build.', 'One tool you have not used before, on purpose.', 'A release plan: hosting, store or package registry.'],
    model: '<p><b>Build:</b> a pre-order app for a local bakery, extended from Capstone 2. <b>Stack:</b> Nuxt (the team knows Vue; SEO for the menu), Pinia for the basket, Zod for forms, a FastAPI backend with SQLAlchemy (the owner\'s nephew knows Python), and an Expo app later for staff. <b>Toolbox:</b> pnpm, Vite through Nuxt, ESLint and Prettier, Ruff, Vitest, pytest, Playwright for checkout, GitHub Actions, Renovate weekly. <b>New tool:</b> Sentry for errors. <b>Release:</b> Vercel for the site, Fly.io for the API.</p>',
    hint: 'Constraints first, then tools.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Interview: the four beats of a strong framework answer are:', options: ['Define, mechanism, trade-off, real work', 'API names, flags, versions, stars', 'Agree, repeat, guess, move on'], answer: 0, explain: 'Explain the model, not just the syntax.' },
  { q: 'For a personal page that does not need search ranking, choose:', options: ['Client-side rendering', 'Static generation', 'ISR with a one-hour revalidate'], answer: 0, explain: 'Personal data is never one cached file for everyone.' },
  { q: 'Hydration means:', options: ['The browser attaches event handlers to server-rendered HTML', 'The server re-sends the page', 'CSS is loaded after JS'], answer: 0, explain: 'The HTML is already there; JS makes it interactive.' },
  { q: 'Vue\'s equivalent of React\'s useMemo is closest to:', options: ['computed()', 'watch()', 'onMounted()'], answer: 0, explain: 'A cached derived value.' },
  { q: 'In Angular, a service shared across the whole app is usually declared with:', options: ['@Injectable({ providedIn: \'root\' })', 'export default', 'A global variable'], answer: 0, explain: 'Dependency injection with a root provider.' },
  { q: 'To find which commit broke a test, use:', options: ['git bisect (git bisect run npm test)', 'git blame on every file', 'git stash'], answer: 0, explain: 'Binary search over history.' },
  { q: 'Your last commit is local only and has a typo in its message. Fix it with:', options: ['git commit --amend', 'git revert HEAD', 'git push --force'], answer: 0, explain: 'Amending is fine before it is shared.' },
  { q: 'The N+1 query problem means:', options: ['One query for a list, then one more query per row', 'Queries that return N+1 rows', 'A missing index'], answer: 0, explain: 'Fix with a join or eager loading.' },
  { q: 'Business rules in a layered backend belong in:', options: ['The service layer', 'The controller', 'The ORM schema'], answer: 0, explain: 'Controllers handle HTTP; repositories handle storage.' },
  { q: 'Sessions versus JWTs: a key advantage of server sessions is:', options: ['They can be revoked instantly on the server', 'They never need a cookie', 'They work without a server'], answer: 0, explain: 'A JWT stays valid until it expires unless you add a deny list.' },
  { q: 'A team of Kotlin developers wants identical sync logic on iOS and Android with native UIs. They should pick:', options: ['Kotlin Multiplatform for shared logic', 'Two separate codebases', 'A WebView'], answer: 0, explain: 'Share the logic, keep the UI native.' },
  { q: 'npm ci differs from npm install because it:', options: ['Installs exactly the lockfile and fails if it disagrees with package.json', 'Updates every package', 'Skips devDependencies by default'], answer: 0, explain: 'Repeatable CI installs.' },
  { q: 'A range of ~2.4.1 allows:', options: ['2.4.x from 2.4.1, not 2.5.0', 'Any 2.x', 'Only 2.4.1'], answer: 0, explain: 'Tilde allows patch updates.' },
  { q: 'Tree shaking removes:', options: ['Exports that nothing imports', 'Comments only', 'Tests from the repo'], answer: 0, explain: 'Needs ES modules to work well.' },
  { q: 'Which pair does the same job in JS and Python projects?', options: ['ESLint and Ruff', 'Vite and pytest', 'pnpm and Prettier'], answer: 0, explain: 'Both are linters (Ruff also formats).' },
  { q: 'React Server Components are good for:', options: ['Reading data on the server and sending no JS for that part', 'Handling clicks', 'Storing form state'], answer: 0, explain: 'Interactive parts stay client components.' },
  { q: 'A library with one maintainer, no release for two years and open security issues is:', options: ['A risky dependency to adopt', 'Fine because it is popular', 'Always better than writing your own'], answer: 0, explain: 'Check health before adopting.' },
  { q: 'Before publishing a package, check its contents with:', options: ['npm pack --dry-run', 'git status', 'npm audit'], answer: 0, explain: 'See exactly what goes in the tarball.' },
  { q: 'An offline-first mobile app should read its UI data from:', options: ['A local database, synced in the background', 'The API on every screen', 'Hard-coded JSON'], answer: 0, explain: 'The UI never waits on the network.' },
  { q: 'The first step when asked "which framework would you choose?" is:', options: ['State the constraints: team, users, deadline, hosting', 'Name the newest framework', 'Pick what the interviewer uses'], answer: 0, explain: 'Constraints decide the tool.' }
);
