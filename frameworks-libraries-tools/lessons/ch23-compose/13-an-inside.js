window.LESSONS.push({
  id: 'an-inside',
  title: 'How Compose works inside',
  summary: 'What happens between a changed value and a new picture: composition, layout and drawing, which functions run again and which are skipped, why position gives a composable its identity, and how to start work safely with LaunchedEffect and its relatives.',
  sections: [
    { heading: 'The problem', html: fm`
A few things about Compose look like magic, until they look like bugs. A text field forgets its content when a row above it appears. A request to the server is sent thirty times. An animation stutters, although only a colour changes.

You do not need this lesson to build your first screens. You need it on the day when a screen does something that you cannot explain.` },
    { heading: 'How it works', html: fm`
**Three phases** turn data into a picture, sixty or more times per second when something moves:

1. **Composition: what is there?** Compose runs your functions and writes down the tree of elements.
2. **Layout: how large, and where?** Constraints go down, sizes come up, everything gets its place.
3. **Drawing: how does it look?** The pixels are painted.

A changed value starts at the phase that **reads** it. That is the key to speed:

<table><tr><th>The value is read in</th><th>Runs again</th><th>Example</th></tr><tr><td>The composable itself</td><td>Composition, layout, drawing</td><td>‹Text("$count")›</td></tr><tr><td>A lambda for layout</td><td>Layout and drawing</td><td>‹Modifier.offset { IntOffset(x, 0) }›</td></tr><tr><td>A lambda for drawing</td><td>Drawing only</td><td>‹Modifier.graphicsLayer { alpha = a }›</td></tr></table>

**Skipping.** If a function is reached again and all its arguments are the same as before, Compose skips it. So changing one text does not rebuild the page.

**Side effects.** A composable may run at any time and any number of times. For work that should happen **once**, or at a certain moment, there are effects:

- ‹LaunchedEffect(key) { … }› starts a coroutine when the composable appears. If the key changes, the old one is cancelled and a new one starts. If the composable disappears, it is cancelled.
- ‹DisposableEffect(key) { … onDispose { … } }› for things that must be **cleaned up**: a listener, a player.
- ‹rememberCoroutineScope()› for work after a tap, such as scrolling to the top.` },
    { heading: 'Under the hood', html: fm`
**Position is identity.** Compose recognises an element by the place in the code where it was called, and by the order. In a loop, the first call is "number 1", whatever it shows. That is why ‹key(bread.id) { BreadRow(bread) }› or the ‹key› in lazy lists matters: it adds your id to the position.

It also explains this surprise:

~~~
if (isGift) {
    Column { Banner(); NoteField() }
} else {
    NoteField()
}
~~~

There are two ‹NoteField()› calls in two places, so there are two fields with two memories. When ‹isGift› changes, one is thrown away and the other starts empty. The cure: one call, ‹Column { if (isGift) Banner(); NoteField() }›.

**When may Compose skip?** It compares the arguments with those from last time. For **stable** types, such as numbers, texts and data classes with only ‹val› and stable contents, it compares with ‹equals›. For others, such as a plain ‹List›, it asks whether it is the very same object. This "strong skipping" is standard. So a new list with the same contents at each run costs a redraw. ‹remember(breads) { breads.filter { … } }› avoids it.

**Why was the request sent thirty times?** It stood directly in the composable. Each run sent it. In ‹LaunchedEffect(Unit)› it is sent once per appearance, but a rotation is a new appearance. For loading, a ViewModel is the better place: [[#an-lifecycle|next lesson]].` },
    { heading: 'Worked example', html: fm`
A photo header that fades while scrolling, and a message that is shown once:

~~~
@Composable
fun ShopPage(shop: Shop, message: String?, onMessageShown: () -> Unit) {
    val list = rememberLazyListState()
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(message) {                          // a new message: a new run
        if (message != null) {
            snackbar.showSnackbar(message)             // waits until it has disappeared
            onMessageShown()
        }
    }

    val showUp by remember { derivedStateOf { list.firstVisibleItemIndex > 3 } }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbar) },
        floatingActionButton = {
            if (showUp) SmallFloatingActionButton(onClick = { scope.launch { list.animateScrollToItem(0) } }) {
                Icon(Icons.Default.KeyboardArrowUp, "To the top")
            }
        }
    ) { inner ->
        LazyColumn(state = list, contentPadding = inner) {
            item {
                ShopPhoto(shop, Modifier.graphicsLayer {          // read while drawing
                    if (list.firstVisibleItemIndex == 0) {
                        alpha = 1f - (list.firstVisibleItemScrollOffset / 600f).coerceIn(0f, 1f)
                    }
                })
            }
            items(shop.breads, key = { it.id }) { BreadRow(it) }
        }
    }
}
~~~

- The scroll position changes 60 times per second. It is read in ‹graphicsLayer { }›, so only the drawing is repeated.
- ‹showUp› changes twice, not 60 times per second. ‹derivedStateOf› passes on only the changes of the result.
- ‹scope.launch› is right here because the scrolling starts at a **tap**, not at the appearance.` },
    { heading: 'In real tools', html: fm`
- **Layout Inspector** shows recompositions and skips per composable. Look for numbers that grow while nothing changes.
- **Compose compiler reports** list which functions can be skipped and which types are unstable.
- **‹Modifier.offset(x)› and ‹Modifier.offset { … }›** look alike. The one with curly brackets reads later and is the right one for animations.
- **Coming from React?** Composition is rendering, ‹remember› is ‹useMemo›, ‹LaunchedEffect› is ‹useEffect›, and the rules for keys are the same.` },
    { heading: 'Common mistakes', html: fm`
- **Work directly in the composable:** ‹viewModel.load()› between two texts.
- **‹LaunchedEffect(Unit)› when something can change.** For a user id use ‹LaunchedEffect(userId)›, or the page shows the old user.
- **‹LaunchedEffect› for a tap.** Taps have ‹onClick›.
- **‹DisposableEffect› with an empty ‹onDispose›.** Then the listener stays for ever.
- **Reading a scroll position at the top of a large page.** Everything is composed again with every pixel.` },
    { heading: 'Best practices', html: fm`
- Read values that change quickly as late as possible: in a layout or drawing lambda.
- Give effects a key that says "start again when this changes".
- One call per field, even if its surroundings change.
- Measure before you optimise. Most screens are fast enough.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: put ‹Log.d("Compose", "row \${bread.id}")› into a row and scroll. Then tick one bread, and count how many rows report. Compare with the numbers in the Layout Inspector.` }
  ],
  recap: [
    'Composition: what. Layout: where. Drawing: how it looks.',
    'A change starts at the phase that reads the value.',
    'Same arguments: the function is skipped.',
    'A composable is known by its place in the code, plus your key.',
    'LaunchedEffect for work at appearance, DisposableEffect for cleaning up, a scope for taps.'
  ],
  exercises: [
    { id: 'cj-effect', title: 'Model LaunchedEffect',
      instructions: '<p>Write <code>createEffect()</code>. It returns an object with two functions:</p><ul><li><code>run(key, start)</code> is called at <b>every</b> composition. At the first call, or if the key is different from the last one, it first cancels the old work, then calls <code>start()</code>. <code>start</code> returns a function that cancels the work.</li><li><code>leave()</code>: the composable disappears. Cancel the work. If <code>run</code> is called again afterwards, it starts anew, even with the same key.</li></ul>',
      starter: `function createEffect() {
  return {
    run(key, start) { start(); },
    leave() {}
  };
}`,
      solution: `function createEffect() {
  let active = false, last, cancel = null;
  const stop = () => { if (cancel) cancel(); cancel = null; };
  return {
    run(key, start) {
      if (active && Object.is(key, last)) return;
      stop();
      active = true;
      last = key;
      cancel = start();
    },
    leave() { stop(); active = false; }
  };
}`,
      tests: `
        const rec = () => { const log = []; return { log, start: name => () => { log.push('start ' + name); return () => log.push('cancel ' + name); } }; };
        test('once, however often it is composed', () => { const { log, start } = rec(); const e = createEffect(); e.run(1, start('a')); e.run(1, start('a')); e.run(1, start('a')); assertEqual(log, ['start a']); });
        test('a new key: cancel, then start', () => { const { log, start } = rec(); const e = createEffect(); e.run('ana', start('ana')); e.run('ben', start('ben')); assertEqual(log, ['start ana', 'cancel ana', 'start ben']); });
        test('leaving cancels', () => { const { log, start } = rec(); const e = createEffect(); e.run(1, start('a')); e.leave(); assertEqual(log, ['start a', 'cancel a']); });
        test('coming back starts again', () => { const { log, start } = rec(); const e = createEffect(); e.run(1, start('a')); e.leave(); e.run(1, start('a')); assertEqual(log, ['start a', 'cancel a', 'start a']); });
        test('leaving twice is harmless', () => { const { log, start } = rec(); const e = createEffect(); e.run(1, start('a')); e.leave(); e.leave(); assertEqual(log.length, 2); });
      `,
      hint: 'Remember three things: is it active, the last key, and how to cancel.' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-effect', title: 'Where does the work go?',
      instructions: '<p>Choose the right place for each piece of work.</p>',
      buckets: ['LaunchedEffect', 'DisposableEffect', 'onClick with a scope', 'ViewModel'],
      items: [
        { text: 'Show a snackbar when a new message arrives', bucket: 'LaunchedEffect', why: 'With the message as the key.' },
        { text: 'Listen to the position sensor while the page is open', bucket: 'DisposableEffect', why: 'onDispose removes the listener.' },
        { text: 'Scroll to the top after a tap', bucket: 'onClick with a scope', why: 'It is started by a person, not by the appearance.' },
        { text: 'Load the menu from the server', bucket: 'ViewModel', why: 'It should survive a rotation.' },
        { text: 'Put the cursor into the search field when the page opens', bucket: 'LaunchedEffect', why: 'Once at the appearance: focusRequester.requestFocus().' }
      ],
      hint: 'Who starts it? Must it be cleaned up? Should it survive a rotation?' },
    { kind: 'scenario', type: 'choice', id: 'cj-lost-text', title: 'The text is gone',
      instructions: '<p><code>if (error != null) { Column { ErrorBanner(error); EmailField() } } else { EmailField() }</code>. When an error appears, the email that was typed disappears. Why?</p>',
      options: [
        { text: 'The two EmailField calls stand in two places, so they are two fields with their own memory', why: 'Call it once: Column { if (error != null) ErrorBanner(error); EmailField() }.' },
        { text: 'ErrorBanner deletes all fields', why: 'It does not know them.' },
        { text: 'remember does not work with text', why: 'It works with every value.' },
        { text: 'The Column is lazy', why: 'Column is never lazy.' }
      ],
      answer: 0,
      hint: 'By what does Compose recognise an element?' }
  ],
  quiz: [
    { q: 'In which order do the phases run?', options: ['Composition, layout, drawing', 'Drawing, layout, composition', 'Layout, composition, drawing'], answer: 0, explain: 'What, where, how.' },
    { q: 'Why is graphicsLayer { alpha = a } fast?', options: ['The value is read only while drawing', 'It uses less colour', 'It runs on the server'], answer: 0, explain: 'Composition and layout are not repeated.' },
    { q: 'LaunchedEffect(userId): what happens when userId changes?', options: ['The old work is cancelled and starts again', 'Nothing', 'Both run side by side'], answer: 0, explain: 'The key decides.' },
    { q: 'How does Compose recognise an element?', options: ['By its place in the code and its key', 'By its text', 'By its colour'], answer: 0, explain: 'Two calls in two places are two elements.' },
    { q: 'Which effect do you use for a listener?', options: ['DisposableEffect', 'LaunchedEffect(Unit)', 'None'], answer: 0, explain: 'It has onDispose for cleaning up.' }
  ],
  project: { id: 'cj-inside-project', title: 'Explain three strange bugs', kind: 'decision',
    instructions: '<p>Explain each bug to a colleague and repair it: (1) The shop page logs "page viewed" 40 times while scrolling. (2) After a change of customer, the page still shows the orders of the previous one. (3) After leaving the page, the phone still records the position.</p>',
    prompts: [{ label: 'Bug 1', rows: 3 }, { label: 'Bug 2', rows: 3 }, { label: 'Bug 3', rows: 3 }],
    checklist: ['1: a side effect stands directly in the composable and runs at each recomposition.', '1 also: the scroll position is read too high up.', '2: the key does not contain the customer.', '3: cleaning up in onDispose is missing.', 'Each has a concrete repair.'],
    model: '<p>1: log() stands between the texts, and the page reads the scroll position, so it is composed again with every step. Move the log into LaunchedEffect(shop.id), and read the scroll position in a graphicsLayer lambda. 2: LaunchedEffect(Unit) { load(customerId) } runs only once. The key must be customerId; better, a ViewModel per customer. 3: The listener is registered in LaunchedEffect and never removed. DisposableEffect with onDispose { manager.unregister(listener) } does it.</p>',
    hint: 'When does it run, how often, and who stops it?' }
});
