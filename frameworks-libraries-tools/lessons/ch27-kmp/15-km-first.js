window.LESSONS.push({
  id: 'km-first',
  title: 'The first shared screen',
  summary: 'One Compose screen for all phones: how it gets into each app, what works exactly as on Android, what is missing in shared code, previews and Hot Reload, and the first real app on this page that you can touch.',
  sections: [
    { heading: 'The problem', html: fm`
Until now the screens were written twice. For a bank with fifty special screens that can be right. For the order history, the settings, the help page and the form for a new address, it hurts: two people build the same list, find the same mistakes and repair them on different days.

**Compose Multiplatform** shares these screens too. If you know Jetpack Compose from [[#composebasics|Chapter 23]], you know nearly everything already. This lesson shows what is new, and it is not much.` },
    { heading: 'How it works', html: fm`
You write the screen in ‹commonMain›, with the same functions and even with the same imports as on Android:

~~~
// commonMain/App.kt
@Composable
fun App() {
    MaterialTheme {
        MenuScreen()
    }
}
~~~

Each platform has a tiny entrance that opens this one door:

<table><tr><th>Platform</th><th>The entrance</th></tr><tr><td>Android</td><td>‹setContent { App() }› in the activity</td></tr><tr><td>iPhone</td><td>‹fun MainViewController() = ComposeUIViewController { App() }›, which SwiftUI then shows</td></tr><tr><td>Desktop</td><td>‹application { Window(onCloseRequest = ::exitApplication) { App() } }›</td></tr><tr><td>Web</td><td>‹ComposeViewport { App() }›</td></tr></table>

**What is the same everywhere:** ‹Row›, ‹Column›, ‹LazyColumn›, ‹Modifier›, ‹remember›, state, effects, animations, gestures, and all of Material 3.` },
    { heading: 'Under the hood', html: fm`
**Who makes it?** Google develops Jetpack Compose. JetBrains takes it, adds the iPhone, the desktop and the web, and publishes it as Compose Multiplatform. On Android you get Google's original libraries. This is why the imports begin with ‹androidx.compose› everywhere.

**What is missing in shared code?** Everything that is not Compose, but Android:

<table><tr><th>On Android</th><th>In shared code</th></tr><tr><td>‹R.string.menu›, ‹R.drawable.bun›</td><td>‹Res.string.menu›, ‹Res.drawable.bun› ([[#km-look|next lesson]])</td></tr><tr><td>‹LocalContext.current›, ‹Toast›</td><td>Do not exist. Take a ‹Snackbar›, or an interface.</td></tr><tr><td>‹AndroidView›</td><td>‹UIKitView› in ‹iosMain› ([[#km-mixing|lesson 27.18]])</td></tr><tr><td>Hilt: ‹hiltViewModel()›</td><td>‹viewModel { … }› or ‹koinViewModel()›</td></tr></table>

**How does it feel on the iPhone?** Compose takes care of many small things there. Lists stop and bounce as an iPhone user expects. The magnifying glass and the menu for selected text are there. VoiceOver reads the screen. The size of the text follows the settings of the phone. What it does **not** do by itself: make a Material switch look like Apple's. [[#km-home|Lesson 27.19]] is about that.` },
    { heading: 'Worked example', html: fm`
Below is a real Compose app. It was compiled once with the Kotlin compiler and runs here in a frame. The orange chips in the code are switches: tap one, and the phone shows the version with the other piece of code.

First try it as it is. Add some buns, and scroll. Then change ‹Row› to ‹Column› and look what happens to the button. And at last choose ‹Toast› for the tap: this is the message that you will meet in your first week.` },
    { heading: 'In real tools', html: fm`
- **Preview:** ‹@Preview› works in ‹commonMain›, in IntelliJ IDEA and Android Studio. One preview is enough for all platforms.
- **Compose Hot Reload:** start the desktop version of your app next to the editor. When you save, the window shows the new code within a second or two, and the bag is still full. For many teams this is the main way to build shared screens, even if the desktop app is never released.
- **On the iPhone** a changed screen needs a new build, so check there from time to time, and not after each line.

~~~
commonMain.dependencies {
    implementation("org.jetbrains.compose.foundation:foundation:1.13.0")
    implementation("org.jetbrains.compose.material3:material3:1.13.0")
    implementation("org.jetbrains.compose.components:components-resources:1.13.0")
}
~~~

**Optional, with real tools:** make a project at kmp.jetbrains.com with Android, iOS and desktop, and "Share UI" on. Replace ‹App()› with the code from this page.` },
    { heading: 'Common mistakes', html: fm`
- **Copying a screen from an Android app** and being surprised by twenty errors. They nearly always come from ‹R›, ‹Context› and Hilt. Replace those first.
- **Putting everything into ‹App.kt›.** One file per screen, as always.
- **Testing on Android only,** because it is faster. The keyboard, the safe areas and the back gesture are different on the iPhone.
- **Fixed heights** for things with text. The text grows, on both phones.` },
    { heading: 'Best practices', html: fm`
- Keep the entrances tiny. All that an app needs from the phone is passed in there.
- Write screens that take a state and functions, and one wrapper that connects the ViewModel.
- Begin with a boring screen, such as the settings. Learn there, and not at the checkout.
- Use the edges that ‹Scaffold› gives you, so that nothing lies under the notch or the home bar.` }
  ],
  screens: [
    { id: 'first-screen', app: 'first', after: 'Worked example', title: 'Live: a real Compose app',
      brief: 'Tap Start. The phone runs the code on the left. Change the orange pieces.',
      knobs: ['dark', 'text'],
      tryit: ['Set the text to "Largest". Which layout works better now, <code>Row</code> or <code>Column</code>?', 'Choose <code>Toast</code> for the tap and read the message. Why does the compiler not know it?', 'Add five buns, and then change the space between the rows. The bag is empty again, since this is a new app. In real Hot Reload it would stay full.'] }
  ],
  recap: [
    'Shared screens are Compose code in commonMain, with the same imports as on Android.',
    'Each platform has a tiny entrance that shows App().',
    'R, Context, Toast and Hilt are Android, not Compose, and do not exist in shared code.',
    'Previews and Hot Reload show shared screens without a phone.',
    'Compose brings iPhone scrolling, text selection and VoiceOver, but not Apple\'s look.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-menu-rows', title: 'What a row needs to know',
      instructions: '<p>A good shared screen does not calculate. It gets rows that are ready. Write <code>toRows</code>, which the preview and both phones will use.</p><ul><li>Bakeries sort by name, so the rows are sorted by <code>name</code>.</li><li><code>price</code> looks like <code>€3.05</code>.</li><li><code>badge</code> is <code>"Sold out"</code> if there are 0 left, <code>"Only 3 left"</code> for 1 to 5, and <code>null</code> otherwise.</li><li><code>canAdd</code> is false if it is sold out.</li></ul>',
      starter: fl`
// === commonMain/MenuRows.kt ===
data class Bun(val name: String, val cents: Int, val left: Int)

data class MenuRow(val name: String, val price: String, val badge: String?, val canAdd: Boolean)

fun toRows(buns: List<Bun>): List<MenuRow> {
    return buns.map { MenuRow(it.name, "€\${it.cents / 100}.\${it.cents % 100}", null, true) }
}
// === commonMain/Main.kt ===
fun main() {
    val buns = listOf(Bun("Rye bread", 480, 12), Bun("Cinnamon bun", 305, 3), Bun("Plum tart", 410, 0))
    toRows(buns).forEach(::println)
}
`,
      solution: fl`
// === commonMain/MenuRows.kt ===
data class Bun(val name: String, val cents: Int, val left: Int)

data class MenuRow(val name: String, val price: String, val badge: String?, val canAdd: Boolean)

fun toRows(buns: List<Bun>): List<MenuRow> = buns.sortedBy { it.name }.map { bun ->
    MenuRow(
        name = bun.name,
        price = "€\${bun.cents / 100}." + (bun.cents % 100).toString().padStart(2, '0'),
        badge = when (bun.left) {
            0 -> "Sold out"
            in 1..5 -> "Only \${bun.left} left"
            else -> null
        },
        canAdd = bun.left > 0,
    )
}
// === commonMain/Main.kt ===
fun main() {
    val buns = listOf(Bun("Rye bread", 480, 12), Bun("Cinnamon bun", 305, 3), Bun("Plum tart", 410, 0))
    toRows(buns).forEach(::println)
}
`,
      tests: fl`
test("sorted by name") { assertEquals(listOf("A", "B", "C"), toRows(listOf(Bun("C", 1, 9), Bun("A", 1, 9), Bun("B", 1, 9))).map { it.name }) }
test("the price has two digits after the point") { assertEquals(listOf("€3.05", "€4.80", "€0.90"), toRows(listOf(Bun("a", 305, 9), Bun("b", 480, 9), Bun("c", 90, 9))).map { it.price }) }
test("sold out") { assertEquals(MenuRow("Tart", "€4.10", "Sold out", false), toRows(listOf(Bun("Tart", 410, 0))).single()) }
test("only a few left") { assertEquals("Only 5 left", toRows(listOf(Bun("Tart", 410, 5))).single().badge) }
test("enough left") { assertEquals(null, toRows(listOf(Bun("Tart", 410, 6))).single().badge) }
`,
      hint: 'padStart(2, \'0\') turns "5" into "05". A when with in 1..5 finds the small numbers.' },
    { kind: 'scenario', type: 'sort', id: 'kx-move-screen', title: 'Moving a screen',
      instructions: '<p>You move a screen from an Android app to <code>commonMain</code>. What happens to each line?</p>',
      buckets: ['Stays as it is', 'Needs a replacement'],
      items: [
        { text: 'LazyColumn { items(orders) { … } }', bucket: 'Stays as it is', why: 'Lists are Compose, on every platform.' },
        { text: 'stringResource(R.string.orders)', bucket: 'Needs a replacement', why: 'R belongs to Android. In shared code it is Res.' },
        { text: 'val open by remember { mutableStateOf(false) }', bucket: 'Stays as it is', why: 'State works the same everywhere.' },
        { text: 'Toast.makeText(LocalContext.current, …)', bucket: 'Needs a replacement', why: 'Toast and Context exist only on Android. A Snackbar is Compose.' },
        { text: 'val vm: OrdersViewModel = hiltViewModel()', bucket: 'Needs a replacement', why: 'Hilt is only for Android. Use viewModel { … } or Koin.' },
        { text: 'Modifier.clickable { }.padding(16.dp)', bucket: 'Stays as it is', why: 'Modifiers are part of Compose.' }
      ],
      hint: 'Ask of every name: is it Compose, or is it Android?' }
  ],
  quiz: [
    { q: 'How does a shared Compose screen get onto the iPhone?', options: ['In a ComposeUIViewController that SwiftUI or UIKit shows', 'It is translated to SwiftUI', 'As a web page in Safari', 'Through the App Store only'], answer: 0, explain: 'It is one view controller, and Compose draws inside.' },
    { q: 'Why do shared files import androidx.compose and not org.jetbrains.compose?', options: ['It is the same Compose, and JetBrains keeps the names', 'By mistake', 'Because it runs only on Android', 'JetBrains forbids its own name'], answer: 0, explain: 'So code can move from an Android app without changing its imports.' },
    { q: 'Which of these does not exist in commonMain?', options: ['LocalContext', 'LazyColumn', 'Modifier', 'remember'], answer: 0, explain: 'A Context is an idea of Android.' },
    { q: 'What does Compose Hot Reload do?', options: ['Shows changed code in the running desktop app and keeps its state', 'Restarts the iPhone', 'Loads the page of a website again', 'Uploads the app to the store'], answer: 0, explain: 'It is the quickest way to try shared screens.' },
    { q: 'What do you have to do yourself on the iPhone?', options: ['Give a Material switch the look that iPhone users know', 'Write the scrolling', 'Program the magnifying glass for text', 'Translate for VoiceOver by hand'], answer: 0, explain: 'The rest is done by Compose.' }
  ],
  project: { id: 'km-first-project', title: 'Choose your first shared screen', kind: 'decision',
    instructions: '<p>You have two native apps with fifteen screens. Choose the first one that you will share, and one that should stay native for now.</p>',
    prompts: [{ label: 'The first screen, and three reasons', rows: 4 }, { label: 'What does it use that exists only on Android? What replaces it?', rows: 4 }, { label: 'Which screen stays native, and why?', rows: 3 }],
    checklist: ['The screen is simple, and a mistake there would not be expensive.', 'R, Context and Hilt have been thought of.', 'The iPhone entrance is mentioned.', 'The native screen has a real reason, such as a map or the camera.'],
    model: '<p><b>First:</b> the settings. It is a list with switches, it changes rarely, and nobody buys anything there.</p><p><b>Replace:</b> <code>R.string</code> by <code>Res.string</code>, <code>hiltViewModel()</code> by <code>viewModel { SettingsViewModel(get()) }</code>, and the <code>Toast</code> after saving by a <code>Snackbar</code>. SwiftUI shows it with a small <code>UIViewControllerRepresentable</code>.</p><p><b>Native:</b> the map with the shops. On the iPhone it uses MapKit and looks around in 3D, and people love it.</p>',
    hint: 'The best first screen is one that nobody would talk about.' }
});
