# Software Engineering Platform

An interactive, offline learning platform for software engineering. It opens in a 3D Code Library with a bookshelf for each topic (programming languages, AI, cloud, security and more), and each shelf holds courses. It has seven complete language courses, **JavaScript**, **Python**, **TypeScript**, **SQL**, **Kotlin**, **Dart** and **Swift**, each beginner to advanced, next to courses on design, AI, cloud, data and tools. More languages and topics will follow.

**Live site: <https://ds-0277.github.io/software-engineering-platform/>**. Click it and you are in the 3D Code Library, nothing to install.

## How to use

**Online (easiest).** Open <https://ds-0277.github.io/software-engineering-platform/> in any modern browser (Chrome, Edge, Firefox or Safari, on a computer; a mouse or trackpad works best in the 3D room). Pick a section shelf, choose a course and start learning. Courses also have direct links: [JavaScript](https://ds-0277.github.io/software-engineering-platform/javascript/), [Python](https://ds-0277.github.io/software-engineering-platform/python/), [TypeScript](https://ds-0277.github.io/software-engineering-platform/ts/), [SQL](https://ds-0277.github.io/software-engineering-platform/sql/), [Kotlin](https://ds-0277.github.io/software-engineering-platform/kotlin/), [Dart](https://ds-0277.github.io/software-engineering-platform/dart/), [Swift](https://ds-0277.github.io/software-engineering-platform/swift/). The site updates by itself every time a change is merged into `main`.

**Offline on your own computer.**
1. Get a copy: click **Code > Download ZIP** on GitHub and unzip it, or run `git clone https://github.com/DS-0277/software-engineering-platform.git`.
2. Open it: double-click `index.html` (any computer) or `Software Engineering Platform.app` (Mac). Both take you into the 3D Code Library. Each course also has its own folder with its own `index.html` to open it directly: `javascript/`, `python/`, `typescript/`, `sql/`, `kotlin/`, `dart/`, `swift/`, `data-structures-algorithms/`, `devops/`, `computer-networking/`, `data-analytics/`, `data-science/`, `project-management/`. (The old `ts/` address still works and forwards to `typescript/`.) No install and no internet needed.
3. Get updates: run `git pull` inside the folder (or download the ZIP again).

**Your progress** (finished lessons, quiz answers, your code) is saved in the browser you use, so the live site and a downloaded copy keep separate progress.

**Mac app note.** The first time you open `Software Engineering Platform.app`, macOS may say it is from an unidentified developer: right-click it, choose **Open**, then **Open** again. Keep the app inside the folder.

## The JavaScript course

### How it is organised
12 chapters, 73 lessons. Every lesson has four tabs:
1. **Learn** - concepts in short sections with runnable examples
2. **Practice** - exercises with Run, Check my answer, Hint and Show solution
3. **Quiz** - multiple choice
4. **Project** - a bigger program to build (checked by tests, or by you for browser projects)

Chapters: 1 JavaScript Basics, 2 Functions, 3 Working with Data, 4 Under the Hood (memory, garbage collection, the engine, workers), 5 Object-Oriented JavaScript, 6 Asynchronous JavaScript, 7 Modern & Advanced JavaScript, 8 Design Patterns & Clean Code (plus performance), 9 JavaScript in the Browser (forms, canvas, rendering, accessibility, web security), 10 Testing & Tooling (unit tests, TDD and mocks, Node and npm, build tools), 11 Capstone Projects (a task manager, a bank, an expense dashboard, a snake game, an offline notes app and a spreadsheet engine), 12 JavaScript Interview Prep. General data structures and algorithms are left for a separate course; this one covers JavaScript's own tools (arrays, Map, Set, typed arrays). Then a 45-question Final Exam and a Playground.

Progress is saved in your browser (localStorage).

### Pictures and interactive widgets
Inside the **Learn** tab you will find 99 "Try it yourself" widgets (drag and drop, sliders, step-by-step simulators such as the event loop), including 26 3D scenes you can turn with the mouse (the call stack and heap, the prototype chain, garbage collection, the rendering pipeline and more), plus 21 simple pictures. They sit right after the section they explain. The 3D scenes use the same Three.js copy as the Code Library (`library/vendor/three.min.js`) and the scene helper in `python/visuals/kit.js`.

## The Python course

`python/index.html` opens the **Python Complete Course**, beginner to advanced. It uses the same lesson flow as the JavaScript course (Learn, Practice, Quiz, Project) and the same dashboard, progress saving, final exam and Playground.

It has 11 chapters and 69 lessons: Python Basics (including match and debugging); Data Structures (including collections and nested data); Functions (including functools and functional style); Errors, Files and Modules (including pathlib and logging); Object-Oriented Python (including attribute lookup and design patterns); Pythonic Power Tools (iterators, decorators, context managers, typing, itertools, dates and times, sorting with heapq and bisect); Advanced Python (memory, async, metaprogramming, performance, concurrency, inside CPython, packaging); Working with Data (text and Unicode, statistics and simulations, data pipelines, web data formats); Testing and Code Quality (unittest and pytest, test design, mocking, clean code); Capstone Projects (a library system, a sales data report, a calculator language, a text adventure engine, a job scheduler and a mini search engine); and Python Interview Prep. The final exam has 45 questions. General data structures and algorithms are left for a separate course; this one covers Python's own tools.

