window.LESSONS.push({
  id: 'km-testing',
  title: 'Testing shared code',
  summary: 'One test that runs on both phones: commonTest, why a test can pass on Android and fail on the iPhone, fakes, coroutines and flows with Turbine, a server that is not one, shared screens under test, and a plan for CI.',
  sections: [
    { heading: 'The problem', html: fm`
A mistake in a native app hits one half of your customers. A mistake in **shared** code hits all of them, on the same day.

The good side: a test hits both halves too. One test of the price rule protects the iPhone and Android. This is one of the best reasons for shared code at all.

But there is a trap. Many teams run their tests on Android only, because it is faster. All is green. And on the iPhone, the app shows an error that no test has ever seen.` },
    { heading: 'How it works', html: fm`
Tests for shared code live in ‹commonTest›, and use the library ‹kotlin.test›:

~~~
// shared/src/commonTest/kotlin/BagTest.kt
class BagTest {
    @Test
    fun fromSixPiecesOnThereIsADiscount() {
        val bag = Bag().add(rye, 6)
        assertEquals(2592, bag.total)
    }
}
~~~

‹kotlin("test")› is the only library to add. For tests with the Android part, also write ‹withHostTest { }› in the ‹android { }› block of the build file. Without it, Gradle does not know the first command below. **One file, many runs:**

<table><tr><th>Command</th><th>Runs on</th><th>How fast?</th></tr><tr><td>‹./gradlew :shared:testAndroidHostTest›</td><td>Your computer, with Java</td><td>Seconds</td></tr><tr><td>‹./gradlew :shared:jvmTest›</td><td>Your computer, if you have a desktop target</td><td>Seconds</td></tr><tr><td>‹./gradlew :shared:iosSimulatorArm64Test›</td><td>A simulated iPhone, only on a Mac</td><td>A minute or more, because it is built first</td></tr><tr><td>‹./gradlew :shared:allTests›</td><td>All of them, with one report</td><td>For CI</td></tr></table>

**Which parts do you test?** Rules and models: all of them, because it costs nothing. Repositories: with a server and a database that are not real. ViewModels: which states come one after the other. Screens: only the important ways.` },
    { heading: 'Under the hood', html: fm`
**Why can the same test pass on Android and fail on the iPhone?** The words of the language are the same. But under them lie two different libraries:

- **Messages of exceptions** are different. ‹"abc".toInt()› says ‹For input string: "abc"› in Java, and ‹Invalid number format: 'abc'› in Kotlin/Native. Test the kind of the exception, and not its text.
- **Order without a promise.** A ‹HashMap› gives its keys in another order. If you need an order, sort, or use ‹mutableMapOf›, which keeps the order in which you put things in.
- **Names of tests.** ‹@Test fun \`six pieces (10 % off)\`()› is fine for Java. For the iPhone the build stops: ‹Name contains illegal characters: "()%"›. Spaces are allowed, but brackets, commas and % are not.
- **Your own ‹actual› code** is of course different, and only the iPhone run sees yours for the iPhone.
- **Language and clock** of the machine: a simulator can have another language and time zone than your computer. Pass clocks and time zones in.

**Fakes, not mocks.** On Android many people use MockK. It builds classes while the test is running, and Kotlin/Native can't do that. So write small fakes by hand. This is quickly done if your interfaces are small:

~~~
class FakeMenuApi : MenuApi {
    var answer: () -> List<Bun> = { emptyList() }
    var calls = 0
    override suspend fun menu(): List<Bun> { calls++; return answer() }
}
~~~` },
    { heading: 'Worked example', html: fm`
**Flows with Turbine.** A ViewModel sends one state after another. Turbine lets you take them one by one, as from a machine for tickets:

~~~
@Test
fun failsAndTriesAgain() = runTest {
    val api = FakeMenuApi().apply { answer = { error("offline") } }
    val vm = MenuViewModel(MenuRepository(api))

    vm.state.test {
        assertEquals(MenuState.Loading, awaitItem())
        assertEquals(MenuState.Failed(canRetry = true), awaitItem())

        api.answer = { listOf(rye) }
        vm.retry()
        assertEquals(MenuState.Loading, awaitItem())
        assertIs<MenuState.Ready>(awaitItem())
    }
}
~~~

‹runTest› turns the clock forward by itself. A ‹delay(5_000)› takes no time at all.

‹viewModelScope› works on the main thread, and in a test there is none. So before each test you write ‹Dispatchers.setMain(StandardTestDispatcher())›, and afterwards ‹Dispatchers.resetMain()›.

Try it below, with a small program that is tested on both phones.` },
    { heading: 'In real tools', html: fm`
**A server that is not one.** Ktor brings its own fake engine. So you test the address, the JSON and the errors, and no network is needed:

~~~
val client = HttpClient(MockEngine { request ->
    assertEquals("/menu", request.url.encodedPath)
    respond("""[{"id":"rye","cents":480}]""", headers = headersOf("Content-Type", "application/json"))
}) { install(ContentNegotiation) { json() } }
~~~

**Shared screens under test.** It is the same as in [[#an-testing|lesson 23.24]], with ‹runComposeUiTest› in place of the rule:

~~~
import androidx.compose.ui.test.v2.runComposeUiTest

@Test
fun addingShowsTheNumber() = runComposeUiTest {
    setContent { MenuScreen(state = ready, onAdd = { … }) }
    onNodeWithText("Add").performClick()
    onNodeWithText("In your bag: 1").assertIsDisplayed()
}
~~~

It is still marked as experimental, and runs on Android, desktop, web and in the iPhone simulator.

**Around it:**

- **SwiftUI screens** are tested in Xcode, as in [[#sw-testing|lesson 22.22]].
- **Whole ways through both apps:** Maestro describes them in a small file, "tap on Add, then I see 1 piece", and runs it on both phones.
- **In CI:** the fast tests for each change on Linux. The iPhone tests on a Mac, at least before each merge. A Mac in the cloud costs more per minute, so do not run Android things on it.` },
    { heading: 'Common mistakes', html: fm`
- **Running only the Android tests.** Then half of your promise is missing.
- **Mocking libraries in ‹commonTest›.** They do not build there. Write fakes.
- **‹Thread.sleep› or a real ‹delay›** in a test. Use the clock of ‹runTest›.
- **Testing texts of errors.** Test the kind, or better, your own state.
- **A test that needs the internet.** It fails on the train, and nobody trusts it any more.` },
    { heading: 'Best practices', html: fm`
- Write the test in ‹commonTest› first. Go to a platform folder only if you test an ‹actual›.
- Give time, language and random numbers from outside.
- Look for a test to each mistake that a customer finds, before you repair it.
- Let CI stop a merge if the iPhone tests are red, no matter how small the change is.` }
  ],
  shared: [
    { id: 'two-runs', title: 'Live: a flow, tested on both phones', after: 'Worked example',
      brief: 'The ViewModel is a small class with a flow. The tests are at the bottom of the second file, in the form that this page can run.',
      code: fl`
// === commonMain/Oven.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

sealed interface OvenState {
    data class Baking(val minutesLeft: Int) : OvenState
    data object Ready : OvenState
}

fun bake(minutes: Int): Flow<OvenState> = flow {
    for (left in minutes downTo 1) {
        emit(OvenState.Baking(left))
        delay(60_000)
    }
    emit(OvenState.Ready)
}
// === commonMain/Main.kt ===
import app.cash.turbine.test
import kotlinx.coroutines.test.runTest
import kotlin.test.assertEquals

fun main() = runTest {
    bake(2).test {
        assertEquals(OvenState.Baking(2), awaitItem())
        assertEquals(OvenState.Baking(1), awaitItem())
        assertEquals(OvenState.Ready, awaitItem())
        awaitComplete()
    }
    println("Passed: two minutes of baking, and nobody had to wait.")

    println(runCatching { "abc".toInt() }.exceptionOrNull()?.message)
}
`,
      tryit: ['Remove the line with <code>OvenState.Ready</code>. What does Turbine say?', 'Let the oven bake for 60 minutes, and test the first state, the last state and nothing in between. A loop with <code>awaitItem()</code> helps.', 'The last line shows the text of an error. This page runs Kotlin without Java, just as the iPhone does. A real Android phone would say <code>For input string: "abc"</code>.'] }
  ],
  recap: [
    'A test in commonTest runs on every platform, and protects all customers.',
    'The same test can fail only on the iPhone: messages, order, names and your own actual code.',
    'Fakes written by hand work everywhere. MockK works only with Java.',
    'runTest turns the clock forward, and Turbine takes the states one by one.',
    'Fast tests with each change, and iPhone tests before each merge.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-fake-clock', title: 'A test that passes only in the morning',
      instructions: '<p><code>greeting()</code> asks the clock of the machine. So its test passes in the morning and fails in the evening. And on a server in another country, it fails in the morning.</p><ul><li>Give <code>Greeter</code> a <code>Clock</code> in its constructor. <code>Clock</code> has one function, <code>hour(): Int</code>.</li><li>5 to 10: "Good morning", 11 to 17: "Hello", otherwise "Good evening".</li><li>Sunday is closed: <code>greeting(closed = true)</code> adds <code>". We are closed today."</code></li></ul>',
      starter: fl`
// === commonMain/Greeter.kt ===
import kotlin.random.Random

fun interface Clock { fun hour(): Int }

class Greeter {
    fun greeting(closed: Boolean = false): String {
        val hour = Random.nextInt(24) // stands for the clock of the machine
        return if (hour < 11) "Good morning" else "Hello"
    }
}
// === commonMain/Main.kt ===
fun main() {
    println(Greeter().greeting())
}
`,
      solution: fl`
// === commonMain/Greeter.kt ===
fun interface Clock { fun hour(): Int }

class Greeter(private val clock: Clock) {
    fun greeting(closed: Boolean = false): String {
        val hello = when (clock.hour()) {
            in 5..10 -> "Good morning"
            in 11..17 -> "Hello"
            else -> "Good evening"
        }
        return if (closed) "$hello. We are closed today." else hello
    }
}
// === commonMain/Main.kt ===
fun main() {
    println(Greeter { 7 }.greeting())
    println(Greeter { 20 }.greeting(closed = true))
}
`,
      tests: fl`
test("in the morning") { assertEquals("Good morning", Greeter(Clock { 5 }).greeting()); assertEquals("Good morning", Greeter(Clock { 10 }).greeting()) }
test("during the day") { assertEquals("Hello", Greeter(Clock { 11 }).greeting()); assertEquals("Hello", Greeter(Clock { 17 }).greeting()) }
test("in the evening and at night") { assertEquals("Good evening", Greeter(Clock { 18 }).greeting()); assertEquals("Good evening", Greeter(Clock { 0 }).greeting()); assertEquals("Good evening", Greeter(Clock { 4 }).greeting()) }
test("closed") { assertEquals("Hello. We are closed today.", Greeter(Clock { 12 }).greeting(closed = true)) }
test("it asks the clock each time") { var h = 7; val g = Greeter(Clock { h }); g.greeting(); h = 20; assertEquals("Good evening", g.greeting()) }
`,
      hint: 'class Greeter(private val clock: Clock). Read clock.hour() inside of greeting(), and not when the object is made.' },
    { kind: 'kmp', id: 'kx-write-tests', title: 'Write the test yourself',
      instructions: '<p>Now you are the tester. The rule: <b>orders from €30.00 on are delivered for free, below that it costs €2.50, and an empty order costs nothing.</b></p><p>Write at least three functions with <code>@Test</code> in the class <code>DeliveryTest</code>. We try your tests on the right rule, where all must pass, and then on three broken ones. Each broken one has to be caught by at least one of your tests.</p>',
      starter: fl`
// === commonMain/Delivery.kt ===
var rule: (Int) -> Int = { cents -> if (cents == 0 || cents >= 3000) 0 else 250 }

fun deliveryFee(cents: Int): Int = rule(cents)
// === commonTest/DeliveryTest.kt ===
import kotlin.test.Test
import kotlin.test.assertEquals

class DeliveryTest {
    @Test
    fun aNormalOrder() {
        assertEquals(250, deliveryFee(1000))
    }
}
// === commonMain/Main.kt ===
fun main() {
    println("€20.00: \${deliveryFee(2000)} cents")
}
`,
      solution: fl`
// === commonMain/Delivery.kt ===
var rule: (Int) -> Int = { cents -> if (cents == 0 || cents >= 3000) 0 else 250 }

fun deliveryFee(cents: Int): Int = rule(cents)
// === commonTest/DeliveryTest.kt ===
import kotlin.test.Test
import kotlin.test.assertEquals

class DeliveryTest {
    @Test
    fun aNormalOrder() {
        assertEquals(250, deliveryFee(1000))
    }

    @Test
    fun exactlyOnTheBorder() {
        assertEquals(250, deliveryFee(2999))
        assertEquals(0, deliveryFee(3000))
    }

    @Test
    fun anEmptyOrder() {
        assertEquals(0, deliveryFee(0))
    }
}
// === commonMain/Main.kt ===
fun main() {
    println("€20.00: \${deliveryFee(2000)} cents")
}
`,
      tests: fl`
val good = rule
fun caught(broken: (Int) -> Int): Boolean { rule = broken; try { return allTests().any { t -> runCatching { t() }.isFailure } } finally { rule = good } }
test("there are at least three tests") { assertTrue(allTests().size >= 3, "You have \${allTests().size} so far.") }
test("all of them pass with the right rule") { allTests().forEach { it() } }
test("they catch: free only above the border") { assertTrue(caught { c -> if (c == 0 || c > 3000) 0 else 250 }, "A rule with > in place of >= gets through. Test the amount exactly on the border.") }
test("they catch: free too early") { assertTrue(caught { c -> if (c == 0 || c >= 2500) 0 else 250 }, "A rule that is free from €25.00 on gets through. Test an amount just below the border.") }
test("they catch: a fee for nothing") { assertTrue(caught { c -> if (c >= 3000) 0 else 250 }, "An empty order costs €2.50 here, and nobody notices.") }
`,
      hint: 'Mistakes like to sit on the border. Test 2999, 3000 and 0.' }
  ],
  quiz: [
    { q: 'All tests are green on Android. Is the shared code fine for the iPhone?', options: ['Not sure, the iPhone run can still find something else', 'Yes, always', 'Tests can\'t run for the iPhone', 'Only if the app is small'], answer: 0, explain: 'Other libraries lie under the same words, and your iOS parts were not tested at all.' },
    { q: 'Why does MockK not work in commonTest?', options: ['It builds classes while running, which Kotlin/Native can\'t do', 'It costs money', 'It is written in Swift', 'It is too slow'], answer: 0, explain: 'Small fakes work on every platform.' },
    { q: 'What does runTest do with delay(5_000)?', options: ['It turns the test clock forward, so nobody waits', 'It waits five seconds', 'It leaves out the rest', 'It fails'], answer: 0, explain: 'So tests with long times are quick.' },
    { q: 'A test compares the text of an exception from "abc".toInt(). What happens?', options: ['It passes with Java and fails on the iPhone, because the texts differ', 'It passes everywhere', 'It fails everywhere', 'It does not build'], answer: 0, explain: 'Check the kind of the exception, or a state of your own.' },
    { q: 'Where do the iPhone tests belong in CI?', options: ['On a Mac, before each merge', 'Nowhere', 'On Linux', 'On the phone of the boss'], answer: 0, explain: 'The simulator exists only on macOS.' }
  ],
  project: { id: 'km-testing-project', title: 'A test plan for two phones', kind: 'decision',
    instructions: '<p>Write the test plan for a shared feature, for example "redeem a voucher" or "change the pick-up time".</p>',
    prompts: [{ label: 'Five tests in commonTest, by name', rows: 6 }, { label: 'What is faked, and how?', rows: 3 }, { label: 'What runs when (each save, each merge, each release)?', rows: 4 }],
    checklist: ['Borders and errors are there, and not only the sunny day.', 'Clock and server come from outside.', 'The iPhone run has a fixed place.', 'What people check by hand is named too.'],
    model: '<p><b>Tests:</b> validCodeGivesTenPercent, spacesAndSmallLettersAreFine, unknownCodeSaysSo, noConnectionOffersToTryAgain, sameVoucherTwiceCountsOnce.</p><p><b>Fakes:</b> <code>FakeVoucherApi</code> with a list of answers, <code>FakeScanner</code>, a clock that stands at 12 o\'clock.</p><p><b>When:</b> on each save, the Java tests of this module. Before each merge, all tests, also in the iPhone simulator. Before each release, Maestro walks through one order on both phones, and I scan a real voucher with two real phones.</p>',
    hint: 'What was the last mistake that a customer found? Begin with a test for it.' }
});
