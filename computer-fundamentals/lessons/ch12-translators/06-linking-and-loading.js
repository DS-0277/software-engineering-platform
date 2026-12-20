(function () {
  window.LESSONS.push({
    id: 'linking-and-loading',
    title: 'Linking, Loading and Building',
    summary: 'What happens between compiling and running: object files, the linker joining them with libraries, static versus dynamic libraries (.a/.lib, .so/.dll/.dylib), the loader putting a program into memory, build tools that only rebuild what changed, and the errors you meet at each step.',
    sections: [
      {
        heading: 'From many files to one program',
        html: `
          <p>Real programs are split into many source files. Each is compiled separately into an <b>object file</b> (<code>.o</code> on Linux and macOS, <code>.obj</code> on Windows): machine code with gaps where it calls functions defined in <i>other</i> files, plus a table of the names it defines and the names it needs.</p>
          <p>The <b>linker</b> then joins all the object files and libraries into one <b>executable</b>: it lays out the code, matches every needed name to its definition, and fills in the real addresses. It is the assembler\'s symbol table (lesson 2) on a much bigger scale.</p>
          <pre><code>main.c  ──compile──▶ main.o ┐
maths.c ──compile──▶ maths.o ├──link──▶ app (or app.exe)
              libc (library) ┘</code></pre>`
      },
      {
        heading: 'Static and dynamic libraries',
        html: `
          <p>A <b>library</b> is ready-made compiled code you can use: maths, graphics, compression, encryption. There are two ways to link it:</p>
          <table class="tbl">
            <tr><th></th><th>Static library</th><th>Dynamic (shared) library</th></tr>
            <tr><td>Files</td><td><code>.a</code> (Linux, macOS), <code>.lib</code> (Windows)</td><td><code>.so</code> (Linux), <code>.dylib</code> (macOS), <code>.dll</code> (Windows)</td></tr>
            <tr><td>When joined</td><td>Copied into the executable when linking</td><td>Found and loaded each time the program starts</td></tr>
            <tr><td>Pros</td><td>One self-contained file; nothing missing later</td><td>Smaller programs; one copy in memory shared by many programs; fix a security bug once for everyone</td></tr>
            <tr><td>Cons</td><td>Bigger files; every program must be rebuilt to get a fix</td><td>"Missing DLL" or version mismatches ("DLL hell")</td></tr>
          </table>
          <p>Go and Rust usually link statically, which is why their programs are easy to copy to a server. Most Linux distributions prefer shared libraries so one update fixes every program.</p>`
      },
      {
        heading: 'The loader',
        html: `
          <p>When you start a program, the OS <b>loader</b>:</p>
          <ol>
            <li>reads the executable\'s header (ELF on Linux, Mach-O on macOS, PE on Windows) to see what it needs;</li>
            <li>creates a new process with its own virtual memory (Chapters 6 and 10) and maps the code and data into it;</li>
            <li>finds and maps every shared library it needs, and connects the calls to them (the <b>dynamic linker</b>);</li>
            <li>sets up the stack with the command-line arguments and environment variables;</li>
            <li>jumps to the program\'s entry point, which eventually calls your <code>main</code>.</li>
          </ol>
          <p>For security, the loader places code and libraries at random addresses each run (<b>ASLR</b>, address space layout randomisation), so attackers cannot guess where things are.</p>`
      },
      {
        heading: 'Build tools',
        html: `
          <p>A big program has thousands of files; compiling them all takes minutes or hours. <b>Build tools</b> keep track of what depends on what and only rebuild what changed:</p>
          <ul>
            <li><b>make</b> (decades old, still everywhere), <b>CMake</b> and <b>Ninja</b> for C and C++;</li>
            <li><b>cargo</b> (Rust), <b>go build</b>, <b>Gradle</b> and <b>Maven</b> (Java), <b>dotnet</b> (C#);</li>
            <li>for JavaScript, <b>npm</b> scripts with bundlers such as Vite or esbuild.</li>
          </ul>
          <p>Most also download <b>dependencies</b> (other people\'s libraries) at exact versions recorded in a <b>lock file</b> (<code>Cargo.lock</code>, <code>package-lock.json</code>), so everyone builds the same thing. Continuous integration servers (like this project\'s GitHub checks) run the build and tests on every change.</p>`
      },
      {
        heading: 'Errors at every step',
        html: `
          <table class="tbl">
            <tr><th>Step</th><th>Typical error</th><th>Meaning</th></tr>
            <tr><td>Compile</td><td><code>expected ';'</code>, <code>undeclared identifier</code></td><td>Your code breaks the grammar or uses an unknown name</td></tr>
            <tr><td>Link</td><td><code>undefined reference to 'area'</code>, <code>LNK2019 unresolved external symbol</code></td><td>Something is declared and used but its compiled code was not included</td></tr>
            <tr><td>Load</td><td><code>error while loading shared libraries: libssl.so.3</code>, "VCRUNTIME140.dll was not found"</td><td>A shared library is missing or the wrong version</td></tr>
            <tr><td>Run</td><td><code>Segmentation fault</code>, <code>NullPointerException</code>, <code>TypeError</code></td><td>The program started but did something illegal</td></tr>
          </table>
          <p>Knowing which step failed is half of fixing it. A link error is never fixed by changing a spelling inside a function; a load error is fixed by installing the right library, not by recompiling.</p>`
      }
    ],
    mistakes: [
      'Trying to fix a link error by editing code that compiled fine, instead of adding the missing file or library.',
      'Copying a program to another computer without the shared libraries it needs.',
      'Downloading random DLL files from the web to fix a "missing DLL" error.',
      'Not committing the lock file, so builds differ between machines.',
      'Rebuilding everything from scratch every time instead of letting the build tool rebuild only what changed.'
    ],
    recap: [
      'Each source file compiles to an object file; the linker joins them with libraries into an executable.',
      'Static libraries are copied in; dynamic libraries (.so, .dylib, .dll) are loaded at start-up and shared.',
      'The loader creates the process, maps code and libraries (with ASLR) and jumps to the entry point.',
      'Build tools rebuild only what changed; lock files pin dependency versions.',
      'Errors happen at compile, link, load or run time, each with its own fix.'
    ],
    exercises: [
      {
        id: 'link-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which step failed?',
        instructions: '<p>At which step did each error happen?</p>',
        buckets: ['Compile', 'Link', 'Load', 'Run'],
        items: [
          { text: 'error: expected \';\' before \'}\' token', bucket: 'Compile', why: 'A grammar error.' },
          { text: 'undefined reference to \'draw_circle\'', bucket: 'Link', why: 'The function\'s code was never linked in.' },
          { text: 'The program can\'t start because MSVCP140.dll is missing', bucket: 'Load', why: 'A shared library is missing.' },
          { text: 'Segmentation fault (core dumped)', bucket: 'Run', why: 'An illegal memory access while running.' },
          { text: 'error: use of undeclared identifier \'totl\'', bucket: 'Compile', why: 'An unknown name.' },
          { text: 'ZeroDivisionError: division by zero', bucket: 'Run', why: 'Raised while running.' }
        ],
        hint: 'Grammar and names: compile. Missing code: link. Missing library file: load. Everything else: run.'
      },
      {
        id: 'link-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Static or dynamic?',
        instructions: '<p>A security hole is found in a popular compression library. Which programs get the fix just by updating the library on the computer?</p>',
        options: [
          { text: 'Programs that link it dynamically (as a .so, .dylib or .dll)', why: 'They load the new version next time they start.' },
          { text: 'Programs that link it statically', why: 'They contain their own old copy and must be rebuilt.' },
          { text: 'All programs', why: 'Statically linked ones keep the old code.' },
          { text: 'None', why: 'Dynamically linked ones do benefit.' }
        ],
        answer: 0,
        hint: 'Where does each kind of program keep the library\'s code?'
      },
      {
        id: 'link-code',
        title: 'A tiny linker',
        instructions: `<p>Each object file is <code>{ name, defines: [...], needs: [...] }</code>. Write <code>link(objects)</code> that returns <code>{ ok: true }</code> when every needed name is defined by some file, or <code>{ ok: false, undefined: [...], duplicate: [...] }</code> listing (sorted, without repeats) names that are needed but never defined, and names defined by more than one file. A file may use names it defines itself.</p>`,
        starter: `function link(objects) {
}

console.log(link([
  { name: 'main.o', defines: ['main'], needs: ['area', 'printf'] },
  { name: 'maths.o', defines: ['area'], needs: [] },
  { name: 'libc', defines: ['printf', 'malloc'], needs: [] }
]));`,
        solution: `function link(objects) {
  const definedBy = {};
  const duplicate = new Set();
  for (const o of objects) for (const d of o.defines) {
    if (d in definedBy) duplicate.add(d);
    definedBy[d] = o.name;
  }
  const missing = new Set();
  for (const o of objects) for (const n of o.needs) if (!(n in definedBy)) missing.add(n);
  if (!missing.size && !duplicate.size) return { ok: true };
  return { ok: false, undefined: [...missing].sort(), duplicate: [...duplicate].sort() };
}

console.log(link([
  { name: 'main.o', defines: ['main'], needs: ['area', 'printf'] },
  { name: 'maths.o', defines: ['area'], needs: [] },
  { name: 'libc', defines: ['printf', 'malloc'], needs: [] }
]));`,
        tests: `
          const good = [{ name: 'main.o', defines: ['main'], needs: ['area', 'printf'] }, { name: 'maths.o', defines: ['area'], needs: [] }, { name: 'libc', defines: ['printf', 'malloc'], needs: [] }];
          test('links', () => assertEqual(link(good).ok, true));
          test('missing file', () => assertEqual(link([good[0], good[2]]).undefined.join(), 'area'));
          test('missing reported once', () => assertEqual(link([{ name: 'a', defines: [], needs: ['x'] }, { name: 'b', defines: [], needs: ['x'] }]).undefined.join(), 'x'));
          test('duplicate', () => assertEqual(link([...good, { name: 'old.o', defines: ['area'], needs: [] }]).duplicate.join(), 'area'));
          test('self use', () => assertEqual(link([{ name: 'a', defines: ['f', 'g'], needs: ['f'] }]).ok, true));
        `,
        hint: 'First build a map from each defined name to its file (noting duplicates), then check every needed name against it.'
      }
    ],
    quiz: [
      { q: 'What does a linker do?', options: ['Checks grammar', 'Joins object files and libraries into an executable, filling in addresses', 'Downloads files', 'Runs the program'], answer: 1, explain: 'It resolves names across files.' },
      { q: 'A .dll on Windows is…', options: ['A static library', 'A dynamic (shared) library loaded at start-up', 'A document', 'A driver only'], answer: 1, explain: 'Like .so on Linux and .dylib on macOS.' },
      { q: '"undefined reference to area" is which kind of error?', options: ['Compile', 'Link', 'Load', 'Run'], answer: 1, explain: 'The function\'s compiled code was not included.' },
      { q: 'What is ASLR?', options: ['A file system', 'Placing code and libraries at random addresses each run to make attacks harder', 'A compiler flag for speed', 'A type of cable'], answer: 1, explain: 'Address space layout randomisation.' },
      { q: 'Why keep a lock file such as package-lock.json?', options: ['To lock the computer', 'So every build uses exactly the same dependency versions', 'To speed up the CPU', 'To encrypt the code'], answer: 1, explain: 'Reproducible builds.' },
      { q: 'Why are Go programs easy to copy to a server?', options: ['They are written in Python', 'They are usually statically linked into one self-contained file', 'They need no CPU', 'They are tiny'], answer: 1, explain: 'No shared libraries to install.' }
    ],
    project: {
      id: 'link-project',
      title: 'Only rebuild what changed',
      instructions: `<p>Write <code>toRebuild(deps, changed)</code> like a build tool. <code>deps</code> maps each target to the files it is built from, for example <code>{ 'app': ['main.o', 'maths.o'], 'main.o': ['main.c', 'maths.h'], 'maths.o': ['maths.c', 'maths.h'] }</code>. <code>changed</code> lists source files that were edited. Return the targets that must be rebuilt, in an order where each comes after everything it depends on (and ties broken alphabetically). A target must be rebuilt if any of its inputs changed or must itself be rebuilt.</p>`,
      starter: `function toRebuild(deps, changed) {
}

const deps = { app: ['main.o', 'maths.o'], 'main.o': ['main.c', 'maths.h'], 'maths.o': ['maths.c', 'maths.h'] };
console.log(toRebuild(deps, ['maths.c']), toRebuild(deps, ['maths.h']));`,
      solution: `function toRebuild(deps, changed) {
  const dirty = new Set(changed);
  const memo = {};
  function needs(t) {
    if (t in memo) return memo[t];
    memo[t] = false;
    const inputs = deps[t] || [];
    memo[t] = inputs.some((i) => dirty.has(i) || (i in deps && needs(i)));
    return memo[t];
  }
  const targets = Object.keys(deps).filter(needs);
  const order = [];
  const done = new Set();
  while (order.length < targets.length) {
    const ready = targets.filter((t) => !done.has(t) && deps[t].every((i) => !targets.includes(i) || done.has(i))).sort();
    if (!ready.length) throw new Error('dependency cycle');
    order.push(ready[0]);
    done.add(ready[0]);
  }
  return order;
}

const deps = { app: ['main.o', 'maths.o'], 'main.o': ['main.c', 'maths.h'], 'maths.o': ['maths.c', 'maths.h'] };
console.log(toRebuild(deps, ['maths.c']), toRebuild(deps, ['maths.h']));`,
      tests: `
        const deps = { app: ['main.o', 'maths.o'], 'main.o': ['main.c', 'maths.h'], 'maths.o': ['maths.c', 'maths.h'] };
        test('one source', () => assertEqual(toRebuild(deps, ['maths.c']).join(), 'maths.o,app'));
        test('shared header', () => assertEqual(toRebuild(deps, ['maths.h']).join(), 'main.o,maths.o,app'));
        test('nothing changed', () => assertEqual(toRebuild(deps, []).length, 0));
        test('unrelated file', () => assertEqual(toRebuild(deps, ['README.md']).length, 0));
        test('deeper chain', () => assertEqual(toRebuild({ app: ['lib.a'], 'lib.a': ['x.o'], 'x.o': ['x.c'] }, ['x.c']).join(), 'x.o,lib.a,app'));
      `,
      hint: 'First find which targets are dirty (recursively), then repeatedly pick the alphabetically first dirty target whose dirty inputs are already done.'
    }
  });
})();
