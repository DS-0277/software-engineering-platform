window.LESSONS.push({
  id: 'km-inside',
  title: 'How one source becomes many programs',
  summary: 'What the Kotlin compiler does for Android, the iPhone and the web, what a klib is, who cleans up memory when Kotlin and Swift hold each other, why iPhone builds take longer, and how Compose draws on a phone that does not know it.',
  sections: [
    { heading: 'The problem', html: fm`
You press Run for Android, and the app starts after five seconds. You press Run for the iPhone and can fetch a coffee. After a week of testing, the iPhone app also uses more and more memory, although the same code on Android is fine.

To understand both, you need a picture of what happens between your ‹.kt› file and the running app. You need no details of compilers. But a rough map saves many hours.` },
    { heading: 'How it works', html: fm`
The Kotlin compiler has a **front** and several **backs**:

1. **The front reads and checks.** Are the types right? Does the name exist? Here you get your error messages. The result is a tree that is the same for all platforms, the **IR** ("intermediate representation").
2. **The compiler plugins change the tree.** ‹@Serializable› and ‹@Composable› do their work here, once for everybody.
3. **A back writes the program** for one platform:

<table><tr><th>For</th><th>The back makes</th><th>Who runs it?</th></tr><tr><td>Android</td><td>JVM bytecode. The tool R8 makes it small and turns it into DEX.</td><td>The Android Runtime</td></tr><tr><td>Desktop, server</td><td>JVM bytecode</td><td>Java</td></tr><tr><td>iPhone, Mac, Watch</td><td>Machine code, through LLVM. Swift uses LLVM too.</td><td>The processor itself</td></tr><tr><td>Web</td><td>WebAssembly or JavaScript</td><td>The browser</td></tr></table>

On the iPhone there is **no virtual machine**. Your Kotlin becomes a program like one in Swift, with a small helper inside, the Kotlin runtime.` },
    { heading: 'Under the hood', html: fm`
**What is a klib?** A library for shared code can't contain finished machine code for every platform. So it comes as a ‹.klib› file with the IR tree inside. Only when you build your app is it turned into machine code, together with yours.

**That explains the coffee.** LLVM works hard to make fast machine code, and in a release build it looks at your code and all libraries at once. For everyday work there is a shortcut: a debug build for the simulator keeps finished pieces and only makes new ones for what has changed.

**Who cleans up the memory?**

- Kotlin has a **garbage collector**. From time to time it looks at which objects can still be reached, and removes the rest. Even two objects that hold each other are found.
- Swift **counts**. Each object knows how many others hold it. At zero it disappears at once. Two objects that hold each other never get to zero. This is a leak that you know from [[#sw-performance|lesson 22.23]].

When a Kotlin object holds a Swift object and that one holds the Kotlin object, **neither of the two helpers sees the whole ring**. It stays in memory for ever. This was the slowly growing app. Break the ring in one place: with ‹weak› in Swift, or by letting go in ‹close()›.

**How does Compose draw on an iPhone?** It does not use Apple's buttons. Compose has an empty view, and into this view it draws everything itself, with the graphics library **Skia** (in Kotlin it is called Skiko) and Apple's **Metal**. So a shared button looks the same everywhere, and this is also why the app gets some megabytes bigger. On Android, Skia is already part of the phone.` },
    { heading: 'Worked example', html: fm`
Follow one line through the machine: ‹val total = bag.sumOf { it.cents }›.

1. **Front:** ‹bag› is a ‹List<Bun>›, ‹cents› is an ‹Int›, so ‹total› is an ‹Int›. All right.
2. **IR:** a loop over the list that adds numbers. ‹sumOf› is an ‹inline› function, so its body is copied to this place.
3. **Android:** bytecode with an iterator and an ‹iadd›. The phone translates often used parts to machine code later.
4. **iPhone:** LLVM keeps the running total in a register of the processor. ‹total› is a real number there, and not an object.

And here you can see why a rule about your code applies on both sides: ‹inline›, value classes and simple numbers save work on every platform, because this happens in the shared part.` },
    { heading: 'In real tools', html: fm`
- **Build only what you need.** ‹./gradlew :shared:linkDebugFrameworkIosSimulatorArm64› makes one piece for the simulator. ‹./gradlew build› makes **everything**, for all platforms, in debug and release. Leave that to CI.
- **In ‹gradle.properties›:** ‹org.gradle.caching=true›, ‹org.gradle.configuration-cache=true›, enough memory with ‹org.gradle.jvmargs=-Xmx6g›, and ‹kotlin.incremental.native=true›.
- **The first build** downloads the Kotlin/Native tools, some hundred megabytes. In CI, keep the folder ‹~/.konan› between runs.
- **Look for leaks** in Xcode with Instruments or with the memory graph. Kotlin classes have their names there, with the name of the framework in front.
- **R8 is only on Android.** If something works in debug and breaks in the release build of Android, and never on the iPhone, look at the R8 rules first.` },
    { heading: 'Common mistakes', html: fm`
- **Measuring speed in a debug build** on the iPhone. It can be many times slower than release.
- **Running ‹./gradlew build› for each small change.** You build for phones that you are not looking at.
- **Passing a Swift closure into Kotlin that uses ‹self›,** and storing it. This is the classic ring.
- **Thinking that the iPhone runs Java.** It does not. That is why ‹java.time› and ‹java.io.File› do not exist there.` },
    { heading: 'Best practices', html: fm`
- Work with the Android or desktop version for quick tries, and check the iPhone several times a day.
- Use ‹[weak self]› in every closure that you give to a Kotlin object which keeps it.
- Judge speed and size only with a release build on a real phone.
- When a message is hard to understand, ask first: does it come from the front (your code is wrong), the back, or from the linker (a piece is missing)?` }
  ],
  recap: [
    'The front checks your code and makes one tree. Each back turns the tree into a program for one platform.',
    'On Android it is DEX, on the iPhone real machine code, on the web WebAssembly or JavaScript.',
    'A klib contains the tree, so iPhone builds have more to do at the end.',
    'Kotlin collects garbage, and Swift counts. A ring across the border stays in memory.',
    'Compose draws everything itself on the iPhone, with Skia and Metal.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-who-says-it', title: 'Who is complaining?',
      instructions: '<p>Four stations can stop your build or your app. Who sends each of these messages?</p>',
      buckets: ['The front: your code is wrong', 'The linker: a piece is missing', 'The running app'],
      items: [
        { text: 'Unresolved reference \'java\'', bucket: 'The front: your code is wrong', why: 'The name does not exist in shared code. Nothing has been built yet.' },
        { text: 'Undefined symbols for architecture arm64', bucket: 'The linker: a piece is missing', why: 'All code is translated, but a library was not added.' },
        { text: 'No definition found for type \'MenuApi\'', bucket: 'The running app', why: 'Koin searches while the app is running.' },
        { text: 'The \'expect\' declaration has no \'actual\' declaration', bucket: 'The front: your code is wrong', why: 'The second half was not written for this platform.' },
        { text: 'Uncaught Kotlin exception: IllegalStateException', bucket: 'The running app', why: 'An error reached Swift without @Throws, and the app ended.' },
        { text: 'ld: framework \'Shared\' not found', bucket: 'The linker: a piece is missing', why: 'ld is the linker. The shared framework was not built or is in another folder.' }
      ],
      hint: 'ld is the name of the linker. "Uncaught" and "No definition" need a running program.' },
    { kind: 'scenario', type: 'choice', id: 'kx-ring', title: 'The app that grows',
      instructions: '<p>A Swift screen gives a closure to the shared <code>OrderTracker</code>, which stores it: <code>tracker.onChange = { self.reload() }</code>. The screen also holds the tracker. After each visit, 4 MB more are in use. What repairs it?</p>',
      options: [
        { text: '<code>tracker.onChange = { [weak self] in self?.reload() }</code>', why: 'The tracker does not hold the screen any more, so the ring is open and both can go.' },
        { text: 'Calling the garbage collector more often', why: 'It only sees Kotlin\'s half of the ring. From there, the object still looks used.' },
        { text: 'Turning the closure into a suspend function in Kotlin', why: 'As long as somebody stores a reference to the screen, the ring stays.' },
        { text: 'More memory in gradle.properties', why: 'That is the memory for building, not for the app.' }
      ],
      answer: 0, hint: 'Draw who holds whom. Which arrow can be a weak one?' }
  ],
  quiz: [
    { q: 'What runs your Kotlin code on an iPhone?', options: ['The processor itself, since it is machine code', 'A small Java', 'The Safari browser', 'Swift reads it line by line'], answer: 0, explain: 'Kotlin/Native uses LLVM, just like Swift.' },
    { q: 'What is inside a .klib?', options: ['The checked code as a tree, not yet machine code', 'Pictures and texts', 'An iPhone app', 'Java classes'], answer: 0, explain: 'It is turned into machine code when your app is built.' },
    { q: 'Why does a ring between a Kotlin and a Swift object stay in memory?', options: ['Each of the two helpers sees only its own half', 'Kotlin never frees memory', 'Swift has no memory management', 'The iPhone has too much memory'], answer: 0, explain: 'Open the ring with weak, or by letting go in close().' },
    { q: 'How does Compose show a button on the iPhone?', options: ['It draws it itself with Skia and Metal', 'It asks UIKit for a UIButton', 'As a web page', 'With SwiftUI'], answer: 0, explain: 'So it looks the same on both phones.' },
    { q: 'Which command is wasteful for a quick try in the simulator?', options: ['./gradlew build', 'Run in the IDE', './gradlew :shared:linkDebugFrameworkIosSimulatorArm64', './gradlew :shared:jvmTest'], answer: 0, explain: 'It builds every platform, in debug and in release.' }
  ],
  project: { id: 'km-inside-project', title: 'Faster coffee', kind: 'decision',
    instructions: '<p>A team complains: "The iPhone build takes nine minutes." Make a plan to find out why and to get it down.</p>',
    prompts: [{ label: 'What do you measure first?', rows: 3 }, { label: 'Which changes do you try, in which order?', rows: 5 }, { label: 'What do you leave to CI?', rows: 3 }],
    checklist: ['You measure before you change something.', 'First build and second build are looked at separately.', 'Only one platform and debug are built for daily work.', 'The plan has a goal in minutes.'],
    model: '<p><b>Measure:</b> which Gradle tasks run, with <code>--scan</code>, once after a clean start and once after changing a single line. We found <code>linkRelease…</code> in the list, which nobody needs every day.</p><p><b>Changes:</b> 1. Xcode builds only debug for the simulator. 2. Build cache and configuration cache on. 3. Six gigabytes for Gradle. 4. Fewer public declarations. Goal: under one minute after changing a line.</p><p><b>CI:</b> the release build, all platforms, all tests, with the folder <code>~/.konan</code> kept between runs.</p>',
    hint: 'A build that makes the wrong thing quickly is still too slow.' }
});
