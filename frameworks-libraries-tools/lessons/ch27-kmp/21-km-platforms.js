window.LESSONS.push({
  id: 'km-platforms',
  title: 'Beyond phones: tablet, desktop, web and server',
  summary: 'One project for many devices: layouts that grow with the window, mouse and keyboard, packing a desktop app, what the web can and can\'t do, sharing models with a Ktor server, and a short look at watches and TVs.',
  sections: [
    { heading: 'The problem', html: fm`
The app is a success. Now the people in the bakery want it too: on the **computer** in the office, where the orders are packed. On the **tablet** at the counter. The boss would like a **web page** for customers without the app. And the **server** is written in Kotlin and has its own copy of the class ‹Order›, which last week had one field less than the one in the app.

Does everybody get a new project? No. Your module has a door for each of them. But a phone screen, stretched to the width of a computer, is not a desktop app.` },
    { heading: 'How it works', html: fm`
You add a **target**, and mostly a small module for the entrance:

<table><tr><th>Target</th><th>How finished is it?</th><th>Good for</th></tr><tr><td>Desktop (‹jvm›)</td><td>Stable</td><td>Tools for teams, internal apps, on Windows, macOS and Linux</td></tr><tr><td>Web (‹wasmJs›)</td><td>Compose for web is Beta</td><td>Apps behind a login, tools, games, the page that you are reading</td></tr><tr><td>Server (‹jvm›)</td><td>Stable</td><td>Sharing models and rules with the apps</td></tr><tr><td>Apple Watch, Apple TV</td><td>Kotlin there is Beta. Compose does not draw there.</td><td>Shared logic with a SwiftUI screen</td></tr><tr><td>Wear OS, Android TV, cars</td><td>It is Android</td><td>Shared logic with their own Compose libraries</td></tr></table>

**The screen asks for its size, not for its name.** Not "am I a tablet?", but "how wide am I now?". A window on a computer can be as narrow as a phone:

~~~
BoxWithConstraints {
    if (maxWidth >= 600.dp) Row { MenuList(…); Detail(…) }
    else MenuList(…)
}
~~~

For whole apps there are ready parts in "Material 3 adaptive", as in [[#an-devices|lesson 23.23]]. They work in shared code too.` },
    { heading: 'Under the hood', html: fm`
**A mouse is not a finger.** Three things are new on a big screen:

- **Hover:** something changes under the mouse. ‹Modifier.hoverable› and ‹collectIsHoveredAsState()›.
- **Keys:** arrows, Escape, Ctrl+S. ‹Modifier.onKeyEvent›, and something must have the **focus**, or nobody gets the key.
- **Right-click and tooltips:** people search there first.

**Desktop.** Compose runs on Java and draws with Skia. The program brings its own small Java along, so your customers do not have to install anything. An app takes 60 to 100 MB because of this. Compose Multiplatform 1.13 can also prepare a part of the code before the start, so that the window opens faster.

**Web.** The program is WebAssembly, and Compose **draws the whole page into one canvas**. This has consequences:

<table><tr><th>Good</th><th>Difficult</th></tr><tr><td>Exactly the same app as on the phone</td><td>Several megabytes before the first picture</td></tr><tr><td>One language for everything</td><td>Search engines see nearly nothing of the text</td></tr><tr><td>Fast drawing</td><td>"Search in page" and some browser extensions do not work as usual</td></tr></table>

So for an online shop that wants to be found by Google, take a normal website ([[#react-jsx|React]], for example). It can still use your **shared rules**: Kotlin can also make a JavaScript library out of ‹commonMain›.

**Server.** A Ktor server is an ordinary JVM program. If it uses the same module ‹:core›, there is only one ‹Order›. When somebody adds a field, app and server know it at the same moment. But take care: **old apps are still out there.** New fields need a default value.` },
    { heading: 'Worked example', html: fm`
The same app in three windows. Choose "Phone", "Tablet" and "Desktop" under the picture.

- On the phone, a tap opens the bread, and there is a way back.
- From 600 dp on, list and bread stand next to each other.
- With the mouse, a row changes its colour. With the arrow keys you can walk through the list. (Click into the app once, so that it has the focus.)

Then change the border to ‹840.dp›. What happens to the tablet?` },
    { heading: 'In real tools', html: fm`
**Pack a desktop app:**

~~~
compose.desktop {
    application {
        mainClass = "bakery.MainKt"
        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Deb)
            packageName = "Bakery"
            packageVersion = "1.4.0"
        }
    }
}
~~~

‹./gradlew packageDistributionForCurrentOS› makes the installer, and only for the system on which you start it. For three systems, CI needs three machines. Mac and Windows warn about programs without a signature, so plan for certificates.

**Web:** ‹./gradlew :webApp:wasmJsBrowserDistribution› makes a folder with files. Any simple web server can deliver it. The build can also add a JavaScript version for older browsers.

**A server that shares the models:**

~~~
// server
fun Application.module() {
    install(ContentNegotiation) { json() }
    routing {
        post("/orders") {
            val order = call.receive<OrderDto>()     // the class from :core
            call.respond(HttpStatusCode.Created, desk.place(order))
        }
    }
}
~~~` },
    { heading: 'Common mistakes', html: fm`
- **A list that is two metres wide.** Text needs a limit: ‹Modifier.widthIn(max = 640.dp)›.
- **"isTablet".** A window can be made smaller while the app runs.
- **Nothing for the keyboard.** In the office, people type all day. No focus, no app.
- **The web version as a replacement for the website.** Then nobody finds the bakery any more.
- **Sharing the classes of the server's database** with the app. Share what goes over the line, and nothing else.` },
    { heading: 'Best practices', html: fm`
- Add a target when somebody needs it, and not because it is possible. Each one wants tests and care.
- Draw three widths before you build: 360, 700 and 1200.
- Let the desktop version run from the first day, for Hot Reload. If it becomes a product, you are half done.
- On the web, measure the time to the first picture with a slow line.` }
  ],
  screens: [
    { id: 'wide-app', app: 'wide', after: 'Worked example', title: 'Live: phone, tablet, desktop',
      brief: 'One app and three windows. On a computer, use the mouse and the arrow keys.',
      knobs: ['width', 'dark'],
      tryit: ['Choose Tablet, and then the border <code>840.dp</code>. Which one is better for this list?', 'Take away the colour under the mouse. Does the list still feel right?', 'Click into the app and press the arrow down key five times. Where does it stop, and which word in the code does this?'] }
  ],
  recap: [
    'A new device is a new target and a small entrance. The shared code stays.',
    'Screens ask for their width, never for the kind of device.',
    'Big screens need hover, keys and focus.',
    'Compose on the web is one canvas: good for tools, weak for pages that must be found.',
    'A Kotlin server can share the models, and new fields need default values.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-layout', title: 'How many columns?',
      instructions: '<p>Write the rules for the size of a window. They are only numbers, so you can test them without a window.</p><ul><li><code>layoutFor(width)</code> gives <code>ONE_PANE</code> below 600, <code>TWO_PANES</code> below 1200, and <code>THREE_PANES</code> from there on.</li><li><code>onBack(layout, open)</code> says what "back" does. In one pane with an open bread: <code>CLOSE_DETAIL</code>. In all other cases: <code>LEAVE</code>.</li><li><code>afterResize(new, open)</code> gives the id of the bread to show. In one pane it stays as it is, also when nothing is open. With more panes, an empty half looks sad, so take <code>first</code> if nothing is open.</li></ul>',
      starter: fl`
// === commonMain/Layout.kt ===
enum class Layout { ONE_PANE, TWO_PANES, THREE_PANES }
enum class Back { CLOSE_DETAIL, LEAVE }

fun layoutFor(width: Int): Layout = Layout.ONE_PANE

fun onBack(layout: Layout, open: String?): Back = Back.LEAVE

fun afterResize(new: Layout, open: String?, first: String): String? = open
// === commonMain/Main.kt ===
fun main() {
    for (width in listOf(360, 599, 600, 1199, 1200)) println("$width: \${layoutFor(width)}")
    println(onBack(layoutFor(360), open = "rye"))
    println(afterResize(layoutFor(900), open = null, first = "cinnamon"))
}
`,
      solution: fl`
// === commonMain/Layout.kt ===
enum class Layout { ONE_PANE, TWO_PANES, THREE_PANES }
enum class Back { CLOSE_DETAIL, LEAVE }

fun layoutFor(width: Int): Layout = when {
    width < 600 -> Layout.ONE_PANE
    width < 1200 -> Layout.TWO_PANES
    else -> Layout.THREE_PANES
}

fun onBack(layout: Layout, open: String?): Back =
    if (layout == Layout.ONE_PANE && open != null) Back.CLOSE_DETAIL else Back.LEAVE

fun afterResize(new: Layout, open: String?, first: String): String? =
    if (new == Layout.ONE_PANE) open else open ?: first
// === commonMain/Main.kt ===
fun main() {
    for (width in listOf(360, 599, 600, 1199, 1200)) println("$width: \${layoutFor(width)}")
    println(onBack(layoutFor(360), open = "rye"))
    println(afterResize(layoutFor(900), open = null, first = "cinnamon"))
}
`,
      tests: fl`
test("the borders") { assertEquals(listOf(Layout.ONE_PANE, Layout.TWO_PANES, Layout.TWO_PANES, Layout.THREE_PANES), listOf(599, 600, 1199, 1200).map(::layoutFor)) }
test("back on a phone closes the bread first") { assertEquals(Back.CLOSE_DETAIL, onBack(Layout.ONE_PANE, "rye")) }
test("back on the list leaves") { assertEquals(Back.LEAVE, onBack(Layout.ONE_PANE, null)) }
test("side by side, back leaves at once") { assertEquals(Back.LEAVE, onBack(Layout.TWO_PANES, "rye")) }
test("a wider window shows the first bread") { assertEquals("a", afterResize(Layout.TWO_PANES, null, "a")) }
test("an open bread stays open") { assertEquals("rye", afterResize(Layout.THREE_PANES, "rye", "a")); assertEquals("rye", afterResize(Layout.ONE_PANE, "rye", "a")) }
test("a narrow window opens nothing by itself") { assertEquals(null, afterResize(Layout.ONE_PANE, null, "a")) }
`,
      hint: 'A when without a value checks one condition after the other. open ?: first means: open, or if it is null, first.' },
    { kind: 'scenario', type: 'sort', id: 'kx-which-target', title: 'Compose, or something else?',
      instructions: '<p>Five wishes for new devices. Is a shared Compose screen the right thing?</p>',
      buckets: ['Shared Compose screen', 'Share only the logic'],
      items: [
        { text: 'A packing list for the office, on Windows and macOS', bucket: 'Shared Compose screen', why: 'An internal desktop tool. This is where Compose is strong.' },
        { text: 'The public shop page that Google should find', bucket: 'Share only the logic', why: 'A canvas has no text for search engines. Build a normal page with the shared rules.' },
        { text: 'The next order on the Apple Watch', bucket: 'Share only the logic', why: 'Compose does not draw on the watch. Write a small SwiftUI screen.' },
        { text: 'The till on a tablet at the counter', bucket: 'Shared Compose screen', why: 'The same app with a wider layout.' },
        { text: 'The admin page in the browser, behind a login', bucket: 'Shared Compose screen', why: 'No search engine, few users, and all the screens exist already.' },
        { text: 'The server that takes the orders', bucket: 'Share only the logic', why: 'It has no screen, but the same models.' }
      ],
      hint: 'Who has to find it, and can Compose draw there at all?' }
  ],
  quiz: [
    { q: 'What should a screen ask for?', options: ['How wide it is now', 'If the device is a tablet', 'The name of the maker', 'The price of the device'], answer: 0, explain: 'Windows change their size while the app is running.' },
    { q: 'Why does nothing happen when you press the arrow keys?', options: ['Nothing in the app has the focus', 'Compose has no keys', 'Arrows only work on phones', 'The window is too small'], answer: 0, explain: 'Keys go to the part that has the focus.' },
    { q: 'Why is Compose for web a weak choice for a public shop page?', options: ['It draws into a canvas, so search engines hardly see any text', 'It can\'t show pictures', 'It works only on Windows', 'Kotlin is forbidden in browsers'], answer: 0, explain: 'For tools behind a login, this does not matter.' },
    { q: 'App and server share OrderDto. What must a new field have?', options: ['A default value, because old apps do not send it', 'A long name', 'The type String', 'A database table'], answer: 0, explain: 'You can\'t update the apps of all customers at once.' },
    { q: 'What does an Apple Watch app get from your project?', options: ['The shared logic, with a SwiftUI screen on top', 'All Compose screens', 'Nothing at all', 'Only the pictures'], answer: 0, explain: 'Compose Multiplatform does not draw on the watch.' }
  ],
  project: { id: 'km-platforms-project', title: 'The next device', kind: 'decision',
    instructions: '<p>Choose one more device for an app that you know, and plan its first version.</p>',
    prompts: [{ label: 'Which device, for whom, and for which task?', rows: 3 }, { label: 'What changes in the layout, and what is new (mouse, keys, focus)?', rows: 5 }, { label: 'How does it get to the people, and who keeps it alive?', rows: 3 }],
    checklist: ['There are real people with a real task.', 'Three widths have been thought of.', 'Packing, signature or web server are mentioned.', 'It is clear what is not built.'],
    model: '<p><b>Desktop,</b> for the two people who pack the orders. The task: see what must be ready at 7, and tick it off.</p><p><b>Layout:</b> from 900 dp on, three columns: hours, orders, details. Arrow keys walk, Enter ticks, Ctrl+P prints. Rows change their colour under the mouse.</p><p><b>Way:</b> an MSI file for the one Windows computer, made by CI, with our certificate. Mia looks after it. We do not build a payment page there.</p>',
    hint: 'Go and stand next to the people for ten minutes. What do they do with their hands?' }
});
