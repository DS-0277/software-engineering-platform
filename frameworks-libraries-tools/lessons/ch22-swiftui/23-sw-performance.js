window.LESSONS.push({
  id: 'sw-performance',
  title: 'Performance: measure, then repair',
  summary: 'What makes an app feel slow, the time you have for one picture, the four usual suspects in SwiftUI, reading a timeline in Instruments, memory and leaks, starting quickly, saving battery, and numbers from the phones of real customers.',
  sections: [
    { heading: 'The problem', html: fm`
"The menu feels sticky." You have a suspicion: the pictures. You spend two days on them. Nothing changes. Then somebody measures: it was the date format, made anew in each row.

Our guesses about speed are nearly always wrong. This lesson has one message: **measure first**. The tool for it comes with Xcode and is called Instruments.` },
    { heading: 'How it works', html: fm`
**The clock.** An iPhone shows 60 pictures per second, a Pro model up to 120. So you have **16.7** or **8.3 milliseconds** for each picture. If the main thread needs longer, the picture is late. One late picture is a small jerk. From a quarter of a second on, people say "it hangs".

**Four suspects** cause most problems in SwiftUI:

<table><tr><th>Suspect</th><th>How you recognise it</th><th>Repair</th></tr><tr><td>A slow ‹body›</td><td>Few updates, each one long</td><td>Take the work out: sort, format and load earlier</td></tr><tr><td>Too many updates</td><td>Each one short, but thousands</td><td>Read data deeper in the tree, see [[#sw-inside|lesson 22.12]]</td></tr><tr><td>Not lazy</td><td>The page opens late</td><td>‹List›, ‹LazyVStack›</td></tr><tr><td>Work on the main thread</td><td>The app does not react at all</td><td>Move it to the background</td></tr></table>

**The way to a repair:**

1. Describe what is slow, and how to see it: "Scroll the menu quickly."
2. Measure on a **real, older phone** with a **release build**: Product › Profile, or ⌘I.
3. Find the largest block. Repair **only that**.
4. Measure again. If it did not help, take the change back.` },
    { heading: 'Under the hood', html: fm`
**Reading Instruments.** Time goes from left to right. Each track is one question:

- **SwiftUI**: which bodies ran, how long, and what caused them. Orange and red mark long updates. The cause-and-effect graph leads from "you tapped the heart" to "200 rows were asked".
- **Time Profiler**: takes a sample of what is running, a thousand times per second. A function that appears in 60% of the samples takes 60% of the time.
- **Hangs**: moments when the main thread did not answer.
- **Swift Concurrency**: tasks and actors, and who is waiting for whom.
- **Allocations and Leaks**: who takes memory and never gives it back.

**Moving work away.** A normal ‹async› function does not automatically run in the background. In a new Xcode project, your code stays on the main actor unless you say otherwise. For heavy work, mark the function with ‹@concurrent›:

~~~
@concurrent
nonisolated func thumbnail(from data: Data) async -> CGImage? {
    // reads and shrinks the picture, away from the main thread
}
~~~

**Memory.** iOS has no swap file for apps. Whoever takes too much is closed, and for people it looks like a crash. The usual reasons are big pictures (4 bytes for each pixel) and **cycles**: two objects hold each other, so neither can go. In closures that live long, write ‹[weak self]›. The **memory graph** in the debugger shows such circles as a drawing.

**Starting.** People expect the first screen in about half a second. Do nothing in the ‹App› struct that can wait: load analytics, tidying up and big files after the first picture.` },
    { heading: 'Worked example', html: fm`
The sticky menu. In Instruments: ‹BreadRow.body› takes 9 ms, and there are 14 of them during fast scrolling.

~~~
struct BreadRow: View {
    let bread: Bread
    var body: some View {
        let formatter = NumberFormatter()                 // made anew for each row
        formatter.numberStyle = .currency
        let photo = UIImage(contentsOfFile: bread.photoPath)!   // 12 million pixels
        return HStack {
            Image(uiImage: photo).resizable().frame(width: 52, height: 52)
            Text(bread.name)
            Text(formatter.string(from: bread.price as NSNumber)!)
        }
    }
}
~~~

The Time Profiler says: 85% reading the picture, 10% the formatter. So first the picture, then the formatter:

~~~
struct BreadRow: View {
    let bread: Bread
    @State private var photo: CGImage?

    var body: some View {
        HStack {
            Group {
                if let photo { Image(decorative: photo, scale: 3).resizable() }
                else { Color.brown.opacity(0.2) }
            }
            .frame(width: 52, height: 52)
            Text(bread.name)
            Text(bread.price, format: .currency(code: "GBP"))      // keeps its formatter
        }
        .task(id: bread.id) { photo = await Thumbnails.shared.image(for: bread) }
    }
}
~~~

Measured again: 0.3 ms per row. The numbers come from the same phone, the same list, the same movement. Only then do they mean something.` },
    { heading: 'In real tools', html: fm`
- **Compare two runs** in Instruments: Xcode 27 can put them side by side and show what became faster or slower.
- **The debug gauges** in Xcode (CPU, memory) give a first impression while the app is running.
- **The Organizer** shows numbers from real customers who agreed: start time, hangs, memory, battery, for each version.
- **Performance tests**: ‹measure { … }› in XCTest fails if a function becomes much slower.
- **Your own marks** in the timeline: ‹OSSignposter› draws the time of "load menu" into Instruments.` },
    { heading: 'Common mistakes', html: fm`
- **Measuring in the simulated phone.** It uses the processor of your Mac, and that one is fast.
- **Measuring a debug build.** Without optimisation, other things are slow than in the real app.
- **Repairing five things at once.** You will never know which one helped.
- **‹.drawingGroup()›, ‹AnyView›, ‹.id()›** as magic spells from a forum.
- **Making things faster that nobody waits for.**
- **An activity indicator instead of a repair**, although the main thread is blocked. It does not even turn.` },
    { heading: 'Best practices', html: fm`
- Keep one older phone in the drawer. That is your measure.
- Keep ‹body› free of loading, sorting and formatting.
- Ask for small pictures, and load them away from the main thread.
- Look at the Organizer after each release.
- Write down the number before and after. "Feels faster" is not a number.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: build the slow row with a large photo and 500 rows. Press ⌘I, choose the SwiftUI template and scroll. Find the row in the list of long updates, repair it, and compare both runs.` }
  ],
  recap: [
    'Measure first: a real phone, a release build, the same movement.',
    'One picture has 16.7 ms, or 8.3 ms at 120 Hz.',
    'Suspects: a slow body, too many updates, not lazy, work on the main thread.',
    'Repair the largest block, then measure again.',
    'Watch memory, starting time and the numbers in the Organizer too.'
  ],
  exercises: [
    { id: 'swq-frames', title: 'Find the late pictures',
      instructions: '<p>Write <code>report(tasks, hz)</code>. <code>tasks</code> is a list of <code>{ name, ms }</code> that ran on the main thread, each one for one picture.</p><ul><li><code>late</code>: how many pictures were late, that is longer than <code>1000 / hz</code>.</li><li><code>hangs</code>: how many took 250 ms or more.</li><li><code>worst</code>: the name with the largest <b>total</b> time over all tasks, or <code>null</code>.</li><li><code>share</code>: its share of the whole time in percent, rounded.</li></ul>',
      starter: `function report(tasks, hz) {
  return { late: 0, hangs: 0, worst: tasks[0].name, share: 100 };
}`,
      solution: `function report(tasks, hz) {
  const limit = 1000 / hz, sums = {};
  let all = 0;
  for (const t of tasks) { sums[t.name] = (sums[t.name] || 0) + t.ms; all += t.ms; }
  const worst = Object.keys(sums).sort((a, b) => sums[b] - sums[a])[0] || null;
  return {
    late: tasks.filter(t => t.ms > limit).length,
    hangs: tasks.filter(t => t.ms >= 250).length,
    worst,
    share: worst ? Math.round(sums[worst] / all * 100) : 0
  };
}`,
      tests: `
        test('at 60 pictures per second', () => assertEqual(report([{ name: 'row', ms: 9 }, { name: 'photo', ms: 40 }], 60), { late: 1, hangs: 0, worst: 'photo', share: 82 }));
        test('the same at 120', () => assertEqual(report([{ name: 'row', ms: 9 }, { name: 'photo', ms: 40 }], 120).late, 2));
        test('many small ones can be the worst', () => assertEqual(report([{ name: 'clock', ms: 4 }, { name: 'clock', ms: 4 }, { name: 'clock', ms: 4 }, { name: 'menu', ms: 8 }], 60), { late: 0, hangs: 0, worst: 'clock', share: 60 }));
        test('a hang', () => assertEqual(report([{ name: 'load', ms: 250 }], 60).hangs, 1));
        test('nothing measured', () => assertEqual(report([], 60), { late: 0, hangs: 0, worst: null, share: 0 }));
      `,
      hint: 'Add up the times for each name first.' },
    { kind: 'scenario', type: 'choice', id: 'swq-many', title: 'Short, but often',
      instructions: '<p>Instruments shows <code>BreadRow.body</code> with 0.2 ms, but 6,000 times in ten seconds. The delivery car moves on a small map at the top of the same page. What do you do?</p>',
      options: [
        { text: 'Read the position of the car only in the map view', why: 'Then the rows are no longer asked when the car moves.' },
        { text: 'Make BreadRow.body faster', why: '0.2 ms is fine. The number of calls is the problem.' },
        { text: 'Move the car once per hour', why: 'The customers wanted to see where it is.' },
        { text: 'Put the rows into a VStack', why: 'Then even more rows are built.' }
      ],
      answer: 0,
      hint: 'Who asks the rows, and why?' },
    { kind: 'scenario', type: 'sort', id: 'swq-tool', title: 'Which track helps?',
      instructions: '<p>Choose the track in Instruments that you open first.</p>',
      buckets: ['SwiftUI', 'Time Profiler', 'Allocations and Leaks', 'Network'],
      items: [
        { text: 'After a tap on one heart, the whole list flickers', bucket: 'SwiftUI', why: 'The cause-and-effect graph shows who was asked.' },
        { text: 'After 50 photos, the app is suddenly closed', bucket: 'Allocations and Leaks', why: 'It sounds like too much memory.' },
        { text: 'Calculating the invoice takes two seconds', bucket: 'Time Profiler', why: 'It shows the function that needs the time.' },
        { text: 'The menu arrives only after four seconds', bucket: 'Network', why: 'Perhaps ten requests are waiting for each other.' },
        { text: 'A row needs 9 ms', bucket: 'SwiftUI', why: 'Long updates are marked there. The Time Profiler then shows why.' }
      ],
      hint: 'Drawing, calculating, memory, or waiting for others?' }
  ],
  quiz: [
    { q: 'How much time is there for one picture at 60 Hz?', options: ['About 16.7 ms', 'About 60 ms', 'One second'], answer: 0, explain: '1,000 divided by 60.' },
    { q: 'Where do you measure?', options: ['On a real, older phone with a release build', 'In the simulated phone', 'In the preview'], answer: 0, explain: 'The Mac is much faster than the phone.' },
    { q: 'What do you repair first?', options: ['The largest block in the measurement', 'What you suspected', 'Everything at once'], answer: 0, explain: 'Then measure again.' },
    { q: 'What does [weak self] prevent?', options: ['That two objects hold each other forever', 'A slow start', 'A build error'], answer: 0, explain: 'Such a circle is a memory leak.' },
    { q: 'Where do you see how fast the app is for real customers?', options: ['In the Organizer', 'In the asset catalog', 'Nowhere'], answer: 0, explain: 'Numbers per version from phones whose owners agreed.' }
  ],
  project: { id: 'swq-project', title: 'The sticky start', kind: 'decision',
    instructions: '<p>Customers write: "The app takes ages to open, and scrolling is jerky." The app reads 3 MB of JSON at the start, starts three analytics tools, and shows 400 breads with large photos in a <code>VStack</code>. Plan the work for three days.</p>',
    prompts: [{ label: 'What you measure first, and how', rows: 4 }, { label: 'Suspects in the order you expect, and the repair', rows: 5 }, { label: 'How you know that you are done', rows: 3 }],
    checklist: ['A real phone and a release build.', 'Start and scrolling are measured separately.', 'Numbers are written down before the repair.', 'One change at a time.', 'There is a goal as a number.', 'The Organizer is checked after the release.'],
    model: '<p>Measure on an iPhone 12, release build: time to the first screen, and long updates while scrolling, three runs each. I expect: 1. VStack with 400 rows: use List. 2. Photos in full size: small ones from the server, loaded away from the main thread. 3. JSON at the start: show the last menu from SwiftData, load the new one afterwards. 4. Analytics after the first picture. After each change I measure again and write it down. Goal: the first screen in under 0.5 s, no update over 8 ms while scrolling. Two weeks after the release, I compare the versions in the Organizer.</p>',
    hint: 'Two complaints, two measurements. Do they have the same cause?' }
});
