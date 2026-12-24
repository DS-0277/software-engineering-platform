window.LESSONS.push({
  id: 'km-expect',
  title: 'One code, two phones: expect, actual and interfaces',
  summary: 'What shared code does when it needs something of the phone: expect and actual declarations, the same with a plain interface that you pass in, when to use which, and the errors you will meet.',
  sections: [
    { heading: 'The problem', html: fm`
The shared code makes an order, and wants to write the name of the phone on it, so that the baker knows whose order it is. On Android this is ‹Build.MODEL›. On the iPhone it is ‹UIDevice.currentDevice.name›. In ‹commonMain›, neither of the two names exists.

So shared code sometimes needs to say: **"I need this, and I don't care how you do it."** Kotlin has two ways to say it. Both are easy. The skill is to choose the right one.` },
    { heading: 'How it works', html: fm`
**Way one: ‹expect› and ‹actual›.** The common code makes a promise without a body. Each platform keeps it:

~~~
// commonMain
expect fun deviceName(): String

// androidMain
actual fun deviceName(): String = Build.MODEL

// iosMain
actual fun deviceName(): String = UIDevice.currentDevice.name
~~~

Think of one recipe card that says "bake it in the oven", in two kitchens. One has a gas oven, the other an electric one. The card is the same, and each kitchen knows its own oven.

The compiler checks the promise. If one platform forgets its part, the app for this platform does not build. This is the whole magic: **no check while the app runs, no ‹if (isAndroid)›**.

**Way two: an interface.** You know it from [[kt:interfaces|the Kotlin course]]. The common code describes what it needs, and somebody hands it over:

~~~
// commonMain
interface Messenger {
    fun send(text: String)
}

class OrderService(private val messenger: Messenger) {
    fun ready(number: Int) = messenger.send("Order $number is ready")
}
~~~

Each app makes its own ‹Messenger› and passes it in when it starts.` },
    { heading: 'Under the hood', html: fm`
**What happens to ‹expect›?** The compiler builds for one platform at a time. When it compiles for Android, it finds ‹expect fun deviceName()› and connects it with the ‹actual› from ‹androidMain›. In the finished app, there is only one normal function. It costs nothing.

You can use ‹expect› for functions, properties, classes, objects and annotations. A platform may also point to a type that it has already:

~~~
expect class PlatformDate
actual typealias PlatformDate = java.util.Date   // androidMain
~~~

**Which way when?**

<table><tr><th></th><th>‹expect› / ‹actual›</th><th>Interface</th></tr><tr><td>Good for</td><td>One small fact or function</td><td>A service that does something</td></tr><tr><td>Who chooses</td><td>The compiler, while building</td><td>You, when the app starts</td></tr><tr><td>In a test</td><td>Always the real one of the platform</td><td>You pass a fake</td></tr><tr><td>Can Swift write it?</td><td>No, only Kotlin</td><td>Yes. The iPhone team can do it in Swift.</td></tr><tr><td>Needs a Context on Android?</td><td>Hard: a function has no Context</td><td>Easy: the class gets it from the app</td></tr></table>

The last three lines are the reason why experienced teams use far more interfaces than ‹expect›.` },
    { heading: 'Worked example', html: fm`
Below you see a small project with both ways in it. The coloured line above a tab shows where a file belongs. **Run on both phones** compiles it twice with the real Kotlin compiler, once with ‹androidMain› and once with ‹iosMain›, exactly as Gradle would.

**One honest note:** there is no phone in this page. ‹Build› and ‹UIDevice› are small stand-ins, so that your code finds something. The language, the source sets and the messages are the real ones.` },
    { heading: 'In real tools', html: fm`
- **Write ‹expect fun …›** and let the IDE help: press Alt+Enter on the red word, and it makes the ‹actual› files in the right folders.
- **An ‹expect› needs an ‹actual› for every target,** the desktop and the web too, if your project has them. For a target where it makes no sense, you still have to write something. That is a hint that an interface would fit better.
- **Pass a Swift class to Kotlin:** for Swift, a Kotlin interface is a protocol. ‹class AppleMessenger: Messenger { … }› in Swift is enough. See [[#km-swiftui|lesson 27.12]].
- **Look for a library first.** For ids, dates, files and settings, somebody has already written both sides. [klibs.io](https://klibs.io) helps.` },
    { heading: 'Common mistakes', html: fm`
- **‹expect class› for everything.** A class with ten functions must be kept equal in three places. An interface or a library is less work.
- **Rules inside ‹actual›.** If both sides contain "10 % off from six buns", you are back at two apps. Keep the ‹actual› as thin as possible.
- **‹if (platform == "iOS")› in common code.** The compiler can't help you, and every new platform needs a search through the whole code.
- **Different names or types.** ‹expect fun id(): String› and ‹actual fun id(): Int› do not fit. The message is "The 'expect' and the 'actual' declarations are incompatible".` },
    { heading: 'Best practices', html: fm`
- In this order: is there a library? Then an interface. Then ‹expect›, for a small fact.
- Keep ‹expect› functions tiny: one line per platform is ideal.
- Name an interface after the need of the shared code (‹Messenger›), not after the technology (‹FirebaseWrapper›).
- Give each interface a fake for tests.` }
  ],
  shared: [
    { id: 'two-kitchens', title: 'Live: both ways in one project', after: 'Worked example',
      brief: 'Press "Run on both phones", then look into the tabs. The name comes from expect and actual, the message from an interface.',
      code: fl`
// === commonMain/OrderService.kt ===
package bakery

// Way one: a promise that each platform keeps
expect fun deviceName(): String

// Way two: a need that somebody fills when the app starts
interface Messenger {
    fun send(text: String)
}

class OrderService(private val messenger: Messenger) {
    fun ready(number: Int) {
        messenger.send("Order $number for \${deviceName()} is ready")
    }
}
// === androidMain/Android.kt ===
package bakery

import android.os.Build
import android.util.Log

actual fun deviceName(): String = Build.MODEL

class AndroidMessenger : Messenger {
    override fun send(text: String) {
        Log.d("Bakery", text)
    }
}

fun main() {
    OrderService(AndroidMessenger()).ready(1042)
}
// === iosMain/Ios.kt ===
package bakery

import platform.Foundation.NSLog
import platform.UIKit.UIDevice

actual fun deviceName(): String = UIDevice.currentDevice.name

class AppleMessenger : Messenger {
    override fun send(text: String) {
        NSLog("%@", text)
    }
}

fun main() {
    OrderService(AppleMessenger()).ready(1042)
}
`,
      tryit: ['Delete the <code>actual fun deviceName()</code> in Ios.kt and run. Android still works, and the iPhone does not build.', 'Write <code>Build.MODEL</code> somewhere in OrderService.kt. Read who complains.', 'Change <code>: String</code> to <code>: Int</code> in one of the two actuals.'] }
  ],
  recap: [
    'expect is a promise in common code, actual keeps it on each platform.',
    'The compiler checks that every platform has its part.',
    'An interface does the same with an object that you pass in.',
    'Interfaces win when there is a service, a test, a Context or Swift in play.',
    'First look for a library, and keep platform code thin.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-first-actual', title: 'Keep the promise',
      instructions: '<p>Each order gets an id. The shared function <code>newOrder</code> is ready, and it uses <code>newId()</code>.</p><ol><li>In <code>commonMain</code>, declare <code>expect fun newId(): String</code>.</li><li>On Android, use <code>UUID.randomUUID().toString()</code> from <code>java.util.UUID</code>.</li><li>On the iPhone, use <code>NSUUID().UUIDString()</code> from <code>platform.Foundation.NSUUID</code>.</li></ol>',
      starter: fl`
// === commonMain/Order.kt ===
class Order(val bread: String, val id: String)

// 1. Declare the promise here

fun newOrder(bread: String) = Order(bread, newId())

fun main() {
    val order = newOrder("Rye bread")
    println("\${order.bread}: \${order.id}")
}
// === androidMain/Ids.android.kt ===
import java.util.UUID

// 2.

// === iosMain/Ids.ios.kt ===
import platform.Foundation.NSUUID

// 3.
`,
      solution: fl`
// === commonMain/Order.kt ===
class Order(val bread: String, val id: String)

expect fun newId(): String

fun newOrder(bread: String) = Order(bread, newId())

fun main() {
    val order = newOrder("Rye bread")
    println("\${order.bread}: \${order.id}")
}
// === androidMain/Ids.android.kt ===
import java.util.UUID

actual fun newId(): String = UUID.randomUUID().toString()

// === iosMain/Ids.ios.kt ===
import platform.Foundation.NSUUID

actual fun newId(): String = NSUUID().UUIDString()
`,
      tests: fl`
test("an order gets an id") { assertTrue(newOrder("Rye bread").id.length > 20, "The id is too short.") }
test("two orders have different ids") { assertTrue(newOrder("Bun").id != newOrder("Bun").id, "Both orders got the same id.") }
test("the id comes from the phone's own tool") { val id = newOrder("Bun").id; if (thisPhone == "android") assertTrue(id.startsWith("9f1c"), "On Android, use UUID.randomUUID().") else assertTrue(id.startsWith("7A3D"), "On the iPhone, use NSUUID().UUIDString().") }
`,
      hint: 'The two actual functions look like the expect line, with "actual" in front and "= ..." at the end.' },
    { kind: 'kmp', id: 'kx-interface', title: 'From expect to an interface',
      instructions: '<p>Vibrating is a service, and in a test nobody wants a phone to vibrate. Change the code so that the shared class gets its vibration from outside.</p><ol><li>Make an interface <code>Buzzer</code> with <code>fun buzz(times: Int)</code>.</li><li><code>OrderScreen</code> takes a <code>Buzzer</code> in its constructor.</li><li><code>pay(cents)</code> buzzes once if the amount is above 0, and three times if it is not. It returns true only for an amount above 0.</li></ol><p>Both platform files are ready and wait for your interface.</p>',
      starter: fl`
// === commonMain/OrderScreen.kt ===
// 1. The interface

// 2. and 3.
class OrderScreen {
    fun pay(cents: Int): Boolean {
        return true
    }
}
// === androidMain/Start.android.kt ===
class AndroidBuzzer : Buzzer {
    override fun buzz(times: Int) = println("Android vibrates $times time(s)")
}

fun main() {
    OrderScreen(AndroidBuzzer()).pay(480)
}
// === iosMain/Start.ios.kt ===
class HapticBuzzer : Buzzer {
    override fun buzz(times: Int) = println("The Taptic Engine taps $times time(s)")
}

fun main() {
    OrderScreen(HapticBuzzer()).pay(480)
}
`,
      solution: fl`
// === commonMain/OrderScreen.kt ===
interface Buzzer {
    fun buzz(times: Int)
}

class OrderScreen(private val buzzer: Buzzer) {
    fun pay(cents: Int): Boolean {
        val ok = cents > 0
        buzzer.buzz(if (ok) 1 else 3)
        return ok
    }
}
// === androidMain/Start.android.kt ===
class AndroidBuzzer : Buzzer {
    override fun buzz(times: Int) = println("Android vibrates $times time(s)")
}

fun main() {
    OrderScreen(AndroidBuzzer()).pay(480)
}
// === iosMain/Start.ios.kt ===
class HapticBuzzer : Buzzer {
    override fun buzz(times: Int) = println("The Taptic Engine taps $times time(s)")
}

fun main() {
    OrderScreen(HapticBuzzer()).pay(480)
}
`,
      tests: fl`
class FakeBuzzer : Buzzer { val calls = mutableListOf<Int>(); override fun buzz(times: Int) { calls += times } }
test("a good amount buzzes once") { val b = FakeBuzzer(); assertTrue(OrderScreen(b).pay(480)); assertEquals(listOf(1), b.calls) }
test("nothing to pay buzzes three times") { val b = FakeBuzzer(); assertFalse(OrderScreen(b).pay(0)); assertEquals(listOf(3), b.calls) }
test("each phone uses its own buzzer") { assertContains(output, if (thisPhone == "android") "Android vibrates 1" else "Taptic Engine taps 1") }
`,
      hint: 'class OrderScreen(private val buzzer: Buzzer). In pay, first decide if the amount is good, then buzz, then return.' },
    { kind: 'scenario', type: 'sort', id: 'kx-which-way', title: 'Library, interface or expect?',
      instructions: '<p>Shared code needs each of these. What do you take?</p>',
      buckets: ['A multiplatform library', 'An interface', 'expect / actual'],
      items: [
        { text: 'The version number of the system, for the "About" page', bucket: 'expect / actual', why: 'One small fact, one line per platform.' },
        { text: 'Today\'s date in the time zone of the phone', bucket: 'A multiplatform library', why: 'kotlinx-datetime has done it already.' },
        { text: 'Paying with Google Pay or Apple Pay', bucket: 'An interface', why: 'A large service. You want a fake in tests, and Swift may write its side.' },
        { text: 'A small database for orders', bucket: 'A multiplatform library', why: 'Room and SQLDelight run on both phones.' },
        { text: 'Sending events to an analytics tool that the iPhone team wrote in Swift', bucket: 'An interface', why: 'Swift can fulfil a Kotlin interface, but it can\'t write an actual.' },
        { text: 'The sign between folders in a path: / or \\', bucket: 'expect / actual', why: 'A tiny constant.' }
      ],
      hint: 'Is it finished somewhere? Is it a service? Or only a small fact?' }
  ],
  quiz: [
    { q: 'What does expect fun deviceName(): String do?', options: ['It promises that every platform brings this function', 'It waits for a value', 'It throws an error on Android', 'It imports a library'], answer: 0, explain: 'The compiler then looks for an actual function on each platform.' },
    { q: 'When is the matching actual chosen?', options: ['While building', 'At each call', 'When the user logs in', 'In the store'], answer: 0, explain: 'For each platform, only one function remains in the finished app.' },
    { q: 'Why do teams often prefer an interface?', options: ['A test can pass a fake, and Swift can write one side', 'It is faster', 'expect is forbidden', 'Interfaces need no code'], answer: 0, explain: 'You decide at the start who does the job.' },
    { q: 'The rule "10 % off from six buns" stands in both actual functions. What is wrong?', options: ['The rule exists twice again', 'Nothing, that is the idea', 'actual can\'t calculate', 'It is too slow'], answer: 0, explain: 'Platform code should only do what truly differs.' },
    { q: 'actual returns Int, expect says String. What happens?', options: ['The build for this platform stops', 'Kotlin converts it', 'The app crashes later', 'Only a warning'], answer: 0, explain: '"The \'expect\' and the \'actual\' declarations are incompatible."' }
  ],
  project: { id: 'km-expect-project', title: 'What does your app need from the phone?', kind: 'decision',
    instructions: '<p>Take an app that you know. List what its shared code would need from the phone, and choose a way for each need.</p>',
    prompts: [{ label: 'At least five needs, each with library, interface or expect', rows: 6 }, { label: 'Write one of the interfaces in Kotlin', rows: 5 }, { label: 'What does its fake for tests do?', rows: 3 }],
    checklist: ['I looked for a library first.', 'The interface is named after the need.', 'It has few functions.', 'The fake remembers what was asked of it.'],
    model: '<p><b>Needs:</b> ids (library: kotlin.uuid), dates (library: kotlinx-datetime), saved settings (library: DataStore), scanning a bar code (interface), the name of the phone (expect). <b>Interface:</b></p><pre><code>interface CodeScanner {\n    suspend fun scan(): String?   // null: the user went back\n}</code></pre><p><b>Fake:</b> <code>class FakeScanner(private val answers: List&lt;String?&gt;) : CodeScanner</code> gives one prepared answer after the other. So I can test a good code, a wrong one, and somebody who changed their mind.</p>',
    hint: 'Go through a normal day of a user and note each time when the phone itself is asked.' }
});
