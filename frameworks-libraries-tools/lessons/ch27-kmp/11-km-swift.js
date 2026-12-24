window.LESSONS.push({
  id: 'km-swift',
  title: 'What Swift sees',
  summary: 'How Kotlin code arrives in Swift: the classic way through Objective-C, the helper SKIE, and Swift export. Names, numbers, errors, coroutines and flows on the other side, and how to write Kotlin that Swift developers like.',
  sections: [
    { heading: 'The problem', html: fm`
The shared module is ready, with tests, and the Android team loves it. Then an iPhone developer opens Xcode and types this:

~~~
let price = RulesKt.discount(pieces: KotlinInt(int: 6))
switch state {
case let ready as MenuState.Ready: show(ready.breads as! [Bun])
default: break
}
~~~

"Is this a joke?" No. This is Kotlin after a trip through an old translator. The code works, but it does not feel like Swift, and people do not like to use what feels foreign.

How Kotlin looks from Swift is **your** choice to a large part. This lesson shows the three ways to get there, and what you can do in Kotlin to make it pleasant.` },
    { heading: 'How it works', html: fm`
Kotlin and Swift do not understand each other directly. Something has to translate, and there are three translators:

<table><tr><th></th><th>What happens</th><th>State in December 2026</th></tr><tr><td>**Objective-C framework**</td><td>Kotlin makes a framework with an Objective-C header. Swift reads that header, as it does for Apple's older libraries.</td><td>Stable. Most apps use it.</td></tr><tr><td>**Objective-C and SKIE**</td><td>A plugin by the company Touchlab adds real Swift code to the framework, for the places where Objective-C is weak.</td><td>Used in large apps. It must match your Kotlin version exactly.</td></tr><tr><td>**Swift export**</td><td>Kotlin makes Swift modules directly. Objective-C is not in between.</td><td>Beta. Needs Kotlin 2.5, Xcode 16 and iOS 18 or newer.</td></tr></table>

Why is the first one so clumsy? Objective-C is a language from the 1980s. It has no sealed classes, no generics for functions, no ‹Flow›, and no functions outside a class. Everything that Kotlin has and Objective-C has not gets lost on the way, although Swift would know it again.

You choose **one** way for a target. Swift export and the Objective-C framework can't both be on for ‹iosArm64›.` },
    { heading: 'Under the hood', html: fm`
What becomes what? The most important lines, first for Swift export:

<table><tr><th>Kotlin</th><th>Swift, with Swift export</th></tr><tr><td>‹Int›, ‹Long›</td><td>‹Int32›, ‹Int64›</td></tr><tr><td>‹List<Bun>›, ‹Bun?›</td><td>‹[Bun]›, ‹Bun?›</td></tr><tr><td>‹enum class›</td><td>a real Swift ‹enum›</td></tr><tr><td>‹sealed interface›</td><td>‹switch state.sealedType()›, and Swift checks that no case is missing</td></tr><tr><td>‹interface›</td><td>‹protocol›</td></tr><tr><td>‹object Shop›</td><td>‹Shop.shared›</td></tr><tr><td>‹suspend fun›</td><td>‹async›, you call it with ‹try await›</td></tr><tr><td>‹Flow<Bun>›</td><td>‹for try await bun in flow.asAsyncSequence()›</td></tr></table>

With the Objective-C framework you meet some special guests:

- **‹RulesKt›:** functions outside a class get a class with the name of their file.
- **‹KotlinInt›:** an ‹Int?› or a number inside a list can't be a simple number in Objective-C, so it is packed in a box.
- **‹as?›:** a sealed class is only a family of classes. Swift can't know if you have named them all.

**Errors need attention on both ways.** Swift wants to know in advance if a function can throw. Kotlin does not ask for that. If a normal Kotlin function throws and nobody announced it, **the app ends.** So you write it down:

~~~
@Throws(ShopClosedException::class)
fun order(bag: Bag): Order
~~~

For ‹suspend› functions, a ‹CancellationException› is always passed on. For every other error, write ‹@Throws› there too, or better: do not throw at all.` },
    { heading: 'Worked example', html: fm`
One Kotlin API in two versions. Both do the same. The first one is written for Kotlin only, the second one with Swift in mind:

~~~
// Before: hard to use from Swift
class MenuApi {
    fun find(text: String = "", max: Int? = null): Flow<Result<List<Bun>>>
}

// After
sealed interface MenuState {
    data object Loading : MenuState
    data class Ready(val breads: List<Bun>) : MenuState
    data class Failed(val message: String) : MenuState
}

class MenuSearch {
    val state: StateFlow<MenuState>
    fun search(text: String)
    fun showAll()
}
~~~

What has changed?

- **No default values.** Swift does not get them. Out of one function with two default values, two clear functions became.
- **No ‹Result›.** Swift can't look inside Kotlin's ‹Result›. A sealed interface of your own says more anyway.
- **No ‹Int?›,** so no ‹KotlinInt›.
- **One ‹StateFlow› with a clear type** in place of three things wrapped in each other.

In Swift, with Swift export, this is how it reads:

~~~
switch menu.state.value.sealedType() {
case .loading: ProgressView()
case let .ready(ready): BreadList(ready.value.breads)
case let .failed(failed): Text(failed.value.message)
}
~~~

This is good Swift. And the Kotlin side got better too.` },
    { heading: 'In real tools', html: fm`
**Swift export** needs a few lines in ‹build.gradle.kts›, and one changed line in Xcode:

~~~
kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Shared"
            rootPackage = "com.example.bakery"
        }
    }
}
~~~

In the build phase "Run Script" of Xcode, ‹./gradlew :shared:embedSwiftExportForXcode› takes the place of ‹embedAndSignAppleFrameworkForXcode›. After that you write ‹import Shared› as before.

**Two annotations** help on both ways:

~~~
@OptIn(ExperimentalObjCName::class)
@ObjCName("Bakery", swiftName = "BakeryShop")
class BakeryStoreFacade { … }

@OptIn(ExperimentalObjCRefinement::class)
@HiddenFromObjC
fun onlyForKotlin() { … }
~~~

And use ‹internal› a lot. Only what is ‹public› arrives in Swift, and a small door makes the build faster and the app smaller.

**Which way for a new app?** If your customers have iOS 18 and your team can live with a Beta, try Swift export. If not, take the Objective-C framework. Check first if SKIE already has a version for your Kotlin.` },
    { heading: 'Common mistakes', html: fm`
- **Throwing without ‹@Throws›.** It works on Android, where you catch it. On the iPhone the app is gone.
- **Making everything ‹public›.** Then Swift developers find 400 classes in the completion list, with database rows among them.
- **Generics in the public API.** ‹Page<Bun>› loses its type on the way. ‹BunPage› does not.
- **Updating Kotlin on a Friday** with SKIE in the project. The new SKIE may come some weeks later.
- **Never looking at the Swift side.** Open Xcode, press Option and click a name of your module. This is what your colleagues see.` },
    { heading: 'Best practices', html: fm`
- Write a small public API for Swift: ViewModels or a few services. The rest stays ‹internal›.
- Turn errors into states, before they reach Swift.
- Ask an iPhone developer to review every public function. Names are for them too.
- Write ‹Int› where the number can never be missing, and a sealed interface where "nothing" has a meaning.
- Keep one small Swift file with examples of each call. If it stops building, you know that the API has changed.` }
  ],
  recap: [
    'Three translators: the Objective-C framework, the same with SKIE, and Swift export (Beta).',
    'Objective-C loses sealed classes, flows and simple numbers. Swift export keeps them.',
    'An error that nobody announced with @Throws ends the iPhone app.',
    'Default values, Result and generics do not travel well.',
    'A small public API with states is pleasant on both sides.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-swift-api', title: 'An API without surprises',
      instructions: '<p><code>OrderDesk.order</code> throws, and on the iPhone this would end the app. Add a function that never throws and is easy to read in Swift.</p><ul><li><code>placeOrder(pieces: Int): OrderResult</code> gives <code>OrderResult.Accepted</code> with the number of the order, or <code>OrderResult.Refused</code> with a sentence.</li><li>The sentence is the message of the exception.</li><li>Every kind of <code>IllegalArgumentException</code> and <code>IllegalStateException</code> becomes a <code>Refused</code>.</li><li><code>order</code> should not be visible outside the module any more.</li></ul>',
      starter: fl`
// === commonMain/OrderDesk.kt ===
sealed interface OrderResult {
    data class Accepted(val number: Int) : OrderResult
    data class Refused(val message: String) : OrderResult
}

class OrderDesk(private val open: Boolean) {
    private var next = 1042

    fun order(pieces: Int): Int {
        require(pieces > 0) { "Please choose at least one piece." }
        check(open) { "We open again at 6 o'clock." }
        return next++
    }

    fun placeOrder(pieces: Int): OrderResult {
        return OrderResult.Accepted(order(pieces))
    }
}
// === commonMain/Main.kt ===
fun main() {
    println(OrderDesk(open = true).placeOrder(3))
    println(OrderDesk(open = false).placeOrder(3))
}
`,
      solution: fl`
// === commonMain/OrderDesk.kt ===
sealed interface OrderResult {
    data class Accepted(val number: Int) : OrderResult
    data class Refused(val message: String) : OrderResult
}

class OrderDesk(private val open: Boolean) {
    private var next = 1042

    internal fun order(pieces: Int): Int {
        require(pieces > 0) { "Please choose at least one piece." }
        check(open) { "We open again at 6 o'clock." }
        return next++
    }

    fun placeOrder(pieces: Int): OrderResult = try {
        OrderResult.Accepted(order(pieces))
    } catch (e: IllegalArgumentException) {
        OrderResult.Refused(e.message ?: "This order is not possible.")
    } catch (e: IllegalStateException) {
        OrderResult.Refused(e.message ?: "This order is not possible.")
    }
}
// === commonMain/Main.kt ===
fun main() {
    println(OrderDesk(open = true).placeOrder(3))
    println(OrderDesk(open = false).placeOrder(3))
}
`,
      tests: fl`
test("a good order gets a number") { assertEquals(OrderResult.Accepted(1042), OrderDesk(true).placeOrder(3)) }
test("numbers go up") { val d = OrderDesk(true); d.placeOrder(1); assertEquals(OrderResult.Accepted(1043), d.placeOrder(1)) }
test("nothing in the bag") { assertEquals(OrderResult.Refused("Please choose at least one piece."), OrderDesk(true).placeOrder(0)) }
test("the shop is closed") { assertEquals(OrderResult.Refused("We open again at 6 o'clock."), OrderDesk(false).placeOrder(3)) }
test("a refused order uses no number") { val d = OrderDesk(true); d.placeOrder(0); assertEquals(OrderResult.Accepted(1042), d.placeOrder(2)) }
test("order is hidden from Swift") { assertTrue(Regex("(internal|private)\\s+fun\\s+order\\(").containsMatchIn(source), "Write internal or private in front of fun order.") }
`,
      hint: 'try can be used as a value: fun placeOrder(…): OrderResult = try { … } catch (e: …) { … }. IllegalArgumentException comes from require, and IllegalStateException comes from check.' },
    { kind: 'scenario', type: 'sort', id: 'kx-swift-friendly', title: 'Will Swift like it?',
      instructions: '<p>You review the public functions of a shared module. Which are pleasant to use from Swift, with any of the three ways?</p>',
      buckets: ['Fine as it is', 'Change it first'],
      items: [
        { text: 'fun add(bun: Bun)', bucket: 'Fine as it is', why: 'A clear name, a simple type.' },
        { text: 'fun load(page: Int = 0, size: Int = 20)', bucket: 'Change it first', why: 'Default values do not travel. Swift must always write both.' },
        { text: 'val state: StateFlow<BagState>', bucket: 'Fine as it is', why: 'One value that describes the screen. Each way has a form for it.' },
        { text: 'fun login(): Result<User>', bucket: 'Change it first', why: 'Kotlin\'s Result can\'t be opened in Swift. Use a sealed interface.' },
        { text: 'fun pay(order: Order), throws if the card is refused', bucket: 'Change it first', why: 'Without @Throws the app ends. A refused card is a normal result, so give it a state.' },
        { text: 'enum class Size { SMALL, LARGE }', bucket: 'Fine as it is', why: 'An enum arrives everywhere, best of all with Swift export or SKIE.' }
      ],
      hint: 'Look for default values, Result and silent errors.' }
  ],
  quiz: [
    { q: 'Why does Kotlin look clumsy in Swift with the classic framework?', options: ['Everything goes through Objective-C, which lacks many ideas of both languages', 'Swift is older than Kotlin', 'The Kotlin compiler makes mistakes', 'Because the names are in English'], answer: 0, explain: 'Sealed classes, flows and simple optional numbers do not exist in Objective-C.' },
    { q: 'A Kotlin function throws, without @Throws, and Swift calls it. What happens?', options: ['The app ends', 'Swift catches it with do and catch', 'It returns nil', 'Xcode shows a warning'], answer: 0, explain: 'Announce errors with @Throws, or better, return a state.' },
    { q: 'What does Swift export make out of a sealed interface?', options: ['Something you can switch over, with a check for missing cases', 'A list of strings', 'One class with all fields', 'Nothing, it is left out'], answer: 0, explain: 'sealedType() gives a Swift enum with one case for each kind.' },
    { q: 'What should you check before you update Kotlin in a project with SKIE?', options: ['That SKIE supports exactly this Kotlin version', 'That the iPhone is charged', 'That Android Studio is closed', 'Nothing'], answer: 0, explain: 'SKIE works inside the compiler, so it needs a new version for each Kotlin.' },
    { q: 'What is RulesKt?', options: ['A class with the functions that stand outside a class in Rules.kt', 'A Swift library', 'A test file', 'The name of the framework'], answer: 0, explain: 'Objective-C has no functions with a home of their own in a module, so they get a class with the name of the file.' }
  ],
  project: { id: 'km-swift-project', title: 'The door to Swift', kind: 'decision',
    instructions: '<p>Take one feature of an app, for example "search and order", and design the complete public API that an iPhone developer will see.</p>',
    prompts: [{ label: 'The public Kotlin declarations (names, parameters, types)', rows: 8 }, { label: 'How does each error reach Swift?', rows: 3 }, { label: 'Which way do you choose (Objective-C, SKIE, Swift export), and why?', rows: 3 }],
    checklist: ['No default values, no Result, no generics in the public part.', 'Every error is a state, or it is announced with @Throws.', 'Everything else is internal.', 'The choice names the iOS version and the Kotlin version.'],
    model: '<pre><code>sealed interface SearchState {\n    data object Empty : SearchState\n    data class Found(val breads: List&lt;Bun&gt;) : SearchState\n    data class Failed(val message: String) : SearchState\n}\nclass SearchViewModel : ViewModel() {\n    val state: StateFlow&lt;SearchState&gt;\n    fun search(text: String)\n    fun clear()\n}\nclass OrderDesk { fun placeOrder(pieces: Int): OrderResult }</code></pre><p><b>Errors:</b> no connection becomes <code>Failed</code> with a sentence, a closed shop becomes <code>Refused</code>. Nothing throws.</p><p><b>Choice:</b> 30 % of our customers still have iOS 17, so Swift export is not possible yet. We use the Objective-C framework, and will add SKIE as soon as it supports Kotlin 2.5.</p>',
    hint: 'Write the Swift code first that you would like to read. Then write the Kotlin for it.' }
});
