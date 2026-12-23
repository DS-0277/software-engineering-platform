window.LESSONS.push({
  id: 'fl-performance',
  title: 'Performance and DevTools',
  summary: 'What a dropped frame is, measuring in profile mode with Flutter DevTools, reading the frame chart, rebuilding less, keeping heavy work off the main isolate, images and memory, and a smaller download.',
  sections: [
    { heading: 'The problem', html: fm`
Scrolling through the menu stutters on the old phone of your aunt. On your new one, everything is fine. You add ‹const› in twenty places that you read about somewhere, and it still stutters.

Guessing at performance wastes time. Flutter has excellent tools that tell you which frame was late, and what it was doing. So the most important skill in this lesson is not a trick. It is: **measure, change one thing, measure again**.` },
    { heading: 'How it works', html: fm`
A screen with 60 pictures per second gives you **16 milliseconds** for each frame. At 120 pictures per second it is 8. If a frame takes longer, the old one is shown once more, and you see a stutter. This is called **jank**.

Two workers share the time:

- The **UI thread** runs your Dart code: build, layout, and writing down what to paint.
- The **raster thread** turns that into pixels on the graphics chip.

**Measure in the right way:**

1. Use a real phone, preferably a cheap one, and not an emulator.
2. Start it in **profile mode**: ‹flutter run --profile›. Debug mode is many times slower and tells you nothing about speed.
3. Open **DevTools** from the link in the terminal or from your editor, go to **Performance**, and do the thing that stutters.
4. Every frame is a pair of bars. Red means late. Click on it and look at which part is long.

**Then follow the bar:**

<table><tr><th>What is long</th><th>Usual reason</th><th>Repair</th></tr><tr><td>UI: build</td><td>Too much is rebuilt, or ‹build› does calculations</td><td>Listen lower in the tree, ‹const›, calculate once</td></tr><tr><td>UI: layout</td><td>A long list without a builder, ‹shrinkWrap›, ‹IntrinsicHeight›</td><td>‹ListView.builder›, fixed sizes</td></tr><tr><td>UI: your own code</td><td>Large JSON, sorting, pictures</td><td>Another isolate: ‹compute› or ‹Isolate.run›</td></tr><tr><td>Raster</td><td>Large blurs and shadows, ‹saveLayer›, huge images</td><td>Smaller images, fewer effects, ‹RepaintBoundary›</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**Rebuilding is not bad in itself.** Building a hundred small widgets takes a fraction of a millisecond. It becomes a problem when it happens for each frame of an animation, with a thousand widgets, or with calculations inside.

**‹RepaintBoundary›** gives a part of the page its own layer. When a small circle turns next to a complicated map, the map does not have to be painted again. It costs memory, so use it where DevTools shows a need, not everywhere. Lists already put one around each row.

**Isolates.** Dart code runs in one isolate, so a calculation of 200 milliseconds blocks twelve frames. ‹await› does not help, because it only waits. It does not move work elsewhere. ‹await Isolate.run(() => parse(text))› does the work in another isolate and gives you the result. On the **web** there are no isolates: ‹compute› runs in the same thread there. Do large work on the server, or in small pieces. The Dart course explains it in [[isolate-run|Isolate.run]] and [[when-isolates|when to use them]].

**Memory.** A photo of 4000 by 3000 pixels takes 48 MB when it is unpacked, even if you show it as a small stamp. ‹cacheWidth: 300› unpacks a small version. The **Memory** tab shows what grows. If it grows each time you open and close a page, something is not disposed.` },
    { heading: 'Worked example', html: fm`
A small measuring station. Each tap on the plus rebuilds the page, and the page counts prime numbers. The console tells you how long that took. The slider changes how much work it is. Watch the turning circle: it stops whenever a frame is late.

Then repair it: calculate the result only when the slider moves, and not in ‹build›.` },
    { heading: 'In real tools', html: fm`
- **DevTools** has a tab for each question: Performance (frames), CPU Profiler (which function), Memory, Network, App Size.
- "Track widget rebuilds" and ‹debugRepaintRainbowEnabled = true› make rebuilds and repaints visible.
- ‹flutter build appbundle --analyze-size› shows what makes the download large. It is usually pictures and fonts.
- ‹flutter build apk --split-debug-info=symbols --obfuscate› makes it smaller. Keep the symbols: you need them to read crash reports.
- Real users: **Firebase Performance**, **Sentry** and **Datadog** collect slow frames and start-up times.
- An integration test with ‹traceAction› measures the same path in every build, so that you notice when it gets slower.` },
    { heading: 'Common mistakes', html: fm`
- **Measuring in debug mode**, or in an emulator.
- **Optimising without measuring.** The code gets more complicated, and the stutter stays.
- **‹async› around a heavy calculation**, in the hope that it then runs elsewhere. It does not.
- **‹Opacity› around a large part of the page** that changes all the time. Use ‹AnimatedOpacity› or ‹FadeTransition›, or only a colour with less opacity.
- **Photos from the camera at full size** in a list.
- **Slow start**: loading everything in ‹main› before ‹runApp›. Show the first page, then load.` },
    { heading: 'Best practices', html: fm`
- Choose the cheapest phone that you support, and make it your measuring device.
- Write down a number before and after: "scrolling the menu: 9% late frames, now 0.4%".
- Lists with builders, images in the right size, state low in the tree. These three prevent most problems.
- Leave the clever tricks for the places where a red bar asks for them.` }
  ],
  phones: [{
    id: 'fl-performance-slow', title: 'A page that calculates too much',
    brief: 'Press the plus with the slider at the left, then at the right. Read the times in the console, and watch the circle.',
    code: fl`
${flApp('PrimesPage()', 'red')}

int countPrimes(int limit) {
  var n = 0;
  for (var i = 2; i < limit; i++) {
    var prime = true;
    for (var d = 2; d * d <= i; d++) {
      if (i % d == 0) { prime = false; break; }
    }
    if (prime) n++;
  }
  return n;
}

class PrimesPage extends StatefulWidget {
  const PrimesPage({super.key});
  @override
  State<PrimesPage> createState() => _PrimesPageState();
}

class _PrimesPageState extends State<PrimesPage> {
  double limit = 20000;
  int taps = 0;

  @override
  Widget build(BuildContext context) {
    final watch = Stopwatch()..start();
    final primes = countPrimes(limit.round());            // heavy work in build!
    print('build took \${watch.elapsedMilliseconds} ms\${watch.elapsedMilliseconds > 16 ? '  (late)' : ''}');
    return Scaffold(
      body: Column(
        mainAxisAlignment: .center,
        spacing: 24,
        children: [
          const CircularProgressIndicator(),
          Text('$primes primes below \${limit.round()}'),
          Slider(value: limit, min: 20000, max: 1500000, onChanged: (v) => setState(() => limit = v)),
          Text('$taps taps', style: const TextStyle(fontSize: 28)),
        ],
      ),
      floatingActionButton: FloatingActionButton(onPressed: () => setState(() => taps++), child: const Icon(Icons.add)),
    );
  }
}
`,
    tryit: ['Make <code>primes</code> a field that is only calculated in <code>onChanged</code>. The taps are then fast again.', 'Use <code>onChangeEnd</code> for the calculation, so that dragging the slider is smooth as well.']
  }],
  recap: [
    '16 ms per frame at 60 pictures per second. Later means a stutter.',
    'Measure in profile mode on a real, slow phone.',
    'DevTools shows whether build, layout, your own code or raster is late.',
    'Heavy calculations go to another isolate; await alone does not move work.',
    'Builders for lists, small images, and state low in the tree prevent most problems.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-performance-x1', title: 'Rebuild less',
      instructions: fm`
Every tap on the heart rebuilds the whole page, including the expensive ‹Report›. ‹Report.builds› counts how often.

Change the page so that a tap only rebuilds the heart. The page must look and work as before.`,
      starter: fl`
${flApp('NewsPage()', 'pink')}

class Report extends StatelessWidget {
  Report({super.key});
  static int builds = 0;

  @override
  Widget build(BuildContext context) {
    builds++;                               // imagine a big chart here
    return Container(height: 240, color: const Color(0xFFE9CDA9), alignment: .center, child: const Text('Sales report'));
  }
}

class NewsPage extends StatefulWidget {
  const NewsPage({super.key});
  @override
  State<NewsPage> createState() => _NewsPageState();
}

class _NewsPageState extends State<NewsPage> {
  bool liked = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          Report(),
          IconButton(
            icon: Icon(liked ? Icons.favorite : Icons.favorite_border),
            onPressed: () => setState(() => liked = !liked),
          ),
        ],
      ),
    );
  }
}
`,
      solution: fl`
${flApp('NewsPage()', 'pink')}

class Report extends StatelessWidget {
  Report({super.key});
  static int builds = 0;

  @override
  Widget build(BuildContext context) {
    builds++;                               // imagine a big chart here
    return Container(height: 240, color: const Color(0xFFE9CDA9), alignment: .center, child: const Text('Sales report'));
  }
}

class NewsPage extends StatelessWidget {
  const NewsPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(body: Column(children: [Report(), const LikeButton()]));
}

class LikeButton extends StatefulWidget {
  const LikeButton({super.key});
  @override
  State<LikeButton> createState() => _LikeButtonState();
}

class _LikeButtonState extends State<LikeButton> {
  bool liked = false;

  @override
  Widget build(BuildContext context) => IconButton(
        icon: Icon(liked ? Icons.favorite : Icons.favorite_border),
        onPressed: () => setState(() => liked = !liked),
      );
}
`,
      tests: fl`
check('the page still shows the report and the heart', (t) async { expect(find.text('Sales report'), findsOneWidget); expect(find.byIcon(Icons.favorite_border), findsOneWidget); });
check('five taps do not rebuild the report', (t) async {
  final before = Report.builds;
  for (var i = 0; i < 5; i++) { await t.tap(find.byType(IconButton)); }
  await t.pump();
  expect(Report.builds - before, 0, reason: 'The report was built \${Report.builds - before} times.');
});
check('the heart works', (t) async { expect(find.byIcon(Icons.favorite), findsOneWidget); });
check('the report was built at least once', (t) { expect(Report.builds, greaterThan(0)); });
`,
      hint: 'Give the heart its own StatefulWidget. setState then only rebuilds that small widget.' },
    { kind: 'scenario', type: 'sort', id: 'fl-performance-x2', title: 'Read the frame chart',
      instructions: '<p>DevTools shows a red frame with this detail. Which repair fits?</p>',
      buckets: ['Use a builder', 'Move work to an isolate', 'Smaller images', 'Listen lower in the tree'],
      items: [
        { text: 'Build: 38 ms. ShopPage and 900 widgets below it are rebuilt because a badge changed', bucket: 'Listen lower in the tree', why: 'Only the badge needs to listen.' },
        { text: 'Layout: 220 ms, once, when the page with all orders opens', bucket: 'Use a builder', why: 'All rows are measured, not only the visible ones.' },
        { text: 'UI: 140 ms in jsonDecode', bucket: 'Move work to an isolate', why: 'compute or Isolate.run.' },
        { text: 'Raster: 45 ms, and the memory jumps by 300 MB when a gallery opens', bucket: 'Smaller images', why: 'Photos are unpacked at full size: use cacheWidth.' },
        { text: 'UI: 90 ms in searchRecipes, at each letter typed', bucket: 'Move work to an isolate', why: 'Waiting until the user stops typing helps as well.' },
        { text: 'Build: 22 ms in each frame of an animation, in setState of the page', bucket: 'Listen lower in the tree', why: 'AnimatedBuilder around the moving part.' }
      ], hint: 'Build, layout, own code, raster: each one has its usual suspect.' }
  ],
  quiz: [
    { q: 'How do you measure speed?', options: ['flutter run --profile on a real phone', 'flutter run in an emulator', 'By looking at it in debug mode'], answer: 0, explain: 'Debug mode is slow on purpose, and an emulator uses the chip of your computer.' },
    { q: 'How much time is there for a frame at 60 pictures per second?', options: ['About 16 ms', 'About 60 ms', 'One second'], answer: 0, explain: '1000 divided by 60.' },
    { q: 'A calculation of 200 ms is put into an async function. The screen:', options: ['Still freezes', 'Is smooth', 'Shows a circle that turns'], answer: 0, explain: 'async does not move work to another isolate. Isolate.run does.' },
    { q: 'The raster bar is long. You look at:', options: ['Large images, blurs and layers', 'jsonDecode', 'Too many setState calls'], answer: 0, explain: 'Raster is the work of the graphics side.' },
    { q: 'A 12-megapixel photo is shown as a small stamp. What helps?', options: ['cacheWidth', 'const', 'RepaintBoundary'], answer: 0, explain: 'Then Flutter unpacks a small version and saves about 48 MB.' }
  ],
  project: { kind: 'decision', id: 'fl-performance-project', title: 'Measure something real',
    instructions: '<p>Take any Flutter app: your own, or one of the <a href="https://github.com/flutter/samples" target="_blank" rel="noopener">official samples</a>. Run it in profile mode and look at it with DevTools. Find one late frame, or show that there is none.</p>',
    prompts: [{ label: 'Device, mode, and what you did', rows: 2 }, { label: 'What the chart showed (UI or raster, how many milliseconds)', rows: 3 }, { label: 'Your explanation, one change, and the number after it', rows: 4 }],
    checklist: ['It was profile mode.', 'There is a number before and after.', 'Only one thing was changed.', 'I say so honestly if it did not help.'],
    model: '<p>Example: an old Android phone, profile mode, scrolling the gallery sample. 14 of 300 frames were late, always with a raster time of about 28 ms, when new photos came into view. The photos were 3000 pixels wide in tiles of 180. With <code>cacheWidth: 360</code>, 1 of 300 frames was late, and the memory went from 410 to 120 MB.</p>',
    hint: 'Opening a page for the first time and scrolling fast are good places to look.' }
});
