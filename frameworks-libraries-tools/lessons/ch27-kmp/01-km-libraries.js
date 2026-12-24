window.LESSONS.push({
  id: 'km-libraries',
  title: 'The libraries behind a shared Kotlin app',
  summary: 'What Kotlin Multiplatform and Compose Multiplatform are, which part does what, which library does which job in shared code, how Swift fits in, and how it compares with Flutter and React Native.',
  sections: [
    { heading: 'The problem', html: fm`
The bakery has an Android app in Kotlin and an iPhone app in Swift. The rule "one roll in ten is free" exists twice. In October somebody changed it on Android and forgot the iPhone. For three weeks, the same bag had two prices.

**Kotlin Multiplatform** (KMP) lets both apps use the same Kotlin code. You write the rule once. The iPhone does not need a second language for it, and nobody has to throw an app away.

If you search for it, you meet many names at once: KMP, Compose Multiplatform, Ktor, Koin, Swift export. This lesson puts them in order. After it, you know which name belongs to which job.` },
    { heading: 'How it works', html: fm`
There are two layers, and the second one is a choice:

- **Kotlin Multiplatform** is a part of the Kotlin language and its build tools. It compiles one piece of Kotlin for many places: Android, iPhone, desktop, the web and a server. You share what you want: a price rule, or everything below the screens.
- **Compose Multiplatform** adds the screens. It is Jetpack Compose, which you know from [[#composebasics|Chapter 23]], for the iPhone, the desktop and the web too. JetBrains makes it together with Google.

So a team has three good ways:

<table><tr><th>Way</th><th>Shared</th><th>Written twice</th></tr><tr><td>**Logic only**</td><td>Rules, network, saved data</td><td>All screens: SwiftUI and Compose</td></tr><tr><td>**Most screens too**</td><td>The logic and the normal screens</td><td>A few special screens, such as a map</td></tr><tr><td>**Everything**</td><td>All of it, with small exceptions</td><td>Only the start of each app</td></tr></table>

On top of that you need libraries that work on every platform. A library made only for Android, such as Retrofit, can't be used in shared code. The map below shows what teams take in its place.` },
    { heading: 'Under the hood', html: fm`
KMP is **not** a runtime like the engine of Flutter or the JavaScript inside a React Native app. It is a compiler that produces what each place already understands:

- On **Android**, your shared code becomes the same bytecode as every other Kotlin code. The phone can't tell the difference.
- On the **iPhone**, **Kotlin/Native** turns it into machine code and packs it as a framework, the same kind of package that Swift libraries use. Swift code can call it.
- On the **desktop and on a server**, it runs on Java's virtual machine. In the **browser**, it becomes WebAssembly or JavaScript.

This is why you can start small. A framework with one function in it is a perfectly good start. [[#km-inside|Lesson 27.14]] shows the machine from inside.

**How ready is it?** Kotlin marks its parts with clear words. **Stable** means: safe for a real app. **Beta** means: works, but details can still change.

<table><tr><th>Part</th><th>State in December 2026</th></tr><tr><td>Sharing code for Android, iPhone, desktop, server</td><td>Stable</td></tr><tr><td>Compose Multiplatform for Android, iPhone, desktop</td><td>Stable</td></tr><tr><td>Compose Multiplatform for the web</td><td>Beta</td></tr><tr><td>Swift export, the new way to call Kotlin from Swift</td><td>Beta</td></tr><tr><td>Swift packages used from Kotlin</td><td>Beta</td></tr><tr><td>Apple Watch and Apple TV</td><td>Beta</td></tr></table>` },
    { heading: 'Worked example', html: fm`
This is what "shared" means in practice. The rule lives in one file:

~~~
// shared/src/commonMain/kotlin/FreeRolls.kt
fun freeRolls(rolls: Int): Int = rolls / 10
~~~

The Android app calls it like any Kotlin function:

~~~
Text("Free rolls: \${freeRolls(23)}")
~~~

And so does the iPhone app, from Swift:

~~~
import Shared

Text("Free rolls: \\(freeRolls(rolls: 23))")
~~~

Both show 2. If the bakery decides on "one in eight", one line changes, and both apps follow with their next version.` },
    { heading: 'In real tools', html: fm`
**Versions in this chapter** (December 2026): Kotlin 2.5.0, Compose Multiplatform 1.13.0, Ktor 3.6, Room 3.0, Koin 4.2. Look at [kotlinlang.org/docs/multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) before you start something new: this field moves quickly.

**What do you need on your desk?** Android Studio or IntelliJ IDEA with the Kotlin Multiplatform plugin, for all the Kotlin. For the iPhone app you also need Xcode, so a Mac with an Apple chip. Without a Mac, you can still write and test the shared code and the Android app.

**Who uses it?** Google Docs shares its logic with KMP. So do Duolingo, McDonald's, Cash App, Forbes and Booking.com, each to a different degree.

**Compared with the others:**

<table><tr><th></th><th>Kotlin Multiplatform</th><th>[[#fl-first|Flutter]]</th><th>[[#rn-libraries|React Native]]</th></tr><tr><td>Language</td><td>Kotlin, and Swift if you like</td><td>Dart</td><td>TypeScript</td></tr><tr><td>Start</td><td>One function in an app that exists</td><td>Usually a new app</td><td>Usually a new app</td></tr><tr><td>Screens</td><td>Native, or shared with Compose</td><td>Shared, painted by Flutter</td><td>Shared, views of the system</td></tr><tr><td>Fits best</td><td>You have an Android team, or two native apps</td><td>A design of your own, the same everywhere</td><td>A team that knows React</td></tr></table>` },
    { heading: 'Common mistakes', html: fm`
- **Thinking that KMP means "one app for all".** It means shared code. How much is your decision.
- **Taking an Android library into shared code.** Retrofit, Hilt and Gson exist only for Android and Java. Look for the "Multiplatform" label first.
- **Mixing up Jetpack Compose and Compose Multiplatform.** The first is Google's, for Android. The second brings the same thing to other places. On Android they are the same code.
- **Reading guides from 2022.** Back then the iPhone part was experimental, and people had to work around problems with memory that no longer exist.` },
    { heading: 'Best practices', html: fm`
- Start with something small that hurts today, such as a rule that exists twice.
- Search for libraries on [klibs.io](https://klibs.io), the catalogue of multiplatform libraries. It shows which platforms each one supports.
- Look at the state (Stable, Beta) before you build your plan on a part.
- Learn the native side a little too. An app for the iPhone still has to follow the rules of the iPhone.` }
  ],
  recap: [
    'Kotlin Multiplatform compiles one piece of Kotlin for Android, iPhone, desktop, web and server.',
    'Compose Multiplatform adds shared screens. It is a choice, not a duty.',
    'There is no extra runtime: Android gets bytecode, and the iPhone gets a native framework.',
    'Shared code needs multiplatform libraries, such as Ktor, Room, Koin and Coil.',
    'You can begin with one function in an app that already exists.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-which-library', title: 'Can shared code use it?',
      instructions: '<p>You write code in <code>commonMain</code>, the folder that all phones share. Sort the libraries.</p>',
      buckets: ['Works in shared code', 'Only for one platform'],
      items: [
        { text: 'Ktor client', bucket: 'Works in shared code', why: 'It asks servers from every platform.' },
        { text: 'Retrofit', bucket: 'Only for one platform', why: 'It is built on Java. Ktor does its job in shared code.' },
        { text: 'kotlinx.serialization', bucket: 'Works in shared code', why: 'It turns JSON into Kotlin objects everywhere.' },
        { text: 'Hilt', bucket: 'Only for one platform', why: 'It is only for Android. Koin and Metro work in shared code.' },
        { text: 'Room', bucket: 'Works in shared code', why: 'Google\'s database library runs on Android, iPhone and desktop.' },
        { text: 'SwiftData', bucket: 'Only for one platform', why: 'It belongs to Apple and needs Swift.' },
        { text: 'Coil', bucket: 'Works in shared code', why: 'It loads pictures in Compose Multiplatform.' }
      ],
      hint: 'Two of the libraries are for Android and one is for Apple.' },
    { kind: 'scenario', type: 'choice', id: 'kx-first-step', title: 'A good first step',
      instructions: '<p>The bakery has two native apps that work well. The bosses heard about Kotlin Multiplatform. What do you suggest first?</p>',
      options: [
        { text: 'Move the price rules into shared code, and let both apps call them', why: 'Small, useful at once, and easy to take back. The screens stay as they are.' },
        { text: 'Write both apps again with Compose Multiplatform', why: 'That is months of work before anybody sees something, and the apps work well.' },
        { text: 'Move the iPhone screens to Kotlin first', why: 'Screens are the hardest part to share, and they do not cause the problem.' },
        { text: 'Wait until every part of it is Stable', why: 'Sharing logic for Android and the iPhone has been Stable for years.' }
      ],
      answer: 0,
      hint: 'What hurts today, and what is easy to take back?' }
  ],
  quiz: [
    { q: 'What does Kotlin Multiplatform share?', options: ['As much or as little as you want', 'Always the whole app', 'Only the screens', 'Only pictures and texts'], answer: 0, explain: 'You choose. Many teams share only the logic.' },
    { q: 'What is Compose Multiplatform?', options: ['Jetpack Compose for iPhone, desktop and web too', 'A tool that turns SwiftUI into Kotlin', 'A replacement for Kotlin Multiplatform', 'A design program'], answer: 0, explain: 'It is the layer for shared screens, on top of Kotlin Multiplatform.' },
    { q: 'What does shared Kotlin become on an iPhone?', options: ['Machine code in a framework', 'Java bytecode', 'JavaScript', 'Swift source code'], answer: 0, explain: 'Kotlin/Native compiles it. There is no Java on the iPhone.' },
    { q: 'Which library asks a server from shared code?', options: ['Ktor', 'Retrofit', 'URLSession', 'Gson'], answer: 0, explain: 'Retrofit needs Java, and URLSession belongs to Apple.' },
    { q: 'A part is marked "Beta". What does that mean?', options: ['It works, but details can still change', 'It is only a plan', 'It is forbidden in the stores', 'It costs money'], answer: 0, explain: 'Swift export and Compose for the web are Beta in December 2026.' }
  ],
  project: { id: 'km-libraries-project', title: 'Which way fits your app?', kind: 'decision',
    instructions: '<p>Think of an app with an Android and an iPhone version: one from your work, or one that you use every day. Decide how much of it you would share.</p>',
    prompts: [{ label: 'What exists twice today? Name three things.', rows: 3 }, { label: 'Which of the three ways do you take, and why?', rows: 4 }, { label: 'Which libraries do you need for it?', rows: 3 }],
    checklist: ['I named rules or data, not only screens.', 'My choice fits the people in the team.', 'Every library I named works in shared code.', 'I know what my first small step is.'],
    model: '<p><b>Twice today:</b> the price rules, the request for the menu, and the check of the pickup time. <b>Way:</b> logic only. Both apps have good native screens and two teams who like them. The differences between the apps came from rules, never from screens. <b>Libraries:</b> Ktor for the menu, kotlinx.serialization for JSON, kotlinx-datetime for the pickup time. <b>First step:</b> the price rules with their tests.</p>',
    hint: 'Look for bugs that happened on only one of the two phones.' }
});