- **Real Python, offline.** Code runs in real CPython 3.13 ([Pyodide](https://pyodide.org), MPL-2.0) inside a Web Worker, so a loop that never ends is stopped after 5 seconds. Browsers will not let a page opened from a folder load `.wasm` files, so Pyodide is packed into plain `.js` files in `python/vendor/pyodide/` (made by `tools/build-pyodide.js`, see the top of that file). The first Run takes a few seconds while Python starts.
- **input() works.** Code that calls `input()` gets an Input box under its editor: type one answer per line.
- **Files and modules work.** Every run gets a fresh folder, so `open()` can write and read files and `import` can load a module you just wrote.
- **asyncio runs on a virtual clock**: `await asyncio.sleep(2)` returns at once, but events happen in the real order. `time.sleep()` does the same.
- Exercise checks are written in Python with `test(name, fn)`, `assert_equal(actual, expected)`, `output()`, `captured(fn)`, `uses("For")` and friends (see `python/sandbox.js`).
- 64 interactive widgets (16 of them 3D scenes you can turn, built with Three.js) and 28 pictures live in `python/visuals/`.

Lessons live in `python/lessons/chNN-*/NN-*.js` (two-digit chapter folders) and are written like JavaScript lessons, except that code is written as `` py`...` `` (backslashes stay as typed). After adding a lesson file, run `node tools/python-index.js` to update the script list in `python/index.html`, and add the lesson id to `python/lessons/chapters.js`.

## The TypeScript course

`typescript/index.html` opens the **TypeScript Complete Course**, beginner to advanced, with the same lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground.

It has 11 chapters and 61 lessons: TypeScript Basics (types, arrays and tuples, functions, objects, type inference, structural typing); Building Types (interfaces, unions, narrowing, intersections, enums, advanced function types); Classes (including mixins and advanced class patterns); Generics (keyof, constraints, utility types, variance, steering inference); Type-Level Programming (conditional, mapped, template literal and recursive types, satisfies, type challenges, variadic tuples, declaration merging); Async, Errors and Modules (runtime validation, iterators, typed async patterns); TypeScript in Practice (tsconfig, the DOM, decorators, declaration files, patterns, migrating from JavaScript, testing, building and publishing); Real-World Type Design (domain modelling, typed translations, dependency injection, typing UI components); Inside the Compiler (how tsc works, reading errors and type performance); Capstone Projects (a typed store, a typed API client, a type-safe router, a typed form library and a workflow engine); and TypeScript Interview Prep. It has 65 widgets (13 of them 3D) and 17 pictures. The final exam has 45 questions.

- **The real compiler, offline.** Code is type-checked by TypeScript 6.0.3 (Apache-2.0), the last version written in JavaScript, packed into `typescript/vendor/` by `tools/build-typescript.js`. `ts/tsengine.js` checks and compiles, `ts/tsrunner.js` runs that in a Web Worker, and the JavaScript then runs in the same sandbox as the JavaScript course. Type errors are shown under the editor and stop the run.
- **Type checks in exercises.** Checks are written in TypeScript: `// @check: name` blocks hold compile-time checks (`typeIs<Equal<A, B>>()`, `// @ts-expect-error`), and `test()`, `assertEqual()`, `assertThrows()`, `assertRejects()` and `output()` run at run time.
- **A fake network and clock.** `fetch` talks to a pretend server at `https://api.example.com` (`/users`, `/todos`, errors and slow replies), and timers run on a virtual clock, so async lessons are fast and repeatable.
- Some exercises have several files (including `.d.ts` files), some build web pages (checked in the browser), and a first line such as `// @tsconfig: {"noUncheckedIndexedAccess": true}` changes compiler options for one example (true/false flags only, including `erasableSyntaxOnly`).
- Pictures, widgets and 3D scenes live in `typescript/visuals/` (`widgets-expand.js` holds the ones added with the 11-chapter expansion).

Lessons live in `typescript/lessons/chNN-*/NN-*.js`, with code written as `` ts`...` `` (backslashes stay as typed). After adding a lesson file, run `node tools/typescript-index.js` and add the lesson id to `typescript/lessons/chapters.js`.

## The SQL course

`sql/index.html` opens the **SQL Complete Course**, beginner to advanced, with the same lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground. It teaches the SQL language itself (not database internals).

It has 11 chapters and 57 lessons: Foundations; Working with Values (text, numbers, dates, CASE, types); Aggregates and Grouping; Joins; Subqueries, Sets and CTEs; Creating Tables (constraints, foreign keys, design, changing a schema); Changing Data (INSERT, UPDATE, DELETE, upserts, transactions); Advanced Querying (window functions, frames, LAG/LEAD, recursive CTEs, views, JSON); More SQL Tools (indexes and EXPLAIN, efficient SQL, triggers, generated columns and temporary tables, readable SQL); SQL in the Real World (SQL from app code, SQL injection, analytics patterns, cleaning data, a dialect tour); and Capstone Projects (store analytics, a library management system, music streaming insights). The final exam has 35 questions.

- **Two real databases, offline.** SQLite 3.55 (WebAssembly, the default) and PostgreSQL 19 ([PGlite](https://pglite.dev), Apache-2.0), packed into `sql/vendor/` by `tools/build-sqlite.js` and `tools/build-pglite.js`. Learners switch engines with the SQLite / PostgreSQL toggle; the choice is remembered. PostgreSQL loads the first time it is picked (about 8 MB). Queries run in a Web Worker and are stopped after 5 seconds.
- **Practice databases.** Every Run starts from a fresh copy of one of the databases in `sql/data/datasets.js` (bookshop, school, company, streaming, JSON profiles, a messy import, or empty). The **Tables** button shows their tables and columns.
- **Checks.** Exercise checks are JavaScript run against the learner's database: `expectSolution({ ordered })` compares the result with the task's own solution, and `query()`, `count()`, `columns()`, `tables()`, `indexes()`, `triggers()`, `rejects()` and `uses()` look at what the learner built (see `sql/sqlcore.js`).
- **One lesson, two engines.** Any lesson value can be `{ sqlite: …, postgres: … }` where the engines differ, and examples can be marked `only: 'postgres'`.
- Pictures and widgets live in `sql/visuals/`; most widgets run real queries on the chosen engine.

Lessons live in `sql/lessons/chN-*/NN-*.js`, with SQL written as `` sql`...` ``. After adding a lesson file, run `node tools/sql-index.js` and add the lesson id to `sql/lessons/chapters.js`. `node tests/verify-sql.js` runs every example, solution and starter on both engines (`SQL_ENGINES=sqlite` for a quicker run).

## The Kotlin course

`kotlin/index.html` opens the **Kotlin Complete Course**, beginner to advanced, with the same lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground.

It has 16 chapters and 96 lessons: Getting Started; Decisions, Loops and Functions; Null Safety; Classes and Objects; Modelling with Types (sealed types, value classes, delegation); Lambdas and Functional Kotlin; Collections and Sequences; Generics and the Type System; The Advanced Toolkit (operators, builders, context parameters, reflection, code generation); Coroutines; Flow; Java Interop and Libraries (Gradle, JSON, files, time); Testing and Quality; Kotlin in the Real World (Compose, Ktor, Multiplatform, command-line tools); Capstone Projects (six); and Interview Prep. The final exam has 60 questions.

- **The real compiler, offline.** Code is compiled by Kotlin 2.5.0 itself, packed into `kotlin/vendor/` (see the README there for sources and licences) together with the standard library, kotlinx.coroutines and kotlin.test. The first run in a lesson takes a few seconds while the compiler starts. It needs a current browser with WebAssembly garbage collection. It is tested in Chromium (Chrome, Edge); older versions of Firefox and Safari cannot run the code.
- **A virtual clock.** `delay` keeps the right order but takes no real time.
- **What cannot run in a browser** (Android, Ktor servers, the serialization plugin, `java.*`) is shown as read-only code with its output.
- Pictures, labs and 3D scenes live in `kotlin/visuals/`: `ktinfo.js` (infographics written as data), `ktlab.js` (2D labs), `kt3d.js` (3D labs) and one `chNN.js` per chapter. The rooms, figures and pictures were made in Blender with the scripts in `tools/kotlin-3d/`.
- **Checks.** `node tests/verify-kotlin.js` compiles and runs every example, solution and prediction. It needs Node 22 or newer to compile. Results are stored in `tests/kotlin-verified.json`, so an older Node (as on GitHub) checks that every program is unchanged since it last passed. `node tests/verify-kotlin-visuals.js` opens the lessons at six widths and fails if any text overlaps or leaves its box.

After adding a lesson or visual file, run `node tools/kotlin-index.js` and add the lesson id to `kotlin/lessons/chapters.js`.

## The Dart course

`dart/index.html` opens the **Dart Complete Course**, beginner to advanced, with the same lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground. It covers the language only; Flutter has its place in the Frameworks, Libraries & Tools course.

It has 17 chapters and 100 lessons: Getting Started; Decisions, Loops and Functions; Null Safety; Classes and Objects; Mixins, Modifiers and Extensions; Records and Patterns; Functions as Values; Collections; Generics; Futures and async; Streams; Isolates; Libraries and Packages; Testing and Quality; Dart in the Real World (command-line tools, servers, the browser, C libraries); Capstone Projects (six); and Interview Preparation and Review. The final exam has 60 questions.

- **The real compiler, offline.** Code is compiled by the Dart team's own DartPad toolchain (Dart 3.14), packed into `dart/vendor/` (see the README there for sources and licences). It needs Chrome or Edge 130 or newer; Firefox and Safari can read the lessons but not run the code.
- **A virtual clock.** Timers and `Future.delayed` keep the right order but take no real time.
- **Stand-ins.** `dart:io` (files, keyboard), `dart:isolate`, `package:test`, `package:fake_async` and `package:http` (with a small practice server) do not exist in a browser, so `dart/dtlibs.js` contains small versions of them. Everything else that cannot run there, such as shelf or FFI, is shown as read-only code.
- Pictures, labs and 3D scenes use the toolkits of the Kotlin course (`kotlin/visuals/kt3d.js`, `ktinfo.js`, `ktlab.js`), with one `dart/visuals/chNN.js` per chapter. The railway station, freight yard and engine shed and all trains were made in Blender with the scripts in `tools/dart-3d/`.
- **Checks.** `node tests/verify-dart.js` compiles and runs every example, solution and prediction in Chromium (needs Playwright) and stores the results in `tests/dart-verified.json`. Without a browser, as on GitHub, it checks that every program is unchanged since it last passed. `node tests/verify-dart-visuals.js` opens the lessons at six widths and fails if any text overlaps or leaves its box.

After adding a lesson or visual file, run `node tools/dart-index.js` and add the lesson id to `dart/lessons/chapters.js`.

## The Swift course

`swift/index.html` opens the **Swift Complete Course**, beginner to advanced, with the same lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground. It covers the language only; SwiftUI and Xcode have their place in the Frameworks, Libraries & Tools course.

It has 17 chapters and 110 lessons: Getting Started; Decisions, Loops and Functions; Optionals; Structs, Classes and Properties; Enums and Pattern Matching; Closures and Functional Style; Collections; Protocols and Extensions; Generics; Errors; Memory; Concurrency; Ownership and Speed; Special Syntax; Swift in the Real World; Capstone Projects (six); and Interview Prep and Final Exam. The final exam has 60 questions.

- **The real compiler, offline.** Swift 6.3.3 runs in the page as WebAssembly, in the Swift 6 language mode, packed into `swift/vendor/` (about 80 MB; see the README there for sources, licences and limits). It is loaded only when you first run something, and it needs a computer with a few GB of free memory. On phones the lessons can be read, but code does not run.
- **Stand-ins.** This compiler has no macros, no regex literals and no Foundation, so `swift/support/` contains small versions of what the lessons use from `Foundation` and `Testing` (`#expect` and friends). New features of Swift 6.4 are labelled and shown with their expected output.
- **A virtual clock.** `Task.sleep` keeps the right order but takes no real time.
- Pictures, labs and 3D scenes use the toolkits of the Kotlin course, with one `swift/visuals/chNN.js` per chapter. Swift Harbour (harbour, quay, boathouse and all boats) was made in Blender with the scripts in `tools/swift-3d/`.
- **Checks.** `node tests/verify-swift.js` compiles and runs every example, solution and prediction in Chromium (needs Playwright) and stores the results in `tests/swift-verified.json`. Without a browser, as on GitHub, it checks that every program is unchanged since it last passed. `node tests/verify-swift-visuals.js` opens the lessons at six widths and fails if any text overlaps or leaves its box.

After adding a lesson or visual file, run `node tools/swift-index.js` and add the lesson id to `swift/lessons/chapters.js`. After changing `swift/support/`, run `node tools/build-swift.js`.

## The Data Structures & Algorithms course

`data-structures-algorithms/index.html` opens the **Data Structures & Algorithms** course, beginner to advanced, with the usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving, final exam and Playground. It is about ideas that work in every language; language features stay in the language courses.

It has 23 chapters and 156 lessons: Thinking in Algorithms; Big-O; Arrays and Strings; Linked Lists; Stacks and Queues; Hash Tables; Recursion; Searching; Sorting; Trees; Balanced Trees; Heaps; Tries and Text Search; Graphs; Shortest Paths and Networks; Greedy Algorithms; Backtracking and Games (with minimax); Dynamic Programming; Bits, Numbers and Chance; Advanced Structures; Hard Problems; Capstone Projects (six, each with a playable version); and Interview Prep and Final Exam. 17 chapters end with a problem set of six graded problems. The final exam has 80 questions and shows the result by chapter.

- **Languages.** Everything runs in real Python (the engine of the Python course, `python/vendor/`). The core lessons also have a JavaScript version: switch with the two buttons above the code.
- **The algorithm player** (`visuals/algo.js`) runs an algorithm on your own input, step by step, forward and back, with a live count of the work. `visuals/town.js` builds the 3D scenes of Parcel Town, made in Blender with the scripts in `tools/dsa-3d/`. The other pictures and labs use the toolkits of the Kotlin course. One `visuals/chNN.js` per chapter.
- **Checks.** `node tests/verify-dsa.js [chapter]` runs every example, solution, starter and exam program, and compares each algorithm in the player with the Python code that is shown beside it. `node tests/verify-dsa-visuals.js [lesson ids]` opens the lessons at six widths and fails if any text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/dsa-index.js` and add the lesson id to `data-structures-algorithms/lessons/chapters.js`.

## The DevOps course

`devops/index.html` opens the **DevOps** course, beginner to advanced, with the usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving and final exam. All lessons work on one running project, the ordering app of Harbour Café, and the 3D scenes take place in its harbour.

It has 27 chapters and 164 lessons: What DevOps Is; Linux; Bash, JSON and YAML; Networking; Git; CI/CD (integration, then delivery and deployment); How Containers Work; Dockerfiles; Docker and Compose; Kubernetes in nine chapters (cluster, workloads, networking, configuration and storage, scaling, security, operating, Helm and Kustomize, GitOps); Infrastructure as Code; Ansible and Images; Observability; Reliability; Supply Chain Security; Platforms, Cost and AI; Capstone Projects (five); and Interview Prep and Final Exam. Nine lessons are break-fix sets. The final exam has 100 questions and shows the result by chapter.

- **Practice without installing anything.** Chapters 2, 3 and 8 use a real small Linux computer that runs in the page (`devops/engine/linux.js`, only started when needed). Helm, Kustomize, PromQL, the checks for Dockerfiles, workflows and manifests, and the reading of OpenTofu files are the real programs, compiled to WebAssembly (`tools/devops-optools/`). Docker, Kubernetes, GitHub Actions, Argo CD, Ansible, the cloud and the servers are simulated by `devops/engine/`: one small world with its own clock, in which all of them work together. The pages say which is which. Optional "On your computer" boxes show the same with the real tools.
- **Consoles.** `devops/console.js` draws files, terminal and boards (cluster, pipeline, dashboard and so on). A goal is a check on the state of the world, so every way that works is right.
- **Visuals.** `devops/visuals/chNN.js` holds the 3D scenes, labs and infographics, `labs-NN.js` the consoles inside the lessons. The harbour was made in Blender with the scripts in `tools/devops-3d/`.
- **Checks.** `node tests/verify-devops.js [chapter ...]` solves every simulated exercise and fails if a goal is met at the start or missed at the end. `node tests/verify-devops-linux.js [ids]` does the same on the real Linux, and `node tests/verify-devops-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (both need Playwright).
- **Included programs and licences:** `devops/vendor/README.md`.

After adding a lesson or visual file, run `node tools/devops-index.js` and add the lesson id to `devops/lessons/chapters.js`.

## The Computer Networking course

`computer-networking/index.html` opens the **Computer Networking** course, beginner to advanced, on the "Networking Engineering" shelf, with the usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving and final exam. The lessons follow one small company, Birch & Co., and the 3D scenes take place on a wooden model railway.

It has 27 chapters and 168 lessons: What a network is; Reading packets; Cables; Ethernet; VLANs; Wi-Fi; IPv4; IPv6; DHCP, NAT and ICMP; Routing; OSPF; BGP; TCP and UDP; QUIC; Network programming in Python; DNS; TLS and HTTPS; HTTP; Mail, files, time and voice; Security; VPNs; Offices, data centres and wide areas; Linux, cloud, mobile and satellite networks; Automation; Troubleshooting; Capstones; Interviews and a 100-question final exam.

- **A network in the page.** `computer-networking/engine/` simulates frames, packets and protocols byte by byte: switches with spanning tree, routers with OSPF and BGP, TCP, TLS, DNS, Wi-Fi, firewalls, tunnels. Consoles follow the usual commands of switches, routers, Linux, Windows and macOS, and Python programs run on the simulated computers. Nothing leaves the page.
- **Labs.** `computer-networking/lab.js` draws the map, the consoles and the packet list. A goal is a check on the state of the network, so every way that works is right.
- **Visuals.** `computer-networking/visuals/chNN.js` holds the 3D scenes, labs and infographics. The railway was made in Blender with the scripts in `tools/networking-3d/`.
- **Checks.** `node tests/verify-networking.js [chapter ...]` solves every lab and fails if a goal is met at the start or missed at the end. `node tests/verify-networking-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/networking-index.js` and add the lesson id to `computer-networking/lessons/chapters.js`.

## The Data Analytics course

`data-analytics/index.html` opens the **Data Analytics** course, beginner to advanced, on the "Data Analytics & Data Science" shelf, with the usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving and final exam. The lessons follow one small company, Fern & Field, with three plant shops and an online shop, and the 3D scenes take place in its wooden greenhouse, potting shed and shop.

It has 29 chapters and 200 lessons: What an analyst does; Asking the right question; Where data comes from; Spreadsheets (two chapters); Cleaning; Power Query; SQL for analysis; Describing data; How sure are we; Relationships and causes; Exploring; Charts; Business metrics; Customers and products; Time and forecasts; Why a number moved; Data models; DAX; Dashboards; Tableau (views, calculations, dashboards); Telling the story; Trust, privacy and sharing; Working with AI; The working analyst; Capstones (five); Interview prep and a 100-question final exam. 13 lessons are fix-it sets.

- **Tools in the page.** `data-analytics/desks/` holds a spreadsheet, a query editor in the style of Power Query, an SQL desk (SQLite, from the SQL course), a chart maker, and two BI desks in the style of Power BI and Tableau. They run on our own small engines in `data-analytics/engine/` (spreadsheet formulas, M, DAX, Tableau calculations). Nothing leaves the page. They cover what the course needs, not the whole of the real programs.
- **Data.** `data-analytics/engine/data.js` works out the invented company's data from one seed (about 31,000 sales lines, with a few things hidden in it on purpose). `playground.js` opens the tools on this data to try things freely.
- **Visuals.** `data-analytics/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The rooms were made in Blender with the scripts in `tools/data-analytics-3d/`.
- **Checks.** `node tests/verify-data-analytics.js [chapter ...]` solves every exercise and fails if a goal is met at the start or missed at the end. `node tests/verify-data-analytics-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/data-analytics-index.js` and add the lesson id to `data-analytics/lessons/chapters.js`.

## The Data Science course

`data-science/index.html` opens the **Data Science** course, the second one on the "Data Analytics & Data Science" shelf. It continues where Data Analytics ends, with the same small company, Fern & Field, and its new trial garden. The usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving and final exam are the same as in the other courses.

It has 30 chapters and 203 lessons: What a data scientist does; Working in a notebook; NumPy; pandas (two chapters); Bigger data; Preparing data; Charts in Python; Probability; Distributions; Estimating; Hypothesis tests; Bayesian thinking; Designing experiments; A/B tests; Linear regression; Other outcomes; Causes without an experiment; Predicting; Features; Models for tables; Judging yes-or-no models; Trusting a model; Groups and patterns; Forecasting; Text as data; R basics; The working data scientist; Capstones (five); Interview prep and a 100-question final exam.

- **Notebooks in the page.** `data-science/desks/` is the notebook, `data-science/engine/` runs its cells with real Python (Pyodide, with pandas, SciPy, statsmodels, scikit-learn, Matplotlib and seaborn) or real R (webR), packed in `data-science/vendor/` (about 79 MB, loaded piece by piece when needed). Nothing leaves the page.
- **Data.** `data-science/engine/garden.js` works out 43 practice tables from seeds, with a known truth hidden in each. The company tables come from `data-analytics/engine/data.js`. `playground.js` opens an empty notebook with all of them.
- **Visuals.** `data-science/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The rooms were made in Blender with the scripts in `tools/data-science-3d/`.
- **Checks.** `node tests/verify-data-science.js [chapter ...]` solves every notebook and runs every example with the page's own Python and R. What passed is kept in `tests/datascience-verified.json` and only runs again after a change. `node tests/verify-data-science-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/data-science-index.js` and add the lesson id to `data-science/lessons/chapters.js`.

Power BI, Excel, Power Query and Tableau are trademarks of their owners. The course isn't connected with them.

## The Project Management course

`project-management/index.html` opens the **Project Management** course on the "Project Management" shelf. It follows two projects of the small company Fern & Field: a garden café that is built with a plan, and an ordering app that grows in sprints. The usual lesson flow (Learn, Practice, Quiz, Project), dashboard, progress saving and final exam are the same as in the other courses.

It has 28 chapters and 180 lessons: What project management is; Choosing a way of working; Starting a project; Stakeholders and communication; Scope and requirements; Estimating; Building a schedule; Dates you can trust; Budget and cost; Earned value; Risk; Quality; Suppliers and contracts; Agile foundations; Scrum; Backlogs and user stories; Kanban and flow; Tracking and forecasting agile work; Several teams and hybrid projects; Leading people; Keeping a project on track; Software projects; Project tools; AI, sustainability and ethics; Closing a project; Programmes and portfolios; Capstone projects (five); Interview prep and a 100-question final exam.

- **Tools in the page.** `project-management/desks/` holds the planner (`planner.js`, with the engine in `engine/plan.js`: critical path, resources, baselines, simulation), the board (`board.js`: sprints, limits, JQL-style search), the project simulations (`sim.js`) and the document desk (`doc.js`). The spreadsheet comes from `data-analytics/`. `playground.js` opens all of them empty, for a project of your own.
- **Visuals.** `project-management/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The rooms were made in Blender with the scripts in `tools/project-management-3d/`.
- **Checks.** `node tests/verify-project-management.js [chapter ...]` solves every exercise. `node tests/verify-project-management-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/project-management-index.js` and add the lesson id to `project-management/lessons/chapters.js`.

Jira, Microsoft Project, PMP, CAPM, PRINCE2 and SAFe are trademarks of their owners. The course isn't connected with them.

## The Software Development Life Cycle course

`sdlc/index.html` opens the **Software Development Life Cycle** course on the "SDLC" shelf. It teaches the way from a problem to software that lasts, and how to choose the technology for each phase. Learners work in a small studio that builds Plant Clinic for the company Fern & Field: a web page, a phone app and a desktop program for the front desk.

It has 31 chapters and 221 lessons in six phases. Start here: What the life cycle is; Life cycle models; How to choose technology. **Analysis:** Discovery and feasibility; Requirements; Modelling the solution; Proposals and agreements with clients; Agreements inside the team. **Design:** Interface design; Architecture; User-facing stack (web, mobile, desktop); Backend; Data storage; Hosting and outside services; Whole stacks side by side. **Implementation:** Setting up the project; Writing the code as a team; Reviews and code quality. **Testing:** Planning and designing tests; Functional testing; Non-functional testing; Specialised and AI-assisted testing. **Deployment and maintenance:** Releasing; Running and supporting; Maintaining and changing. **Across all phases:** Security and privacy; Measuring and improving the workflow; AI in every phase; Different products, different life cycles; Capstone projects (five); Interview prep and a 100-question final exam.

- **Tools in the page.** `sdlc/desks/` holds the stack chooser (`stack.js`, with its lists in `engine/catalog.js`; the scores are the course's own judgement, with a date), "three years later" (`years.js`), the trace map (`trace.js`), the pipeline (`pipe.js`) and the code bench (`code.js`). The board, the simulations and the document desk come from `project-management/`, the spreadsheet from `data-analytics/`. `playground.js` opens them for a project of your own.
- **Visuals.** `sdlc/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The rooms were made in Blender with the scripts in `tools/sdlc-3d/`.
- **Checks.** `node tests/verify-sdlc.js [chapter ...]` solves every exercise. `node tests/verify-sdlc-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/sdlc-index.js` and add the lesson id to `sdlc/lessons/chapters.js`.

The lessons about contracts explain what such papers are for. They aren't legal advice. Product names are trademarks of their owners; the course isn't connected with them.

## The AI Engineering course

`ai-engineering/index.html` opens the **AI Engineering** course: 15 chapters and 80 lessons on building products with large language models, with three capstones and a final exam. Code runs offline in the page against a toy model kit (the global `AI` object), so no API key is needed.

- **Python first, JavaScript second.** The switch in the sidebar and above every piece of code changes the language of the whole course: code, instructions, names in the text, checks and the Playground. The choice is remembered. Finished work counts for both languages; saved code is kept apart.
- **How it is stored.** `ai-engineering/lessons/` holds the text and the JavaScript. `ai-engineering/python/` has one file per lesson with the Python code and the words that differ; `languages.js` puts the chosen one in place (its header explains the format, and another course can use it too). When you change a lesson, change its file in `python/` as well: the tests say so if you forget.
- **The toy kit in both languages.** `lessons/00-ai-kit.js` and `lessons/00-law-kit.js` are the JavaScript kit and hold the data; `python/00-kit.js` is the same kit for Python programmers (`AI.chat(messages=...)`, snake_case, dicts).
- **Downloads.** The law library (Lesson 6.8) and the shipping capstone (Lesson 15.3) come as a Python and a Node.js project. Both use only the standard library.
- **Tests.** `node tests/verify-ai-python.js` runs every Python example, solution and starter in real Python, compares both kits on every question in the course, checks the switch, and runs the tests inside the two Python downloads.

## The Agentic Coding course

`agentic-coding/index.html` opens the **Agentic Coding** course on the "AI Engineering" shelf. It teaches building software with AI agents while staying responsible for the result. Learners build Market Day, a pre-order app for a small farmers' market. Worked examples use Claude Code; a switch shows the same step in Codex and Grok Build (called Cursor until November 2026).

It has 28 chapters and 174 lessons: What agentic coding is; The tools; Your first session; Git as your safety net; Giving a good task; Context; Project instructions; Plans and specifications; Checks the agent can run; Reviewing agent code; When it goes wrong; Permissions and safe rooms; Security; Connecting tools; Skills, commands and plugins; Hooks; Subagents; Several agents at once; Long runs and automation; Code that already exists; Interfaces with agents; Data and services; Market Day, from idea to launch; Working in a team; Cost and results; Staying good at this; Capstones (five); Interview and a 100-question final exam. Building your own agents isn't part of it.

- **The practice agent.** `agentic-coding/desks/agent.js` is a simulated agent, not a real AI: it follows a script that depends on the learner's brief, and the page says so. The tests it runs are real. It works offline, with no account or API key.
- **Other tools in the page.** `agentic-coding/desks/` also holds the context shelf (`shelf.js`), the review desk (`diff.js`), the rules bench (`rules.js`) and the Git yard (`git.js`). The code bench comes from `sdlc/`, simulations and documents from `project-management/`, the spreadsheet from `data-analytics/`. `playground.js` opens them for a project of your own.
- **Visuals.** `agentic-coding/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The rooms were made in Blender with the scripts in `tools/agentic-coding-3d/`.
- **Checks.** `node tests/verify-agentic-coding.js [chapter ...]` solves every exercise. `node tests/verify-agentic-coding-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/agentic-coding-index.js` and add the lesson id to `agentic-coding/lessons/chapters.js`.

## The Building AI Agents course

`building-ai-agents/index.html` opens the **Building AI Agents** course on the "AI Engineering" shelf. It starts where the tool and agent chapters of the AI Engineering course end, and builds an agent from scratch before it looks at frameworks. Everything is in Python; the core building chapters (3 to 11) also show JavaScript. Learners build Pip, the front desk agent of the bicycle workshop Spoke & Bell.

It has 30 chapters and 190 lessons: What an agent product is; The model inside; Your first agent from scratch; Tools agents use well; Building MCP servers; Instructions and skills; Managing context; Planning and checking; Memory; Finding knowledge; Work that lasts for days; People in charge; Identity and permissions; Sandboxes and running code; Attacks and defences; Testing agents; Finding and fixing faults; Teams of agents; Agents in other companies; A research agent; Browser and computer agents; Voice agents; Data and paperwork agents; A tiny coding agent; Frameworks and platforms; The screen around the agent; Running it every day; Rules, trust and value; Capstone projects; Interview and final exam. There are five capstones and a final exam with 100 questions.

- **The practice model.** `building-ai-agents/engine/spoke.py` holds a practice model, the pretend workshop and an agent loop. The model is a script, not a real AI, and the page says so: its scores teach the method and say nothing about real models. It works offline, with no account or API key. `engine/kit.js` is its twin in JavaScript; `node tests/building-ai-agents-parity.js` checks that both behave the same.
- **Tools in the page.** `building-ai-agents/desks/` holds the run viewer (`runs.js`), the attack desk (`attack.js`), the team board (`team.js`) and the browser yard (`browser.js`). `playground.js` opens them for experiments of your own.
- **Visuals.** `building-ai-agents/visuals/chNN.js` holds the 3D scenes, small labs and infographics. The workshop was made in Blender with the scripts in `tools/building-ai-agents-3d/`.
- **Checks.** `node tests/verify-building-ai-agents.js [chapter ...]` runs every example and solves every exercise. `node tests/verify-building-ai-agents-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box (needs Playwright).

After adding a lesson or visual file, run `node tools/building-ai-agents-index.js` and add the lesson id to `building-ai-agents/lessons/chapters.js`.

The tools, prices and studies were checked in December 2026 and change quickly. Product names are trademarks of their owners; the course isn't connected with them.

## The UX/UI Design course

`ux-ui-design/index.html` opens the **UX/UI Design** course on the "UX/UI Design" shelf. It goes from a person with a problem to a screen that works for everyone. Learners help Lantern Ferries, a small (invented) ferry company, with its website, its phone pages and its ticket machine.

It has 35 chapters and 237 lessons: What UX and UI are; How people see, think and act; Judging a design; Planning research; Talking, watching and asking; Making sense of it; From problem to ideas; Organising information; User flows and interaction; Sketches and wireframes; Words in the interface; Prototypes and usability tests; Layout and spacing; Type; Colour; Icons, style and mockups; Motion; Buttons, menus and dialogs; Forms; Every state; Lists, tables and dashboards; Phones, tablets and other screens; Accessibility; Languages, ages and cultures; Honest design; Figma: drawing screens; Figma: components, variables, prototypes; Design systems; Design in the browser; Designing with AI, and for AI; Working with developers; After the launch; Design at work; Capstone projects; Portfolio, interview and final exam. There are five capstones and a 100-question final exam.

- **Tools in the page.** `ux-ui-design/desks/` holds the design board (`frame.js`, which measures contrast, size and space), the note wall (`wall.js`), the user flow desk (`flow.js`) and the live HTML and CSS bench (`live.js`). `playground.js` opens them for experiments of your own. Simulations and documents come from `project-management/`. The checks measure facts, not taste, and the page says so.
- **Visuals.** `ux-ui-design/visuals/uxkit.js` is the drawing kit, and `chNN.js` holds the labs and infographics. The 3D rooms were made in Blender with the scripts in `tools/ux-ui-design-3d/`.
- **Checks.** `node tests/verify-ux-ui-design.js [chapter ...]` solves every exercise. `node tests/verify-ux-ui-design-visuals.js [lesson ids]` measures at six widths that no text overlaps or leaves its box, and `node tests/verify-ux-ui-design-live.js [lesson ids]` solves the live HTML and CSS benches in a real browser (both need Playwright).

After adding a lesson or visual file, run `node tools/ux-ui-design-index.js` and add the lesson id to `ux-ui-design/lessons/chapters.js`.

Tools, prices and laws were checked in December 2026 and change quickly. Product names are trademarks of their owners; the course isn't connected with them.

## The Software Architecture course
`software-architecture/index.html` opens **Software Architecture**, course 1 of 2 on the "System Design and Software Architecture" shelf (System Design follows). It teaches how to shape a system: qualities, styles, decisions and trade-offs. All 12 chapters are ready (Foundations; Quality Attributes; Modularity and Components; Single-Deployment Styles; Distributed Styles; Domain-Driven Design for Architects; Communication and Integration; Security Architecture; Documenting and Deciding; Architecture Case Studies; Architecture Interviews and Career; Capstone Projects), plus a final exam.

- **Mostly no code.** Practice tasks are design tasks on a drag-and-drop canvas (checked against a rubric, with a model answer), simulator labs, estimates, scenarios and written decisions. A few runnable JavaScript exercises appear where code teaches better.
- **The design kit** (`design-kit/`, shared with the System Design course): `core.js` (component types, a seeded traffic simulator that runs in the browser and in Node, rubric checks), `canvas.js` (the design canvas), `lab.js` (the 3D traffic lab with a 2D fallback), `exercises.js` (the design, sim, estimate, scenario, decision and steps exercise kinds), `studio.js` (the Design Studio playground), `design-kit.css`.
- Lessons live in `software-architecture/lessons/chN-*/NN-*.js`; pictures and widgets in `software-architecture/visuals/`. After adding a file run `node tools/design-index.js`. `node tests/verify-design.js` checks every rubric, simulator target and exercise.

## The System Design course
`system-design/index.html` opens **System Design**, course 2 of 2 on the same shelf (take Software Architecture first). It teaches how to build systems that scale and stay up. All 12 chapters are ready (Foundations; The Request Path; Scaling; Caching; Data at Scale; Asynchronous and Event-Driven Systems; Reliability; Observability and Operations; Case Studies I: Classic Systems; Case Studies II: Large-Scale Systems; System Design Interview Prep; Capstone Projects), plus a 60-question final exam.

- Built on the same design kit as Software Architecture, plus `system-design/visuals/sd-kit.js` (tabs, sliders, stat tiles and charts for the 2D widgets). Most chapters have 3D step-by-step scenes (`DK.story`) in the shared warm style.
- Lessons live in `system-design/lessons/chNN-*/NN-*.js`; widgets in `system-design/visuals/widgets-chN.js`, placed by `system-design/visuals/visuals.js`. After adding a file run `node tools/design-index.js`; `node tests/verify-design.js` checks both design courses.

## The Computer Fundamentals course
`computer-fundamentals/index.html` opens **Computer Fundamentals**, on the "Miscellaneous" shelf. It teaches how computers really work, from bits and transistors to operating systems and browsers, for complete beginners. All 18 chapters are ready (How a Computer Works; Binary and Data; Logic and Circuits; The CPU; Other Processing Units; Memory; Storage; Motherboard, Buses and Ports; Input, Output and Devices; Operating System Core Concepts; A Tour of Operating Systems; Translators, Compilers and Interpreters; Virtualization and Containers; How Browsers Work; Internet Basics; Security Fundamentals; Performance and Troubleshooting; Capstones and Final Exam), with a final exam covering every chapter. Databases and networking are only touched lightly, since they get their own courses.

- Built on the design-course engine (design kit exercise kinds, `DK.story` 3D scenes, `sd-kit.js` tabs and sliders) in the warm theme. `computer-fundamentals/lessons/00-cf-kit.js` is the toy computer kit: a 100-cell stored-program machine with its own assembly language, plus text and byte helpers, available as the global `CF` in learner code and as `window.CFKIT` in widgets. `computer-fundamentals/visuals/cf-3d.js` has the course's 3D helpers.
- Lessons live in `computer-fundamentals/lessons/chNN-*/NN-*.js`; widgets in `computer-fundamentals/visuals/widgets-chN.js`, placed by `computer-fundamentals/visuals/visuals.js`. After adding a file run `node tools/design-index.js`; `node tests/verify-design.js` checks it with the other design-engine courses.

## The Frameworks, Libraries & Tools course
`frameworks-libraries-tools/index.html` opens **Frameworks, Libraries & Tools**, on the "Miscellaneous" shelf. It shows how real software is built with the tools and frameworks professionals use. All five parts are ready: 31 chapters, 272 lessons and a 205-question final exam. Part 1 is the everyday toolbox (What frameworks, libraries and tools are; Your development environment; Git and GitHub; Package managers and dependencies; Modules, transpilers and bundlers; Code quality tools; Testing tools). Part 2 is web frontend (How frontend frameworks work; React in depth; Vue in depth; Angular in depth; Svelte, Solid and Web Components; Styling and UI libraries; React data, routing and forms; Meta-frameworks and hosting). Part 3 is backend (How backend frameworks are structured; Node.js backend frameworks; Python backend frameworks; APIs, data access and integration libraries; Backend frameworks in other languages). Part 4 is mobile (Mobile app foundations; SwiftUI and Xcode in depth, 24 lessons; Jetpack Compose and Android Studio in depth, 26 lessons; Cross-platform mobile and desktop; Flutter in depth for mobile, web and desktop; React Native and Expo in depth, 26 lessons), with simulated Xcode, Android Studio and VS Code labs where you change real-looking code and watch a phone. Exercises run real React 19, Vue 3, Vue Router and Pinia in the browser, and backend exercises run on an in-browser Express look-alike; Python, Java, C#, Ruby, PHP, Go and Rust code is shown to read, with exercises that rebuild each framework's key mechanism in JavaScript. Part 5 puts it together (Developer tools and everyday libraries; Choosing, upgrading and building your own, including a mini React and a mini Express; five capstone projects; Interview prep and the final exam). Data science and machine learning libraries are left to their own future courses.

- Built on the design-course engine in the warm theme. Lessons live in `frameworks-libraries-tools/lessons/chNN-*.js` (chapter order in `lessons/chapters.js`). Interactives: `visuals/fw3d.js` (labelled 3D labs with "Flow broken" popups), `visuals/fwterm.js` (simulated terminals with missions), `visuals/fwflow.js` (step-by-step workflows), `visuals/pictures.js` (illustrations in `pictures/`); per-chapter content in `visuals/labs/chNN.js` and `visuals/widgets/chNN.js`. After adding a file run `node tools/design-index.js`; `node tests/verify-design.js` and `node tests/verify-fw.js` check it.
- Chapter 25 runs **real Flutter in the page**, offline and also from a double-clicked file (recent Chrome or Edge on a computer). The compiler, Flutter itself and the packages the lessons use are in `frameworks-libraries-tools/flutter/vendor/` (about 42 MB, packed by `tools/build-flutter.js`, loaded only when a learner first presses Run). `flutter/flengine.js` runs the apps, `flutter/flui.js` draws the editor and the phone. `node tests/verify-flutter.js` runs every example, starter and solution in a real browser and keeps the results in `tests/flutter-verified.json`, which CI reads.
- Chapter 26 runs **real React Native code in the page**, offline and from a double-clicked file: TypeScript is compiled in the browser and drawn by react-native-web in a sandboxed frame, with the real Expo Router, Reanimated, Gesture Handler, FlashList, TanStack Query, Zustand and an SQLite database. Things a web page does not have (camera, maps, notifications, lock screen, purchases, updates over the air) are simulated in `frameworks-libraries-tools/reactnative/rndevice.js`. `rnframe.js` is the phone, `rnengine.js` compiles and starts apps, `rnui.js` draws the editor, and `tools/build-reactnative.js` packs `reactnative/vendor/`. `node tests/verify-reactnative.js` runs every example, starter and solution (add lesson ids for only some of them).

`cloud-computing/index.html` opens **Cloud Computing**, on the "Cloud Computing" shelf. It runs from renting a first virtual machine to global delivery, security, cost and regional recovery, comparing AWS, Azure and Google Cloud throughout: 14 chapters (Cloud foundations; Geography and resilience; Compute choices; Networking and delivery; Storage and databases; Identity and data protection; Elastic workloads; Automated delivery; Operating a cloud service; Cost and efficiency; Advanced cloud architecture; Cloud security and compliance; Capstone projects; Cloud interview prep), 49 lessons, three capstones and a final exam, with no cloud account needed. Kubernetes and databases are kept light, since the DevOps and Data Engineering courses will cover them in depth.

- Built on the design-course engine in the warm theme. Each lesson has an interactive 3D lab (`cloud-computing/visuals/labs.js`, six Three.js scenes: fleet, orbit, globe, stack, network and stream) configured per chapter in `cloud-computing/visuals/catalog/chNN.js` and placed by `cloud-computing/visuals/visuals.js`. Lessons live in `cloud-computing/lessons/chNN-*/NN-*.js` (chapter order in `lessons/chapters.js`, exam in `lessons/final-quiz.js`); after adding a file run `node tools/design-index.js`; `node tests/verify-design.js` checks it with the other design-engine courses.

## Folder layout
- `Software Engineering Platform.app` - Mac launcher that opens this folder's `library/index.html` in your default browser (keep it inside this folder; it shows an alert if the library is missing)
- `index.html` - the front door: forwards straight to `library/index.html`, same as the app
- `library/` - the 3D Code Library: `index.html`, `people.js` (the students), `room.js` (builds the bright Japandi room: lighting, furniture, 16 bookshelves, all textures drawn in code), `library.js` (the three ways to move, picking, the section card and course chooser), `library.css`, `courses.js` (the 16 sections and the courses on each), `vendor/three.min.js` (Three.js r149, MIT licence), `archive/room-classic.js` (the earlier dark room, not loaded)
- `app.js`, `styles.css`, `editor.js`, `runner.js`, `visuals/core.js` - the course engine shared by all language courses; `languages.js` - for a course in two languages (AI Engineering)
- `javascript/` - the JavaScript course: `index.html`, `lessons/`, `visuals/`
- `javascript/visuals/` - `widgets-*.js` (interactive), `diagrams.js` (pictures), `visuals.js` (which one goes where); helpers in `visuals/core.js`
- `javascript/lessons/chN-*/NN-*.js` - one file per lesson; `javascript/lessons/chapters.js`; `javascript/lessons/final-quiz.js`
- `python/` - the Python course: `index.html`, `pyrunner.js` (starts Python in a worker), `sandbox.js` (the Python side: output, input, checks, friendly errors), `lessons/`, `visuals/`, `vendor/pyodide/`
- `typescript/` - the TypeScript course: `index.html`, `tsengine.js` (type-check and compile), `tsrunner.js` (runs it in a worker), `lessons/`, `visuals/`, `vendor/`
- `sql/` - the SQL course: `index.html`, `sqlcore.js` (runs SQL and checks on either engine), `sqlrunner.js` (the worker, Tables panel and engine switch), `resolve.js` (picks each lesson's SQLite or PostgreSQL version), `data/`, `lessons/`, `visuals/`, `vendor/`
- `kotlin/` - the Kotlin course: `index.html`, `ktengine.js` (compile and run), `ktrunner.js` (the worker), `lessons/`, `visuals/`, `vendor/`
- `dart/` - the Dart course: `index.html`, `dtengine.js` (compile and run), `dtrunner.js`, `dtlibs.js` (stand-ins for packages), `lessons/`, `visuals/`, `vendor/`
- `swift/` - the Swift course: `index.html`, `swengine.js` (compile and run), `swrunner.js`, `support/` (stand-ins, in Swift), `lessons/`, `visuals/`, `vendor/`
- `data-structures-algorithms/` - the Data Structures & Algorithms course: `index.html`, `lessons/`, `visuals/` (runs on the engines of the Python and JavaScript courses)
- `devops/` - the DevOps course: `index.html`, `console.js` and `console.css` (terminal, files, boards), `engine/` (the simulated world and the loaders of the real tools), `lessons/`, `visuals/`, `vendor/`
- `computer-networking/` - the Computer Networking course: `index.html`, `engine/` (the simulated network), `lab.js` and `lab.css` (map, consoles, packet list), `playground.js` (an empty network to build in), `lessons/`, `visuals/`
- `design-kit/` - shared design canvas, simulator, 3D lab and design exercise kinds; `software-architecture/` and `system-design/` - the two design courses: `index.html`, `lessons/`, `visuals/`
- `data-analytics/` - the Data Analytics course: `index.html`, `engine/` (data and formula engines), `desks/` (the tools), `charts.js`, `playground.js`, `lessons/`, `visuals/`
- `data-science/` - the Data Science course: `index.html`, `engine/` (practice data, Python and R workers), `desks/` (the notebook), `playground.js`, `lessons/`, `visuals/`, `vendor/`
- `project-management/` - the Project Management course: `index.html`, `engine/` (the schedule engine), `desks/` (planner, board, simulations, documents), `playground.js`, `lessons/`, `visuals/`
- `sdlc/` - the Software Development Life Cycle course: `index.html`, `engine/` (the lists of the stack chooser), `desks/` (stack chooser, three years later, trace map, pipeline, code bench), `playground.js`, `lessons/`, `visuals/`
- `ai-engineering/` - the AI Engineering course: `index.html`, `lessons/` (text and JavaScript), `python/` (the Python version), `downloads/`, `visuals/`
- `agentic-coding/` - the Agentic Coding course: `index.html`, `engine/` (the tool list and Git worktrees), `desks/` (practice agent, context shelf, review desk, rules bench, Git yard), `playground.js`, `lessons/`, `visuals/`
- `building-ai-agents/` - the Building AI Agents course: `index.html`, `engine/` (practice model, workshop and agent loop, in Python and JavaScript), `desks/` (run viewer, attack desk, team board, browser yard), `playground.js`, `lessons/`, `visuals/`
- `ux-ui-design/` - the UX/UI Design course: `index.html`, `engine/` (draws and measures screens), `desks/` (design board, note wall, user flow, live bench), `playground.js`, `lessons/`, `visuals/`
- `tools/` - `design-index.js` (updates the design courses' script lists), `build-pyodide.js` (packs Pyodide), `python-index.js` (updates the Python course's script list), `build-typescript.js` (packs the TypeScript compiler), `typescript-index.js` (updates the TypeScript course's script list), `build-sqlite.js` and `build-pglite.js` (pack the SQL engines), `sql-index.js` (updates the SQL course's script list), `kotlin-index.js` (updates the Kotlin course's script list), `kotlin-3d/` (Blender scripts for the Kotlin course), `build-dart.js` (packs the Dart compiler), `dart-index.js` (updates the Dart course's script list), `dart-3d/` (Blender scripts for the Dart course), `build-swift.js` (packs the Swift compiler), `swift-index.js` (updates the Swift course's script list), `swift-3d/` (Blender scripts for the Swift course), `dsa-index.js` (updates the Data Structures & Algorithms course's script list), `dsa-3d/` (Blender scripts for Parcel Town), `devops-index.js` (updates the DevOps course's script list), `devops-pack.js` (packs its large binaries), `devops-optools/` (Go code of the real tools), `devops-linux/` (builds the small Linux), `devops-3d/` (Blender scripts for the harbour), `networking-index.js` (updates the Computer Networking course's script list), `networking-3d/` (Blender scripts for the model railway), `build-datascience.py` (packs Python, its data libraries and R for the Data Science course), `data-science-index.js` (updates its script list), `data-science-3d/` (Blender scripts for the trial garden), `sdlc-index.js` (updates the Software Development Life Cycle course's script list), `sdlc-3d/` (Blender scripts for the workshop and the test hall), `agentic-coding-index.js` (updates the Agentic Coding course's script list), `agentic-coding-3d/` (Blender scripts for its rooms), `building-ai-agents-index.js` (updates the Building AI Agents course's script list), `building-ai-agents-3d/` (Blender scripts for the bicycle workshop), `ux-ui-design-index.js` (updates the UX/UI Design course's script list), `ux-ui-design-3d/` (Blender scripts for the ferry hall and the design studio)
- `.github/workflows/` - `verify.yml` runs the tests on every pull request; `pages.yml` runs them on every merge to `main` and then publishes the site to GitHub Pages
- `tests/verify.js` - run `node tests/verify.js` to check every solution passes and every starter fails, in all language courses (Python with real Python, by `tests/verify-python.js`; TypeScript with the real compiler, by `tests/verify-typescript.js`; SQL on real SQLite and PostgreSQL, by `tests/verify-sql.js`; Kotlin with the real compiler, by `tests/verify-kotlin.js`; Dart with the real compiler, by `tests/verify-dart.js`; Swift with the real compiler, by `tests/verify-swift.js`; Data Structures & Algorithms with real Python, by `tests/verify-dsa.js`; the DevOps course by `tests/verify-devops.js`; the Computer Networking course by `tests/verify-networking.js`; the Project Management course by `tests/verify-project-management.js`; the Software Development Life Cycle course by `tests/verify-sdlc.js`; the Agentic Coding course by `tests/verify-agentic-coding.js`; the Building AI Agents course with real Python, by `tests/verify-building-ai-agents.js`; the UX/UI Design course by `tests/verify-ux-ui-design.js`; the Data Science course with the page's own Python and R, by `tests/verify-data-science.js`)

## Adding a course to the library
Choosing a ready course hands you its book: walk to any free seat (marked with a small seat pin) and click it to sit down, and the course opens. In the course, **Return Book** (top of the sidebar) takes you back to your seat; carry the book to its shelf (it has a book marker) and click the shelf to put it back before choosing another. The **EXIT** sign over the front doors leads back to the welcome screen. The students live in `library/people.js` (faces, hands, walking, sitting, and they stop to look at you; you cannot walk through them). Each bookshelf is a section (for example "Programming Languages & Other Languages"); clicking it lists the courses on it. Put the new course in its own folder with an `index.html`, then in `library/courses.js` add it to its section's `courses` list with `ready: true` and `href` (for example `'../python/index.html'`). The room has 18 shelves, one per section, numbered clockwise from the back-left corner; to add more sections, add slots to `SLOTS` in `library/room.js`.

## Adding a lesson
Create a file in a chapter folder that calls `window.LESSONS.push({...})`, add its id to `javascript/lessons/chapters.js`, and run `node tools/js-index.js` to update the script list in `javascript/index.html`.

## Adding a picture or widget
Register it in a file in `visuals/` with `reg('name', function (host) {...})` (widget) or `dg('name', function () { return '<svg>...'; })` (picture), then add one line to `visuals/visuals.js` naming the lesson and the section it follows. `node tests/verify.js` checks that every one is connected.
