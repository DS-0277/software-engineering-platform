window.LESSONS.push({
  id: 'command-line',
  title: 'Command-Line Tools',
  summary: 'Arguments, input, exit codes and starting other programs.',
  sections: [
    {
      heading: 'What comes in, what goes out',
      html: `
        <p>A tool in the terminal gets <b>arguments</b>, reads <b>standard input</b>, writes results to <b>standard output</b> and errors to <b>standard error</b>. At the end it gives a number: 0 for success, everything else for failure.</p>
        <p>In this page, the line <code>// ARGS:</code> stands for what you would type behind the name of the program.</p>`,
      examples: [
        { inputs: ["Bergen"], code: sw`
import Foundation
// ARGS: --count 2

let arguments = CommandLine.arguments.dropFirst()        // the first one is the program's own name
print("arguments:", Array(arguments))

let line = readLine() ?? ""
print("you typed:", line)

if line.isEmpty {
    FileHandle.standardError.write(Data("Please type a port\n".utf8))
    exit(1)
}` }
      ]
    },
    {
      heading: 'ArgumentParser does the boring part',
      html: `
        <p>Nobody wants to take <code>--count 2</code> apart by hand. Apple's package does it: you describe your tool as a struct, and help, checks and error messages come for free.</p>
        <p><code>AsyncParsableCommand</code> has a <code>run() async</code>. With <code>subcommands:</code> you build tools such as <code>git add</code>.</p>`,
      examples: [
        { caption: 'With the package swift-argument-parser', noRun: true, code: sw`
import ArgumentParser

@main
struct Repeat: ParsableCommand {
    static let configuration = CommandConfiguration(abstract: "Says something several times.")

    @Option(name: .shortAndLong, help: "How many times?")
    var count = 2

    @Flag(help: "Number the lines.")
    var numbered = false

    @Argument(help: "What to say.")
    var phrase: String

    func validate() throws {
        guard count > 0 else { throw ValidationError("count must be at least 1.") }
    }
    mutating func run() throws {
        for i in 1...count { print(numbered ? "\(i): \(phrase)" : phrase) }
    }
}` },
        { caption: 'In the terminal', noRun: true, lang: 'text', code: sw`
$ repeat Ahoy --count 3 --numbered
1: Ahoy
2: Ahoy
3: Ahoy
$ repeat --help
OVERVIEW: Says something several times.

USAGE: repeat [--count <count>] [--numbered] <phrase>` }
      ]
    },
    {
      heading: 'The pieces are property wrappers',
      html: `
        <p>You can rebuild the idea in a few lines, and then it is no longer magic.</p>`,
      examples: [
        { code: sw`
// ARGS: Ahoy --count 3 --loud
struct Options {
    var count = 1, loud = false, words: [String] = []
    init(_ arguments: [String]) throws {
        var rest = arguments[...]
        while let next = rest.popFirst() {
            switch next {
            case "--loud": loud = true
            case "--count":
                guard let text = rest.popFirst(), let n = Int(text) else { throw Wrong(text: "--count needs a number") }
                count = n
            case _ where next.hasPrefix("--"): throw Wrong(text: "unknown option \(next)")
            default: words.append(next)
            }
        }
    }
    struct Wrong: Error { let text: String }
}
let o = try Options(Array(CommandLine.arguments.dropFirst()))
for _ in 0..<o.count { print(o.loud ? o.words.joined(separator: " ").uppercased() : o.words.joined(separator: " ")) }` }
      ]
    },
    {
      heading: 'Starting other programs',
      html: `
        <p>The package <code>swift-subprocess</code> starts another program and gives you its output. It works with <code>async</code>, and it works the same on macOS, Linux and Windows.</p>
        <p>Pass arguments as a list, never glued into one text for a shell. Otherwise a file name such as <code>x; rm -rf ~</code> becomes a command.</p>`,
      examples: [
        { caption: 'With the package swift-subprocess 1.0', noRun: true, code: sw`
import Subprocess

let result = try await run(.name("git"), arguments: ["status", "--short"], output: .string(limit: 65_536))
if result.terminationStatus.isSuccess {
    print(result.standardOutput ?? "")
}` }
      ]
    },
    {
      heading: 'Scripts',
      html: `
        <p>A single file is enough: <code>swift hello.swift</code> compiles and starts it. With <code>#!/usr/bin/env swift</code> in the first line, it can be started directly.</p>`,
      tip: 'Results to standard output, everything else to standard error. Then <code>tool &gt; result.txt</code> stores only the result.'
    }
  ],
  exercises: [
    {
      id: 'cl-sum',
      title: 'Add up',
      instructions: `<p>The program gets numbers as arguments. Print the sum. If one is not a number, print <code>not a number: x</code> and nothing else.</p>`,
      starter: sw`
// ARGS: 12 30 8`,
      hint: 'for text in CommandLine.arguments.dropFirst() { … }. A Bool or an optional remembers a wrong one.',
      solution: sw`
// ARGS: 12 30 8
func result(_ texts: [String]) -> String {
    var sum = 0
    for text in texts {
        guard let n = Int(text) else { return "not a number: \(text)" }
        sum += n
    }
    return "\(sum)"
}
print(result(Array(CommandLine.arguments.dropFirst())))`,
      tests: sw`
test("the sum") { expect(output, "50") }
test("from the arguments") { uses("CommandLine", "Use CommandLine.arguments."); uses(#"not a number"#, "Say what is wrong.") }`
    },
    {
      id: 'cl-lines',
      title: 'Read until the end',
      instructions: `<p><code>readLine()</code> gives <code>nil</code> when the input ends. Read all lines and print how many there are and the longest one, for example <code>3 lines, longest: Kittiwake</code>.</p>`,
      inputs: ["Tern","Kittiwake","Heron"],
      starter: sw`
`,
      hint: 'while let line = readLine() { lines.append(line) }',
      solution: sw`
var lines: [String] = []
while let line = readLine() { lines.append(line) }
let longest = lines.max { $0.count < $1.count } ?? ""
print("\(lines.count) lines, longest: \(longest)")`,
      tests: sw`
test("the output") { expect(output, "3 lines, longest: Kittiwake") }
test("until the end") { uses(#"while\s+let"#, "Read with while let, so that any number of lines works.") }`
    }
  ],
  quiz: [
    { q: 'What is the first element of <code>CommandLine.arguments</code>?', options: ['The first word you typed behind the name', 'The name or path of the program itself', 'The user', 'Always empty'], answer: 1, explain: 'So most tools begin with <code>dropFirst()</code>.' },
    { q: 'Where do error messages belong?', options: ['Into standard output', 'Into standard error', 'Into a file', 'Nowhere'], answer: 1, explain: 'Then they do not get mixed up with the result.' },
    { q: 'What does exit code 0 mean?', options: ['Failure', 'Success', 'Nothing was done', 'It is still running'], answer: 1, explain: 'Scripts use it to decide whether to go on.' },
    { q: 'What do you get from ArgumentParser without writing it yourself?', options: ['A window', 'Help, checking of the input and error messages', 'Tests', 'An update server'], answer: 1, explain: 'You only describe the options.' }
  ],
  project: {
    id: 'cl-parser',
    title: 'Project: a small ArgumentParser',
    instructions: `<p>Write a <code>struct Command</code> that describes a tool, and a parser for it:</p>
      <ul><li><code>Command(name: String, options: [String: String], flags: Set&lt;String&gt;, argument: String?)</code>. <code>options</code> holds the default values: <code>["count": "2"]</code>.</li><li><code>parse(_ arguments: [String]) throws(UsageError) -&gt; Parsed</code>, with <code>Parsed(options: [String: String], flags: Set&lt;String&gt;, argument: String?)</code></li><li>accepted: <code>--count 3</code>, <code>--count=3</code> and <code>--loud</code>. After <code>--</code>, everything is an argument, even <code>--x</code>.</li><li><code>UsageError</code>: <code>unknownOption("x")</code>, <code>missingValue("count")</code>, <code>missingArgument("phrase")</code>, <code>tooMany("extra")</code></li><li><code>usage</code>: <code>USAGE: say [--count &lt;count&gt;] [--loud] &lt;phrase&gt;</code> (options, then flags, both sorted by name)</li></ul>`,
    starter: sw`
enum UsageError: Error, Equatable {
    case unknownOption(String), missingValue(String), missingArgument(String), tooMany(String)
}
struct Parsed: Equatable {
    var options: [String: String]
    var flags: Set<String>
    var argument: String?
}`,
    hint: 'Split at the first "=": name.split(separator: "=", maxSplits: 1). A value that is missing at the end, or that begins with --, is missingValue.',
    solution: sw`
enum UsageError: Error, Equatable {
    case unknownOption(String), missingValue(String), missingArgument(String), tooMany(String)
}
struct Parsed: Equatable {
    var options: [String: String]
    var flags: Set<String>
    var argument: String?
}
struct Command {
    let name: String
    let options: [String: String]
    let flags: Set<String>
    let argument: String?

    func parse(_ arguments: [String]) throws(UsageError) -> Parsed {
        var parsed = Parsed(options: options, flags: [], argument: nil)
        var rest = arguments[...]
        var onlyArguments = false
        while let next = rest.popFirst() {
            if next == "--", !onlyArguments { onlyArguments = true; continue }
            guard next.hasPrefix("--"), !onlyArguments else {
                guard argument != nil, parsed.argument == nil else { throw .tooMany(next) }
                parsed.argument = next
                continue
            }
            let parts = next.dropFirst(2).split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false).map(String.init)
            let key = parts[0]
            if flags.contains(key), parts.count == 1 {
                parsed.flags.insert(key)
            } else if options[key] != nil {
                if parts.count == 2 { parsed.options[key] = parts[1]; continue }
                guard let value = rest.first, !value.hasPrefix("--") else { throw .missingValue(key) }
                rest.removeFirst()
                parsed.options[key] = value
            } else {
                throw .unknownOption(key)
            }
        }
        if let argument, parsed.argument == nil { throw .missingArgument(argument) }
        return parsed
    }
    var usage: String {
        let all = options.keys.sorted().map { "[--\($0) <\($0)>]" } + flags.sorted().map { "[--\($0)]" } + (argument.map { ["<\($0)>"] } ?? [])
        return (["USAGE:", name] + all).joined(separator: " ")
    }
}`,
    tests: sw`
let say = Command(name: "say", options: ["count": "2"], flags: ["loud", "big"], argument: "phrase")
func wrong(_ a: [String]) -> UsageError? { do { _ = try say.parse(a); return nil } catch { return error } }
test("good calls") { expect(try say.parse(["Ahoy"]), Parsed(options: ["count": "2"], flags: [], argument: "Ahoy")); expect(try say.parse(["--count", "3", "Ahoy", "--loud"]), Parsed(options: ["count": "3"], flags: ["loud"], argument: "Ahoy")); expect(try say.parse(["--count=5", "x"]).options["count"], "5"); expect(try say.parse(["--", "--x"]).argument, "--x") }
test("bad calls") { expect(wrong([]), .missingArgument("phrase")); expect(wrong(["a", "b"]), .tooMany("b")); expect(wrong(["--fast", "a"]), .unknownOption("fast")); expect(wrong(["a", "--count"]), .missingValue("count")); expect(wrong(["--count", "--loud", "a"]), .missingValue("count")) }
test("help") { expect(say.usage, "USAGE: say [--count <count>] [--big] [--loud] <phrase>") }`
  }
});
