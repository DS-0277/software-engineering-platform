window.LESSONS.push({
  id: 'packages',
  title: 'Swift Package Manager',
  summary: 'A manifest, targets and other people\'s code.',
  sections: [
    {
      heading: 'A package in one minute',
      html: `
        <p>Xcode opens the folder directly. No project file is needed.</p>`,
      examples: [
        { caption: 'In the terminal', noRun: true, lang: 'text', code: sw`
$ mkdir harbour && cd harbour
$ swift package init --type tool --name harbour
$ swift run
Building for debugging...
Build complete!
Hello, world!` },
        { caption: 'What you get', noRun: true, lang: 'text', code: sw`
harbour/
  Package.swift              the manifest
  Sources/harbour/           one folder for each target
  Tests/harbourTests/        the tests
  Package.resolved           which versions exactly (once there are dependencies)` }
      ]
    },
    {
      heading: 'Package.swift is Swift',
      html: `
        <p>The first line is not a normal comment: it says which version of the tools the manifest needs. With 6.0 or higher, the package uses the Swift 6 language mode.</p>`,
      examples: [
        { caption: 'Package.swift', noRun: true, code: sw`
// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "harbour",
    platforms: [.macOS(.v15), .iOS(.v18)],
    products: [
        .library(name: "HarbourKit", targets: ["HarbourKit"]),
    ],
    dependencies: [
        .package(url: "https://github.com/apple/swift-argument-parser", from: "1.8.0"),
    ],
    targets: [
        .target(name: "HarbourKit"),
        .executableTarget(name: "harbour", dependencies: [
            "HarbourKit",
            .product(name: "ArgumentParser", package: "swift-argument-parser"),
        ]),
        .testTarget(name: "HarbourKitTests", dependencies: ["HarbourKit"]),
    ]
)` }
      ]
    },
    {
      heading: 'Three words that are easily mixed up',
      html: `
        <ul><li><b>Target</b>: a folder with sources that becomes one module.</li><li><b>Product</b>: what others may use: a <code>library</code> or an <code>executable</code>.</li><li><b>Dependency</b>: another package. A target says which *products* of it it needs.</li></ul>`
    },
    {
      heading: 'Versions',
      html: `
        <p><code>from: "1.8.0"</code> means: at least 1.8.0, but below 2.0.0. By the rules of semantic versioning, only a new first number may break something.</p>
        <p><code>Package.resolved</code> writes down the versions that were chosen. Commit it for apps. <code>swift package update</code> looks for newer ones.</p>`,
      examples: [
        { code: sw`
struct Version: Comparable, CustomStringConvertible {
    let major: Int, minor: Int, patch: Int
    init?(_ text: String) {
        let p = text.split(separator: ".").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        (major, minor, patch) = (p[0], p[1], p[2])
    }
    var description: String { "\(major).\(minor).\(patch)" }
    static func < (a: Version, b: Version) -> Bool { (a.major, a.minor, a.patch) < (b.major, b.minor, b.patch) }
}
let from = Version("1.8.0")!
for text in ["1.7.9", "1.8.2", "1.10.0", "2.0.0"] {
    let v = Version(text)!
    print(v, v >= from && v.major == from.major ? "fits" : "does not fit")
}` }
      ]
    },
    {
      heading: 'Everyday commands',
      html: `
        <ul><li><code>swift build</code>, <code>swift run</code>, <code>swift test</code></li><li><code>swift build -c release</code>: with optimisation</li><li><code>swift package add-dependency &lt;url&gt; --from 1.0.0</code></li><li><code>swift package show-dependencies</code></li></ul>
        <p>You find packages at <b>swiftpackageindex.com</b>: with supported platforms, versions and documentation.</p>`,
      tip: 'Every dependency is also a duty: it wants updates and can break. For ten lines of code, write them yourself.'
    }
  ],
  exercises: [
    {
      id: 'pk-range',
      title: 'Which versions fit?',
      instructions: `<p>Write <code>isAllowed(_ v: [Int], from: [Int]) -&gt; Bool</code> for versions like <code>[1, 8, 2]</code>: at least <code>from</code>, and the same first number.</p>`,
      starter: sw`
func isAllowed(_ v: [Int], from: [Int]) -> Bool {
    false
}`,
      hint: 'Tuples can be compared: (v[0], v[1], v[2]) >= (from[0], from[1], from[2])',
      solution: sw`
func isAllowed(_ v: [Int], from: [Int]) -> Bool {
    v[0] == from[0] && (v[1], v[2]) >= (from[1], from[2])
}`,
      tests: sw`
test("fits") { expect(isAllowed([1, 8, 0], from: [1, 8, 0]), true); expect(isAllowed([1, 10, 0], from: [1, 8, 3]), true) }
test("does not fit") { expect(isAllowed([1, 8, 2], from: [1, 8, 3]), false); expect(isAllowed([2, 0, 0], from: [1, 8, 0]), false) }`
    },
    {
      id: 'pk-newest',
      title: 'The newest that fits',
      instructions: `<p>The package manager takes the <b>newest</b> version that fits. Write <code>choose(_ all: [[Int]], from: [Int]) -&gt; [Int]?</code>.</p>`,
      starter: sw`
func isAllowed(_ v: [Int], from: [Int]) -> Bool {
    v[0] == from[0] && (v[1], v[2]) >= (from[1], from[2])
}`,
      hint: 'filter, then max { ($0[1], $0[2]) < ($1[1], $1[2]) }',
      solution: sw`
func isAllowed(_ v: [Int], from: [Int]) -> Bool {
    v[0] == from[0] && (v[1], v[2]) >= (from[1], from[2])
}
func choose(_ all: [[Int]], from: [Int]) -> [Int]? {
    all.filter { isAllowed($0, from: from) }.max { ($0[1], $0[2]) < ($1[1], $1[2]) }
}`,
      tests: sw`
test("the newest") { expect(choose([[1, 8, 0], [1, 10, 1], [1, 9, 5], [2, 0, 0]], from: [1, 8, 0]), [1, 10, 1]) }
test("none") { expect(choose([[1, 0, 0]], from: [1, 1, 0]) == nil, "Nothing fits here.") }`
    }
  ],
  quiz: [
    { q: 'What is a target?', options: ['A device', 'A folder of sources that becomes one module', 'A version', 'A server'], answer: 1, explain: 'A package may have many targets.' },
    { q: 'Which versions does <code>from: "1.4.0"</code> allow?', options: ['Only 1.4.0', '1.4.0 and everything newer below 2.0.0', 'Everything', 'Up to 1.4.9'], answer: 1, explain: 'A new first number may break things.' },
    { q: 'What is <code>Package.resolved</code> for?', options: ['For settings', 'It records the exact versions that were chosen', 'For passwords', 'It is rubbish'], answer: 1, explain: 'So the whole team builds with the same code.' },
    { q: 'What does <code>// swift-tools-version: 6.2</code> do?', options: ['Nothing, it is a comment', 'It says which version of the tools and rules the manifest needs', 'It installs Swift', 'It starts tests'], answer: 1, explain: 'It must be the first line of the file.' }
  ],
  project: {
    id: 'pk-order',
    title: 'Project: what is built first?',
    instructions: `<p>Targets depend on each other. Write <code>struct Package</code> with <code>mutating add(_ target: String, needs: [String] = [])</code> and:</p>
      <ul><li><code>buildOrder() throws(PackageError) -&gt; [String]</code>: first what others need. Where several are possible, in the order in which they were added.</li><li>throws <code>unknown("X")</code> if somebody needs a target that does not exist, and <code>cycle(["A", "B", "A"])</code> for a circle, with the way around</li><li><code>affected(by target: String) -&gt; [String]</code>: everything that must be built again when this target changes (itself included), in build order; for a broken package <code>[]</code></li></ul>`,
    starter: sw`
enum PackageError: Error, Equatable {
    case unknown(String)
    case cycle([String])
}
struct Package {
}`,
    hint: 'A recursive visit(name, path): if it is done, go back. If the path contains it, throw the cycle from that point on. Otherwise visit everything it needs, then add it.',
    solution: sw`
enum PackageError: Error, Equatable {
    case unknown(String)
    case cycle([String])
}
struct Package {
    private var names: [String] = []
    private var needs: [String: [String]] = [:]
    init() {}

    mutating func add(_ target: String, needs list: [String] = []) {
        if needs[target] == nil { names.append(target) }
        needs[target] = list
    }
    func buildOrder() throws(PackageError) -> [String] {
        var done: [String] = []
        for name in names { try visit(name, path: [], done: &done) }
        return done
    }
    private func visit(_ name: String, path: [String], done: inout [String]) throws(PackageError) {
        if done.contains(name) { return }
        if let start = path.firstIndex(of: name) { throw .cycle(Array(path[start...]) + [name]) }
        guard let list = needs[name] else { throw .unknown(name) }
        for other in list { try visit(other, path: path + [name], done: &done) }
        done.append(name)
    }
    func affected(by target: String) -> [String] {
        guard let order = try? buildOrder() else { return [] }
        var hit: Set = [target]
        for name in order where !hit.isDisjoint(with: needs[name] ?? []) { hit.insert(name) }
        return order.filter { hit.contains($0) }
    }
}`,
    tests: sw`
func sample() -> Package { var p = Package(); p.add("app", needs: ["Kit", "Args"]); p.add("Kit", needs: ["Core"]); p.add("Args"); p.add("Core"); p.add("Tests", needs: ["Kit"]); return p }
func problem(_ p: Package) -> PackageError? { do { _ = try p.buildOrder(); return nil } catch { return error } }
test("the order") { expect(try sample().buildOrder(), ["Core", "Kit", "Args", "app", "Tests"]) }
test("problems") { var p = sample(); p.add("Core", needs: ["app"]); expect(problem(p), .cycle(["app", "Kit", "Core", "app"])); var q = sample(); q.add("x", needs: ["Lost"]); expect(problem(q), .unknown("Lost")); expect(q.affected(by: "Core"), []) }
test("affected") { expect(sample().affected(by: "Core"), ["Core", "Kit", "app", "Tests"]); expect(sample().affected(by: "Args"), ["Args", "app"]) }`
  }
});
