window.LESSONS.push({
  id: 'km-nav',
  title: 'Navigation between shared screens',
  summary: 'The back stack as a simple list with Navigation 3: typed routes, going forward and back, the back gesture of each phone, links that open the right screen, and who should lead when the iPhone app is SwiftUI.',
  sections: [
    { heading: 'The problem', html: fm`
One screen is not an app. A customer goes from the menu to a bread, into the bag, to the order. Then they press "back" and expect the right thing. On Android this is a gesture from the edge or a button. On the iPhone it is a swipe from the left, and there is no button at all. In a browser it is an arrow at the top.

And then somebody sends a link in a message: "Look at this bread!" The app has to open deep inside, and "back" should still lead to the menu.` },
    { heading: 'How it works', html: fm`
With **Navigation 3**, the way through the app is a **list** that belongs to you. The last entry is the screen that you see:

~~~
val backStack = rememberNavBackStack(routes, Menu)

backStack.add(Detail("Rye bread"))   // forward
backStack.removeLastOrNull()         // back
~~~

‹NavDisplay› looks at the list and shows the screen for its last entry:

~~~
NavDisplay(
    backStack = backStack,
    onBack = { backStack.removeLastOrNull() },
    entryProvider = entryProvider {
        entry<Menu> { MenuScreen(onOpen = { backStack.add(Detail(it)) }) }
        entry<Detail> { route -> DetailScreen(route.bun) }
    },
)
~~~

A **route** is a small ‹@Serializable› class. What a screen needs, for example the id of a bread, is a field of this class. So you can't forget it, and you can't misspell it.

It is the library that you know from [[#an-navigation|lesson 23.11]]. JetBrains publishes it for all platforms.` },
    { heading: 'Under the hood', html: fm`
**The one difference to Android.** The list has to be saved, so that it is still there after the phone has closed the app for a while. On Android, Kotlin can look up the classes of your routes while the app runs. The other platforms can't do that. So you give them a list:

~~~
val routes = SavedStateConfiguration {
    serializersModule = SerializersModule {
        polymorphic(NavKey::class) { subclassesOfSealed<Route>() }
    }
}
~~~

If ‹Route› is a ‹sealed interface›, one line covers all routes, also the ones that you will add later.

**Back, three times.** ‹NavDisplay› listens to the back gesture of each platform and calls your ‹onBack›: the gesture and button on Android, the swipe from the left edge on the iPhone, and the Escape key on the desktop. In the browser, the arrow of the browser is not connected by itself yet, and you have to do that yourself.

**What lives how long?** Each entry can have its own ViewModel. When the entry leaves the list, the ViewModel is cleared. For this, add ‹rememberViewModelStoreNavEntryDecorator()› to the ‹entryDecorators› of ‹NavDisplay›.

**And if the iPhone app is SwiftUI?** Then let SwiftUI lead. ‹NavigationStack› and ‹TabView› give you the bars of the system with their glass look, and the swipe as people know it. Each shared screen is one page inside, and tells Swift where to go with a function such as ‹onOpen›.` },
    { heading: 'Worked example', html: fm`
The strip at the top of the phone shows the list. Watch it while you tap.

1. Go to a bread, then into the bag, then order. With ‹backStack.add(Menu)›, look at the list, and press Back. You are in the bag again, although you have ordered.
2. Change the code to ‹clear› and then ‹add›, and do it again.
3. Change the first screens. With ‹Detail› alone, a tap on Back has nowhere to go. With ‹Menu, Detail›, it leads to the menu. This is how you open a link.` },
    { heading: 'In real tools', html: fm`
~~~
commonMain.dependencies {
    implementation("org.jetbrains.androidx.navigation3:navigation3-ui:1.2.0")
    implementation("org.jetbrains.androidx.lifecycle:lifecycle-viewmodel-navigation3:2.11.0")
}
~~~

**A link into the app** arrives at each platform's own door, and from there goes through shared code:

- **iPhone:** ‹.onOpenURL { url in openLink(url.absoluteString) }› in SwiftUI.
- **Android:** ‹intent.data› in the activity.
- **Shared:** one function that turns the text into a list of routes. You will write it below.

The files on your website that prove "this link belongs to our app" are the same as in the [[#iosship|iPhone]] and [[#androidship|Android]] chapters.

**Other libraries:** Navigation Compose (the older one, with a graph), Voyager, Decompose and Circuit. Decompose is a good choice if the screens are SwiftUI and Compose, but the navigation should be shared.` },
    { heading: 'Common mistakes', html: fm`
- **Adding the menu at the end** after an order. The old screens are still under it, and "back" leads into the empty bag.
- **Opening a link with one route only.** Then "back" closes the app, or does nothing.
- **Putting whole objects into a route:** ‹Detail(bun)› with a picture and a text. Put in the id, and let the screen load the rest.
- **Forgetting the list of routes.** It works on Android, and stops on the iPhone with "Serializer for subclass 'Detail' is not found".
- **Opening links without checking them.** A link comes from outside. Anybody can write one.` },
    { heading: 'Best practices', html: fm`
- One ‹sealed interface Route›, in one file. This is the map of your app.
- Give screens functions such as ‹onOpen› and ‹onBack›. Only the place with ‹NavDisplay› knows the list.
- Build the whole way for a link: menu, then bread.
- Test the function for links with ordinary tests. It is only text in and a list out.` }
  ],
  screens: [
    { id: 'nav-app', app: 'nav', after: 'Worked example', title: 'Live: the list behind the screens',
      brief: 'Tap through the app and watch the strip at the top. "Back" is the gesture of the phone.',
      knobs: ['back'],
      tryit: ['Order something, then press Back. Where are you? Repair it with the last chip.', 'Start with only <code>Detail("Rye bread")</code> and press Back.', 'Tap on a bread, go back, and tap on the other one. How long does the list ever get?'] }
  ],
  recap: [
    'The back stack is a list. Adding goes forward, and removing goes back.',
    'Routes are serializable classes with the ids that a screen needs.',
    'Outside of Android, the list of routes has to be registered once.',
    'NavDisplay listens to the back gesture of each platform.',
    'A link becomes a complete list of routes, so that back works.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-links', title: 'From a link to a list of screens',
      instructions: '<p>Write <code>open(link)</code>. Both phones call it when somebody taps a link.</p><ul><li><code>https://bakery.example/menu</code> gives <code>[Menu]</code></li><li><code>https://bakery.example/buns/rye</code> gives <code>[Menu, Detail("rye")]</code></li><li><code>https://bakery.example/bag</code> gives <code>[Menu, Bag]</code></li><li>Everything after a <code>?</code> is ignored, and a <code>/</code> at the end too.</li><li>Anything else, another website or an unknown bread, gives <code>[Menu]</code>. Links come from outside.</li></ul>',
      starter: fl`
// === commonMain/Links.kt ===
sealed interface Route
data object Menu : Route
data object Bag : Route
data class Detail(val id: String) : Route

val knownBuns = setOf("rye", "cinnamon", "plum")

fun open(link: String): List<Route> {
    return listOf(Menu)
}
// === commonMain/Main.kt ===
fun main() {
    println(open("https://bakery.example/buns/rye?from=chat"))
    println(open("https://bakery.example/bag"))
    println(open("https://other.example/buns/rye"))
}
`,
      solution: fl`
// === commonMain/Links.kt ===
sealed interface Route
data object Menu : Route
data object Bag : Route
data class Detail(val id: String) : Route

val knownBuns = setOf("rye", "cinnamon", "plum")

private const val HOME = "https://bakery.example/"

fun open(link: String): List<Route> {
    if (!link.startsWith(HOME)) return listOf(Menu)
    val parts = link.removePrefix(HOME).substringBefore('?').trimEnd('/').split('/')
    return when {
        parts == listOf("bag") -> listOf(Menu, Bag)
        parts.size == 2 && parts[0] == "buns" && parts[1] in knownBuns -> listOf(Menu, Detail(parts[1]))
        else -> listOf(Menu)
    }
}
// === commonMain/Main.kt ===
fun main() {
    println(open("https://bakery.example/buns/rye?from=chat"))
    println(open("https://bakery.example/bag"))
    println(open("https://other.example/buns/rye"))
}
`,
      tests: fl`
test("the menu") { assertEquals(listOf<Route>(Menu), open("https://bakery.example/menu")) }
test("a bread, with the menu under it") { assertEquals(listOf(Menu, Detail("rye")), open("https://bakery.example/buns/rye")) }
test("the bag") { assertEquals(listOf(Menu, Bag), open("https://bakery.example/bag")) }
test("extras and a slash at the end") { assertEquals(listOf(Menu, Detail("plum")), open("https://bakery.example/buns/plum/?from=chat&x=1")) }
test("another website") { assertEquals(listOf<Route>(Menu), open("https://bakery.example.evil.com/buns/rye")) }
test("a bread that does not exist") { assertEquals(listOf<Route>(Menu), open("https://bakery.example/buns/gold")) }
test("nonsense") { assertEquals(listOf<Route>(Menu), open("")); assertEquals(listOf<Route>(Menu), open("https://bakery.example/buns/rye/more")) }
`,
      hint: 'Check the beginning first, with the slash at its end. Then cut: removePrefix, substringBefore(\'?\'), trimEnd(\'/\'), split(\'/\').' },
    { kind: 'scenario', type: 'choice', id: 'kx-only-android', title: 'It works on Android',
      instructions: '<p>You added a new route <code>Voucher</code>. On Android it works. On the iPhone, the app ends with "Serializer for subclass \'Voucher\' is not found in the polymorphic scope of \'NavKey\'". What happened?</p>',
      options: [
        { text: 'Voucher is not in the list of routes that the other platforms need', why: 'Let it implement the sealed interface Route, and use subclassesOfSealed. Then this can\'t happen again.' },
        { text: 'The iPhone does not support vouchers', why: 'The word has no meaning for the iPhone.' },
        { text: 'The entry for Voucher is missing in NavDisplay', why: 'Then it would fail on Android too, and with another message.' },
        { text: 'The iPhone has no internet', why: 'Nothing is loaded here.' }
      ],
      answer: 0, hint: 'What can Android look up while the app runs, and the others can\'t?' }
  ],
  quiz: [
    { q: 'What is the back stack in Navigation 3?', options: ['A list of routes that you change yourself', 'A file with XML', 'A secret list inside of Android', 'The history of Git'], answer: 0, explain: 'The last entry is the screen that you see.' },
    { q: 'Somebody opens a link to a bread. Which list is right?', options: ['Menu, Detail', 'Detail', 'Detail, Menu', 'An empty list'], answer: 0, explain: 'So that back leads to the menu.' },
    { q: 'Why do the other platforms need a SavedStateConfiguration?', options: ['They can\'t look up classes while the app is running', 'They have less memory', 'Apple asks for it', 'For the animations'], answer: 0, explain: 'With a sealed interface, one line registers all of them.' },
    { q: 'What belongs into a route?', options: ['The id of the thing', 'The whole object with its pictures', 'The ViewModel', 'The colours'], answer: 0, explain: 'A route is saved and should stay small.' },
    { q: 'The iPhone app uses SwiftUI for its frame. Who should lead the navigation?', options: ['SwiftUI, with shared screens as pages', 'Both at the same time', 'Nobody', 'The server'], answer: 0, explain: 'Then the bars, the glass and the swipe come from the system.' }
  ],
  project: { id: 'km-nav-project', title: 'The map of your app', kind: 'decision',
    instructions: '<p>Draw the map of an app with six to ten screens as routes.</p>',
    prompts: [{ label: 'The sealed interface with all routes and their fields', rows: 8 }, { label: 'Three links from outside, and the list that each one makes', rows: 4 }, { label: 'After which actions is the list cleared?', rows: 3 }],
    checklist: ['Routes contain ids, no objects.', 'Every link ends with a list that begins at the start screen.', 'After signing out and after ordering, nobody gets back.', 'Wrong links have an answer too.'],
    model: '<pre><code>@Serializable sealed interface Route : NavKey\n@Serializable data object Menu : Route\n@Serializable data class Detail(val id: String) : Route\n@Serializable data object Bag : Route\n@Serializable data class Order(val number: Int) : Route\n@Serializable data object SignIn : Route\n@Serializable data object Settings : Route</code></pre><p><b>Links:</b> /buns/rye gives Menu, Detail("rye"). /orders/1042 gives Menu, Order(1042), and only after signing in. Everything unknown gives Menu.</p><p><b>Cleared:</b> after ordering (then Order), after signing in (then the place where the person wanted to go), after signing out (then SignIn).</p>',
    hint: 'For each screen, ask: where should "back" lead?' }
});
