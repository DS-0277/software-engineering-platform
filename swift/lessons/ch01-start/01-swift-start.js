window.LESSONS.push({
  id: 'swift-start',
  title: 'What Swift Is and Where It Runs',
  summary: 'A language made at Apple, now open to everyone, that is quick to write and strict about mistakes.',
  sections: [
    {
      heading: 'Hello, Swift',
      html: `
        <p>Swift appeared in 2014 as Apple's new language for iPhone and Mac apps, and became open source a year later. Today it also runs servers, command-line tools and small chips.</p>
        <p>This is a whole program. Press <b>Run</b>: the real Swift compiler starts in this page, with no internet needed after the first load.</p>
        <p>The first run takes a few seconds while the compiler loads. After that, every run is quick.</p>`,
      examples: [
        { code: sw`
print("Hello, harbour!")` }
      ]
    },
    {
      heading: 'What makes it Swift',
      html: `
        <p>Four ideas come back in every chapter:</p>
        <ul><li><b>Mistakes are found early.</b> The compiler checks every type before anything runs.</li><li><b>Missing values are visible.</b> A value that may be absent has its own type (Chapter 3).</li><li><b>Values are copied, not shared,</b> unless you ask for sharing (Chapter 4).</li><li><b>Many things at once, safely.</b> The compiler finds data races for you (Chapter 12).</li></ul>
        <p>Here is a taste. You do not have to understand it all yet.</p>`,
      examples: [
        { code: sw`
struct Boat {
    let name: String
    var seats: Int
}

let fleet = [Boat(name: "Heron", seats: 4), Boat(name: "Tern", seats: 2)]

for boat in fleet where boat.seats > 3 {
    print("\(boat.name) can take a family")
}` }
      ]
    },
    {
      heading: 'One language, many targets',
      html: `
        <p>The same language is compiled for very different places. What changes is the set of libraries around it.</p>
        <ul><li><b>Apple devices:</b> iPhone, iPad, Mac, Watch, TV and Vision Pro, with SwiftUI and Apple's other frameworks.</li><li><b>Servers and tools:</b> Linux, macOS and Windows.</li><li><b>Android, the web and small chips:</b> through official kits that are younger than the rest.</li></ul>
        <p>This course teaches the language itself. The screens of an iPhone app are taught in the <a href="../frameworks-libraries-tools/index.html#/lesson/sw-frameworks">SwiftUI and Xcode chapter</a> of the Frameworks course.</p>`
    },
    {
      heading: 'Which Swift is this?',
      html: `
        <p>The current version is Swift 6.4, from September 2026. The compiler in this page is Swift 6.3.3, which understands nearly everything in this course. What is new in 6.4 is marked, and shown with its expected output.</p>`,
      examples: [
        { code: sw`
#if swift(>=6.0)
print("Swift 6 rules are on")
#else
print("an older compiler")
#endif` }
      ],
      tip: 'On your own Mac, <code>swift --version</code> in the Terminal shows which Swift you have.'
    }
  ],
  exercises: [
    {
      id: 'ss-hello',
      title: 'Your first line',
      instructions: `<p>Change the program so that it prints exactly <code>Hello, Swift!</code></p>`,
      starter: sw`
print("Hello, harbour!")`,
      hint: 'Only the text between the quotes has to change.',
      solution: sw`
print("Hello, Swift!")`,
      tests: sw`
test("the text") { expect(output, "Hello, Swift!") }`
    },
    {
      id: 'ss-three',
      title: 'Three lines',
      instructions: `<p>Print three lines: <code>Heron</code>, then <code>Tern</code>, then <code>Osprey</code>.</p>`,
      starter: sw`
print("Heron")`,
      hint: 'One print for each line.',
      solution: sw`
print("Heron")
print("Tern")
print("Osprey")`,
      tests: sw`
test("three lines") { expect(outputLines, ["Heron", "Tern", "Osprey"]) }`
    }
  ],
  quiz: [
    { q: 'When does the Swift compiler check your types?', options: ['While the program runs', 'Before the program runs', 'Only when you ask for it', 'Only in Xcode'], answer: 1, explain: 'A program with a type mistake does not even start. That is a feature.' },
    { q: 'Where can Swift run?', options: ['Only on Apple devices', 'Only on a Mac', 'On Apple devices, and also on Linux, Windows, Android and more', 'Only in a browser'], answer: 2, explain: 'The language is open source. Only Apple\'s frameworks, such as SwiftUI, stay on Apple devices.' },
    { q: 'What does this course teach?', options: ['How to build iPhone screens', 'The Swift language itself', 'How to use Xcode', 'Objective-C'], answer: 1, explain: 'Screens and Xcode have their own chapter in the Frameworks course.' },
    { q: 'Which kind of program is <code>print("Hi")</code> on its own?', options: ['A complete program', 'Half a program: <code>main</code> is missing', 'A comment', 'An error'], answer: 0, explain: 'In the file <code>main.swift</code>, code at the top level simply runs from top to bottom.' }
  ],
  project: {
    id: 'ss-sign',
    title: 'Project: the harbour sign',
    instructions: `<p>Print a small sign with a frame. It must look exactly like this:</p>
      <pre>+----------------+
| SWIFT HARBOUR  |
| open 6 to 22   |
+----------------+</pre>`,
    starter: sw`
print("+----------------+")
print("| SWIFT HARBOUR  |")`,
    hint: 'Four print lines. Count the spaces: every line has 18 characters.',
    solution: sw`
print("+----------------+")
print("| SWIFT HARBOUR  |")
print("| open 6 to 22   |")
print("+----------------+")`,
    tests: sw`
test("four lines") { expect(outputLines.count, 4, "The sign has four lines.") }
test("every line is 18 wide") { expect(outputLines.map(\.count), [18, 18, 18, 18]) }
test("the text") { expect(outputLines.dropFirst(2).first ?? "", "| open 6 to 22   |") }`
  }
});
