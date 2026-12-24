window.LESSONS.push({
  id: 'an-testing',
  title: 'Testing: from the price rule to the whole screen',
  summary: 'Find mistakes before your customers do: quick tests for rules and ViewModels, fakes instead of a real server, tests that tap on composables, pictures that are compared, and many devices at once.',
  sections: [
    { heading: 'The problem', html: fm`
"10% off from 12 pieces." On Monday somebody changes ‹>=› to ‹>›, because it looks tidier. The app builds, the menu looks as always. On Friday a school orders exactly 12 rolls, pays the full price, and complains.

You cannot tap through everything by hand after each change. A test can, in less than a second, and it never gets tired.` },
    { heading: 'How it works', html: fm`
**Four kinds of tests, from quick to slow:**

- **Unit tests** in ‹src/test› run on your computer, without Android. For rules, repositories and ViewModels. Thousands per minute. Write most of your tests here.
- **UI tests** start a composable, look for things on it and tap. With **Robolectric** they also run on your computer.
- **Screenshot tests** take a picture of a preview and compare it with an approved one.
- **Device tests** in ‹src/androidTest› run on an emulator or a phone. They are slow. Take a few, for the most important ways through the app.

~~~
class DiscountTest {
    @Test fun \`12 pieces get 10 percent off\`() = assertEquals(10.80, total(pieces = 12, price = 1.00), 0.001)
    @Test fun \`11 pieces pay the full price\`() = assertEquals(11.00, total(pieces = 11, price = 1.00), 0.001)
}
~~~

**The border is where mistakes live.** 1 and 100 pieces would not have found Monday's mistake. 11 and 12 do.

**A fake instead of the real thing.** A test must not order real bread. So the ViewModel gets a repository that you wrote for the test, and that says exactly what you want: "no network" in the first test, "sold out" in the second. That is why it gets its repository from outside, [[#an-structure|lesson 23.16]].

In the simulated Android Studio you look for a mistake that all green tests have overlooked.` },
    { heading: 'Under the hood', html: fm`
**How does a test find a button?** Compose keeps a second tree next to the composables, the **semantics tree**. It says: here is a text "Croissant", there is something with the description "More" that can be clicked. TalkBack reads it to blind people, and your test reads it too. So if a test cannot find a button, a blind person often cannot either.

**Search as a person would:** ‹onNodeWithText("Add 3 to basket")›, ‹onNodeWithContentDescription("More")›. Only if there is nothing to read, take ‹Modifier.testTag("chart")›.

**Waiting is built in.** The test clock belongs to the test. Compose waits until nothing moves any more, and goes on. Do not write ‹Thread.sleep(2000)›.

**Coroutines in tests:** ‹runTest› skips waiting times. ‹viewModelScope› runs on the main thread, which does not exist in a unit test, so you put a test thread in its place with ‹Dispatchers.setMain›. ([[kt:coroutine-tests|Testing coroutines]] in the Kotlin course.)

**v1 and v2:** the newer functions of the Compose tests live in packages with ‹v2› in their names. They run coroutines in the same order as ‹runTest›. Use them for new tests. If you see the older package in an example, that is the reason.` },
    { heading: 'Worked example', html: fm`
**A ViewModel with a fake:**

~~~
class FakeOrders(var answer: Result<Int>) : OrderRepository {
    val sent = mutableListOf<Order>()
    override suspend fun send(order: Order): Result<Int> { sent += order; return answer }
}

class CheckoutViewModelTest {
    @get:Rule val main = MainDispatcherRule()          // small helper: Dispatchers.setMain and resetMain

    @Test fun \`a failure keeps the basket\`() = runTest {
        val viewModel = CheckoutViewModel(FakeOrders(Result.failure(IOException())), basketOf(rye to 2))

        viewModel.order()
        advanceUntilIdle()

        assertEquals(Step.Failed, viewModel.state.value.step)
        assertEquals(2, viewModel.state.value.pieces)
    }
}
~~~

**A test that taps:**

~~~
import androidx.compose.ui.test.junit4.v2.createComposeRule

class QuantityPickerTest {
    @get:Rule val compose = createComposeRule()

    @Test fun plusChangesTheButton() {
        compose.setContent { BakeryTheme { ProductPage(croissant, onAdd = {}) } }

        compose.onNodeWithContentDescription("One more").performClick()
        compose.onNodeWithContentDescription("One more").performClick()

        compose.onNodeWithText("Add 3 for £7.20").assertIsDisplayed()
    }
}
~~~

**A picture that is compared,** in ‹src/screenshotTest›:

~~~
@PreviewTest
@PreviewLightDark
@PreviewFontScale
@Composable
fun MenuRowPictures() = BakeryTheme { MenuRow(croissant) }
~~~

- The test name is a sentence. If it fails, you know at once what is broken.
- The fake also remembers what was sent. So you can check that a double tap sends one order.
- Three lines above the preview, and you have pictures in light, dark and with each text size.` },
    { heading: 'In real tools', html: fm`
- **The green arrow** next to a test runs just this one. **Run with Coverage** shows which lines no test has touched.
- **‹./gradlew testDebugUnitTest›** runs the quick tests in the terminal and on the build server.
- **Screenshot tests:** with AGP 9.5, they are set up as a "test suite" in the build file. This is still marked as experimental. **Roborazzi** and **Paparazzi** do the same as separate libraries.
- **Gradle Managed Devices** start emulators for a test and clean them up afterwards. **Firebase Test Lab** has real phones in a data centre.
- **MockK** makes fakes on the fly, **Turbine** tests flows step by step. For your own small interfaces, a fake that you write yourself is easier to read.
- **Test recording and agent:** Android Studio can suggest tests. Read them with care: they like to test what the code does, not what it should do.` },
    { heading: 'Common mistakes', html: fm`
- **Testing only the nice case.** What if there is no network? If the basket is empty? If someone taps twice?
- **The real server in a test.** It is slow, it fails at night, and at some point somebody gets 400 rolls.
- **‹Thread.sleep›.** Sometimes too short, always too long.
- **Tests that repeat the code:** "‹repository.menu()› was called once". They fail at each tidy-up, and find nothing.
- **Pictures from two different computers.** Letters look slightly different on each. Make them on the build server only.
- **A test that is sometimes red.** People stop looking. Repair it or delete it, today.` },
    { heading: 'Best practices', html: fm`
- First make the mistake visible with a red test, then repair it.
- Test at the border: 11 and 12, empty and one, one second before midnight.
- Many quick tests, a few on devices: sign in, order, pay.
- Every mistake that a customer reports gets a test, so that it never comes back.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: write ‹total(pieces, price)› with four tests. Then change ‹>=› to ‹>›, and check that at least one of them turns red. If not, a test is missing.` }
  ],
  recap: [
    'Most tests are quick unit tests, without Android.',
    'Mistakes live at the border: test 11 and 12.',
    'A fake says exactly what you need, and orders no real bread.',
    'UI tests search in the semantics tree, like TalkBack.',
    'A screenshot test compares a picture with an approved one.'
  ],
  exercises: [
    {
      id: 'play-semantics', title: 'Find nodes like a Compose test',
      instructions: '<p>Compose tests search the semantics tree. A node is <code>{ text?, desc?, tag?, clickable?, children?: [...] }</code>. Write:</p><ul><li><code>findAll(root, matcher)</code>: every node (depth first, parent before children) where all keys of <code>matcher</code> are equal to the node\'s (<code>{ text: \'Add 3 to basket\' }</code>, <code>{ desc: \'More\' }</code>, <code>{ tag: \'stepper\' }</code>).</li><li><code>onNode(root, matcher)</code>: the single match; throws <code>Error(\'Expected exactly 1 node but found 0\')</code> (or the real count) otherwise.</li><li><code>performClick(root, matcher)</code>: finds the single node; if it is not <code>clickable</code> throw <code>Error(\'Node is not clickable\')</code>; otherwise call its <code>onClick()</code> and return true.</li></ul>',
      starter: `function findAll(root, matcher) { return []; }
function onNode(root, matcher) { return findAll(root, matcher)[0]; }
function performClick(root, matcher) { onNode(root, matcher).onClick(); return true; }`,
      solution: `function findAll(root, matcher) {
  const out = [];
  (function walk(n) {
    if (Object.keys(matcher).every(k => n[k] === matcher[k])) out.push(n);
    (n.children || []).forEach(walk);
  })(root);
  return out;
}
function onNode(root, matcher) {
  const all = findAll(root, matcher);
  if (all.length !== 1) throw new Error('Expected exactly 1 node but found ' + all.length);
  return all[0];
}
function performClick(root, matcher) {
  const n = onNode(root, matcher);
  if (!n.clickable) throw new Error('Node is not clickable');
  n.onClick();
  return true;
}`,
      tests: `
        function screen(state) { return { tag: 'root', children: [ { text: 'Croissant' }, { tag: 'stepper', children: [ { desc: 'Less', clickable: true, onClick: () => state.q-- }, { text: String(state.q) }, { desc: 'More', clickable: true, onClick: () => state.q++ } ] }, { text: 'Add ' + state.q + ' to basket', clickable: true, onClick: () => {} } ] }; }
        test('findAll order', () => assertEqual(findAll(screen({ q: 1 }), { clickable: true }).map(n => n.desc || n.text), ['Less', 'More', 'Add 1 to basket']));
        test('onNode finds one', () => assertEqual(onNode(screen({ q: 2 }), { tag: 'stepper' }).children.length, 3));
        test('onNode none', () => assertThrows(() => onNode(screen({ q: 1 }), { text: 'Add 3 to basket' }), 'Expected exactly 1 node but found 0'));
        test('onNode many', () => assertThrows(() => onNode(screen({ q: 1 }), { clickable: true }), 'Expected exactly 1 node but found 3'));
        test('click twice, then the button text', () => { const st = { q: 1 }; performClick(screen(st), { desc: 'More' }); performClick(screen(st), { desc: 'More' }); assertEqual(onNode(screen(st), { text: 'Add 3 to basket' }).clickable, true); });
        test('not clickable', () => assertThrows(() => performClick(screen({ q: 1 }), { text: 'Croissant' }), 'Node is not clickable'));
      `,
      hint: 'A recursive walk that checks every matcher key.'
    },
    { kind: 'scenario', type: 'sort', id: 'cj-which-test', title: 'Which test is enough?',
      instructions: '<p>Choose the quickest test that can find the mistake.</p>',
      buckets: ['Unit test', 'UI test with Compose', 'Screenshot test', 'On a real device'],
      items: [
        { text: '10% off from 12 pieces', bucket: 'Unit test', why: 'A pure rule.' },
        { text: 'The price is cut off when the text is large', bucket: 'Screenshot test', why: 'You have to see it.' },
        { text: 'Three taps on plus change the button to "Add 4"', bucket: 'UI test with Compose', why: 'Tap and read.' },
        { text: 'Without a network, the ViewModel shows Error', bucket: 'Unit test', why: 'With a fake repository.' },
        { text: 'The camera starts on a cheap phone', bucket: 'On a real device', why: 'No emulator has this camera.' },
        { text: 'In dark mode, the subtitle can hardly be read', bucket: 'Screenshot test', why: 'One more picture with a dark theme.' }
      ], hint: 'Is it a rule, an action, a look, or a device?' },
    { kind: 'scenario', type: 'choice', id: 'cj-flaky', title: 'Sometimes red',
      instructions: '<p>A test taps "Load", waits with <code>Thread.sleep(500)</code>, and looks for "Rye loaf". On your computer it is green, on the build server it is red every tenth time. It uses the real menu server. What do you do?</p>',
      options: [
        { text: 'Hand over a fake repository, and leave out the sleep', why: 'The answer is there at once and always the same. Compose waits by itself.' },
        { text: 'Raise it to 5,000', why: 'Slower, and the server can still be down.' },
        { text: 'Run the test three times and take the best result', why: 'Then you will no longer notice real mistakes either.' },
        { text: 'Delete the test', why: 'Better than ignoring it. But here the repair is easy.' }
      ], answer: 0, hint: 'What does the test depend on that you cannot control?' }
  ],
  quiz: [
    { q: 'Which numbers find a mistake in "from 12 pieces"?', options: ['11 and 12', '1 and 100', '12 and 24'], answer: 0, explain: 'Mistakes live at the border.' },
    { q: 'Where do quick tests without Android live?', options: ['src/test', 'src/androidTest', 'src/main'], answer: 0, explain: 'androidTest needs a device.' },
    { q: 'What does a Compose test use to find a button?', options: ['The semantics tree', 'Its position', 'The name of the function'], answer: 0, explain: 'The same tree that TalkBack reads.' },
    { q: 'What is a fake?', options: ['A simple version for tests that says what you want', 'A wrong test', 'A test without assert'], answer: 0, explain: 'It takes the place of the server.' },
    { q: 'What does a screenshot test find?', options: ['Changes that you can see', 'Wrong calculations', 'Slow code'], answer: 0, explain: 'It compares two pictures.' }
  ],
  project: {
    id: 'play-project', title: 'Test and release plan for Android',
    kind: 'decision',
    instructions: '<p>Write the test strategy and release process for the Bakery Android app: which tests run where, how releases are built and signed, and how a release reaches 100% of users safely.</p>',
    prompts: [{ label: 'Tests: what, where, when.', rows: 4 }, { label: 'Build, signing and rollout.', rows: 4 }],
    checklist: ['Local unit tests on every PR; Compose UI tests for checkout on an emulator.', 'Screenshot tests for core components.', 'Release build with R8 tested before upload; mapping uploaded.', 'Upload key in CI; Play App Signing; automatic versionCode.', 'Internal → closed → staged production with vitals monitoring.'],
    model: '<p>Every PR: <code>./gradlew testDebugUnitTest</code> (ViewModels with fakes, <code>runTest</code>, Turbine) and Roborazzi screenshot tests; nightly: Compose UI tests for the checkout on Gradle Managed Devices. Release branch: CI sets <code>versionCode</code> from the build number, runs <code>bundleRelease</code> with R8, signs with the upload key from CI secrets, uploads bundle and mapping to the internal track with Gradle Play Publisher. QA smoke-tests the release build, promote to closed testing, then production at 5% → 20% → 50% → 100% over a week, halting if crash-free users or ANR rate cross thresholds in vitals or Crashlytics.</p>',
    hint: 'Mirror the iOS pipeline from the shipping lesson in Chapter 22; only the tool names change.'
  }
});
