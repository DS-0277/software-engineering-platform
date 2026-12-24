window.LESSONS.push({
  id: 'km-mixing',
  title: 'Mixing Compose with SwiftUI and native views',
  summary: 'A native map inside a shared screen, a shared screen inside a SwiftUI app, who gets the touch, sizes and safe areas, and how to move one screen at a time in either direction.',
  sections: [
    { heading: 'The problem', html: fm`
The shared screen "Find a shop" is nearly finished. Only the map is missing. Apple has a wonderful map, and Google has another one. Nobody wants to draw a map with Compose.

In the other project it is the other way round: the iPhone app is SwiftUI, with a tab bar that everybody loves. Only the new screen "Recipes" should be shared.

Both are possible, and both are normal. "Everything shared" and "nothing shared" are only the two ends of a long line.` },
    { heading: 'How it works', html: fm`
**A native view inside Compose.** Think of a wall with a window. The wall is drawn by Compose, and through the window you see the real map by Apple:

~~~
// iosMain
@Composable
actual fun ShopMap(shop: Place, modifier: Modifier) {
    UIKitView(
        factory = { MKMapView() },              // once
        update = { map -> map.show(shop) },     // whenever shop changes
        modifier = modifier,
    )
}
~~~

‹commonMain› only says ‹expect fun ShopMap(…)›. In ‹androidMain›, Google's map takes this place.

**A SwiftUI view inside Compose.** Kotlin can't see SwiftUI. So Swift packs it into a ‹UIHostingController› and passes it in at the start:

~~~
// iosMain
@Composable
fun NativeChart(make: () -> UIViewController, modifier: Modifier) {
    UIKitViewController(factory = make, modifier = modifier)
}
~~~

**A Compose screen inside SwiftUI.** Here Compose is the window:

~~~
// iosMain
fun RecipesViewController(onOpen: (String) -> Unit): UIViewController =
    ComposeUIViewController { RecipesScreen(onOpen) }
~~~

~~~
// Swift
struct RecipesView: UIViewControllerRepresentable {
    let onOpen: (String) -> Void
    func makeUIViewController(context: Context) -> UIViewController {
        RecipesViewController(onOpen: onOpen)
    }
    func updateUIViewController(_ controller: UIViewController, context: Context) {}
}
~~~

‹UIViewControllerRepresentable› is the same bridge that you know from [[#sw-uikit|lesson 22.16]].` },
    { heading: 'Under the hood', html: fm`
**Who gets the finger?** There is a map inside a list that scrolls. You put your finger on the map and move it up. Should the map move or the list?

Compose waits for a short moment, 150 milliseconds. If you start to move in this time, the list gets the touch. If you hold still, the map gets it. This can be changed:

~~~
UIKitView(
    factory = { MKMapView() },
    modifier = Modifier.fillMaxWidth().height(300.dp),
    properties = UIKitInteropProperties(
        interactionMode = UIKitInteropInteractionMode.NonCooperative   // the map gets it at once
    ),
)
~~~

**A window has no size by itself.** Compose does not know how big a map wants to be. Always give it a height. In the other direction, SwiftUI doesn't know the height of a Compose screen. For a full page this is no problem. For a small piece in the middle of a SwiftUI page, tell Compose to report its size (‹PreferredSizeReportingStrategy.SizeThatFits›).

**Two worlds, two themes.** Dark mode and text size arrive in both. Your colours do not. Pass them on, or your orange button stands next to a blue one.

**Glass.** Since iOS 26, bars and tabs are made of glass, and only the system can draw it well. The best plan for an app with shared screens: let SwiftUI own ‹TabView› and ‹NavigationStack›, and put one Compose screen into each page. Then the frame is really Apple's, and the content is shared.` },
    { heading: 'Worked example', html: fm`
Plan the screen "Find a shop" with all its parts:

<table><tr><th>Part</th><th>Where</th><th>Why</th></tr><tr><td>Search field, list of shops, opening times</td><td>‹commonMain›</td><td>The same on both phones</td></tr><tr><td>Which shop is chosen</td><td>Shared ViewModel</td><td>List and map must agree</td></tr><tr><td>The map</td><td>‹expect fun ShopMap›</td><td>MapKit on the iPhone, Google Maps on Android</td></tr><tr><td>A tap on a pin</td><td>‹onChoose: (String) -> Unit›</td><td>The map tells the shared code what was tapped, and nothing more</td></tr></table>

The secret is the small border: **values go in, events come out.** The map knows no ViewModel. If you ever want another map, you change one file for each phone.` },
    { heading: 'In real tools', html: fm`
- **Android has the same window:** ‹AndroidView(factory = { … })›, from [[#an-views|lesson 23.18]].
- **Libraries** save you from the windows for common things: maps, video, web pages (‹compose-webview-multiplatform›), the camera. Look at their last release before you trust them.
- **One entrance for Swift:** collect all ‹…ViewController› functions in one file ‹iosMain/Screens.kt›.
- **Many windows cost memory.** Every ‹ComposeUIViewController› has its own drawing surface. One per page is fine. Twenty in the rows of a SwiftUI list are not. For rows, write a small SwiftUI view.
- **On the web and the desktop** there are windows too: ‹WebElementView› and ‹SwingPanel›.` },
    { heading: 'Common mistakes', html: fm`
- **Making the native view in ‹update›.** Then there is a new map with every change. ‹factory› makes it, ‹update› changes it.
- **No height.** The map is there, but 0 points high.
- **Two navigations at once.** A Compose ‹NavDisplay› inside a SwiftUI ‹NavigationStack›: one swipe, and both feel responsible.
- **A list in a list,** one native, one Compose, both scrolling up and down.
- **Compose for a single button** in a SwiftUI page. The effort is bigger than the use.` },
    { heading: 'Best practices', html: fm`
- Mix whole pages where you can, and pieces of a page only where you must.
- Keep the border small: values in, events out.
- Let one side lead the navigation.
- Look at the border with large text, in dark mode and with the keyboard open. That is where it shows first.` }
  ],
  recap: [
    'UIKitView puts a native view into a shared Compose screen.',
    'ComposeUIViewController puts a shared screen into a SwiftUI app.',
    'Values go in, events come out. The native part knows no ViewModel.',
    'A window needs a size, and somebody has to decide who gets the touch.',
    'Let SwiftUI own the bars and tabs, and share the content of the pages.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-who-draws', title: 'Who draws it?',
      instructions: '<p>An iPhone app has a SwiftUI frame, and shares most of its pages. Decide for each part.</p>',
      buckets: ['SwiftUI', 'Shared Compose', 'A native view inside Compose'],
      items: [
        { text: 'The tab bar at the bottom', bucket: 'SwiftUI', why: 'It is made of glass, and only the system does this well.' },
        { text: 'The page with the terms and conditions', bucket: 'Shared Compose', why: 'Text on a page. Nobody needs it twice.' },
        { text: 'The map in the middle of the shared page "Find a shop"', bucket: 'A native view inside Compose', why: 'The page is shared, and the map is Apple\'s.' },
        { text: 'The widget on the Home Screen', bucket: 'SwiftUI', why: 'Widgets on the iPhone can only be written in SwiftUI.' },
        { text: 'The order history with filters', bucket: 'Shared Compose', why: 'A list with rules that are the same on both phones.' },
        { text: 'The live picture of the camera on the shared page "Scan a voucher"', bucket: 'A native view inside Compose', why: 'The camera gives its picture to a native view.' }
      ],
      hint: 'Things of the system belong to SwiftUI. Pictures from special machines come through a window.' },
    { kind: 'scenario', type: 'choice', id: 'kx-map-jumps', title: 'The map that forgets',
      instructions: '<p>In your shared page, the map jumps back to the start whenever the customer types a letter into the search field. The code says: <code>UIKitView(factory = { MKMapView() }, update = { it.show(start) })</code>. What do you do?</p>',
      options: [
        { text: 'In <code>update</code>, only move the map if the chosen shop has really changed', why: 'update runs whenever something around it changes. Compare with the last shop, and leave the map alone if it is the same.' },
        { text: 'Make the map new for each letter', why: 'Then it would jump even more, and be slow.' },
        { text: 'Turn off the search field', why: 'The customer would like to search.' },
        { text: 'Write the map in Compose', why: 'That would take a year, and still not be as good.' }
      ],
      answer: 0, hint: 'How often does update run, and what does it do each time?' },
    { kind: 'kmp', id: 'kx-map-border', title: 'A small border for the map',
      instructions: '<p>The native map only knows <b>pins</b>. Write the shared part on this side of the border.</p><ul><li><code>pins(shops, chosen)</code> makes one <code>Pin</code> for each shop that has a place. The chosen one is <code>big</code>.</li><li><code>commands(old, new)</code> says what the native map must change: remove pins that are gone, and add those that are new or different. Removing comes first.</li><li>If nothing has changed, the list is empty. Then the map does not jump.</li></ul>',
      starter: fl`
// === commonMain/ShopMap.kt ===
data class Place(val lat: Double, val lon: Double)
data class Shop(val id: String, val place: Place?)
data class Pin(val id: String, val place: Place, val big: Boolean)

sealed interface MapCommand {
    data class Remove(val id: String) : MapCommand
    data class Add(val pin: Pin) : MapCommand
}

fun pins(shops: List<Shop>, chosen: String?): List<Pin> {
    return emptyList()
}

fun commands(old: List<Pin>, new: List<Pin>): List<MapCommand> {
    return old.map { MapCommand.Remove(it.id) } + new.map { MapCommand.Add(it) }
}
// === commonMain/Main.kt ===
fun main() {
    val shops = listOf(Shop("harbour", Place(54.3, 10.1)), Shop("station", Place(54.4, 10.2)), Shop("van", null))
    val before = pins(shops, chosen = null)
    val after = pins(shops, chosen = "station")
    println(before)
    println(commands(before, after))
    println(commands(after, after))
}
`,
      solution: fl`
// === commonMain/ShopMap.kt ===
data class Place(val lat: Double, val lon: Double)
data class Shop(val id: String, val place: Place?)
data class Pin(val id: String, val place: Place, val big: Boolean)

sealed interface MapCommand {
    data class Remove(val id: String) : MapCommand
    data class Add(val pin: Pin) : MapCommand
}

fun pins(shops: List<Shop>, chosen: String?): List<Pin> =
    shops.mapNotNull { shop -> shop.place?.let { Pin(shop.id, it, big = shop.id == chosen) } }

fun commands(old: List<Pin>, new: List<Pin>): List<MapCommand> =
    old.filter { it !in new }.map { MapCommand.Remove(it.id) } +
        new.filter { it !in old }.map { MapCommand.Add(it) }
// === commonMain/Main.kt ===
fun main() {
    val shops = listOf(Shop("harbour", Place(54.3, 10.1)), Shop("station", Place(54.4, 10.2)), Shop("van", null))
    val before = pins(shops, chosen = null)
    val after = pins(shops, chosen = "station")
    println(before)
    println(commands(before, after))
    println(commands(after, after))
}
`,
      tests: fl`
val here = Place(1.0, 2.0)
test("a shop without a place gets no pin") { assertEquals(listOf(Pin("a", here, false)), pins(listOf(Shop("a", here), Shop("van", null)), null)) }
test("the chosen one is big") { assertEquals(listOf(false, true), pins(listOf(Shop("a", here), Shop("b", here)), "b").map { it.big }) }
test("nothing changed, nothing to do") { val p = listOf(Pin("a", here, false)); assertEquals(emptyList<MapCommand>(), commands(p, p.toList())) }
test("a changed pin is replaced") { assertEquals(listOf(MapCommand.Remove("a"), MapCommand.Add(Pin("a", here, true))), commands(listOf(Pin("a", here, false)), listOf(Pin("a", here, true)))) }
test("the others stay untouched") { val b = Pin("b", here, false); assertEquals(listOf<MapCommand>(MapCommand.Remove("a")), commands(listOf(Pin("a", here, false), b), listOf(b))) }
`,
      hint: 'Data classes can be compared with ==, so filter { it !in new } finds what is gone or different.' }
  ],
  quiz: [
    { q: 'What do factory and update do in UIKitView?', options: ['factory makes the view once, update changes it later', 'Both do the same', 'factory is for Android, update for the iPhone', 'update downloads a new version'], answer: 0, explain: 'If you make the view in update, you get a new one with every change.' },
    { q: 'Why does Compose wait 150 milliseconds with a touch on a native view?', options: ['To find out if the finger scrolls the list or means the view', 'Because it is slow', 'To save battery', 'Apple demands it'], answer: 0, explain: 'With NonCooperative, the view gets the touch at once.' },
    { q: 'How do you show a shared screen in a SwiftUI app?', options: ['ComposeUIViewController, wrapped in a UIViewControllerRepresentable', 'With a WebView', 'By translating it', 'It is not possible'], answer: 0, explain: 'For SwiftUI it is a normal view.' },
    { q: 'Who should own the tab bar on the iPhone?', options: ['SwiftUI, because of the glass look', 'Always Compose', 'The server', 'The map'], answer: 0, explain: 'The content of the pages can still be shared.' },
    { q: 'What goes over the border between shared code and a native map?', options: ['Values in, events out', 'The complete ViewModel', 'The database', 'Pictures of the screen'], answer: 0, explain: 'A small border can be changed easily.' }
  ],
  project: { id: 'km-mixing-project', title: 'A page with a window', kind: 'decision',
    instructions: '<p>Choose a page with a native part (map, camera, video, web page) and plan the border.</p>',
    prompts: [{ label: 'The expect function with its parameters', rows: 4 }, { label: 'What does each phone put into the window?', rows: 3 }, { label: 'Three situations that you will test at the border', rows: 4 }],
    checklist: ['Only values and functions cross the border.', 'The window has a size.', 'It is clear who scrolls.', 'There is a preview without the native part.'],
    model: '<pre><code>@Composable\nexpect fun VoucherCamera(\n    light: Boolean,\n    onCode: (String) -> Unit,\n    modifier: Modifier = Modifier,\n)</code></pre><p><b>Android:</b> CameraX with a <code>CameraXViewfinder</code> and ML Kit for the code. <b>iPhone:</b> an <code>AVCaptureVideoPreviewLayer</code> in a <code>UIView</code>, and <code>AVCaptureMetadataOutput</code>.</p><p><b>Tests:</b> 1. The phone is turned while the camera is on. 2. The app goes to the background and comes back. 3. Permission was refused: then the page shows a text field for the code. In previews, a brown box takes the place of the camera.</p>',
    hint: 'Write the shared line first, as if the native part existed already.' }
});
