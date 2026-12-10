# New course prompt

A reusable prompt for adding another language course to the Software Engineering Platform.
Replace every `[COURSE]` (for example Go, Rust or SQL) and `[course]` (the folder name, for example `go/`), then send it to Claude.

```
Build a new [COURSE] course for the Software Engineering Platform, the same way the JavaScript, Python and TypeScript courses were built.

Plan first
- Before building anything, write a detailed plan for me to review: every chapter and lesson with what it covers, the visuals and interactive widgets for each, the projects and capstones, and how [COURSE] code will run in the browser.
- Wait for my feedback. I may add or change things. Only start building after I approve the plan.

Structure
- Put it in its own folder (e.g. [course]/) with its own index.html, reusing the shared app.js, editor.js, runner.js and styles.css through window.COURSE, like python/ and ts/.
- Organize it into as many chapters and lessons as it takes to cover [COURSE] comprehensively and in detail, from absolute beginner to advanced (at least 8 chapters and 40+ lessons, and more is fine), ending with capstone projects and a 30+ question final exam.
- Every lesson has four parts: Learn, Practice, Quiz and Project.

Content
- Explain each concept in depth: what it is, why it matters, how it works under the hood, common mistakes and best practices, with clear, runnable examples.
- Include documentation-style reference notes and real-world use cases.
- Add plenty of visuals: diagrams, interactive widgets, step-through animations and 3D scenes wherever they make a concept easier to understand.

Running code
- Code must run offline in the browser (from file:// and from GitHub Pages), with a real engine or compiler for [COURSE] where possible, plus a time limit and clear error messages.

Quality
- Every example, exercise solution, starter, project and quiz must be checked by node tests/verify.js, and all existing courses must keep passing.
- List [COURSE] as ready on the right shelf in the 3D Code Library, and update the README.

Workflow
- Build and test everything locally on my Mac first. Don't push to GitHub until I approve.
- After I approve, push in small pull requests of one or two chapters each, opening the next once the previous one is merged.
- After the last merge, sync my Mac's main branch with GitHub and confirm the live GitHub Pages site works.
```
