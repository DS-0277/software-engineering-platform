window.LESSONS.push({
  id: 'servers',
  title: 'Servers and Other Platforms',
  summary: 'Swift beyond the iPhone: web servers, Linux, Android, chips and web pages.',
  sections: [
    {
      heading: 'Swift on the server',
      html: `
        <p>A Swift program on a server is small, starts quickly and needs little memory, because there is no virtual machine and no garbage collector. Two frameworks are common:</p>
        <ul><li><b>Vapor</b>: the big one, with database, templates, sign-in and much more. Version 5, rebuilt around Swift concurrency, was still in beta at the end of 2026, so version 4 is the stable one.</li><li><b>Hummingbird</b> 2: small and modular. You add what you need.</li></ul>
        <p>Below both of them lies <b>SwiftNIO</b>, Apple's library for fast network connections. Apple itself runs services with it.</p>`,
      examples: [
        { caption: 'Hummingbird 2', noRun: true, code: sw`
import Hummingbird

let router = Router()
router.get("ferries/{name}") { request, context -> String in
    let name = try context.parameters.require("name")
    return "\(name) is at pier 4"
}
let app = Application(router: router, configuration: .init(address: .hostname("127.0.0.1", port: 8080)))
try await app.runService()` },
        { caption: 'Vapor 4, the same in its style', noRun: true, code: sw`
import Vapor

let app = try await Application.make()
app.get("ferries", ":name") { request async throws -> String in
    let name = try request.parameters.require("name")
    return "\(name) is at pier 4"
}
try await app.execute()` }
      ]
    },
    {
      heading: 'What a server does, in small',
      html: `
        <p>In the middle of every server stands a function: a request goes in, a response comes out. <b>Middleware</b> wraps this function and adds something: logging, sign-in, times.</p>`,
      examples: [
        { code: sw`
struct Request: Sendable { var method = "GET", path: String, token: String? = nil }
struct Response: Sendable { var status = 200, body = "" }
typealias Handler = @Sendable (Request) async throws -> Response

func signedIn(_ next: @escaping Handler) -> Handler {
    { request in request.token == "secret" ? try await next(request) : Response(status: 401) }
}
func logged(_ next: @escaping Handler) -> Handler {
    { request in
        let response = try await next(request)
        print(request.method, request.path, "->", response.status)
        return response
    }
}
let hello: Handler = { Response(body: "Hello from \($0.path)") }
let app = logged(signedIn(hello))
print(try await app(Request(path: "/", token: "secret")).body)
_ = try await app(Request(path: "/admin"))` }
      ]
    },
    {
      heading: 'One language, many places',
      html: `
        <ul><li><b>Linux and Windows</b>: official downloads from swift.org. <code>swift build</code> works the same everywhere.</li><li><b>Docker</b>: compile with the <code>swift</code> image, and ship with the small <code>swift:slim</code> image.</li><li><b>Static Linux SDK</b>: one file without dependencies that runs on every Linux: <code>swift build --swift-sdk x86_64-swift-linux-musl</code>.</li><li><b>Android</b>: since Swift 6.3 with an official SDK. Usually the shared logic is written in Swift and the screens in Kotlin.</li><li><b>WebAssembly</b>: Swift in the browser. <b>This page</b> runs your code exactly that way.</li><li><b>Embedded Swift</b>: a smaller mode of the language for tiny chips with a few kilobytes of memory. No <code>any</code>, for example, but the same syntax.</li></ul>`,
      examples: [
        { code: sw`
#if os(Linux)
let place = "a server, perhaps"
#elseif arch(wasm32)
let place = "WebAssembly, \(MemoryLayout<Int>.size * 8) bits"
#else
let place = "somewhere else"
#endif
print(place)` }
      ]
    },
    {
      heading: 'What to watch out for',
      html: `
        <p>Only Foundation and the standard library are everywhere. SwiftUI, UIKit and the like exist only on Apple's systems. Keep the logic in its own package without them, and it can move anywhere. <code>#if canImport(…)</code> helps at the borders.</p>`,
      tip: 'Servers are a large topic of their own: databases, safety, operation. This lesson only shows where Swift fits in.'
    }
  ],
  exercises: [
    {
      id: 'sv-middle',
      title: 'Count the requests',
      instructions: `<p>Write a middleware <code>counted(_ counter: Counter, _ next: @escaping Handler) -&gt; Handler</code> that counts every request, also those that throw.</p>`,
      starter: sw`
struct Request: Sendable { var path: String }
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (Request) async throws -> Response
actor Counter {
    private(set) var value = 0
    func add() { value += 1 }
}`,
      hint: 'Return a closure: { request in await counter.add(); return try await next(request) }',
      solution: sw`
struct Request: Sendable { var path: String }
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (Request) async throws -> Response
actor Counter {
    private(set) var value = 0
    func add() { value += 1 }
}
func counted(_ counter: Counter, _ next: @escaping Handler) -> Handler {
    { request in
        await counter.add()
        return try await next(request)
    }
}`,
      tests: sw`
struct Oops: Error {}
test("it counts") { let c = Counter(); let h = counted(c) { r in if r.path == "/x" { throw Oops() }; return Response(body: r.path) }; expect(try await h(Request(path: "/a")).body, "/a"); _ = try? await h(Request(path: "/x")); expect(await c.value, 2) }`
    },
    {
      id: 'sv-errors',
      title: 'No error gets out',
      instructions: `<p>If the inner handler throws, the user should get a neat answer: <code>NotFound</code> becomes status 404, every other error becomes 500. The text of the error must not be shown to the user.</p>`,
      starter: sw`
struct NotFound: Error {}
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (String) async throws -> Response

func safe(_ next: @escaping Handler) -> Handler {
    next
}`,
      hint: 'do { return try await next(path) } catch is NotFound { … } catch { … }',
      solution: sw`
struct NotFound: Error {}
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (String) async throws -> Response

func safe(_ next: @escaping Handler) -> Handler {
    { path in
        do { return try await next(path) }
        catch is NotFound { return Response(status: 404, body: "not found") }
        catch { return Response(status: 500, body: "something went wrong") }
    }
}`,
      tests: sw`
struct Db: Error { let password = "hunter2" }
let h = safe { p in if p == "/n" { throw NotFound() }; if p == "/d" { throw Db() }; return Response(body: "ok") }
test("three answers") { expect(try await h("/").status, 200); expect(try await h("/n").status, 404); let r = try await h("/d"); expect(r.status, 500); expect(!r.body.contains("hunter2"), "Never show inner details.") }`
    }
  ],
  quiz: [
    { q: 'Which of these is a web framework for Swift?', options: ['SwiftUI', 'Hummingbird', 'UIKit', 'Swift Testing'], answer: 1, explain: 'Vapor is the other well-known one.' },
    { q: 'What is middleware?', options: ['A cable', 'A function that wraps a handler and adds something to every request', 'A database', 'The middle of a file'], answer: 1, explain: 'For logging, sign-in, error answers and the like.' },
    { q: 'How does your code run in this page?', options: ['On a server', 'Compiled to WebAssembly, inside your browser', 'As JavaScript that was translated by hand', 'On an iPhone'], answer: 1, explain: 'The Swift compiler itself runs in the page too.' },
    { q: 'Which code can move to Linux without changes?', options: ['Everything', 'Code that uses only the language, Foundation and portable packages', 'SwiftUI views', 'None'], answer: 1, explain: 'So keep logic and screens apart.' }
  ],
  project: {
    id: 'sv-router',
    title: 'Project: a small router',
    instructions: `<p>Write the heart of a web framework:</p>
      <ul><li><code>struct Router</code> with <code>mutating on(_ method: String, _ path: String, _ handler: @escaping Handler)</code>. A path can contain parameters: <code>/ferries/:name</code></li><li><code>handle(_ method: String, _ path: String) async -&gt; Response</code>: finds the way and calls the handler with a <code>Request</code> that contains the <code>parameters</code></li><li>a fixed way goes before a parameter: <code>/ferries/new</code> before <code>/ferries/:name</code>, no matter which was added first</li><li>unknown path: 404. The path exists, but with another method: 405. The handler throws: 500.</li></ul>`,
    starter: sw`
struct Request: Sendable {
    let path: String
    let parameters: [String: String]
}
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (Request) async throws -> Response`,
    hint: 'Cut both paths at "/". A route fits when the number of parts is equal and each part is the same or starts with ":". Of those that fit, take the one with the fewest parameters.',
    solution: sw`
struct Request: Sendable {
    let path: String
    let parameters: [String: String]
}
struct Response: Sendable, Equatable { var status = 200, body = "" }
typealias Handler = @Sendable (Request) async throws -> Response

struct Router {
    private struct Route {
        let method: String, parts: [String], handler: Handler
        func match(_ path: [String]) -> [String: String]? {
            guard parts.count == path.count else { return nil }
            var found: [String: String] = [:]
            for (part, text) in zip(parts, path) {
                if part.hasPrefix(":") { found[String(part.dropFirst())] = text }
                else if part != text { return nil }
            }
            return found
        }
    }
    private var routes: [Route] = []
    init() {}

    private static func cut(_ path: String) -> [String] { path.split(separator: "/").map(String.init) }

    mutating func on(_ method: String, _ path: String, _ handler: @escaping Handler) {
        routes.append(Route(method: method, parts: Self.cut(path), handler: handler))
    }
    func handle(_ method: String, _ path: String) async -> Response {
        let parts = Self.cut(path)
        let fitting = routes.compactMap { route in route.match(parts).map { (route: route, parameters: $0) } }
        guard !fitting.isEmpty else { return Response(status: 404) }
        guard let best = fitting.filter({ $0.route.method == method }).min(by: { $0.parameters.count < $1.parameters.count }) else {
            return Response(status: 405)
        }
        do { return try await best.route.handler(Request(path: path, parameters: best.parameters)) }
        catch { return Response(status: 500) }
    }
}`,
    tests: sw`
struct Oops: Error {}
func sample() -> Router { var r = Router(); r.on("GET", "/ferries/:name") { Response(body: "ferry \($0.parameters["name"]!)") }; r.on("GET", "/ferries/new") { _ in Response(body: "form") }; r.on("POST", "/ferries") { _ in Response(status: 201) }; r.on("GET", "/broken") { _ in throw Oops() }; r.on("GET", "/piers/:a/boats/:b") { Response(body: "\($0.parameters["a"]!)-\($0.parameters["b"]!)") }; return r }
test("ways") { let r = sample(); expect(await r.handle("GET", "/ferries/heron").body, "ferry heron"); expect(await r.handle("GET", "/ferries/new").body, "form"); expect(await r.handle("GET", "/piers/4/boats/tern").body, "4-tern"); expect(await r.handle("POST", "/ferries").status, 201) }
test("mistakes") { let r = sample(); expect(await r.handle("GET", "/x").status, 404); expect(await r.handle("GET", "/ferries").status, 405); expect(await r.handle("GET", "/broken").status, 500); expect(await r.handle("GET", "/ferries/a/b").status, 404) }`
  }
});
