window.LESSONS.push({
  id: 'km-swiftui',
  title: 'SwiftUI screens on shared logic',
  summary: 'A SwiftUI screen that shows a shared ViewModel: reading the StateFlow, calling the functions, an owner that ends the work when the screen is closed, previews without Kotlin running, and debugging on both sides.',
  sections: [
    { heading: 'The problem', html: fm`
You have a shared ‹MenuViewModel› and an iPhone team that wants SwiftUI screens. Swift can see the class. But three questions are open:

1. SwiftUI draws again when an ‹@Observable› object changes. A Kotlin ‹StateFlow› is not one. **How does SwiftUI notice?**
2. On Android, somebody ends the ViewModel when the screen is closed. **Who does it here?**
3. The preview in Xcode should be fast. **Does it have to start Ktor and a database?**

The answer to all three is one small Swift class per screen.` },
    { heading: 'How it works', html: fm`
This small class stands between the two worlds. Let us call it the **model** of the screen, as in [[#sw-structure|lesson 22.14]]:

~~~
import Observation
import Shared

@MainActor @Observable
final class MenuModel {
    private(set) var state: any MenuState
    private let owner = MenuOwner()

    init() { state = owner.menu.state.value }

    func follow() async {
        do {
            for try await next in owner.menu.state.asAsyncSequence() { state = next }
        } catch { }
    }

    func retry() { owner.menu.retry() }

    isolated deinit { owner.close() }
}
~~~

- **Reading:** ‹follow()› listens to the ‹StateFlow›, and puts each new value into a property that SwiftUI watches.
- **Calling:** taps are passed on to Kotlin. No logic here.
- **Ending:** when SwiftUI throws the model away, ‹deinit› closes the owner.

The screen starts listening with ‹.task›, and SwiftUI stops it by itself when the screen disappears:

~~~
struct MenuScreen: View {
    @State private var model = MenuModel()

    var body: some View {
        Group {
            switch model.state.sealedType() {
            case .loading: ProgressView()
            case let .ready(ready): List(ready.value.breads, id: \.self) { Text($0) }
            case .failed: Button("Try again") { model.retry() }
            }
        }
        .task { await model.follow() }
    }
}
~~~

This is Swift export. With SKIE you write ‹for await next in owner.menu.state› and ‹switch onEnum(of: model.state)›. The rest is the same.` },
    { heading: 'Under the hood', html: fm`
**What is ‹MenuOwner›?** A few lines of Kotlin in ‹iosMain›. It does for the iPhone what an activity does on Android:

~~~
class MenuOwner {
    private val store = ViewModelStore()

    val menu: MenuViewModel = ViewModelProvider.create(
        store,
        viewModelFactory { initializer { MenuViewModel(getKoin().get()) } },
    )[MenuViewModel::class]

    fun close() = store.clear()
}
~~~

‹ViewModelStore› is the box in which ViewModels live. ‹store.clear()› ends each of them: ‹viewModelScope› is cancelled, and ‹onCleared()› runs. You can't call this on the ViewModel directly, because that function is not public.

**Two different ends.** They are easy to mix up:

<table><tr><th>What ends</th><th>When</th><th>Who does it</th></tr><tr><td>Listening (‹follow›)</td><td>The screen is not visible, for example because another one lies on top</td><td>‹.task› of SwiftUI</td></tr><tr><td>The work of the ViewModel</td><td>The screen is gone for good</td><td>‹deinit› and the owner</td></tr></table>

If you come back to the screen, ‹.task› runs again, and the ‹StateFlow› gives its newest value at once. Nothing is lost.

‹isolated deinit› says that the clean-up runs on the main thread. It needs iOS 18.4 or newer.

**And the thread?** ‹viewModelScope› works on the main thread. So states arrive there, and SwiftUI is happy.` },
    { heading: 'Worked example', html: fm`
**A preview without Kotlin running.** Split the screen into two views. The outer one has the model. The inner one gets only a state, and a function for the tap:

~~~
struct MenuContent: View {
    let state: any MenuState
    let retry: () -> Void
    var body: some View { … }
}

#Preview("Ready") {
    MenuContent(state: MenuStateReady(breads: ["Rye bread", "Pretzel"], subtitle: "2 breads today"), retry: {})
}

#Preview("No connection") {
    MenuContent(state: MenuStateFailed(canRetry: true), retry: {})
}
~~~

The preview makes a simple data object. There is no Ktor, no database and no Koin. How exactly the name of ‹Ready› reads in Swift (‹MenuState.Ready›, ‹MenuStateReady›) depends on the way that you have chosen. The completion list of Xcode shows it.

You know this pattern: on Android it is the stateless screen from [[#composestate|lesson 23.8]].` },
    { heading: 'In real tools', html: fm`
- **Debugging Swift** works in Xcode as always.
- **Debugging Kotlin** works too: IntelliJ IDEA and Android Studio start the iPhone app in the simulator and stop at breakpoints in Kotlin. In Xcode it is possible with the plugin "xcode-kotlin" by Touchlab.
- **A crash in shared code** shows Kotlin names in the report, if you upload the "dSYM" files of the framework too. Crashlytics and Sentry both have a guide for this.
- **Google shows the same idea** in its documentation, with a ‹ViewModelStoreOwner› that is written in Swift.
- **Libraries** such as KMP-NativeCoroutines and KMP-ObservableViewModel write the small class for you. They help most with the Objective-C framework.` },
    { heading: 'Common mistakes', html: fm`
- **Reading ‹state.value› once** in ‹onAppear›. The screen shows "Loading" for ever, because nobody listens.
- **Forgetting ‹deinit›.** Every visit leaves a ViewModel behind that goes on working.
- **Logic in the Swift model.** "If it is Sunday, hide the button" belongs into Kotlin, or Android will show the button.
- **‹default:› in the ‹switch›.** Then the fourth state, which somebody adds next month, is silently swallowed.
- **Copying the state** into five ‹@State› properties. One state, one property.` },
    { heading: 'Best practices', html: fm`
- One small Swift model per screen: read, pass on, end. If it gets longer than forty lines, look for logic.
- Let the inner view take a state and functions. Then previews are quick, for every state.
- Test the owner once: open and close the screen ten times, and look at the requests.
- Put owners next to the ViewModels in ‹iosMain›. The Swift team should not have to write Kotlin to get a screen.` }
  ],
  recap: [
    'A small @Observable class in Swift connects a shared ViewModel with a SwiftUI screen.',
    'follow() listens to the StateFlow, and .task starts and stops the listening.',
    'An owner in iosMain clears the ViewModelStore when the screen is gone.',
    'Previews use a plain state object, with no Kotlin work behind it.',
    'Logic in the Swift class is a warning sign.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-owner', title: 'An owner for the iPhone',
      instructions: '<p>On this page, a small box takes the place of Google\'s <code>ViewModelStore</code>. Write the class <code>ScreenOwner</code> that keeps ViewModels and ends them. It stands in <code>commonMain</code>, since it uses nothing of the phone.</p><ul><li><code>get(key) { … }</code> makes the ViewModel the first time, and gives back <b>the same one</b> later.</li><li><code>close()</code> calls <code>close()</code> on each of them and forgets them.</li><li>After <code>close()</code>, <code>get</code> makes a new one.</li><li>Calling <code>close()</code> twice must not close anything twice.</li></ul>',
      starter: fl`
// === commonMain/ScreenOwner.kt ===
interface Closeable { fun close() }

class ScreenOwner {
    fun <T : Closeable> get(key: String, make: () -> T): T {
        return make()
    }

    fun close() {
    }
}
// === commonMain/Main.kt ===
class MenuWork(val number: Int) : Closeable {
    init { println("ViewModel $number starts") }
    override fun close() = println("ViewModel $number ends")
}

fun main() {
    var made = 0
    val owner = ScreenOwner()
    repeat(3) { owner.get("menu") { MenuWork(++made) } }
    println("The screen is closed")
    owner.close()
}
`,
      solution: fl`
// === commonMain/ScreenOwner.kt ===
interface Closeable { fun close() }

class ScreenOwner {
    private val box = mutableMapOf<String, Closeable>()

    @Suppress("UNCHECKED_CAST")
    fun <T : Closeable> get(key: String, make: () -> T): T = box.getOrPut(key, make) as T

    fun close() {
        val all = box.values.toList()
        box.clear()
        all.forEach { it.close() }
    }
}
// === commonMain/Main.kt ===
class MenuWork(val number: Int) : Closeable {
    init { println("ViewModel $number starts") }
    override fun close() = println("ViewModel $number ends")
}

fun main() {
    var made = 0
    val owner = ScreenOwner()
    repeat(3) { owner.get("menu") { MenuWork(++made) } }
    println("The screen is closed")
    owner.close()
}
`,
      tests: fl`
class Probe : Closeable { var closed = 0; override fun close() { closed++ } }
test("the same key gives the same object") { val o = ScreenOwner(); assertTrue(o.get("a") { Probe() } === o.get("a") { Probe() }, "The second call should give the first object again.") }
test("other keys get other objects") { val o = ScreenOwner(); assertTrue(o.get("a") { Probe() } !== o.get("b") { Probe() }) }
test("close ends all of them") { val o = ScreenOwner(); val a = o.get("a") { Probe() }; val b = o.get("b") { Probe() }; o.close(); assertEquals(1, a.closed); assertEquals(1, b.closed) }
test("nothing is closed twice") { val o = ScreenOwner(); val a = o.get("a") { Probe() }; o.close(); o.close(); assertEquals(1, a.closed) }
test("after closing, a new one is made") { val o = ScreenOwner(); val a = o.get("a") { Probe() }; o.close(); assertTrue(a !== o.get("a") { Probe() }) }
`,
      hint: 'Keep a private mutableMapOf<String, Closeable>(). Its function getOrPut(key) { … } does nearly everything. Empty the map before you close the things.' },
    { kind: 'scenario', type: 'choice', id: 'kx-forever-loading', title: 'Loading, for ever',
      instructions: '<p>The iPhone screen shows the circle for ever. The log of the shared code says "Ready, 12 breads". The screen has <code>.onAppear { state = owner.menu.state.value }</code>. What is wrong?</p>',
      options: [
        { text: 'The value is read once, at the start, and nobody listens for the next one', why: 'Use .task with a loop over the flow. Then each new state arrives.' },
        { text: 'The server is too slow', why: 'The log says that the breads are there.' },
        { text: 'SwiftUI can\'t show Kotlin lists', why: 'It can. It never gets this one.' },
        { text: 'The ViewModel must be written in Swift', why: 'Then nothing would be shared any more.' }
      ],
      answer: 0, hint: 'What was the state at the moment when the screen appeared?' }
  ],
  quiz: [
    { q: 'How does SwiftUI notice a new Kotlin state?', options: ['A small @Observable class listens to the flow and stores each value', 'By itself, as Compose does', 'With a timer that asks each second', 'It has to restart the screen'], answer: 0, explain: 'SwiftUI watches the property of the Swift class.' },
    { q: 'What does .task do for you?', options: ['It starts the listening when the screen appears and stops it when it disappears', 'It clears the ViewModel', 'It makes the app faster', 'It opens a new thread for Kotlin'], answer: 0, explain: 'Clearing the ViewModel is a different end, and needs the owner.' },
    { q: 'What happens in store.clear()?', options: ['The coroutines of each ViewModel are cancelled', 'The database is deleted', 'The screen turns white', 'The app is closed'], answer: 0, explain: 'viewModelScope ends, and onCleared() runs.' },
    { q: 'How do you keep previews fast?', options: ['The inner view takes a plain state object', 'By buying a faster Mac', 'Previews are not possible with Kotlin', 'By starting the real server'], answer: 0, explain: 'Without a ViewModel, there is no network and no database.' },
    { q: 'Why no default: in the switch over the states?', options: ['Then Swift tells you when a new state is missing', 'It is slower', 'Swift forbids it', 'It hides the button'], answer: 0, explain: 'A missing case becomes an error while building, and not a blank page.' }
  ],
  project: { id: 'km-swiftui-project', title: 'The first shared screen for the iPhone team', kind: 'decision',
    instructions: '<p>Your iPhone team is sceptical. Plan the first SwiftUI screen on a shared ViewModel, so that it convinces them.</p>',
    prompts: [{ label: 'Which screen, and why this one?', rows: 3 }, { label: 'Which files are made, and who writes each of them?', rows: 5 }, { label: 'How do you prove that nothing goes on working after the screen is closed?', rows: 3 }],
    checklist: ['The screen has loading, full and failed.', 'It is not the most important screen of the app.', 'Owner, model, outer view and inner view are all there.', 'The proof is something that you can see or count.'],
    model: '<p><b>Screen:</b> the order history. It has all three states, and if it breaks for a day, nobody goes hungry.</p><p><b>Files:</b> <code>OrdersViewModel.kt</code> (both teams together), <code>OrdersOwner.kt</code> in <code>iosMain</code> (Kotlin developer), <code>OrdersModel.swift</code>, <code>OrdersScreen.swift</code> and <code>OrdersContent.swift</code> with three previews (iPhone developer).</p><p><b>Proof:</b> we open and close the screen ten times and look at the requests in the network log. After the last close, there must be none. We also print a line in <code>onCleared()</code>.</p>',
    hint: 'A first try should be small, visible and easy to take back.' }
});
