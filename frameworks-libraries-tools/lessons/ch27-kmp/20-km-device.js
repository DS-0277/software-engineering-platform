window.LESSONS.push({
  id: 'km-device',
  title: 'Things of the phone: camera, messages, widgets and AI',
  summary: 'One plan for everything that belongs to the phone: what is shared and what stays native, permissions, push messages on both phones, widgets that read shared data, AI that runs on the phone, and when to take a library.',
  sections: [
    { heading: 'The problem', html: fm`
The bakery wants four new things:

- Scan a voucher with the **camera**.
- A **message**: "Your bread is ready."
- A **widget** that shows the next order on the Home Screen.
- **AI** that turns "something with nuts for Sunday" into a search, without sending the sentence to a server.

Each of them works in a different way on the iPhone and on Android, with other classes, other rules and other permissions. You have built all of them natively in [[#sw-device|Chapter 22]] and [[#an-device|Chapter 23]]. The question here is only: **where do you cut?**` },
    { heading: 'How it works', html: fm`
Every feature of the phone has three parts, and the cut always runs in the same place:

1. **The question** (shared): what does the app want? "Give me a voucher code."
2. **The machine** (native): camera, permission window, system service.
3. **The answer** (shared): what does it mean? Is the code valid, how much is it worth, what do we show?

~~~
// commonMain
interface VoucherScanner {
    suspend fun scan(): ScanResult
}
sealed interface ScanResult {
    data class Found(val code: String) : ScanResult
    data object Cancelled : ScanResult
    data object NotAllowed : ScanResult
}

class VoucherService(private val scanner: VoucherScanner, private val api: VoucherApi) {
    suspend fun redeem(): VoucherState = when (val result = scanner.scan()) {
        is ScanResult.Found -> check(result.code)
        ScanResult.Cancelled -> VoucherState.Nothing
        ScanResult.NotAllowed -> VoucherState.ExplainSettings
    }
}
~~~

The machine part is small and stupid, on purpose. All decisions are in shared code, with tests that need no camera.` },
    { heading: 'Under the hood', html: fm`
**Messages.** Android gets them from Google (FCM), the iPhone from Apple (APNs). Firebase can send to both. What can be shared?

<table><tr><th>Shared</th><th>Native</th></tr><tr><td>Sending the address of this phone (the "token") to your server</td><td>Asking for permission, and getting the token</td></tr><tr><td>Reading the content: which order, which text</td><td>Showing the message when the app is closed</td></tr><tr><td>Turning a tap into a [[#km-nav|list of routes]]</td><td>Receiving the tap</td></tr></table>

**Widgets.** The screen of a widget is always native: SwiftUI with WidgetKit on the iPhone, Glance on Android. On the iPhone, the widget is even **a program of its own**. It can't look into the memory of your app. So the shared code leaves a small note in a place that both can read:

~~~
// commonMain: called after each change
suspend fun leaveNote(order: Order) = notes.write(Json.encodeToString(WidgetNote(order.number, order.readyAt)))

// iosMain: the place is an "App Group"
val folder = NSFileManager.defaultManager
    .containerURLForSecurityApplicationGroupIdentifier("group.com.example.bakery")
~~~

The widget reads this file in plain Swift. It could also load your Kotlin framework, but a widget may use only little memory, around 30 MB. A small JSON file is the safer friend.

**AI on the phone.** Apple has Foundation Models, for Swift only. Android has Gemini Nano through ML Kit. Not every phone has them. So the interface needs a way to say "not here":

~~~
interface TextHelper {
    suspend fun isReady(): Boolean
    suspend fun toSearch(sentence: String): String?
}
~~~

If the answer is "no", the shared code uses a simple search with words. The customer notices nothing.` },
    { heading: 'Worked example', html: fm`
Follow the voucher in the picture: the same question goes to two machines, and one kind of answer comes back. Then look at what happens when a person says "Don't allow".

This last case is the one that gets forgotten most. On the iPhone you may ask only **once**. After a "no", the system does not show the window again. So shared code must have an answer: explain, and offer the way into the settings, or a field to type in the code.` },
    { heading: 'In real tools', html: fm`
**Take a library or write it yourself?** A list of questions:

- Is it from a known team, such as Google, JetBrains, or the maker of the service?
- Was it changed in the last three months, and does it support your Kotlin version?
- Could you replace it with fifty lines per phone? Then put it behind an interface of your own now.

Libraries with shared code that many teams use: **Firebase Kotlin SDK** by GitLive (analytics, messages, login), **moko-permissions**, **Kable** (Bluetooth), **multiplatform-settings** (small settings), **FileKit** (choose and save files).

**In the simulator** there is no camera. With an interface, you simply pass in a fake one that always finds "BREAD10". You can work on the whole screen without a phone in your hand.

**Do not forget the papers:** ‹Info.plist› needs a sentence for the camera ("To scan your voucher"), and ‹AndroidManifest.xml› needs the permission. These two files are never shared.` },
    { heading: 'Common mistakes', html: fm`
- **The interface knows the machine:** ‹fun onCameraFrame(buffer: ByteArray)›. Then shared code has to understand cameras. Ask for the result.
- **‹Boolean› as an answer.** "false" can mean cancelled, forbidden or broken. These need different screens.
- **Asking for permission at the start.** People say no, because they do not know why yet. Ask when they tap "Scan".
- **Writing to the shared folder of the widget and forgetting to tell the widget.** Call ‹WidgetCenter.shared.reloadAllTimelines()› in Swift, and ‹update› in Glance.
- **Trusting the AI blindly.** Check its answer like the input of a stranger.` },
    { heading: 'Best practices', html: fm`
- One interface for each feature, named after the wish and not after the machine.
- Answers as a sealed interface, with "not allowed" and "not available".
- Write the fake first. Then you can build the screen on the same day.
- Test the native parts by hand, on real phones, with a short list.` }
  ],
  recap: [
    'Cut every feature into question, machine and answer. Only the machine is native.',
    'Good interfaces are named after the wish and have an answer for "not allowed".',
    'The iPhone asks for permission only once, so plan for a no.',
    'A widget reads a small file that shared code has written.',
    'AI on the phone is not on every phone, so there must be another way.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-voucher', title: 'The voucher, with every answer',
      instructions: '<p>Write <code>VoucherService.redeem()</code>. The camera and the server are passed in, so this works without a phone.</p><ul><li>Found a code: tidy it up first (no spaces at the ends, capital letters), then ask <code>api.percent(code)</code>.</li><li>A number gives <code>Valid(code, percent)</code>, and <code>null</code> gives <code>Unknown(code)</code>.</li><li>If the server fails with an exception, the answer is <code>TryLater</code>.</li><li>Cancelled gives <code>Nothing</code>, and not allowed gives <code>ExplainSettings</code>. In both cases the server is <b>not</b> asked.</li></ul>',
      starter: fl`
// === commonMain/Voucher.kt ===
sealed interface ScanResult {
    data class Found(val code: String) : ScanResult
    data object Cancelled : ScanResult
    data object NotAllowed : ScanResult
}

fun interface VoucherScanner { suspend fun scan(): ScanResult }
fun interface VoucherApi { suspend fun percent(code: String): Int? }

sealed interface VoucherState {
    data class Valid(val code: String, val percent: Int) : VoucherState
    data class Unknown(val code: String) : VoucherState
    data object TryLater : VoucherState
    data object ExplainSettings : VoucherState
    data object Nothing : VoucherState
}

class VoucherService(private val scanner: VoucherScanner, private val api: VoucherApi) {
    suspend fun redeem(): VoucherState {
        return VoucherState.Nothing
    }
}
// === androidMain/Scanner.kt ===
fun phoneScanner() = VoucherScanner { println("CameraX looks…"); ScanResult.Found("bread10 ") }
// === iosMain/Scanner.kt ===
fun phoneScanner() = VoucherScanner { println("AVFoundation looks…"); ScanResult.NotAllowed }
// === commonMain/Main.kt ===
import kotlinx.coroutines.runBlocking

expect fun phoneScanner(): VoucherScanner

fun main(): Unit = runBlocking {
    val api = VoucherApi { code -> if (code == "BREAD10") 10 else null }
    println(VoucherService(phoneScanner(), api).redeem())
}
`,
      solution: fl`
// === commonMain/Voucher.kt ===
sealed interface ScanResult {
    data class Found(val code: String) : ScanResult
    data object Cancelled : ScanResult
    data object NotAllowed : ScanResult
}

fun interface VoucherScanner { suspend fun scan(): ScanResult }
fun interface VoucherApi { suspend fun percent(code: String): Int? }

sealed interface VoucherState {
    data class Valid(val code: String, val percent: Int) : VoucherState
    data class Unknown(val code: String) : VoucherState
    data object TryLater : VoucherState
    data object ExplainSettings : VoucherState
    data object Nothing : VoucherState
}

class VoucherService(private val scanner: VoucherScanner, private val api: VoucherApi) {
    suspend fun redeem(): VoucherState = when (val result = scanner.scan()) {
        ScanResult.Cancelled -> VoucherState.Nothing
        ScanResult.NotAllowed -> VoucherState.ExplainSettings
        is ScanResult.Found -> check(result.code.trim().uppercase())
    }

    private suspend fun check(code: String): VoucherState = try {
        api.percent(code)?.let { VoucherState.Valid(code, it) } ?: VoucherState.Unknown(code)
    } catch (e: IllegalStateException) {
        VoucherState.TryLater
    }
}
// === androidMain/Scanner.kt ===
actual fun phoneScanner() = VoucherScanner { println("CameraX looks…"); ScanResult.Found("bread10 ") }
// === iosMain/Scanner.kt ===
actual fun phoneScanner() = VoucherScanner { println("AVFoundation looks…"); ScanResult.NotAllowed }
// === commonMain/Main.kt ===
import kotlinx.coroutines.runBlocking

expect fun phoneScanner(): VoucherScanner

fun main(): Unit = runBlocking {
    val api = VoucherApi { code -> if (code == "BREAD10") 10 else null }
    println(VoucherService(phoneScanner(), api).redeem())
}
`,
      tests: fl`
class Server(val answer: Int?) : VoucherApi { val asked = mutableListOf<String>(); override suspend fun percent(code: String): Int? { asked += code; return answer } }
test("a good code, tidied up") { runTest { val s = Server(10); assertEquals(VoucherState.Valid("BREAD10", 10), VoucherService({ ScanResult.Found(" bread10 ") }, s).redeem()); assertEquals(listOf("BREAD10"), s.asked) } }
test("a code that nobody knows") { runTest { assertEquals(VoucherState.Unknown("X"), VoucherService({ ScanResult.Found("x") }, Server(null)).redeem()) } }
test("the server is broken") { runTest { assertEquals(VoucherState.TryLater, VoucherService({ ScanResult.Found("x") }, { error("503") }).redeem()) } }
test("cancelled, and the server is left alone") { runTest { val s = Server(10); assertEquals(VoucherState.Nothing, VoucherService({ ScanResult.Cancelled }, s).redeem()); assertTrue(s.asked.isEmpty()) } }
test("not allowed") { runTest { val s = Server(10); assertEquals(VoucherState.ExplainSettings, VoucherService({ ScanResult.NotAllowed }, s).redeem()); assertTrue(s.asked.isEmpty()) } }
`,
      hint: 'Put actual in front of both phoneScanner functions. Then write a when over scanner.scan() with one line for each answer.' },
    { kind: 'scenario', type: 'sort', id: 'kx-cut', title: 'Where is the cut?',
      instructions: '<p>The feature: "Tell me when my bread is ready." Which part goes where?</p>',
      buckets: ['Shared Kotlin', 'Native in each app'],
      items: [
        { text: 'Showing the window "Bakery would like to send you messages"', bucket: 'Native in each app', why: 'Each system has its own window and its own function for it.' },
        { text: 'Sending the token of the phone to the server', bucket: 'Shared Kotlin', why: 'It is an ordinary request.' },
        { text: 'Deciding if a message is shown on Sunday morning', bucket: 'Shared Kotlin', why: 'A rule of the bakery, the same for all.' },
        { text: 'A new message while the app is closed', bucket: 'Native in each app', why: 'The system wakes up its own kind of service.' },
        { text: 'Turning {"order": 1042} into a list of screens', bucket: 'Shared Kotlin', why: 'Text in, routes out. You can test it without a phone.' },
        { text: 'The sound and the group of the message', bucket: 'Native in each app', why: 'Android has channels, and the iPhone has its own sounds and groups.' }
      ],
      hint: 'If it needs a class of the system, it is native. If it is a decision, it is shared.' }
  ],
  quiz: [
    { q: 'Where do you cut a feature such as scanning?', options: ['The machine is native, the question and the answer are shared', 'Everything is native', 'Everything is shared', 'The camera is shared, the rules are native'], answer: 0, explain: 'So all decisions can be tested without a phone.' },
    { q: 'Why is Boolean a weak answer for "scan"?', options: ['Cancelled, forbidden and broken need different screens', 'Boolean does not exist in Swift', 'It needs more memory', 'It is too fast'], answer: 0, explain: 'A sealed interface gives each case a name.' },
    { q: 'How does a widget on the iPhone get the next order?', options: ['From a small file in an App Group that the shared code writes', 'From the memory of the app', 'It asks the app on the screen', 'Widgets can\'t show data'], answer: 0, explain: 'The widget is a program of its own.' },
    { q: 'The person tapped "Don\'t allow" on the iPhone. What now?', options: ['Explain it, and offer the settings or another way', 'Ask again after one second', 'Close the app', 'Ask again until they say yes'], answer: 0, explain: 'The system shows its window only once.' },
    { q: 'What does an interface for AI on the phone need?', options: ['A way to say "not available here"', 'The name of the model in each screen', 'A password', 'An endless loop'], answer: 0, explain: 'Not every phone has a model, so the app needs a plan B.' }
  ],
  project: { id: 'km-device-project', title: 'One wish, two machines', kind: 'decision',
    instructions: '<p>Choose a feature that uses the phone: location, Bluetooth, contacts, health data, sound or something else. Plan the cut.</p>',
    prompts: [{ label: 'The interface and all its answers', rows: 7 }, { label: 'What does each phone use for it?', rows: 3 }, { label: 'What does the app do after a "no"?', rows: 3 }],
    checklist: ['The interface is named after the wish.', 'Not allowed and not available are different answers.', 'There is a fake for the simulator and for tests.', 'The app is still useful without the feature.'],
    model: '<pre><code>interface NearestShop {\n    suspend fun find(): NearResult\n}\nsealed interface NearResult {\n    data class At(val lat: Double, val lon: Double) : NearResult\n    data object NotAllowed : NearResult\n    data object SwitchedOff : NearResult\n}</code></pre><p><b>Android:</b> the fused location provider, asked for a rough place only. <b>iPhone:</b> <code>CLLocationManager</code> with reduced accuracy, from <code>iosMain</code>.</p><p><b>After a no:</b> the list is sorted by name, and there is a field for the postcode. We ask only when somebody taps "Near me".</p>',
    hint: 'Finish this sentence first: "The app would like to know …"' }
});
