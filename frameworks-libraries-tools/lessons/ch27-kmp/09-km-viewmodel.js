window.LESSONS.push({
  id: 'km-viewmodel',
  title: 'Shared ViewModels and screen state',
  summary: 'One class holds what a screen shows, for Compose and for SwiftUI: a state, functions for taps, StateFlow, the multiplatform ViewModel and who keeps it alive, events, and what to watch out for on the iPhone.',
  sections: [
    { heading: 'The problem', html: fm`
The rules and the network are shared. But the menu screen still has logic of its own: while it loads, show a circle. If it fails, show a button. If the bag is empty, make the order button grey. This logic exists twice, once in a ViewModel on Android and once in an ‹@Observable› class on the iPhone. And it is the part with the most small mistakes.

It can be shared too, while the screens stay native. The trick is to describe a screen **without drawing it**.` },
    { heading: 'How it works', html: fm`
You know the pattern from [[#an-lifecycle|Chapter 23]]. A ViewModel has two sides:

- **State goes out:** one value that says everything the screen needs to know.
- **Events come in:** functions for the things that people do.

~~~
data class BagState(
    val lines: List<BagLine> = emptyList(),
    val total: String = "€0.00",
    val canOrder: Boolean = false,
)

class BagViewModel(private val repository: BagRepository) : ViewModel() {
    private val _state = MutableStateFlow(BagState())
    val state: StateFlow<BagState> = _state.asStateFlow()

    fun add(id: String) {
        viewModelScope.launch {
            repository.add(id)
            _state.value = toState(repository.bag())
        }
    }
}
~~~

‹ViewModel›, ‹viewModelScope› and ‹StateFlow› all work in ‹commonMain›. Google's lifecycle library is multiplatform since 2024. Compose reads the state with ‹collectAsStateWithLifecycle()›, on every platform. How SwiftUI does it is the topic of [[#km-swiftui|lesson 27.12]].` },
    { heading: 'Under the hood', html: fm`
**What does the class ‹ViewModel› really do?** Two things. It has a ‹viewModelScope›, in which coroutines run. And it has an **owner**, who decides how long it lives. When the owner says "done", ‹viewModelScope› is cancelled and ‹onCleared()› is called.

<table><tr><th>Where</th><th>Who is the owner?</th></tr><tr><td>Android</td><td>The activity or a screen in the navigation. It survives a rotation.</td></tr><tr><td>Shared Compose screen on the iPhone</td><td>Compose brings an owner along, for the whole app or for each screen in Navigation 3.</td></tr><tr><td>SwiftUI screen</td><td>**Nobody, unless you make one.** SwiftUI does not know Google's class.</td></tr></table>

The last line is the most common surprise. If Swift makes a shared ViewModel with ‹BagViewModel(…)› and forgets it, its work goes on, because nobody calls ‹clear›. The coming lessons solve this with a small owner in Swift.

**Which thread?** ‹viewModelScope› uses the main thread. On Android and the iPhone it exists by itself. On the desktop you need the library ‹kotlinx-coroutines-swing›, or you read "Module with the Main dispatcher is missing".

**State or event?** "The bag has three lines" is a state: it stays true. "Show a message once" is an event. The safest way is to make it a state too: put ‹message: String?› into the state, and let the screen call ‹messageShown()› afterwards. Then nothing gets lost if the screen is turned at that moment.` },
    { heading: 'Worked example', html: fm`
A complete ViewModel for the menu, with loading, failing and trying again. The "screen" is a loop that prints each state, as Compose or SwiftUI would draw it.

Notice in the output: the first state is "Loading", at once. Nobody waits in front of an empty page.` },
    { heading: 'In real tools', html: fm`
~~~
commonMain.dependencies {
    // ViewModel and viewModelScope
    implementation("org.jetbrains.androidx.lifecycle:lifecycle-viewmodel:2.11.0")
    // viewModel { } and collectAsStateWithLifecycle() for shared Compose screens
    implementation("org.jetbrains.androidx.lifecycle:lifecycle-viewmodel-compose:2.11.0")
    implementation("org.jetbrains.androidx.lifecycle:lifecycle-runtime-compose:2.11.0")
}
~~~

- In a shared Compose screen: ‹val vm = viewModel { BagViewModel(repository) }›. On the iPhone, the form with the curly brackets is needed. Without them, Compose would have to search for the class while the app runs, which only Android can do.
- ‹stateIn› makes a ‹StateFlow› from any ‹Flow›: ‹repository.menu.map(…).stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), MenuState.Loading)›.
- **Not everybody uses Google's class.** A plain Kotlin class with a ‹CoroutineScope› and a ‹close()› does the same, and some teams with SwiftUI screens like it better.` },
    { heading: 'Common mistakes', html: fm`
- **Four separate flows** for loading, error, list and total. Then the screen can show an error and a circle at the same time. One state, one picture.
- **A ViewModel that knows Compose,** with ‹Color› or ‹MutableState› in it. SwiftUI can't use that.
- **‹MutableStateFlow› visible to the outside.** Then any screen can change the state.
- **Forgetting the owner on the iPhone.** The app gets slower and slower, because old ViewModels keep on working.` },
    { heading: 'Best practices', html: fm`
- Describe the screen as a data class or a sealed interface, with everything that has been decided already: ‹canOrder›, not the reasons for it.
- Give functions the names of what people do: ‹add›, ‹retry›, ‹order›.
- Start with ‹Loading› as a value. Never with ‹null›.
- Share the ViewModel only when the two screens really do the same. If the iPhone screen works differently, let it have its own.` }
  ],
  shared: [
    { id: 'menu-viewmodel', title: 'Live: loading, failing, trying again', after: 'Worked example',
      brief: 'The first request fails, the second one works. Watch which states the screen gets.',
      code: fl`
// === commonMain/MenuViewModel.kt ===
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface MenuState {
    data object Loading : MenuState
    data class Ready(val breads: List<String>, val subtitle: String) : MenuState
    data class Failed(val canRetry: Boolean) : MenuState
}

class MenuViewModel(private val loadMenu: suspend () -> List<String>) : ViewModel() {
    private val _state = MutableStateFlow<MenuState>(MenuState.Loading)
    val state: StateFlow<MenuState> = _state.asStateFlow()

    init { load() }

    fun retry() = load()

    private fun load() {
        _state.value = MenuState.Loading
        viewModelScope.launch {
            _state.value = try {
                val breads = loadMenu()
                MenuState.Ready(breads, "\${breads.size} breads today")
            } catch (e: IllegalStateException) {
                MenuState.Failed(canRetry = true)
            }
        }
    }
}
// === commonMain/Main.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

fun main(): Unit = runBlocking {
    var works = false
    val vm = MenuViewModel {
        delay(500)
        if (!works) error("No connection")
        listOf("Rye bread", "Pretzel")
    }

    // The "screen": Compose and SwiftUI do the same, with pictures
    val screen = launch { vm.state.collect { println("Screen: $it") } }

    delay(1_000)
    works = true
    println("(tap on Try again)")
    vm.retry()
    delay(1_000)
    screen.cancel()
}
`,
      tryit: ['Let the ViewModel fail three times, and set <code>canRetry</code> to false after the third.', 'Call <code>retry()</code> twice in a row. The list is loaded twice. How could you prevent that?', 'On this page, <code>ViewModel</code> is a small stand-in with a <code>viewModelScope</code>.'] }
  ],
  recap: [
    'A shared ViewModel describes a screen without drawing it.',
    'State goes out as one StateFlow, and taps come in as functions.',
    'ViewModel and viewModelScope work in commonMain.',
    'Every ViewModel needs an owner that clears it. SwiftUI has none by itself.',
    'Share it when both screens really behave the same.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-bag-viewmodel', title: 'The bag, for both screens',
      instructions: '<p>Complete <code>BagViewModel</code>.</p><ul><li><code>state</code> is a read-only <code>StateFlow&lt;BagState&gt;</code>, and starts empty.</li><li><code>add(name)</code> and <code>remove(name)</code> change the number of pieces. Something with 0 pieces disappears from the list.</li><li><code>subtitle</code> says <code>"Your bag is empty"</code>, <code>"1 piece"</code> or <code>"3 pieces"</code>.</li><li><code>canOrder</code> is true from one piece on.</li></ul>',
      starter: fl`
// === commonMain/BagViewModel.kt ===
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class BagState(
    val pieces: Map<String, Int> = emptyMap(),
    val subtitle: String = "Your bag is empty",
    val canOrder: Boolean = false,
)

class BagViewModel : ViewModel() {
    val state = MutableStateFlow(BagState())

    fun add(name: String) {
    }

    fun remove(name: String) {
    }
}
// === commonMain/Main.kt ===
fun main() {
    val vm = BagViewModel()
    println(vm.state.value)
    vm.add("Pretzel")
    println(vm.state.value)
    vm.add("Pretzel")
    vm.add("Rye bread")
    vm.remove("Rye bread")
    println(vm.state.value)
}
`,
      solution: fl`
// === commonMain/BagViewModel.kt ===
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class BagState(
    val pieces: Map<String, Int> = emptyMap(),
    val subtitle: String = "Your bag is empty",
    val canOrder: Boolean = false,
)

class BagViewModel : ViewModel() {
    private val _state = MutableStateFlow(BagState())
    val state: StateFlow<BagState> = _state.asStateFlow()

    fun add(name: String) = change(name, 1)

    fun remove(name: String) = change(name, -1)

    private fun change(name: String, by: Int) {
        val old = _state.value.pieces
        val count = (old[name] ?: 0) + by
        val pieces = if (count > 0) old + (name to count) else old - name
        val all = pieces.values.sum()
        _state.value = BagState(
            pieces = pieces,
            subtitle = when (all) { 0 -> "Your bag is empty"; 1 -> "1 piece"; else -> "$all pieces" },
            canOrder = all > 0,
        )
    }
}
// === commonMain/Main.kt ===
fun main() {
    val vm = BagViewModel()
    println(vm.state.value)
    vm.add("Pretzel")
    println(vm.state.value)
    vm.add("Pretzel")
    vm.add("Rye bread")
    vm.remove("Rye bread")
    println(vm.state.value)
}
`,
      tests: fl`
test("it starts empty") { assertEquals(BagState(), BagViewModel().state.value) }
test("one piece") { val vm = BagViewModel(); vm.add("Pretzel"); assertEquals(BagState(mapOf("Pretzel" to 1), "1 piece", true), vm.state.value) }
test("three pieces of two kinds") { val vm = BagViewModel(); vm.add("Pretzel"); vm.add("Pretzel"); vm.add("Bun"); assertEquals("3 pieces", vm.state.value.subtitle); assertEquals(2, vm.state.value.pieces["Pretzel"]) }
test("the last piece takes the line with it") { val vm = BagViewModel(); vm.add("Bun"); vm.remove("Bun"); assertEquals(BagState(), vm.state.value) }
test("removing what is not there changes nothing") { val vm = BagViewModel(); vm.remove("Bun"); assertEquals(BagState(), vm.state.value) }
test("screens can't change the state") { assertTrue(Regex("val state\\s*:\\s*StateFlow<BagState>|asStateFlow\\(\\)").containsMatchIn(source), "Show a StateFlow to the outside, and keep the MutableStateFlow private.") }
`,
      hint: 'Write one private function change(name, by) and let add and remove use it. It makes a completely new BagState.' },
    { kind: 'scenario', type: 'choice', id: 'kx-vm-leak', title: 'The iPhone gets slow',
      instructions: '<p>The iPhone app has SwiftUI screens with shared ViewModels. After opening and closing the menu twenty times, it asks the server twenty times per minute. Android is fine. What is the reason?</p>',
      options: [
        { text: 'Nobody clears the old ViewModels on the iPhone, so all of them still work', why: 'SwiftUI does not know Google\'s ViewModel. You need an owner that clears it when the screen goes away.' },
        { text: 'Ktor is slower on the iPhone', why: 'Speed would not explain twenty requests.' },
        { text: 'StateFlow does not work in Swift', why: 'It works. The states do arrive.' },
        { text: 'The iPhone has too little memory', why: 'That would close the app, not multiply requests.' }
      ],
      answer: 0, hint: 'Twenty times opened, twenty requests. Who should have stopped them?' }
  ],
  quiz: [
    { q: 'What does a shared ViewModel give to the screen?', options: ['A state that says everything the screen shows', 'Finished buttons', 'Colours', 'SQL queries'], answer: 0, explain: 'Drawing remains the job of Compose or SwiftUI.' },
    { q: 'Who clears a ViewModel in a SwiftUI screen?', options: ['An owner that you write yourself', 'SwiftUI by itself', 'The App Store', 'Nobody needs to'], answer: 0, explain: 'Without it, the coroutines go on after the screen is closed.' },
    { q: 'Why one state and not four flows?', options: ['So that impossible mixes, such as error and loading, can\'t happen', 'Four flows are forbidden', 'It saves battery', 'Swift can read only one flow'], answer: 0, explain: 'One value describes one picture.' },
    { q: 'In a shared screen, why viewModel { BagViewModel(repo) } with brackets?', options: ['Only Android can find and create the class by itself', 'It is shorter', 'It makes a second one', 'For dark mode'], answer: 0, explain: 'The brackets tell Compose how to make it, on every platform.' },
    { q: 'On the desktop, "Module with the Main dispatcher is missing". What helps?', options: ['Adding kotlinx-coroutines-swing', 'Removing the ViewModel', 'Reinstalling Java', 'Using Thread.sleep'], answer: 0, explain: 'viewModelScope needs a main thread, and on the desktop this library brings it.' }
  ],
  project: { id: 'km-viewmodel-project', title: 'One screen without a picture', kind: 'decision',
    instructions: '<p>Choose a screen of an app and describe it so that two people could build it, one in Compose and one in SwiftUI, without asking you anything.</p>',
    prompts: [{ label: 'The state as a Kotlin data class or sealed interface', rows: 7 }, { label: 'The functions for everything that people can do', rows: 4 }, { label: 'What stays the business of each phone?', rows: 3 }],
    checklist: ['Loading, empty, full and failed are all described.', 'Decisions have been made already, such as canOrder.', 'No colour, no font and no Compose class appears.', 'Each function has the name of an action.'],
    model: '<pre><code>sealed interface OrdersState {\n    data object Loading : OrdersState\n    data object Empty : OrdersState\n    data class Ready(val rows: List&lt;OrderRow&gt;, val canLoadMore: Boolean) : OrdersState\n    data class Failed(val offline: Boolean) : OrdersState\n}\ndata class OrderRow(val number: Int, val title: String, val done: Boolean)</code></pre><p><b>Functions:</b> <code>refresh()</code>, <code>loadMore()</code>, <code>orderAgain(number)</code>. <b>Each phone\'s own:</b> pulling down to refresh, the gesture on a row, how the date is written, and the text for "offline".</p>',
    hint: 'Imagine that you describe the screen on the telephone.' }
});
