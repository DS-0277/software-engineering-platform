window.LESSONS.push({
  id: 'ktor',
  title: 'A Server with Ktor',
  summary: 'Routes as a type-safe builder, a coroutine for every request, and the client from the same family.',
  sections: [
    {
      heading: 'A server in twenty lines',
      html: `
        <p><b>Ktor</b> comes from JetBrains and is built from what you know: a builder with receivers for the routes, suspending functions for the handlers. Besides it there is <b>Spring Boot</b>, the large framework of the Java world, which supports Kotlin very well.</p>`,
      examples: [
        { noRun: true, code: kt`
@Serializable data class Tea(val id: Int, val name: String)

fun main() {
    embeddedServer(Netty, port = 8080) { module() }.start(wait = true)
}

fun Application.module() {
    install(ContentNegotiation) { json() }          // objects <-> JSON
    val teas = mutableListOf(Tea(1, "green"))

    routing {
        get("/teas") {
            call.respond(teas)
        }
        get("/teas/{id}") {
            val id = call.parameters["id"]?.toIntOrNull()
            val tea = teas.find { it.id == id }
            if (tea == null) call.respond(HttpStatusCode.NotFound)
            else call.respond(tea)
        }
        post("/teas") {
            val tea = call.receive<Tea>()
            teas += tea
            call.respond(HttpStatusCode.Created, tea)
        }
    }
}` }
      ]
    },
    {
      heading: 'Plugins: what every request goes through',
      html: `
        <p>A fresh Ktor server can do almost nothing. You <code>install</code> what you need:</p>
        <table class="tbl">
          <tr><td><code>ContentNegotiation</code></td><td>turns objects into JSON and back</td></tr>
          <tr><td><code>CallLogging</code></td><td>writes down each request</td></tr>
          <tr><td><code>StatusPages</code></td><td>turns exceptions into answers, in one place</td></tr>
          <tr><td><code>Authentication</code></td><td>who is asking? Routes inside <code>authenticate { }</code> are protected.</td></tr>
          <tr><td><code>CORS</code></td><td>which web pages may ask</td></tr>
        </table>`,
      examples: [
        { noRun: true, code: kt`
install(StatusPages) {
    exception<IllegalArgumentException> { call, cause ->
        call.respondText(cause.message ?: "bad request", status = HttpStatusCode.BadRequest)
    }
}` }
      ]
    },
    {
      heading: 'One coroutine per request',
      html: `
        <p>Every request runs in a coroutine of its own. While one waits for the database, its thread serves others. So a handler may simply call suspending functions, and use <code>coroutineScope</code> and <code>async</code> to ask two services at once. If the caller hangs up, the coroutine is cancelled.</p>
        <p>But attention: the list <code>teas</code> above is shared by <b>all</b> requests, on several threads. In a real server a database does this work, or a <code>Mutex</code> as in Chapter 10.</p>`,
      examples: [
        { caption: 'A server on paper, with three requests at the same time:', code: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun handle(path: String): String {
    delay(200)                              // the database
    return "200 OK $path"
}

fun main() = runBlocking {
    val time = measureTimeMillis {
        listOf("/teas", "/teas/1", "/cakes").map { async { handle(it) } }.awaitAll().forEach { println(it) }
    }
    println("$time ms for all three")
}` }
      ]
    },
    {
      heading: 'Test it without a network',
      html: `
        <p><code>testApplication</code> starts the application in memory and gives you a client. No port, no waiting.</p>`,
      examples: [
        { noRun: true, code: kt`
@Test fun \`unknown tea\`() = testApplication {
    application { module() }
    val answer = client.get("/teas/99")
    assertEquals(HttpStatusCode.NotFound, answer.status)
}` }
      ]
    },
    {
      heading: 'The client',
      html: `
        <p>Ktor also has a client. It works on all platforms, so an app for Android and iPhone can use the same code for its network calls. Create one client and keep it, since it holds the open connections.</p>`,
      examples: [
        { noRun: true, code: kt`
val client = HttpClient {
    install(ContentNegotiation) { json() }
    install(HttpTimeout) { requestTimeoutMillis = 5_000 }
}

suspend fun teas(): List<Tea> = client.get("https://example.com/teas").body()` }
      ],
      tip: 'On <b>start.ktor.io</b> you choose your plugins and get a finished project to download.'
    }
  ],
  exercises: [
    {
      id: 'ko-router',
      title: 'Build the router',
      instructions: `<p>Build the core of a small Ktor. <code>routing { }</code> returns a <code>Router</code> with <code>get</code> and <code>post</code>, and <code>handle(method, path)</code> gives an <code>Answer</code>.</p>
        <ul>
          <li>A piece in braces, such as <code>{id}</code>, matches any one piece of the path. The handler reads it with <code>call.parameters["id"]</code>.</li>
          <li>The first matching route wins.</li>
          <li>No route: 404. The path exists, but only for another method: 405.</li>
          <li>If a handler throws an <code>IllegalArgumentException</code>: 400 with its message. The body of 404 and 405 is empty.</li>
        </ul>`,
      starter: kt`
data class Answer(val status: Int, val body: String = "")
class Call(val parameters: Map<String, String>)

class Router {
    fun get(path: String, handler: (Call) -> Answer) {}
    fun post(path: String, handler: (Call) -> Answer) {}
    fun handle(method: String, path: String): Answer = Answer(404)
}

fun routing(build: Router.() -> Unit): Router = Router().apply(build)

fun main() {
    val router = routing {
        get("/teas/{id}") { call -> Answer(200, "tea \${call.parameters["id"]}") }
    }
    println(router.handle("GET", "/teas/7"))
}`,
      hint: 'match(pattern, path): Map<String, String>?: split both at "/", compare the sizes, zip, and for "{name}" put the value into the map. Then find all routes whose path matches, and among them one with the right method.',
      solution: kt`
data class Answer(val status: Int, val body: String = "")
class Call(val parameters: Map<String, String>)

class Router {
    private class Route(val method: String, val path: String, val handler: (Call) -> Answer)
    private val routes = mutableListOf<Route>()

    fun get(path: String, handler: (Call) -> Answer) { routes += Route("GET", path, handler) }
    fun post(path: String, handler: (Call) -> Answer) { routes += Route("POST", path, handler) }

    private fun match(pattern: String, path: String): Map<String, String>? {
        val want = pattern.split("/")
        val have = path.split("/")
        if (want.size != have.size) return null
        val found = mutableMapOf<String, String>()
        for ((w, h) in want zip have) {
            if (w.startsWith("{") && h.isNotEmpty()) found[w.trim('{', '}')] = h
            else if (w != h) return null
        }
        return found
    }

    fun handle(method: String, path: String): Answer {
        val fitting = routes.mapNotNull { route -> match(route.path, path)?.let { route to it } }
        if (fitting.isEmpty()) return Answer(404)
        val (route, parameters) = fitting.firstOrNull { it.first.method == method } ?: return Answer(405)
        return try {
            route.handler(Call(parameters))
        } catch (e: IllegalArgumentException) {
            Answer(400, e.message.orEmpty())
        }
    }
}

fun routing(build: Router.() -> Unit): Router = Router().apply(build)

fun main() {
    val router = routing {
        get("/teas/{id}") { call -> Answer(200, "tea \${call.parameters["id"]}") }
    }
    println(router.handle("GET", "/teas/7"))
}`,
      tests: kt`
val r = routing { get("/teas") { Answer(200, "all") }; get("/teas/new") { Answer(200, "form") }; get("/teas/{id}") { c -> val id = requireNotNull(c.parameters["id"]?.toIntOrNull()) { "id must be a number" }; Answer(200, "tea " + id) }; post("/teas") { Answer(201, "made") }; get("/shops/{shop}/teas/{id}") { c -> Answer(200, c.parameters.toString()) } }
test("fixed paths") { assertEquals(Answer(200, "all"), r.handle("GET", "/teas")); assertEquals(Answer(201, "made"), r.handle("POST", "/teas")) }
test("parameters") { assertEquals(Answer(200, "tea 7"), r.handle("GET", "/teas/7")); assertEquals(Answer(200, "{shop=a, id=3}"), r.handle("GET", "/shops/a/teas/3")) }
test("the first match wins") { assertEquals(Answer(200, "form"), r.handle("GET", "/teas/new")) }
test("404 and 405") { assertEquals(Answer(404), r.handle("GET", "/cakes")); assertEquals(Answer(404), r.handle("GET", "/teas/1/2")); assertEquals(Answer(405), r.handle("POST", "/teas/7")) }
test("400") { assertEquals(Answer(400, "id must be a number"), r.handle("GET", "/teas/green")) }`
    }
  ],
  quiz: [
    { q: 'What is <code>routing { get("/") { } }</code> in terms of the language?', options: ['New syntax', 'Functions with lambdas that have a receiver', 'Annotations', 'Reflection'], answer: 1, explain: 'The type-safe builder of Chapter 9.' },
    { q: 'A handler waits for the database. What does its thread do?', options: ['It waits too', 'It serves other requests', 'It ends', 'It polls'], answer: 1, explain: 'As long as the database call suspends and does not block.' },
    { q: 'Where do you turn exceptions into answers?', options: ['In each handler', 'In the plugin StatusPages', 'In main', 'In the client'], answer: 1, explain: 'One place for the whole application.' },
    { q: 'A <code>mutableListOf</code> is used by all requests. What is the problem?', options: ['None', 'Several threads change it at the same time', 'It is too small', 'It cannot be sent as JSON'], answer: 1, explain: 'Use a database, or protect it with a Mutex.' }
  ]
});
