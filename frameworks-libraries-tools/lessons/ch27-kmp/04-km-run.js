window.LESSONS.push({
  id: 'km-run',
  title: 'Running, previewing and fixing problems',
  summary: 'Start the app on both phones, see changes at once with previews and Hot Reload, read the messages of three tools, find the typical iPhone build problems, and debug shared code.',
  sections: [
    { heading: 'The problem', html: fm`
Everything runs on Android. Then you choose the iPhone, press the same button, and get four hundred red lines, one of which says ‹Command PhaseScriptExecution failed with a nonzero exit code›. That is not the reason. It is only Xcode's way of saying: "somebody else had a problem".

In a multiplatform project, three tools work one after the other: the Kotlin compiler, Gradle and Xcode. **The skill is to find out which of them is unhappy.** Then most problems take minutes.` },
    { heading: 'How it works', html: fm`
**Start the app.** At the top of the IDE, choose a configuration: ‹androidApp›, ‹iosApp›, ‹desktopApp›. Then choose a device and press ▶. For the iPhone, the IDE calls Gradle for the shared framework and then Xcode for the app.

**See changes quickly,** from fastest to slowest:

1. **Preview.** A composable with ‹@Preview› in ‹commonMain› appears next to the code. Good for one piece of a screen.
2. **Compose Hot Reload.** The app runs in a desktop window, and changes arrive in it while it runs. The state stays: if the bag had three buns, it still has them. This is the main tool for shared screens, even if you will never ship a desktop app.
3. **Android phone or emulator.** Seconds.
4. **iPhone simulator.** The slowest, because Kotlin/Native has to make machine code. Go there regularly, but not for each comma.

**Check from the command line** before you send your work to others:

~~~
./gradlew :shared:allTests                       tests on every platform
./gradlew :shared:compileKotlinIosArm64          does it compile for the iPhone?
~~~

The second one even works without a Mac. It finds most mistakes before anybody opens Xcode.` },
    { heading: 'Under the hood', html: fm`
**Who said that?** Look at the beginning of the line:

<table><tr><th>It looks like this</th><th>Comes from</th><th>Usual reason</th></tr><tr><td>‹e: file:///…/Order.kt:3:8 Unresolved reference 'java'.›</td><td>Kotlin</td><td>Common code uses something of one platform</td></tr><tr><td>‹The 'expect' declaration … has no 'actual' declaration in module …›</td><td>Kotlin</td><td>One platform folder lacks its part</td></tr><tr><td>‹Could not resolve …› or ‹No matching variant of …›</td><td>Gradle</td><td>The library does not exist for this platform, or the version is wrong</td></tr><tr><td>‹Unable to find module dependency: 'Shared'›</td><td>Xcode</td><td>The framework has not been built, or has another name</td></tr><tr><td>‹Undefined symbols for architecture arm64›</td><td>Apple's linker</td><td>An Apple library is missing in the app</td></tr><tr><td>‹Command PhaseScriptExecution failed…›</td><td>Xcode, about Gradle</td><td>The real message is further up. Search for ‹e:› or "What went wrong".</td></tr></table>

**The app starts and closes at once on the iPhone.** Read Xcode's console. Two reasons are typical: a text for a permission is missing in ‹Info.plist›, or a Kotlin exception reached Swift. For the second, you see ‹Uncaught Kotlin exception› and below it the Kotlin files with line numbers.

**A program called KDoctor** (‹brew install kdoctor›, then ‹kdoctor›) checks your Mac: is Xcode there, does it have the right version, is Java there?` },
    { heading: 'Worked example', html: fm`
**From four hundred lines to one.** The build for the iPhone fails. You do not read from the top. You search for ‹e:› and find:

~~~
e: file:///bakery/shared/src/commonMain/kotlin/Order.kt:3:8 Unresolved reference 'java'.
~~~

So Kotlin is unhappy, in the common code, in line 3:

~~~
import java.util.UUID

class Order(val id: String = UUID.randomUUID().toString())
~~~

‹java.util› is a part of Java. The iPhone has none. Kotlin has its own version of this tool, which works everywhere:

~~~
import kotlin.uuid.Uuid

class Order(val id: String = Uuid.random().toString())
~~~

Why did it work before? It was in ‹androidMain› last week, and somebody moved it. The lab shows three such problems in a row.` },
    { heading: 'In real tools', html: fm`
- **Breakpoints in shared code** work in Android Studio for both phones. Start with the bug button, on Android as well as on ‹iosApp›.
- **Breakpoints in Xcode** work in Swift. For Kotlin files, start from the IDE. There is also a plugin for Xcode called xcode-kotlin.
- **Logs:** ‹println› works everywhere. On Android it appears in Logcat, on the iPhone in the console. Libraries such as **Kermit** add levels and tags.
- **Hot Reload and AI agents:** the current version can tell a coding agent what the running app shows, so that the agent can check its own change.
- **CI:** build the Android app on Linux, which is cheap. Use a Mac only for the last step of the iPhone app.` },
    { heading: 'Common mistakes', html: fm`
- **Reading only the last line.** With three tools in a row, the last one knows the least.
- **Deleting all caches at the first problem.** ‹./gradlew clean› costs you ten minutes and rarely helps. Read first.
- **Trying the iPhone once a week.** Then five problems wait at the same time.
- **Editing the generated framework.** It is written again with every build.` },
    { heading: 'Best practices', html: fm`
- Work with previews and Hot Reload, and compile for the iPhone several times a day.
- Search the output for ‹e:› first.
- Let CI compile ‹iosArm64› for every change, so nobody can break the iPhone without noticing.
- Give shared code clear messages: ‹error("No price for bun $id")› helps more than a crash without words.` }
  ],
  recap: [
    'Three tools work in a row: Kotlin, Gradle, Xcode. First find out who complains.',
    'Lines with e: come from Kotlin and name the file and the line.',
    'Fast to slow: preview, Hot Reload on the desktop, Android, iPhone.',
    'compileKotlinIosArm64 finds most iPhone problems, even without a Mac.',
    'Missing texts in Info.plist and uncaught Kotlin exceptions close an iPhone app at once.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-who-said-it', title: 'Who is unhappy?',
      instructions: '<p>Read the beginning of each message. Which tool sent it?</p>',
      buckets: ['Kotlin compiler', 'Gradle', 'Xcode or Apple\'s linker'],
      items: [
        { text: "e: file:///…/Price.kt:7:14 Unresolved reference 'NumberFormat'.", bucket: 'Kotlin compiler', why: 'e:, a file and a line. NumberFormat is from Java.' },
        { text: 'Could not resolve com.squareup.retrofit2:retrofit:3.0.0', bucket: 'Gradle', why: 'Gradle collects libraries.' },
        { text: "Unable to find module dependency: 'Shared'", bucket: 'Xcode or Apple\'s linker', why: 'Swift wrote import Shared, and the framework is not there.' },
        { text: 'Undefined symbols for architecture arm64', bucket: 'Xcode or Apple\'s linker', why: 'The linker puts the finished parts together, and one is missing.' },
        { text: "The 'expect' declaration 'deviceName' has no 'actual' declaration in module <shared> for Native.", bucket: 'Kotlin compiler', why: 'Only Kotlin knows expect and actual.' },
        { text: 'No matching variant of com.example:charts:2.1 was found', bucket: 'Gradle', why: 'The library exists, but not for one of your platforms.' }
      ],
      hint: 'Libraries: Gradle. Lines of Kotlin: the compiler. Frameworks and symbols: Apple\'s tools.' },
    { kind: 'scenario', type: 'choice', id: 'kx-fast-loop', title: 'Thirty small changes',
      instructions: '<p>You adjust the spacing and colours of a shared screen, and will change them about thirty times. How do you work?</p>',
      options: [
        { text: 'With Hot Reload in the desktop window, then one look at both phones at the end', why: 'Changes arrive at once and the state stays. The phones show you the details at the end.' },
        { text: 'On the iPhone simulator, because it is the most important phone', why: 'Thirty builds with Kotlin/Native take a long time.' },
        { text: 'By building both store versions each time', why: 'That is the slowest way of all.' },
        { text: 'Without looking, and then check everything once', why: 'You would not see which change did what.' }
      ],
      answer: 0, hint: 'Which way keeps the app running?' }
  ],
  quiz: [
    { q: 'You see "Command PhaseScriptExecution failed". What does it mean?', options: ['Gradle had a problem. The reason is further up', 'Xcode is broken', 'The iPhone is locked', 'The app was rejected'], answer: 0, explain: 'Xcode started Gradle, and Gradle failed. Search for e: above.' },
    { q: 'What does Compose Hot Reload do?', options: ['It brings changes into a running desktop window', 'It restarts the computer', 'It sends updates to users', 'It makes store pictures'], answer: 0, explain: 'The state stays, so you see the change at once.' },
    { q: 'How can you find iPhone compile problems without a Mac?', options: ['./gradlew :shared:compileKotlinIosArm64', 'It is impossible', 'By opening Info.plist', 'With an Android emulator'], answer: 0, explain: 'Kotlin/Native compiles for the iPhone on Linux and Windows too. Only linking the app needs a Mac.' },
    { q: 'The iPhone app closes as soon as it asks for the location. Android is fine. Likely reason?', options: ['A text is missing in Info.plist', 'The iPhone has no location', 'Kotlin can\'t do that', 'The simulator is too old'], answer: 0, explain: 'iOS closes an app that asks without saying why.' },
    { q: 'What does KDoctor do?', options: ['It checks if your Mac has all the tools', 'It repairs Kotlin code', 'It tests the app', 'It cleans the build'], answer: 0, explain: 'Run it first when nothing works on a new computer.' }
  ],
  project: { id: 'km-run-project', title: 'Your help page for the iPhone build', kind: 'decision',
    instructions: '<p>Write a short page for your team: what to do when the iPhone build is red. The reader has never used Xcode.</p>',
    prompts: [{ label: 'The first three steps, always the same', rows: 4 }, { label: 'Four typical messages: who says it, what to do', rows: 7 }, { label: 'How do we make sure that we notice it earlier?', rows: 3 }],
    checklist: ['The page says what to search for in the output.', 'It separates Kotlin, Gradle and Xcode.', 'Each message has one clear action.', 'CI compiles for the iPhone with every change.'],
    model: '<p><b>First steps:</b> 1. Search the output for <code>e:</code>. 2. If there is nothing, search for "What went wrong". 3. Run <code>./gradlew :shared:compileKotlinIosArm64</code> alone. It has fewer lines. <b>Messages:</b> "Unresolved reference \'java\'": common code uses Java, look for the Kotlin version. "has no \'actual\'": write the part in iosMain. "No matching variant": the library is not made for the iPhone, look on klibs.io. "Unable to find module dependency \'Shared\'": build once from the IDE, then in Xcode. <b>Earlier:</b> CI runs the compile step from point 3 for each pull request, on Linux.</p>',
    hint: 'Use the table in "Under the hood" and add your own experience.' }
});
