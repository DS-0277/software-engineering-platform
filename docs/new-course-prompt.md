# New course prompt

A reusable prompt for adding another language course to the Software Engineering Platform.
Replace every `[COURSE]` (for example Go, Rust or SQL) and `[course]` (the folder name, for example `go/`), then send it to Claude.

```
Build a new [COURSE] course for the Software Engineering Platform, the same way the JavaScript, Python and TypeScript courses were built.

Plan first
- Before building anything, write a detailed plan for me to review: every chapter and lesson with what it covers, the visuals and interactive widgets for each, the projects and capstones, and how [COURSE] code will run in the browser.
- Wait for my feedback. I may add or change things. Only start building after I approve the plan.

Structure
- Put it in its own folder (e.g. [course]/) with its own index.html, reusing the shared app.js, editor.js, runner.js and styles.css through window.COURSE, like python/ and typescript/.
- Organize it into as many chapters and lessons as it takes to cover [COURSE] comprehensively and in detail, from absolute beginner to advanced (at least 8 chapters and 40+ lessons, and more is fine), ending with capstone projects and a 30+ question final exam.
- Every lesson has four parts: Learn, Practice, Quiz and Project.

Content
- Explain each concept in depth: what it is, why it matters, how it works under the hood, common mistakes and best practices, with clear, runnable examples.
- Include documentation-style reference notes and real-world use cases.
- Add plenty of visuals: diagrams, interactive widgets, step-through animations and 3D scenes wherever they make a concept easier to understand.

Scope: [COURSE]-specific only
- Teach only what is specific to [COURSE]: its syntax, semantics, standard library, tools, idioms and ecosystem.
- Leave out general or universal computer science concepts. Data structures and algorithms (Big-O, linked lists, trees, graphs, sorting and searching algorithms, dynamic programming, interview patterns such as two pointers or sliding window) belong to the separate Data Structures & Algorithms course, and database theory belongs to the separate database courses.
- It is fine to show how [COURSE]'s own built-in collections and library functions behave (for example a list, a map or a sort function), as long as the lesson is about [COURSE] and not about the algorithm.
- Any interview-prep chapter asks [COURSE]-specific questions only.

Running code
- For a course that is not about one language: Python is the default, above all for AI, data science and machine learning. JavaScript or TypeScript is the second choice, offered with a switch where it helps (languages.js, as in ai-engineering/).
- Code must run offline in the browser (from file:// and from GitHub Pages), with a real engine or compiler for [COURSE] where possible, plus a time limit and clear error messages.

Quality
- Every example, exercise solution, starter, project and quiz must be checked by node tests/verify.js, and all existing courses must keep passing.
- List [COURSE] as ready on the right shelf in the 3D Code Library, and update the README.

Workflow
- Build and test everything locally on my Mac first. Don't push to GitHub until I approve.
- After I approve, push in small pull requests of one or two chapters each, opening the next once the previous one is merged.
- After the last merge, sync my Mac's main branch with GitHub and confirm the live GitHub Pages site works.
```
