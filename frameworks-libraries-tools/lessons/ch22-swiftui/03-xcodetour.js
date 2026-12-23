window.LESSONS.push({
  id: 'xcodetour',
  title: 'A tour of Xcode: projects, targets, previews and simulated devices',
  summary: 'Where things live in Xcode: the project and its targets, schemes and run destinations, build settings, Signing & Capabilities, Swift Package Manager dependencies, the canvas preview, simulated and real iPhones in Device Hub, the issue navigator, and what happens when you press Run.',
  sections: [
    { heading: 'The problem', html: `<p>Xcode is the only way to build and ship an iOS app, and it is a big tool: five areas, dozens of settings and a build system that turns Swift, assets and entitlements into a signed app. Beginners lose hours to "which target?", "why is the preview broken?" and "where did that crash happen?". A map of the important parts saves those hours.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Project and targets</b>: a <code>.xcodeproj</code> holds one or more <b>targets</b>: the app, its unit tests, UI tests, a widget extension. Each target has its own build settings, files and Info.plist.</li><li><b>Schemes and destinations</b>: the toolbar\'s scheme picks which target to build and how (Debug or Release, test plans); the destination picks a simulated device or a connected iPhone. ⌘R runs, ⌘B builds, ⌘U tests.</li><li><b>Navigators (left)</b>: files, Find, the <b>issue navigator</b> (errors and warnings), tests, the debug navigator (threads, memory) and breakpoints.</li><li><b>Editor and canvas</b>: SwiftUI files show a live <b>preview</b> next to the code via <code>#Preview { ProductRow(product: .sample) }</code>. A compile error pauses the preview.</li><li><b>Inspectors (right)</b>: attributes of the selected view, file and help.</li><li><b>Signing &amp; Capabilities</b>: team, bundle identifier, and switches for push notifications, iCloud, App Groups, Sign in with Apple.</li><li><b>Packages</b>: File › Add Package Dependencies… uses Swift Package Manager; versions are pinned in <code>Package.resolved</code>.</li><li><b>Debug area (bottom)</b>: the console with <code>print</code> output and crash messages, and the LLDB prompt (<code>po product</code>, <code>p total</code>).</li></ul>` },
    { heading: 'Under the hood', html: `<p>Pressing Run compiles each Swift file with <code>swiftc</code>, compiles asset catalogs with <code>actool</code>, links everything, embeds frameworks, signs the bundle with your certificate and provisioning profile, installs it on the destination and attaches the debugger. The same work runs from the command line with <code>xcodebuild</code>, which is what CI uses. Previews compile your file into a small dynamic library that a preview host process renders, which is why a heavy <code>init</code> or missing sample data breaks them. Build products go to <b>DerivedData</b>; deleting it (or Product › Clean Build Folder) fixes many "impossible" build issues.</p>` },
    { heading: 'Worked example', html: `<pre><code>// 1. A crash in the console:
Thread 1: Fatal error: Unexpectedly found nil while unwrapping an Optional value
// The debugger stops on the line:
Text(user.nickname!)           // nickname was nil for a guest

// 2. Inspect in LLDB at a breakpoint:
(lldb) po user
▿ User
  - id : 42
  - nickname : nil

// 3. Fix: handle the nil case
Text(user.nickname ?? "Guest")

// A preview with sample data
#Preview("Guest") { ProfileHeader(user: .guest) }</code></pre><p>Read the red line in the console first, then the highlighted line in the editor, then the call stack in the debug navigator. Add a second <code>#Preview</code> for the edge case so you see it without running the app.</p>` },
    { heading: 'In real tools', html: `<ul><li><b>Device Hub</b> came with Xcode 27 and replaced the separate Simulator app. It shows simulated devices and your real ones in one place. For a simulated device you can change the text size, play animations slowly, shake it or make memory short. A simulated device uses the power of your Mac, so speed differs from a real phone.</li><li><b>Your own iPhone</b>: connect it, switch on Developer Mode in its settings, choose your team in Signing &amp; Capabilities, and pick it as the destination. A free Apple Account is enough to try your app on your own phone; the App Store needs the paid program.</li><li><b>Instruments</b> (Product › Profile): Time Profiler for slow code, Allocations and Leaks for memory, the SwiftUI instrument for views that update too often.</li><li><b>View Hierarchy Debugger</b> (the stacked-rectangles button) explodes the screen into 3D layers.</li><li><b>Environment overrides</b> in the debug bar switch Dark Mode and Dynamic Type sizes live.</li><li><b>The coding assistant</b> completes lines while you type, and can hand larger tasks to an AI model of your choice. The <a href="#/lesson/sw-debugging">next lesson</a> shows how to check its work.</li><li><b>What you need</b>: Xcode 27 runs on Macs with an Apple chip and macOS 26.6 or later. It is a free download from the Mac App Store.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Adding a file to the wrong target, so the app "cannot find" a type that obviously exists.</li><li>Fixing a nil crash by accepting Xcode\'s "insert !" Fix-it.</li><li>Previews that call the real network or database and time out.</li><li>Editing the generated Info.plist keys in the wrong target (the widget extension instead of the app).</li><li>Older guides that say "open the Simulator app": since Xcode 27, look for Device Hub.</li><li>Never testing on a real device before release (camera, push and performance differ).</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Read errors top-down in the issue navigator; the first one often causes the rest.</li><li>Give every view a <code>#Preview</code> with sample data, including edge cases (long names, empty lists, Dark Mode, large text).</li><li>Use breakpoints and <code>po</code> instead of scattering <code>print</code>.</li><li>Keep build settings in shared <code>.xcconfig</code> files when the project grows, so changes show up in code review.</li><li>Run with Address and Thread Sanitizer occasionally (Scheme › Diagnostics).</li></ul>` }
  ],
  recap: [
    'Project → targets (app, tests, extensions); scheme + destination decide what runs where.',
    'Issue navigator, live #Preview canvas, Device Hub, console with LLDB.',
    'Signing & Capabilities and SPM packages are part of the project.',
    'xcodebuild runs the same build from the command line.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'xc-where', title: 'Where in Xcode?',
      instructions: '<p>Sort each task into the part of Xcode where you would do it.</p>',
      buckets: ['Signing & Capabilities', 'Scheme and destination', 'Debug area (console, LLDB)', 'Issue navigator'],
      items: [
        { text: 'Turn on Push Notifications for the app', bucket: 'Signing & Capabilities', why: 'Capabilities add entitlements.' },
        { text: 'Run the app on an simulated iPhone 17 in Release mode', bucket: 'Scheme and destination', why: 'Scheme = how, destination = where.' },
        { text: 'Print the value of an order at a breakpoint', bucket: 'Debug area (console, LLDB)', why: 'po order' },
        { text: 'See every compile error and warning in the project', bucket: 'Issue navigator', why: 'The ⚠ tab on the left.' },
        { text: 'Choose the development team and bundle identifier', bucket: 'Signing & Capabilities', why: 'Signing settings.' },
        { text: 'Read "Unexpectedly found nil while unwrapping" after a crash', bucket: 'Debug area (console, LLDB)', why: 'Runtime crashes print in the console.' }
      ],
      hint: 'Build-time problems and run-time problems show up in different places.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'xc-target', title: 'The type that "doesn\'t exist"',
      instructions: '<p>You add <code>PriceFormatter.swift</code> and use it in the app. The app builds, but the unit test target fails with "Cannot find \'PriceFormatter\' in scope". What is the most likely fix?</p>',
      options: [
        { text: 'Add @testable import Bakery at the top of the test file', why: 'Tests are a separate module; they import the app module to see its internal types.' },
        { text: 'Delete DerivedData', why: 'Sometimes useful, but this is a module visibility problem.' },
        { text: 'Make PriceFormatter a class', why: 'Struct or class doesn\'t matter here.' },
        { text: 'Rename the file', why: 'The file name is irrelevant to Swift.' }
      ],
      answer: 0,
      hint: 'Each target is its own module.'
    }
  ],
  quiz: [
    { q: 'A widget extension is:', options: ['A separate target in the same project', 'A Swift package', 'A scheme'], answer: 0, explain: 'Targets build products.' },
    { q: 'Why does a SwiftUI preview say "paused"?', options: ['The file has a compile error', 'The Mac is offline', 'The app is in Release mode'], answer: 0, explain: 'Fix the build and it resumes.' },
    { q: 'Which command builds and tests an Xcode project in CI?', options: ['xcodebuild', 'swift-format', 'pod install'], answer: 0, explain: 'xcodebuild test -scheme …' },
    { q: 'In LLDB, po order:', options: ['Prints a description of the order', 'Pushes the order to the server', 'Deletes a breakpoint'], answer: 0, explain: 'Print object.' },
    { q: 'Which tool finds slow code and memory leaks?', options: ['Instruments', 'TestFlight', 'App Store Connect'], answer: 0, explain: 'Time Profiler, Leaks.' }
  ],
  project: {
    id: 'xc-project', title: 'Set up a new app project properly',
    kind: 'decision',
    instructions: '<p>You are creating the Bakery app in Xcode for a team of three. List the targets, schemes, packages and project settings you would set up on day one, and the previews every screen should have.</p>',
    prompts: [{ label: 'Targets, schemes and packages.', rows: 4 }, { label: 'Settings and preview conventions.', rows: 4 }],
    checklist: ['App, unit test and UI test targets.', 'Debug and Release schemes (maybe Staging) with a test plan.', 'SPM packages pinned; Package.resolved committed.', 'Signing with the team account; capabilities only as needed.', 'Previews with sample data, Dark Mode and large text.'],
    model: '<p>Targets: Bakery (app), BakeryTests (unit), BakeryUITests (UI). Later a widget extension. Schemes: Bakery-Debug against a staging API and Bakery-Release; a test plan running unit tests on every PR. Packages via SPM only, with <code>Package.resolved</code> committed. Automatic signing with the team; capabilities added only when a feature needs them (Push, Sign in with Apple). Shared <code>.xcconfig</code> files for API URLs. Every view has <code>#Preview</code>s for normal, empty and error states, plus one with Dark Mode and an extra-large Dynamic Type size.</p>',
    hint: 'Think of what a new teammate needs to build and test on their first day.'
  }
});

