# Software Engineering Platform

An interactive, offline learning platform for software engineering. It opens in a 3D Code Library with a bookshelf for each topic (programming languages, AI, cloud, security and more), and each shelf holds courses. The first course is the **JavaScript Complete Course**, beginner to advanced. More languages and topics will follow.

**Start:** double-click `Software Engineering Platform.app` (Mac) or `library/index.html` to open the 3D Code Library, then pick a section shelf and a course. To go straight to the JavaScript course, double-click `index.html`. Any modern browser. No install, no internet.

## The JavaScript course

### How it is organised
8 chapters, 38 lessons. Every lesson has four tabs:
1. **Learn** - concepts in short sections with runnable examples
2. **Practice** - exercises with Run, Check my answer, Hint and Show solution
3. **Quiz** - multiple choice
4. **Project** - a bigger program to build (checked by tests, or by you for browser projects)

Chapters: 1 Basics, 2 Functions & Data, 3 Under the Hood, 4 Object-Oriented JS, 5 Asynchronous JS, 6 Modern & Advanced JS, 7 JS in the Browser, 8 Capstone Projects. Then a 25-question Final Exam and a Playground.

Progress is saved in your browser (localStorage).

### Pictures and interactive widgets
Inside the **Learn** tab you will find 28 "Try it yourself" widgets (drag and drop, sliders, step-by-step simulators such as the event loop) and 18 simple pictures. They sit right after the section they explain.

## Folder layout
- `Software Engineering Platform.app` - Mac launcher that opens `library/index.html` in your default browser
- `library/` - the 3D Code Library: `index.html`, `people.js` (the students), `room.js` (builds the bright Japandi room: lighting, furniture, 16 bookshelves, all textures drawn in code), `library.js` (the three ways to move, picking, the section card and course chooser), `library.css`, `courses.js` (the 16 sections and the courses on each), `vendor/three.min.js` (Three.js r149, MIT licence), `archive/room-classic.js` (the earlier dark room, not loaded)
- `index.html`, `app.js`, `styles.css`, `editor.js`, `runner.js`
- `visuals/` - `core.js` (helpers), `widgets-*.js` (interactive), `diagrams.js` (pictures), `visuals.js` (which one goes where)
- `lessons/chN-*/NN-*.js` - one file per lesson; `lessons/chapters.js`; `lessons/final-quiz.js`
- `tests/verify.js` - run `node tests/verify.js` to check every solution passes and every starter fails

## Adding a course to the library
Choosing a ready course hands you its book: walk to any free seat (marked with a small seat pin) and click it to sit down, and the course opens. In the course, **Return Book** (top of the sidebar) takes you back to your seat; carry the book to its shelf (it has a book marker) and click the shelf to put it back before choosing another. The **EXIT** sign over the front doors leads back to the welcome screen. The students live in `library/people.js` (faces, hands, walking, sitting, and they stop to look at you; you cannot walk through them). Each bookshelf is a section (for example "Programming Languages & Other Languages"); clicking it lists the courses on it. Put the new course in its own folder with an `index.html`, then in `library/courses.js` add it to its section's `courses` list with `ready: true` and `href` (for example `'../python/index.html'`). The room has 16 shelves, one per section, numbered clockwise from the back-left corner; to add more sections, add slots to `SLOTS` in `library/room.js`.

## Adding a lesson
Create a file in a chapter folder that calls `window.LESSONS.push({...})`, add its id to `lessons/chapters.js`, and add a script tag to `index.html`.

## Adding a picture or widget
Register it in a file in `visuals/` with `reg('name', function (host) {...})` (widget) or `dg('name', function () { return '<svg>...'; })` (picture), then add one line to `visuals/visuals.js` naming the lesson and the section it follows. `node tests/verify.js` checks that every one is connected.
