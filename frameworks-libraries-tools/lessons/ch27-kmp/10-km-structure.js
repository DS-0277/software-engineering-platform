window.LESSONS.push({
  id: 'km-structure',
  title: 'Structuring a real app',
  summary: 'Layers and folders in the shared module, who may know whom, connecting the parts with Koin or Metro, where the platform objects come in, and when to split into several modules.',
  sections: [
    { heading: 'The problem', html: fm`
After three months the shared module has 140 files in one folder. ‹OrderService› makes its own ‹HttpClient›. The test of the price rule needs a database. And on the iPhone, the app starts with a function of thirty lines that creates everything by hand, in an order that nobody dares to change.

Shared code needs order even more than other code, because **two apps and two teams** depend on it. The good news: the plan is the one you know from [[#an-architecture|lesson 23.16]]. This lesson shows what is different when there are two phones.` },
    { heading: 'How it works', html: fm`
Four layers, and one direction:

- **ui:** ViewModels and shared screens. Knows ‹domain›.
- **domain:** models and rules. Knows nobody.
- **data:** repositories, the server, the database. Knows ‹domain›.
- **platform:** the interfaces for things of the phone. Their real versions live in ‹androidMain›, in ‹iosMain›, or in Swift.

Inside each layer, group by **topic**: ‹menu›, ‹bag›, ‹orders›. Somebody who works on orders then finds everything close together.

**Who puts it all together?** A ViewModel needs a repository, the repository needs a client and a database, and the database needs a path from the phone. Two libraries do this in shared code:

~~~
// Koin: you describe how each thing is made
val sharedModule = module {
    single { HttpClient { … } }                 // one for the whole app
    single { MenuRepository(get(), get()) }     // get() finds the parts
    factory { MenuViewModel(get()) }            // a new one each time
}
~~~

Hilt, which many Android apps use, works only on Android.` },
    { heading: 'Under the hood', html: fm`
**How do the objects of a phone get in?** Each platform adds a small list of its own:

~~~
// commonMain
expect val platformModule: Module

fun startApp(extra: KoinAppDeclaration = {}) = startKoin {
    extra()
    modules(sharedModule, platformModule)
}

// androidMain
actual val platformModule = module {
    single<DatabasePath> { AndroidDatabasePath(androidContext()) }
}

// iosMain
actual val platformModule = module {
    single<DatabasePath> { IosDatabasePath() }
}
~~~

Android calls ‹startApp { androidContext(this@BakeryApp) }› in its ‹Application› class. The iPhone calls ‹startApp()› in the ‹init› of its ‹App›. That is all that each app has to know.

**Koin or Metro?** The difference is the moment when a missing part is noticed:

<table><tr><th></th><th>Koin</th><th>Metro</th></tr><tr><td>What it is</td><td>A library. It connects while the app runs.</td><td>A compiler plugin. It connects while building.</td></tr><tr><td>A part is missing</td><td>The app stops: "No definition found for type 'MenuApi'"</td><td>The build stops, with the place in your code</td></tr><tr><td>Looks like</td><td>A list of recipes</td><td>Annotations, like Dagger and Hilt</td></tr><tr><td>Good for</td><td>A quick start, small and medium apps</td><td>Large apps, teams that know Dagger</td></tr></table>

Koin also has a compiler plugin now, which finds missing parts early. And you can always do it **by hand**: one class ‹AppContainer› that creates everything with ‹by lazy›. For a small app this is a good solution, not a makeshift one.

In Metro, the same list looks like this:

~~~
@DependencyGraph(AppScope::class)
interface AppGraph {
    val menuViewModel: MenuViewModel

    @Provides @SingleIn(AppScope::class)
    fun client(): HttpClient = HttpClient()
}

@Inject class MenuRepository(private val client: HttpClient)
@Inject class MenuViewModel(private val menu: MenuRepository)

val graph = createGraph<AppGraph>()
~~~` },
    { heading: 'Worked example', html: fm`
The bakery in small: domain, data, ui and platform, connected with Koin. The two phones differ in one single line, the place of the database.

Run it, then remove one of the recipes in ‹AppModule.kt›. The program builds, and stops at the start with a clear message. This is the price of connecting while the app runs, and the reason for a test that checks the list.` },
    { heading: 'In real tools', html: fm`
- **Check the list in a test:** ‹sharedModule.verify()› from ‹koin-test› looks at all recipes without starting the app.
- **Give Swift one door.** A small object in ‹iosMain› with a few functions (‹fun menuViewModel(): MenuViewModel›) is nicer for Swift than ‹get()› with types.
- **Several modules** become useful when builds are slow or teams get in each other's way: ‹:core:model›, ‹:core:network›, ‹:feature:orders›. For the iPhone, they still have to come together in **one** module that makes the framework. Two frameworks with Kotlin inside would each bring their own copy of everything.
- **A server in Kotlin** can share ‹:core:model› with the apps.` },
    { heading: 'Common mistakes', html: fm`
- **Two Kotlin frameworks in one iPhone app.** A ‹Bun› from one is not a ‹Bun› for the other. Make one "umbrella" module.
- **Domain that knows Ktor.** If ‹Bag› imports ‹io.ktor›, the arrow points the wrong way.
- **An interface for every class.** Make one where there are two versions: a real one and a fake, or one per phone.
- **Twenty modules in the first week.** Folders are enough until something hurts.` },
    { heading: 'Best practices', html: fm`
- Let all arrows point to ‹domain›.
- Keep the list of recipes next to the things that it makes, one list for each topic.
- Start the same function on both phones, and pass in only what the phone has.
- Test the connections in CI. It is one line.` }
  ],
  shared: [
    { id: 'koin-bakery', title: 'Live: four layers and a list of recipes', after: 'Worked example',
      brief: 'Go through the tabs from left to right. Then run it on both phones.',
      code: fl`
// === commonMain/domain/Bun.kt ===
package bakery.domain

data class Bun(val name: String, val cents: Int)

fun cheapest(buns: List<Bun>): Bun? = buns.minByOrNull { it.cents }
// === commonMain/data/MenuRepository.kt ===
package bakery.data

import bakery.domain.Bun

interface DatabasePath { val folder: String }

class MenuTable(private val path: DatabasePath) {
    init { println("Opening \${path.folder}/bakery.db") }
    fun read() = listOf(Bun("Rye bread", 480), Bun("Pretzel", 140))
}

class MenuRepository(private val table: MenuTable) {
    fun menu(): List<Bun> = table.read()
}
// === commonMain/ui/MenuViewModel.kt ===
package bakery.ui

import bakery.data.MenuRepository
import bakery.domain.cheapest

class MenuViewModel(private val repository: MenuRepository) {
    val tip get() = "Try our \${cheapest(repository.menu())?.name}"
}
// === commonMain/AppModule.kt ===
package bakery

import bakery.data.MenuRepository
import bakery.data.MenuTable
import bakery.ui.MenuViewModel
import org.koin.core.context.startKoin
import org.koin.dsl.module
import org.koin.core.module.Module

expect val platformModule: Module

val sharedModule = module {
    single { MenuTable(get()) }
    single { MenuRepository(get()) }
    factory { MenuViewModel(get()) }
}

fun main() {
    val koin = startKoin { modules(sharedModule, platformModule) }.koin
    println(koin.get<MenuViewModel>().tip)
    println(koin.get<MenuViewModel>().tip) // a new ViewModel, the same table
}
// === androidMain/PlatformModule.android.kt ===
package bakery

import bakery.data.DatabasePath
import org.koin.core.module.Module
import org.koin.dsl.module

class AndroidPath : DatabasePath { override val folder = "/data/data/com.example.bakery/databases" }

actual val platformModule: Module = module {
    single<DatabasePath> { AndroidPath() }
}
// === iosMain/PlatformModule.ios.kt ===
package bakery

import bakery.data.DatabasePath
import org.koin.core.module.Module
import org.koin.dsl.module

class IosPath : DatabasePath { override val folder = "/var/mobile/…/Documents" }

actual val platformModule: Module = module {
    single<DatabasePath> { IosPath() }
}
`,
      tryit: ['Remove the line with <code>MenuRepository(get())</code> and read the message.', 'Change <code>single { MenuTable(get()) }</code> to <code>factory</code>. How often is the database opened now?', 'Forget the recipe on one phone only. Which one fails, and when? Koin is a small stand-in on this page.'] }
  ],
  recap: [
    'Layers: ui, domain, data, platform. All arrows point to domain.',
    'Group by topic inside of the layers.',
    'Koin connects the parts while the app runs, Metro while it is built.',
    'Each phone adds a small list with its own objects.',
    'For the iPhone, all modules come together in one framework.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-container', title: 'Connect it by hand',
      instructions: '<p>For a small app, no library is needed. Complete <code>AppContainer</code>:</p><ul><li><code>api</code> and <code>repository</code> are created once, and only when somebody needs them.</li><li><code>orderViewModel()</code> gives a new ViewModel each time, with the same repository.</li><li>The container gets its <code>Phone</code> from outside.</li></ul><p>Then let <code>start(phone)</code> make a container, place one order for "Rye bread" and return the text of the ViewModel.</p>',
      starter: fl`
// === commonMain/App.kt ===
var created = mutableListOf<String>() // only so that we can see what happens

interface Phone { val name: String }

class OrderApi { init { created += "api" } ; fun send(bread: String, from: String) = "$bread ordered from $from" }
class OrderRepository(private val api: OrderApi, private val phone: Phone) {
    init { created += "repository" }
    fun order(bread: String) = api.send(bread, phone.name)
}
class OrderViewModel(private val repository: OrderRepository) {
    init { created += "viewmodel" }
    fun order(bread: String) = repository.order(bread)
}
// === commonMain/AppContainer.kt ===
class AppContainer {
}

fun start(phone: Phone): String = ""
// === androidMain/Start.android.kt ===
fun main() = println(start(object : Phone { override val name = "a Pixel" }))
// === iosMain/Start.ios.kt ===
fun main() = println(start(object : Phone { override val name = "an iPhone" }))
`,
      solution: fl`
// === commonMain/App.kt ===
var created = mutableListOf<String>() // only so that we can see what happens

interface Phone { val name: String }

class OrderApi { init { created += "api" } ; fun send(bread: String, from: String) = "$bread ordered from $from" }
class OrderRepository(private val api: OrderApi, private val phone: Phone) {
    init { created += "repository" }
    fun order(bread: String) = api.send(bread, phone.name)
}
class OrderViewModel(private val repository: OrderRepository) {
    init { created += "viewmodel" }
    fun order(bread: String) = repository.order(bread)
}
// === commonMain/AppContainer.kt ===
class AppContainer(private val phone: Phone) {
    val api by lazy { OrderApi() }
    val repository by lazy { OrderRepository(api, phone) }
    fun orderViewModel() = OrderViewModel(repository)
}

fun start(phone: Phone): String {
    val container = AppContainer(phone)
    return container.orderViewModel().order("Rye bread")
}
// === androidMain/Start.android.kt ===
fun main() = println(start(object : Phone { override val name = "a Pixel" }))
// === iosMain/Start.ios.kt ===
fun main() = println(start(object : Phone { override val name = "an iPhone" }))
`,
      tests: fl`
val p = object : Phone { override val name = "a test" }
test("an order goes through all layers") { assertEquals("Rye bread ordered from a test", start(p)) }
test("nothing is made before it is needed") { created.clear(); AppContainer(p); assertEquals(emptyList<String>(), created.toList(), "Use by lazy.") }
test("api and repository exist once") { created.clear(); val c = AppContainer(p); c.orderViewModel(); c.orderViewModel(); c.repository; assertEquals(1, created.count { it == "repository" }); assertTrue(created.count { it == "api" } <= 1) }
test("each screen gets its own ViewModel") { val c = AppContainer(p); assertTrue(c.orderViewModel() !== c.orderViewModel()) }
test("each phone brings its name") { assertContains(output, if (thisPhone == "android") "a Pixel" else "an iPhone") }
`,
      hint: 'val api by lazy { OrderApi() } is created at the first use and then kept. orderViewModel is a function, so it makes a new one each time.' },
    { kind: 'scenario', type: 'sort', id: 'kx-layers', title: 'Which layer?',
      instructions: '<p>Put each class of the bakery into its layer.</p>',
      buckets: ['domain', 'data', 'ui', 'platform code'],
      items: [
        { text: 'class Bag with add, remove and total', bucket: 'domain', why: 'A model with rules. It knows nobody.' },
        { text: 'class OrderRepository(client, dao)', bucket: 'data', why: 'It decides between server and database.' },
        { text: 'data class BunDto', bucket: 'data', why: 'The way the server sees a bun.' },
        { text: 'class BagViewModel', bucket: 'ui', why: 'It describes a screen.' },
        { text: 'class IosDatabasePath', bucket: 'platform code', why: 'Only the iPhone knows this folder.' },
        { text: 'fun checkPickup(day, time)', bucket: 'domain', why: 'A rule.' },
        { text: '@Composable fun MenuScreen', bucket: 'ui', why: 'A shared screen.' }
      ],
      hint: 'Does it know a server, a screen, a phone, or nobody?' }
  ],
  quiz: [
    { q: 'Which layer may know nobody?', options: ['domain', 'ui', 'data', 'platform'], answer: 0, explain: 'Models and rules stand in the middle, and all arrows point to them.' },
    { q: 'Why can\'t shared code use Hilt?', options: ['Hilt exists only for Android', 'It is too slow', 'It costs money', 'It needs Swift'], answer: 0, explain: 'Koin and Metro work on all platforms.' },
    { q: 'A recipe is missing. When does Metro tell you?', options: ['While building', 'When the screen opens', 'After the release', 'Never'], answer: 0, explain: 'It is a compiler plugin. Koin notices it while the app runs, unless you add its check.' },
    { q: 'What is the difference between single and factory in Koin?', options: ['One object for all, or a new one each time', 'One phone or two', 'Fast or slow', 'Public or private'], answer: 0, explain: 'The client is a single, and a ViewModel is made anew.' },
    { q: 'Your app has six Kotlin modules. How many frameworks does the iPhone app get?', options: ['One, made by an umbrella module', 'Six', 'Two', 'None'], answer: 0, explain: 'Each framework brings its own copy of Kotlin and of your classes.' }
  ],
  project: { id: 'km-structure-project', title: 'The floor plan of your shared module', kind: 'decision',
    instructions: '<p>Draw the structure for an app with at least three topics, such as menu, bag and orders.</p>',
    prompts: [{ label: 'The folders of commonMain, two levels deep', rows: 7 }, { label: 'Which objects exist once, and which are made anew?', rows: 4 }, { label: 'What does each phone pass in at the start?', rows: 3 }],
    checklist: ['domain imports nothing from data or ui.', 'Topics can be found inside of the layers.', 'The client and the database exist once.', 'I decided on Koin, Metro or by hand, with a reason.'],
    model: '<pre><code>domain/  menu/  bag/  orders/\ndata/    menu/  orders/  network/  database/\nui/      menu/  bag/  orders/  theme/\nplatform/</code></pre><p><b>Once:</b> HttpClient, BakeryDatabase, the repositories. <b>Anew:</b> the ViewModels. <b>From the phone:</b> the folder for the database, the safe for the token, and the messenger for notifications. <b>Tool:</b> Koin, because we are three people and the app is small. The list is checked in a test. If we grow, we look at Metro.</p>',
    hint: 'Begin with the topics, then ask for each file: which layer?' }
});
