window.LESSONS.push({
  id: 'km-speed',
  title: 'Fast on both phones',
  summary: 'Smooth lists, a quick start and a small app: what shared Compose screens are good at, how to find the cause of a stutter, how often a part is drawn, memory across the border, and the size of the app.',
  sections: [
    { heading: 'The problem', html: fm`
The list of orders runs smoothly on your Android phone. On the iPhone it stutters a little, just enough to feel cheap. Your colleague says: "That's Compose for you. We should have written it in Swift."

Perhaps. But probably not. Most of the time the reason is a mistake that would be slow in every language, and you find it in ten minutes if you know where to look. **Measure first, then judge.**` },
    { heading: 'How it works', html: fm`
A phone draws 60 or 120 pictures in a second. For each one, your app has 16 or 8 milliseconds. If it needs longer, a picture is missing. This is what the eye calls a stutter.

What can take so long?

<table><tr><th>Where</th><th>Typical reason</th><th>What helps</th></tr><tr><td>**Composing**</td><td>Too many parts run again, although nothing has changed for them</td><td>‹key› in lists, reading state late, stable data</td></tr><tr><td>**Your logic**</td><td>JSON or a database on the main thread</td><td>‹withContext(Dispatchers.Default)›</td></tr><tr><td>**Pictures**</td><td>A photo with 4000 points for a square of 64</td><td>Ask Coil for the right size</td></tr><tr><td>**The border**</td><td>Large lists that travel between Kotlin and Swift for each picture</td><td>Pass on less, and less often</td></tr><tr><td>**A debug build**</td><td>Nothing has been made fast</td><td>Measure a release build</td></tr></table>

The rules for composing are those from [[#an-performance|lesson 23.25]]. They count on the iPhone too, because the same Compose does the work.` },
    { heading: 'Under the hood', html: fm`
**How good can it be?** JetBrains measured, when Compose for the iPhone became stable: the start takes about as long as in a native app, and scrolling is as smooth as SwiftUI, also with 120 pictures per second. Your own app can still be slow, but then it is not because of the tool.

**120 pictures on an iPhone Pro** are only allowed if ‹Info.plist› says so: ‹CADisableMinimumFrameDurationOnPhone› with the value ‹YES›. New projects have this line. Old ones often do not.

**Memory across the border.** Kotlin cleans up from time to time, and Swift at once. If Swift holds on to a Kotlin object that itself holds a list with 5000 orders, all of this stays. Look at the ring from [[#km-inside|lesson 27.14]] first when memory grows.

**The size of the app.** On Android, shared Compose costs nothing extra compared with normal Compose. On the iPhone, the app has to bring the drawing library along. JetBrains measured about **9 MB** more than for the same app in SwiftUI. Shared logic alone, without screens, usually costs a few megabytes. What makes it bigger:

- a debug framework in the release (check this first)
- pictures and fonts that nobody uses
- much ‹public› code, because every public class is prepared for Swift` },
    { heading: 'Worked example', html: fm`
The meter under the phone counts how often the title and the rows have been drawn. It is a real app, with real counting.

1. Tap "New order at the top" a few times, and look at the rows. Without a key, Compose thinks that **every row has changed**, because each one has moved to a new place.
2. Choose ‹key = { it.number }›, and do it again. Now only the new row is made.
3. Scroll slowly. The title is drawn again and again, although it changes only once.
4. Choose ‹derivedStateOf›, and scroll again.

Two small lines, and hundreds of pieces of work less.` },
    { heading: 'In real tools', html: fm`
**On Android:** Android Studio shows the number of recompositions in the Layout Inspector, and the system trace shows each picture. Macrobenchmark measures the start in CI.

**On the iPhone:** Instruments in Xcode. Start with "Time Profiler" and "Animation Hitches". Kotlin functions have names there that begin with ‹kfun:›, for example ‹kfun:bakery.Bag#total›. So you can see your own rule in Apple's tool.

**In common code**, a small measurement is quickly written:

~~~
val took = measureTime { repository.menu() }
log("menu: $took")
~~~

‹measureTime› comes from ‹kotlin.time› and works on all platforms.

**The size:** in Xcode, Organizer shows the size for each phone model. On Android, the APK Analyzer. Write both numbers into the notes of every release. Then you notice the day on which 12 MB were added.` },
    { heading: 'Common mistakes', html: fm`
- **Judging a debug build** in the simulator. This says nothing about the app that your customers get.
- **Making everything fast.** Look for the one place that takes the time.
- **Sorting and filtering in the row** or in the screen, with each new picture. Do it in the ViewModel, once.
- **Animating the size** when moving or fading would do. ‹graphicsLayer› moves without composing again.
- **Believing that Swift would save you.** A database on the main thread is slow in Swift too.` },
    { heading: 'Best practices', html: fm`
- Set a goal with a number: "first bread after 1.5 seconds on a five-year-old phone".
- Keep one old iPhone and one cheap Android phone in a drawer, and test on them.
- Every ‹items› gets a ‹key›.
- Change one thing, measure again, and write down both numbers.` }
  ],
  screens: [
    { id: 'speed-app', app: 'speed', after: 'Worked example', title: 'Live: count the work',
      brief: 'The numbers under the phone come from the app itself. "Reset the code" starts the counting again.',
      knobs: ['count'],
      tryit: ['Add ten orders without a key, and write down the number of rows. Then do it with a key.', 'Scroll from the top to the bottom, once with each way of reading the position. Which number changes, and which does not?', 'Why do new rows appear in the counter while you scroll, although you do not add anything?'] }
  ],
  recap: [
    'A picture has 16 or 8 milliseconds. Measure what takes longer.',
    'Judge only release builds on real phones.',
    'Keys in lists and reading state late save the most work.',
    'Compose adds about 9 MB to an iPhone app, and nothing extra on Android.',
    'Kotlin functions have readable names in Apple\'s Instruments.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-less-work', title: 'The work that was done 5000 times',
      instructions: '<p>The screen asks for <code>rows(text)</code> after each letter. The function reads each price from a text, sorts everything and filters at the end. <code>work</code> counts how often a price is read.</p><ul><li>The result must stay exactly the same: sorted by price, and by name if the price is equal.</li><li>Every price is read <b>only once</b> in the life of a <code>MenuSearch</code>, no matter how many letters somebody types.</li><li>Small and capital letters do not matter in the search.</li></ul>',
      starter: fl`
// === commonMain/MenuSearch.kt ===
var work = 0

fun readPrice(text: String): Int {
    work++
    return text.removePrefix("€").replace(".", "").toInt()
}

data class Item(val name: String, val price: String)

class MenuSearch(private val items: List<Item>) {
    fun rows(text: String): List<String> =
        items.sortedWith(compareBy({ readPrice(it.price) }, { it.name }))
            .filter { it.name.contains(text, ignoreCase = true) }
            .map { "\${it.name} \${it.price}" }
}
// === commonMain/Main.kt ===
fun main() {
    val search = MenuSearch(List(500) { Item("Bread $it", "€\${it % 7 + 1}.50") })
    for (text in listOf("b", "br", "bre", "bread 1")) search.rows(text)
    println("Prices read: $work times")
}
`,
      solution: fl`
// === commonMain/MenuSearch.kt ===
var work = 0

fun readPrice(text: String): Int {
    work++
    return text.removePrefix("€").replace(".", "").toInt()
}

data class Item(val name: String, val price: String)

class MenuSearch(items: List<Item>) {
    private val sorted: List<Item> = items
        .map { it to readPrice(it.price) }
        .sortedWith(compareBy({ it.second }, { it.first.name }))
        .map { it.first }

    fun rows(text: String): List<String> =
        sorted.filter { it.name.contains(text, ignoreCase = true) }
            .map { "\${it.name} \${it.price}" }
}
// === commonMain/Main.kt ===
fun main() {
    val search = MenuSearch(List(500) { Item("Bread $it", "€\${it % 7 + 1}.50") })
    for (text in listOf("b", "br", "bre", "bread 1")) search.rows(text)
    println("Prices read: $work times")
}
`,
      tests: fl`
val some = listOf(Item("Rye", "€4.80"), Item("Bun", "€3.20"), Item("Tart", "€4.10"), Item("Bagel", "€3.20"))
test("sorted by price, then by name") { assertEquals(listOf("Bagel €3.20", "Bun €3.20", "Tart €4.10", "Rye €4.80"), MenuSearch(some).rows("")) }
test("small and capital letters") { assertEquals(listOf("Bagel €3.20", "Bun €3.20"), MenuSearch(some).rows("b")) }
test("nothing found") { assertEquals(emptyList<String>(), MenuSearch(some).rows("pizza")) }
test("every price is read once") { work = 0; val s = MenuSearch(List(100) { Item("B$it", "€1.00") }); repeat(20) { s.rows("$it") }; assertTrue(work <= 100, "100 prices were read $work times.") }
`,
      hint: 'Sort once, when the object is made. Turn each item into a pair with its number first, because a sort compares the same item many times.' },
    { kind: 'scenario', type: 'choice', id: 'kx-only-iphone-slow', title: 'Only the iPhone stutters',
      instructions: '<p>The shared list is smooth on Android, and stutters on a new iPhone Pro. Instruments shows no long function. All pictures are drawn in 5 milliseconds, but only 60 of them per second. What is it?</p>',
      options: [
        { text: 'CADisableMinimumFrameDurationOnPhone is missing in Info.plist', why: 'Without this line, the phone gives the app only 60 pictures per second, while the finger and the rest of the phone move with 120.' },
        { text: 'Kotlin is too slow for the iPhone', why: '5 milliseconds would be enough even for 120 pictures.' },
        { text: 'The list needs a key', why: 'Then single pictures would take too long. Here none does.' },
        { text: 'The iPhone has too little memory', why: 'You would see growing memory, and not exactly 60.' }
      ],
      answer: 0, hint: 'The number 60 is suspiciously round.' }
  ],
  quiz: [
    { q: 'A new order comes to the top of a list without keys. What happens?', options: ['All visible rows are composed again, since each has a new place', 'Only the new row is drawn', 'The app closes', 'The list is sorted'], answer: 0, explain: 'With a key, Compose recognises the moved rows.' },
    { q: 'What do you measure?', options: ['A release build on a real phone', 'A debug build in the simulator', 'The preview in the IDE', 'The time for building'], answer: 0, explain: 'Everything else can be many times slower.' },
    { q: 'About how much bigger does Compose make an iPhone app?', options: ['About 9 MB', 'About 200 MB', 'Nothing at all', 'About 1 GB'], answer: 0, explain: 'The drawing library Skia comes along. On Android it is already there.' },
    { q: 'What does derivedStateOf do for the title?', options: ['It runs again only when the answer changes, and not with each point of scrolling', 'It saves the title on the disk', 'It makes the text bigger', 'It switches off scrolling'], answer: 0, explain: 'Many small changes become one yes or no.' },
    { q: 'What does kfun:bakery.Bag#total mean in Instruments?', options: ['A Kotlin function of yours', 'An error', 'A virus', 'A picture'], answer: 0, explain: 'So you can find your own code in Apple\'s tool.' }
  ],
  project: { id: 'km-speed-project', title: 'Ten minutes with a slow screen', kind: 'decision',
    instructions: '<p>Choose the slowest screen that you know, in any app. Write a plan to find the cause.</p>',
    prompts: [{ label: 'What exactly is slow, and what number would be good?', rows: 3 }, { label: 'Which tool do you open first on each phone, and what do you look for?', rows: 4 }, { label: 'Three guesses, and how you would check each of them', rows: 5 }],
    checklist: ['There is a number before and a goal after.', 'Release build and a real phone.', 'Every guess has a way to be proved wrong.', 'Only one change at a time.'],
    model: '<p><b>Slow:</b> opening the order history takes 2.8 seconds on my old iPhone. Good would be under 1.</p><p><b>Tools:</b> Time Profiler in Instruments, from the tap until the list is there. On Android a system trace. I look for the longest bar on the main thread.</p><p><b>Guesses:</b> 1. The database is read on the main thread: then <code>kfun:…OrderDao</code> is in the main thread. 2. The pictures are too big: then it is fast with pictures switched off. 3. All 900 orders are turned into rows at once: then it is fast with 20 orders.</p>',
    hint: 'If you can\'t say how you would notice that a guess is wrong, it is not a guess yet.' }
});
