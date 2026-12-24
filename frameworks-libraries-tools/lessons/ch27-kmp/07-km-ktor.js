window.LESSONS.push({
  id: 'km-ktor',
  title: 'Data from the internet, once for both phones',
  summary: 'Ktor and kotlinx.serialization in shared code: the client and its engines, a request from start to result, answers that go wrong, waiting and trying again, and tests without a server.',
  sections: [
    { heading: 'The problem', html: fm`
Both apps load the same menu from the same server. One uses Retrofit, the other URLSession. One waits 10 seconds for an answer, the other 60. When the server sends a new field, one app ignores it and the other shows an empty page.

The network is where two apps drift apart fastest, and where sharing pays off at once. **You describe the request one time, and both phones carry it out in their own way.**

You know the basics from [[#androiddata|Chapter 23]] and [[#swiftuidata|Chapter 22]]. Here you see what is different in shared code.` },
    { heading: 'How it works', html: fm`
Two libraries do the work, both by JetBrains:

- **Ktor client** sends requests. You write one client in ‹commonMain›.
- **kotlinx.serialization** turns JSON into your classes. It is a part of the Kotlin compiler and needs no tricks while the app runs.

~~~
// commonMain
@Serializable
data class BunDto(val id: String, val name: String, val cents: Int)

val client = HttpClient {
    install(ContentNegotiation) {
        json(Json { ignoreUnknownKeys = true })
    }
    install(HttpTimeout) { requestTimeoutMillis = 10_000 }
    expectSuccess = true
    defaultRequest { url("https://api.bakery.example/") }
}

class MenuApi(private val client: HttpClient) {
    suspend fun menu(): List<BunDto> = client.get("menu").body()
}
~~~

- ‹ignoreUnknownKeys = true›: a new field on the server does not break old apps.
- ‹expectSuccess = true›: an answer such as 404 or 500 becomes an exception. Without this line, Ktor gives you the answer, and you have to look at the status yourself.
- The part "Dto" in the name says: this is how the **server** sees a bun. The rest of the app uses ‹Bun›.` },
    { heading: 'Under the hood', html: fm`
**Who really sends the request?** An **engine**, and each platform has its own:

<table><tr><th>Platform</th><th>Engine</th><th>What it uses</th></tr><tr><td>Android</td><td>‹ktor-client-okhttp›</td><td>OkHttp, the usual library there</td></tr><tr><td>iPhone</td><td>‹ktor-client-darwin›</td><td>Apple's URLSession</td></tr><tr><td>Desktop</td><td>‹ktor-client-java› or ‹cio›</td><td>Java's own client</td></tr><tr><td>Browser</td><td>‹ktor-client-js›</td><td>‹fetch›</td></tr></table>

You add the engine to the source set of its platform and write ‹HttpClient { … }› in the common code. Ktor finds the engine by itself. So the app still behaves like a good citizen: on the iPhone, the system's rules for connections, VPN and certificates apply.

**What can go wrong?** Four different things, and a good app treats them differently:

1. No connection: ‹IOException› from ‹kotlinx.io›. Say it, and offer to try again.
2. No answer in time: ‹HttpRequestTimeoutException›. Trying again often helps.
3. The server says no: ‹ClientRequestException› for 4xx, ‹ServerResponseException› for 5xx. Trying again helps only with 5xx.
4. The answer looks different: ‹SerializationException›. Trying again never helps. Somebody must change code.

**Cancelled is not failed.** If somebody leaves the screen, the coroutine ends with a ‹CancellationException›. Never treat it as an error. Let it pass, as the [[kt:cancellation|Kotlin course]] explains.` },
    { heading: 'Worked example', html: fm`
**The repository** stands between the server and the rest of the app. It turns the server's classes into yours, and exceptions into a result.

There is no internet in this page's Kotlin. That is a good occasion to see the most useful trick of this lesson: the repository gets an **interface**, and we pass it a server that does what we want. ‹delay› waits on a virtual clock, so 2 seconds pass at once.` },
    { heading: 'In real tools', html: fm`
**The Gradle part:**

~~~
commonMain.dependencies {
    implementation("io.ktor:ktor-client-core:3.6.3")
    implementation("io.ktor:ktor-client-content-negotiation:3.6.3")
    implementation("io.ktor:ktor-serialization-kotlinx-json:3.6.3")
}
androidMain.dependencies { implementation("io.ktor:ktor-client-okhttp:3.6.3") }
iosMain.dependencies { implementation("io.ktor:ktor-client-darwin:3.6.3") }
~~~

And ‹kotlin("plugin.serialization")› in the plugins. If you forget it, you read: "Serializer for class 'BunDto' is not found".

- **Android needs the permission** ‹INTERNET› in its manifest. The iPhone needs none, but it refuses addresses with ‹http://›.
- **Tests:** ‹MockEngine› answers in place of a server. So you test your real client, with its JSON and its status codes.
- **Trying again** is built in: ‹install(HttpRequestRetry) { retryOnServerErrors(maxRetries = 2); exponentialDelay() }›.
- **Logs:** ‹install(Logging)› shows each request. Hide the login with ‹sanitizeHeader›.` },
    { heading: 'Common mistakes', html: fm`
- **A new ‹HttpClient› for each request.** It keeps connections open. Make one for the whole app.
- **‹catch (e: Exception)› around everything.** It also catches "cancelled", and shows an error to somebody who only went back.
- **The server's class on the screen.** Then one renamed field on the server changes every screen.
- **A secret key in shared code.** It is in both apps, and people can take it out of either. Keep secrets on the server.` },
    { heading: 'Best practices', html: fm`
- One client, one small class for each part of the server, one repository for each topic.
- Change ‹Dto› into your own model at the door.
- Decide the waiting time and the number of new tries once, in shared code.
- Return a result with names for the cases, so that both apps show the right message.` }
  ],
  shared: [
    { id: 'menu-repository', title: 'Live: a repository with a pretend server', after: 'Worked example',
      brief: 'Four servers: a good one, one without connection, a slow one and a broken one. Run it and read the four results.',
      code: fl`
// === commonMain/MenuRepository.kt ===
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.withTimeoutOrNull

data class BunDto(val id: String, val name: String, val cents: Int) // as the server says it
data class Bun(val name: String, val price: String)                 // as our app needs it

class NoConnection : Exception()

interface MenuApi {
    suspend fun menu(): List<BunDto>
}

sealed interface MenuResult {
    data class Ready(val buns: List<Bun>) : MenuResult
    data object Offline : MenuResult
    data object TooSlow : MenuResult
    data class Broken(val reason: String) : MenuResult
}

class MenuRepository(private val api: MenuApi) {
    suspend fun load(): MenuResult = try {
        val answer = withTimeoutOrNull(5_000) { api.menu() }
        if (answer == null) MenuResult.TooSlow
        else MenuResult.Ready(answer.map { Bun(it.name, "€\${it.cents / 100.0}") })
    } catch (e: CancellationException) {
        throw e // somebody left the screen: not an error
    } catch (e: NoConnection) {
        MenuResult.Offline
    } catch (e: Exception) {
        MenuResult.Broken(e.message ?: "unknown")
    }
}
// === commonMain/Main.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

class PretendApi(private val answer: suspend () -> List<BunDto>) : MenuApi {
    override suspend fun menu() = answer()
}

fun main(): Unit = runBlocking {
    val good = PretendApi { delay(300); listOf(BunDto("1", "Rye bread", 480)) }
    val offline = PretendApi { throw NoConnection() }
    val slow = PretendApi { delay(20_000); emptyList() }
    val broken = PretendApi { error("Field 'cents' is missing") }

    listOf(good, offline, slow, broken).forEach { api ->
        println(MenuRepository(api).load())
    }
}
`,
      tryit: ['Give the slow server 4 seconds. It is just in time.', 'Take out the catch for <code>NoConnection</code>. Where does this case end up now, and is the message good?', 'The price is a Double here, and shows €4.8. Repair it with cents and padStart.'] }
  ],
  recap: [
    'One Ktor client in commonMain, with an engine for each platform.',
    'kotlinx.serialization turns JSON into classes, checked while building.',
    'The Dto is the server\'s view. Your app has its own model.',
    'No connection, too slow, refused, and unreadable are four different cases.',
    'Behind an interface or with MockEngine, everything can be tested without a server.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-map-dto', title: 'At the door of the app',
      instructions: '<p>The server sends more than you need, and some of it is odd. Write <code>toBuns(answer)</code>, which turns the list of <code>BunDto</code> into your <code>Bun</code>s:</p><ul><li>Leave out everything that is not <code>available</code>, and everything with a price of 0 or less.</li><li>Trim spaces around the name.</li><li><code>tags</code> is one text such as <code>"vegan, new"</code> or <code>null</code>. <code>vegan</code> is true if one of the tags is "vegan", in capital letters or not.</li><li>Sort by name.</li></ul>',
      starter: fl`
// === commonMain/Menu.kt ===
data class BunDto(val name: String, val cents: Int, val available: Boolean, val tags: String?)
data class Bun(val name: String, val cents: Int, val vegan: Boolean)

fun toBuns(answer: List<BunDto>): List<Bun> {
    return emptyList()
}

fun main() {
    toBuns(listOf(
        BunDto(" Rye bread", 480, true, "Vegan, new"),
        BunDto("Butter croissant", 290, true, null),
        BunDto("Test bun", 0, true, null),
    )).forEach { println(it) }
}
`,
      solution: fl`
// === commonMain/Menu.kt ===
data class BunDto(val name: String, val cents: Int, val available: Boolean, val tags: String?)
data class Bun(val name: String, val cents: Int, val vegan: Boolean)

fun toBuns(answer: List<BunDto>): List<Bun> =
    answer
        .filter { it.available && it.cents > 0 }
        .map { dto ->
            val tags = dto.tags.orEmpty().split(",").map { it.trim().lowercase() }
            Bun(dto.name.trim(), dto.cents, "vegan" in tags)
        }
        .sortedBy { it.name }

fun main() {
    toBuns(listOf(
        BunDto(" Rye bread", 480, true, "Vegan, new"),
        BunDto("Butter croissant", 290, true, null),
        BunDto("Test bun", 0, true, null),
    )).forEach { println(it) }
}
`,
      tests: fl`
test("names are trimmed") { assertEquals("Rye bread", toBuns(listOf(BunDto("  Rye bread ", 480, true, null))).first().name) }
test("sold out and free things are left out") { assertEquals(listOf("C"), toBuns(listOf(BunDto("A", 100, false, null), BunDto("B", 0, true, null), BunDto("C", 100, true, null))).map { it.name }) }
test("vegan in any writing") { assertEquals(listOf(true, true, false), toBuns(listOf(BunDto("A", 1, true, "new,VEGAN"), BunDto("B", 1, true, "vegan"), BunDto("C", 1, true, null))).map { it.vegan }) }
test("not vegan is not vegan") { assertFalse(toBuns(listOf(BunDto("A", 1, true, "not vegan"))).first().vegan, "Compare whole tags, not parts of the text.") }
test("sorted by name") { assertEquals(listOf("A", "B", "C"), toBuns(listOf(BunDto("C", 1, true, null), BunDto(" A", 1, true, null), BunDto("B", 1, true, null))).map { it.name }) }
`,
      hint: 'filter, map and sortedBy, one after the other. For the tags: split at the comma, then trim and lowercase each one.' },
    { kind: 'kmp', id: 'kx-retry', title: 'Try again, but not forever',
      instructions: '<p>Write <code>withRetry(times, block)</code>. It runs <code>block</code> and gives back its result.</p><ul><li>If it throws <code>ServerBusy</code>, wait and try again: first 500 ms, then 1000, then 2000, each time twice as long.</li><li>After <code>times</code> tries in total, the last <code>ServerBusy</code> goes out to the caller.</li><li>Every other exception goes out at once.</li></ul>',
      starter: fl`
// === commonMain/Retry.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

class ServerBusy : Exception("busy")

suspend fun <T> withRetry(times: Int, block: suspend () -> T): T {
    return block()
}

fun main(): Unit = runBlocking {
    var tries = 0
    val menu = withRetry(times = 4) {
        tries++
        println("Try $tries")
        if (tries < 3) throw ServerBusy()
        "Rye bread, pretzels"
    }
    println(menu)
}
`,
      solution: fl`
// === commonMain/Retry.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

class ServerBusy : Exception("busy")

suspend fun <T> withRetry(times: Int, block: suspend () -> T): T {
    var wait = 500L
    repeat(times - 1) {
        try {
            return block()
        } catch (e: ServerBusy) {
            delay(wait)
            wait *= 2
        }
    }
    return block() // the last try: whatever it throws goes out
}

fun main(): Unit = runBlocking {
    var tries = 0
    val menu = withRetry(times = 4) {
        tries++
        println("Try $tries")
        if (tries < 3) throw ServerBusy()
        "Rye bread, pretzels"
    }
    println(menu)
}
`,
      tests: fl`
test("a good answer comes at once") { runTest { var n = 0; assertEquals("ok", withRetry(3) { n++; "ok" }); assertEquals(1, n); assertEquals(0L, currentTime) } }
test("two busy answers: 1500 ms of waiting") { runTest { var n = 0; assertEquals(3, withRetry(4) { if (++n < 3) throw ServerBusy(); n }); assertEquals(1500L, currentTime, "Wait 500 ms, then 1000 ms.") } }
test("it gives up after the number of tries") { var n = 0; runTest { try { withRetry<Int>(3) { n++; throw ServerBusy() } } catch (e: ServerBusy) { n += 100 } }; assertEquals(103, n, "Three tries, then the exception goes out.") }
test("other mistakes are not repeated") { var n = 0; runTest { try { withRetry<Int>(3) { n++; error("broken JSON") } } catch (e: IllegalStateException) { } }; assertEquals(1, n) }
`,
      hint: 'repeat(times - 1) with try and catch inside. If it works, return from there. After the loop comes one last call without a net.' }
  ],
  quiz: [
    { q: 'What is an engine in Ktor?', options: ['The part that sends the request on one platform', 'A server', 'A JSON format', 'A test tool'], answer: 0, explain: 'OkHttp on Android, URLSession on the iPhone. The code above it is shared.' },
    { q: 'What does ignoreUnknownKeys = true protect you from?', options: ['A new field from the server breaking old apps', 'Wrong passwords', 'Slow answers', 'Missing fields'], answer: 0, explain: 'Fields that the class does not know are skipped. A missing field is still an error, unless it has a default value.' },
    { q: 'Which mistake is worth another try?', options: ['The server answers 503', 'The answer is not valid JSON', 'The server answers 404', 'The user left the screen'], answer: 0, explain: '5xx can be over in a second. The others will be the same next time.' },
    { q: 'Why is there a BunDto next to Bun?', options: ['The server can change its names without changing the whole app', 'Kotlin demands it', 'It makes requests faster', 'The iPhone can\'t read Bun'], answer: 0, explain: 'The translation happens once, at the door.' },
    { q: 'What do you do with a CancellationException?', options: ['Throw it on', 'Show an error message', 'Try again', 'Close the app'], answer: 0, explain: 'It only means that nobody waits for the answer any more.' }
  ],
  project: { id: 'km-ktor-project', title: 'One request, all its endings', kind: 'decision',
    instructions: '<p>Choose one request of an app that you use, such as the weather for today. Write down every way it can end, and what the person sees.</p>',
    prompts: [{ label: 'The Dto and your own model, side by side', rows: 6 }, { label: 'A table: what happened, try again or not, message on the screen', rows: 6 }, { label: 'How long does the app wait, and why?', rows: 2 }],
    checklist: ['There are at least four endings.', 'Leaving the screen shows no error.', 'Each message tells people what they can do.', 'Trying again has a limit.'],
    model: '<p><b>Dto:</b> <code>WeatherDto(temp_c: Double, code: Int)</code>. <b>Model:</b> <code>Weather(degrees: Int, sky: Sky)</code> with an enum class Sky. <b>Endings:</b> Good: show it. No connection: no new try, show yesterday\'s data with "You are offline". Too slow: one more try, then "This takes unusually long. Try again?". 503: two more tries with a pause, then the same message. Unknown code: show the degrees, and a neutral picture. JSON broken: "Something is wrong on our side", and a report to us. <b>Waiting:</b> 10 seconds. After that people think the app is broken.</p>',
    hint: 'Turn on flight mode in an app and look what it shows.' }
});
