window.LESSONS.push({
  id: 'an-performance',
  title: 'Performance: fast start, smooth lists, no leaks',
  summary: 'Measure first, then repair. What a frame may cost, how to read the timeline of the profiler, why a list stutters, what a memory leak is, and how Baseline Profiles make the start of an app quicker.',
  sections: [
    { heading: 'The problem', html: fm`
On your new phone the menu scrolls like butter. Then a customer sends a video from a phone that is five years old: the list jerks, the first page takes four seconds, and after ten minutes the app closes by itself.

You could now guess, and make something faster that was never slow. The first rule of this lesson is therefore: **measure before you change anything.** And measure on an old phone, with a release build.` },
    { heading: 'How it works', html: fm`
**A frame has 16 milliseconds,** at 60 pictures per second. At 120 it is 8. If your work takes longer, the picture is late, and the eye sees a jerk. This is called **jank**.

**Three questions, three tools:**

- **Where does the time go?** The **profiler** in Android Studio records a timeline: each thread is a row, each function a bar. The longer the bar, the longer it took.
- **What is composed too often?** The **Layout Inspector** counts, for each composable, how often it ran and how often it was skipped.
- **How fast is it really?** **Macrobenchmark** starts the app many times and scrolls, and gives you numbers that you can compare.

**The usual suspects** when a list jerks:

- Work on the main thread: reading a file, sorting 5,000 rows, parsing a date for each row.
- Pictures that are far larger than their place on the screen.
- A value that changes with each pixel of scrolling, and is read too high up.
- Rows without a ‹key›.

In the simulated Android Studio you read a timeline and find the bar that is too long.` },
    { heading: 'Under the hood', html: fm`
**Why debug builds are slow.** In a debug build, Compose runs without the optimizations of R8, and with extra code for the tools. A list that jerks in debug may be perfectly fine in release. So judge only release builds.

**The first start is special.** At first, Android has to read your code line by line, and translates it into fast machine code only bit by bit. A **Baseline Profile** is a list of the functions that are needed at the start and while scrolling. Android translates them already during the installation. Compose brings one for itself, and you add one for your app. It is made by a test that starts the app and scrolls through the menu.

**A memory leak** is something that nobody needs any more, but somebody still holds. The classic: an object that lives as long as the app remembers an activity. After ten rotations there are ten old windows in the memory, with all their pictures. Android 17 watches the memory of apps more strictly, and closes greedy ones sooner.

**ANR** means "application not responding": the main thread was busy for five seconds, and Android asks the user whether to close the app. Google Play counts crashes and ANRs. If there are too many, your app is shown less often.` },
    { heading: 'Worked example', html: fm`
**Before.** The list jerks:

~~~
@Composable
fun MenuPage(breads: List<Bread>) {
    val state = rememberLazyListState()
    val showButton = state.firstVisibleItemIndex > 0                      // 1

    LazyColumn(state = state) {
        items(breads.sortedBy { it.name }) { bread ->                     // 2
            val date = SimpleDateFormat("d MMM").format(bread.bakedAt)    // 3
            Row {
                Image(BitmapFactory.decodeFile(bread.photo).asImageBitmap(), null)   // 4
                Text("\${bread.name}, $date")
            }
        }
    }
    if (showButton) UpButton()
}
~~~

1. The whole page runs again with each new first row.
2. The list is sorted again each time the page runs. And there is no key.
3. Each row builds a formatter of its own. That is expensive.
4. A photo of 4,000 pixels is read from the disk, on the main thread, for a place of 56 dp.

**After:**

~~~
@Composable
fun MenuPage(rows: List<BreadRow>) {                                      // sorted and formatted in the ViewModel
    val state = rememberLazyListState()
    val showButton by remember { derivedStateOf { state.firstVisibleItemIndex > 0 } }

    LazyColumn(state = state) {
        items(rows, key = { it.id }, contentType = { "bread" }) { row ->
            Row {
                AsyncImage(row.photo, null, Modifier.size(56.dp))         // Coil: small, in the background
                Text(row.title)
            }
        }
    }
    if (showButton) UpButton()
}
~~~

In the ViewModel, the work happens once and away from the main thread:

~~~
val rows = breads.map { list -> list.sortedBy { it.name }.map(::toRow) }
    .flowOn(Dispatchers.Default)
    .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
~~~` },
    { heading: 'In real tools', html: fm`
- **Profiler → Find CPU hotspots** records what your code does. **Capture system activities** shows frames, threads and the pictures that came too late.
- **Profile 'app' with low overhead** in the Run menu starts a build that is almost as fast as the release.
- **LeakCanary** is a library for debug builds. It reports: "MainActivity leaked", and shows the chain of who holds it.
- **StrictMode** makes the screen flash or the app crash if the main thread reads from the disk.
- **New Module → Baseline Profile Generator** sets up the module and the test.
- **Play Console → Android vitals** shows start times, jerks, ANRs and crashes from the phones of real people.` },
    { heading: 'Common mistakes', html: fm`
- **Optimizing on a feeling.** Three days of work on something that took 0.2 ms.
- **Measuring in debug,** or on the emulator. Those numbers say nothing about a phone.
- **‹remember› around everything.** It costs memory and attention. Take it where the timeline shows a reason.
- **A listener that is never removed.** What starts in ‹DisposableEffect› must stop in ‹onDispose›.
- **A ‹companion object› with a Context in it.** That is how old windows stay for ever.
- **Loading everything at the start:** analytics, chat, maps. Start with what the first page needs.` },
    { heading: 'Best practices', html: fm`
- Measure, change one thing, measure again. Write down both numbers.
- Work out things in the ViewModel, and let the composables only show them.
- Keep one old, slow phone, and use your app on it once a week.
- A Baseline Profile before the first release: little work, a quicker start.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build the slow list above with 500 rows, and record it with the profiler while you scroll. Repair one of the four points at a time, and look at the timeline again after each one.` }
  ],
  recap: [
    'A frame has 16 ms, on many phones only 8.',
    'Measure first, with a release build, on a slow phone.',
    'Prepare rows in the ViewModel, and let Coil load pictures.',
    'A leak: something old is still being held.',
    'A Baseline Profile makes the first start quicker.'
  ],
  exercises: [
    { id: 'cj-jank', title: 'Read the frames',
      instructions: '<p>The profiler gives you a list of frames: <code>{ ms, work: { name: ms, … } }</code>. Write <code>report(frames, hz)</code>, which returns <code>{ late, worst, culprit }</code>.</p><ul><li><code>late</code>: how many frames took <b>longer</b> than the time they have (1000 / hz).</li><li><code>worst</code>: the longest time in ms, 0 without frames.</li><li><code>culprit</code>: the name of the work that took the most time in all <b>late</b> frames together, or <code>null</code> if no frame was late.</li></ul>',
      starter: `function report(frames, hz) {
  return { late: 0, worst: 0, culprit: null };
}`,
      solution: `function report(frames, hz) {
  const late = frames.filter(f => f.ms > 1000 / hz), sum = {};
  late.forEach(f => Object.entries(f.work).forEach(([name, ms]) => { sum[name] = (sum[name] || 0) + ms; }));
  const names = Object.keys(sum).sort((a, b) => sum[b] - sum[a]);
  return { late: late.length, worst: Math.max(0, ...frames.map(f => f.ms)), culprit: names[0] || null };
}`,
      tests: `
        const F = [{ ms: 6, work: { layout: 4, draw: 2 } }, { ms: 40, work: { decodeFile: 30, layout: 10 } }, { ms: 20, work: { layout: 15, draw: 5 } }];
        test('60 Hz', () => assertEqual(report(F, 60), { late: 2, worst: 40, culprit: 'decodeFile' }));
        test('all smooth', () => assertEqual(report([F[0]], 60), { late: 0, worst: 6, culprit: null }));
        test('120 Hz has only 8.3 ms', () => assertEqual(report([{ ms: 10, work: { draw: 10 } }], 120).late, 1));
        test('only late frames count', () => assertEqual(report([{ ms: 15, work: { draw: 15 } }, { ms: 15, work: { draw: 15 } }, { ms: 20, work: { sort: 18, draw: 2 } }], 60).culprit, 'sort'));
        test('no frames', () => assertEqual(report([], 60), { late: 0, worst: 0, culprit: null }));
      `,
      hint: 'First filter the late frames, then add up their work by name.' },
    { kind: 'scenario', type: 'sort', id: 'cj-perf-tool', title: 'Which tool answers this?',
      instructions: '<p>Choose the tool with which you begin.</p>',
      buckets: ['Profiler timeline', 'Layout Inspector', 'LeakCanary', 'Android vitals'],
      items: [
        { text: 'Which function takes 30 ms while I scroll?', bucket: 'Profiler timeline', why: 'Look for the longest bar.' },
        { text: 'How often does the header run again?', bucket: 'Layout Inspector', why: 'It counts recompositions.' },
        { text: 'After each rotation the app needs more memory', bucket: 'LeakCanary', why: 'It shows who is still holding the old window.' },
        { text: 'Are there more ANRs since the last version?', bucket: 'Android vitals', why: 'Numbers from real phones.' },
        { text: 'Why is a composable not skipped?', bucket: 'Layout Inspector', why: 'It also shows which argument has changed.' },
        { text: 'Is the main thread waiting for the disk?', bucket: 'Profiler timeline', why: 'You can see it in the row of the thread.' }
      ], hint: 'Time, count, memory, or many people?' },
    { kind: 'scenario', type: 'choice', id: 'cj-leak', title: 'Ten old windows',
      instructions: '<p>LeakCanary reports: <code>PriceTicker.listener → MenuScreen → MainActivity leaked</code>. <code>PriceTicker</code> is a singleton. In the composable stands <code>LaunchedEffect(Unit) { PriceTicker.addListener(listener) }</code>. What do you do?</p>',
      options: [
        { text: 'Use DisposableEffect, and remove the listener in onDispose', why: 'What is registered must also be removed when the screen leaves.' },
        { text: 'Call System.gc()', why: 'The clean-up cannot remove anything that somebody is still holding.' },
        { text: 'Forbid rotation', why: 'The leak also exists when leaving the page. And large screens ignore it.' },
        { text: 'Give the app more memory', why: 'Then it takes a little longer until it closes.' }
      ], answer: 0, hint: 'Who holds whom, and who should let go?' }
  ],
  quiz: [
    { q: 'How much time does a frame have at 60 pictures per second?', options: ['About 16 ms', 'About 60 ms', 'One second'], answer: 0, explain: '1000 divided by 60.' },
    { q: 'What do you do first when something is slow?', options: ['Measure', 'Put remember everywhere', 'Buy a new phone'], answer: 0, explain: 'Otherwise you repair the wrong thing.' },
    { q: 'Why not judge a debug build?', options: ['It is much slower than the release', 'It has no pictures', 'It has other data'], answer: 0, explain: 'R8 and other optimizations are missing.' },
    { q: 'What is a memory leak?', options: ['Something unneeded is still being held', 'Too many pictures on one page', 'A full disk'], answer: 0, explain: 'So it can never be cleared away.' },
    { q: 'What does a Baseline Profile do?', options: ['Android translates important code already at the installation', 'It shows the timeline', 'It makes the app smaller'], answer: 0, explain: 'So the first start is quicker.' }
  ],
  project: { id: 'an-performance-project', title: 'Four seconds until the first bread', kind: 'decision',
    instructions: '<p>On an old phone, the app needs 4.1 seconds from the tap until the menu is there. The timeline shows: 900 ms starting analytics, chat and maps in the Application class; 1,400 ms waiting for the server; 700 ms reading and sorting the old menu on the main thread; the rest is Android and the first drawing. What do you change, in which order, and how do you show that it has helped?</p>',
    prompts: [{ label: 'What is the largest part, and is it avoidable?', rows: 3 }, { label: 'Your steps in order', rows: 5 }, { label: 'How do you measure?', rows: 3 }],
    checklist: ['The page does not wait for the server: it shows the stored menu.', 'Analytics, chat and maps start later.', 'Reading and sorting leave the main thread.', 'It is measured before and after, with a release build on the same phone.', 'A Baseline Profile is part of it.'],
    model: '<p>1. Do not wait for the server (1,400 ms). The page shows the stored menu from Room at once and refreshes itself. 2. Chat and maps start when somebody opens them, analytics after the first picture (900 ms). 3. Room sorts with ORDER BY, and the reading runs in a flow, away from the main thread (700 ms). Meanwhile the grey rows are there. 4. A Baseline Profile for start and scrolling. I measure with Macrobenchmark: ten cold starts, release build, the same old phone, before and after each step. Goal: below 1.5 seconds. After the release I look at the start times in Android vitals, because my phone is only one of thousands.</p>',
    hint: 'What does the customer need to see first? Does it have to be the newest?' }
});
