window.LESSONS.push({
  id: 'an-lifecycle',
  title: 'Surviving Android: lifecycle and ViewModel',
  summary: 'Android may take your screen away at any time: at a rotation, when a call comes in, when memory gets short. What an activity goes through, what a ViewModel saves for you, how a screen gets its state from it, and how to test the bad moments.',
  sections: [
    { heading: 'The problem', html: fm`
A customer fills in the order form, turns the phone to show it to a friend, and the form is empty. Another one switches to the banking app to look up a number, comes back after five minutes, and the basket is gone.

Neither of them did anything wrong, and your code has no obvious bug. On Android, a screen is a **guest**. The system throws it out and builds a new one when it wants to. A good app is prepared for that.` },
    { heading: 'How it works', html: fm`
**An activity goes up and down a staircase.** It is the window in which your Compose screens live. Android calls these functions:

- ‹onCreate› → ‹onStart› → ‹onResume›: the window is made, becomes visible, and gets the finger of the user.
- ‹onPause› → ‹onStop›: something is in front of it, or it cannot be seen any more.
- ‹onDestroy›: the window is gone.

You rarely write these functions yourself. But you must know the two moments when things get lost:

**1. A configuration change.** Rotation, dark mode, a new language, a window that gets another size. Android destroys the activity and creates a new one straight away. Everything in ‹remember› is gone.

**2. Process death.** Your app is in the background, and Android needs the memory. It ends the **whole process**, without asking. When the user comes back, the app starts again and is expected to look as before.

**Three places to keep things:**

<table><tr><th></th><th>Rotation</th><th>Process death</th><th>Use it for</th></tr><tr><td>‹remember›</td><td>lost</td><td>lost</td><td>an open menu, an animation</td></tr><tr><td>‹ViewModel›</td><td>kept</td><td>lost</td><td>loaded data, running work, the state of the screen</td></tr><tr><td>‹rememberSaveable›, ‹SavedStateHandle›</td><td>kept</td><td>kept</td><td>small input: text, a number, a chosen id</td></tr><tr><td>Database, DataStore</td><td>kept</td><td>kept</td><td>what must still be there tomorrow, [[#an-saving|lesson 23.17]]</td></tr></table>

**A ViewModel** is an object that belongs to a screen, but does not live inside it. It stands next to the window. If the window is replaced, the new one finds the same ViewModel. In the 3D lab you can rotate a phone and see what falls off the table.` },
    { heading: 'Under the hood', html: fm`
**Who keeps the ViewModel?** Every activity has a ‹ViewModelStore›, a small map. At a configuration change, Android hands this map to the new activity. Only when the user really leaves, by going back or closing the app, is the map cleared, and ‹onCleared()› is called.

**One ViewModel per screen.** With Navigation 3, a decorator gives each entry of the back stack a store of its own. The ViewModel of the product page then lives exactly as long as the page is in the list:

~~~
NavDisplay(
    backStack = backStack,
    entryDecorators = listOf(
        rememberSaveableStateHolderNavEntryDecorator(),
        rememberViewModelStoreNavEntryDecorator()
    ),
    entryProvider = entryProvider { … }
)
~~~

If you leave out the second line, all pages share one store. Then the page of the baguette may show the state of the rye loaf.

**viewModelScope** is a scope for coroutines that is tied to the ViewModel. Work started there goes on during a rotation and is cancelled when the user leaves. ([[kt:structured-concurrency|Structured concurrency]] is a lesson in the Kotlin course.)

**Why collectAsStateWithLifecycle?** An app in the background should not keep listening to the location or the database. This function stops collecting when the screen cannot be seen, and starts again when it can. Together with ‹SharingStarted.WhileSubscribed(5_000)›, the source stops after five seconds without a listener. A rotation takes less than that, so it does not restart anything.` },
    { heading: 'Worked example', html: fm`
~~~
data class OrderUiState(
    val quantity: Int = 1,
    val sending: Boolean = false,
    val message: String? = null
)

class OrderViewModel(
    private val orders: OrderRepository,
    private val saved: SavedStateHandle              // survives process death
) : ViewModel() {

    private val _state = MutableStateFlow(OrderUiState(quantity = saved["quantity"] ?: 1))
    val state: StateFlow<OrderUiState> = _state.asStateFlow()

    fun changeQuantity(quantity: Int) {
        saved["quantity"] = quantity
        _state.update { it.copy(quantity = quantity) }
    }

    fun order() {
        if (_state.value.sending) return             // a double tap
        _state.update { it.copy(sending = true, message = null) }
        viewModelScope.launch {
            val ok = orders.send(_state.value.quantity)
            _state.update { it.copy(sending = false, message = if (ok) "Thank you!" else "No connection. Try again.") }
        }
    }
}

@Composable
fun OrderRoute(viewModel: OrderViewModel = viewModel(factory = orderFactory)) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    OrderScreen(state, onQuantity = viewModel::changeQuantity, onOrder = viewModel::order)
}

@Composable
fun OrderScreen(state: OrderUiState, onQuantity: (Int) -> Unit, onOrder: () -> Unit) { … }
~~~

- One data class describes the whole screen. There is no moment in which "sending" and "message" disagree.
- ‹OrderRoute› knows the ViewModel. ‹OrderScreen› knows only values and functions, so it can be previewed and tested.
- If the phone is rotated while the order is being sent, it is still sent only once, and the new window shows the result.
- The ‹factory› hands over the repository. [[#an-structure|Lesson 23.16]] shows how Hilt writes this for you.` },
    { heading: 'In real tools', html: fm`
- **"Don't keep activities"** (developer options on the phone) destroys each window as soon as you leave it.
- **Simulate process death:** press Home, then run ‹adb shell am kill com.example.bakery›, then open the app from the list of recent apps. Do this once for every screen with input.
- **Logcat** shows ‹onDestroy› and ‹onCreate› if you log them. In the simulated Android Studio of [[#composestate|lesson 23.8]] you have seen exactly that.
- **LeakCanary** warns when something still holds an old activity, see [[#an-performance|lesson 23.25]].
- **Large screens:** with Android 17, apps cannot forbid rotation or resizing on tablets and foldables any more. "We lock it to portrait" is no longer a way out.` },
    { heading: 'Common mistakes', html: fm`
- **Starting work in the composable:** ‹viewModel.load()› directly in the function runs at every recomposition. Start it in the ‹init› of the ViewModel, or in a ‹LaunchedEffect›.
- **Keeping a ‹Context›, an activity or a composable in a ViewModel.** The old window can never be cleared away. That is a memory leak.
- **Creating the ViewModel yourself:** ‹remember { OrderViewModel(…) }›. Then it is an ordinary object that dies at a rotation.
- **Relying on ‹onDestroy› to save data.** At process death it is not called.
- **Putting a list of 500 products into ‹SavedStateHandle›.** There is room for only a few kilobytes. More than that crashes the app with ‹TransactionTooLargeException›.` },
    { heading: 'Best practices', html: fm`
- One ViewModel per screen, one UI state class per ViewModel, one function per thing the user can do.
- Ask for each value: may it be lost at a rotation? At process death? Tomorrow?
- Pass ViewModels only to the topmost composable of a screen. Further down, pass values and functions.
- Test rotation and process death before each release.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: write the order screen above with a fake repository that waits three seconds. Order, and rotate during these seconds. Then remove the ‹SavedStateHandle› lines and try the ‹adb› command.` }
  ],
  recap: [
    'Android can replace a window at any time, and end the whole app in the background.',
    'A ViewModel survives a rotation, but not process death.',
    'Small input goes into rememberSaveable or SavedStateHandle.',
    'One state class describes the screen; functions report what the user does.',
    'viewModelScope ends when the user really leaves.'
  ],
  exercises: [
    {
      id: 'vms-survive', title: 'What survives what?',
      instructions: '<p>Model where Compose state lives. <code>createActivity(process)</code> takes a shared <code>process</code> object <code>{ viewModels: {}, bundle: {} }</code> standing for memory that survives rotation and the saved Bundle. It returns <code>{ remember, rememberSaveable, viewModel, rotate, killProcess }</code>:</p><ul><li><code>remember(key, init)</code>: returns the value stored under <code>key</code> in this activity\'s own slots, creating it with <code>init()</code> the first time. Values are objects so callers can change <code>.value</code>.</li><li><code>rememberSaveable(key, init)</code>: like remember, but on first use in a new activity it restores <code>{ value: bundle[key] }</code> if present. The activity remembers every saveable object it handed out.</li><li><code>viewModel(key, init)</code>: one object per key kept in <code>process.viewModels</code>.</li><li><code>rotate()</code>: first copies every saveable object\'s <code>.value</code> into <code>process.bundle</code>, then returns a <b>new</b> activity for the same process (fresh slots).</li><li><code>killProcess()</code>: saves the Bundle the same way, then returns a new activity for a new process <code>{ viewModels: {}, bundle: copy of the old bundle }</code>.</li></ul>',
      starter: `function createActivity(process) {
  const slots = {};
  const self = {
    remember(k, init) { return slots[k] || (slots[k] = init()); },
    rememberSaveable(k, init) { return self.remember(k, init); },
    viewModel(k, init) { return self.remember(k, init); },
    rotate() { return createActivity(process); },
    killProcess() { return createActivity({ viewModels: {}, bundle: {} }); }
  };
  return self;
}`,
      solution: `function createActivity(process) {
  const slots = {}, saveable = {};
  function save() { Object.keys(saveable).forEach(k => { process.bundle[k] = saveable[k].value; }); }
  const self = {
    remember(k, init) { if (!(k in slots)) slots[k] = init(); return slots[k]; },
    rememberSaveable(k, init) {
      if (!(k in slots)) slots[k] = k in process.bundle ? { value: process.bundle[k] } : init();
      saveable[k] = slots[k];
      return slots[k];
    },
    viewModel(k, init) { if (!(k in process.viewModels)) process.viewModels[k] = init(); return process.viewModels[k]; },
    rotate() { save(); return createActivity(process); },
    killProcess() { save(); return createActivity({ viewModels: {}, bundle: { ...process.bundle } }); }
  };
  return self;
}`,
      tests: `
        const P = () => ({ viewModels: {}, bundle: {} });
        test('remember keeps the same object', () => { const a = createActivity(P()); const s = a.remember('q', () => ({ value: 1 })); s.value = 3; assertEqual(a.remember('q', () => ({ value: 1 })).value, 3); });
        test('rotation resets remember', () => { const a = createActivity(P()); a.remember('q', () => ({ value: 1 })).value = 3; const b = a.rotate(); assertEqual(b.remember('q', () => ({ value: 1 })).value, 1); });
        test('rotation keeps saveable and ViewModel', () => { const a = createActivity(P()); a.rememberSaveable('q', () => ({ value: 1 })).value = 3; a.viewModel('vm', () => ({ value: 'basket' })).value = 'basket(2)'; const b = a.rotate(); assertEqual([b.rememberSaveable('q', () => ({ value: 1 })).value, b.viewModel('vm', () => ({ value: 'basket' })).value], [3, 'basket(2)']); });
        test('process death loses the ViewModel but not saveable', () => { const a = createActivity(P()); a.rememberSaveable('q', () => ({ value: 1 })).value = 5; a.viewModel('vm', () => ({ value: 0 })).value = 9; const b = a.killProcess(); assertEqual([b.rememberSaveable('q', () => ({ value: 1 })).value, b.viewModel('vm', () => ({ value: 0 })).value], [5, 0]); });
        test('latest value is saved', () => { const a = createActivity(P()); const s = a.rememberSaveable('q', () => ({ value: 1 })); s.value = 2; s.value = 7; assertEqual(a.rotate().rememberSaveable('q', () => ({ value: 0 })).value, 7); });
      `,
      hint: 'Saveable values are written to the bundle only when the activity goes away; read back only on first use.'
    },
    { kind: 'scenario', type: 'choice', id: 'cj-wrong-owner', title: 'The wrong bread',
      instructions: '<p>You open the page of the rye loaf, choose 4, go back, and open the baguette. The page says "Baguette", but the quantity is 4. Each page calls <code>viewModel()</code>. What is missing?</p>',
      options: [
        { text: 'The decorator that gives each entry of the back stack its own ViewModel store', why: 'Without it, both pages find the same ViewModel in the store of the activity.' },
        { text: 'remember around viewModel()', why: 'viewModel() already returns the same object at each run. That is not the problem.' },
        { text: 'A call of onCleared() when you go back', why: 'You never call it yourself. It is called when a store is cleared.' },
        { text: 'rememberSaveable for the quantity', why: 'It would hide the symptom. The ViewModel would still be shared.' }
      ], answer: 0, hint: 'In whose store does the ViewModel live?' },
    { kind: 'scenario', type: 'sort', id: 'cj-lost-when', title: 'Where do you keep it?',
      instructions: '<p>For each value, choose the place that is just safe enough.</p>',
      buckets: ['remember', 'ViewModel', 'SavedStateHandle', 'Database'],
      items: [
        { text: 'Is the drop-down menu open?', bucket: 'remember', why: 'If it closes, nobody minds.' },
        { text: '80 products loaded from the server', bucket: 'ViewModel', why: 'Do not load again at a rotation, but too large to save.' },
        { text: 'The search word that was typed', bucket: 'SavedStateHandle', why: 'Small, and annoying to type again.' },
        { text: 'The basket, which should still be there tomorrow', bucket: 'Database', why: 'It must outlive the app.' },
        { text: 'A running upload with its progress', bucket: 'ViewModel', why: 'Work and its state survive the rotation together.' },
        { text: 'The id of the open product', bucket: 'SavedStateHandle', why: 'With the id, everything else can be loaded again.' }
      ], hint: 'What happens at a rotation, after process death, tomorrow?' }
  ],
  quiz: [
    { q: 'You rotate the phone. What happens to the activity?', options: ['It is destroyed and a new one is created', 'It is only drawn again', 'It is paused'], answer: 0, explain: 'That is a configuration change.' },
    { q: 'What does a ViewModel survive?', options: ['A rotation', 'Process death', 'Both'], answer: 0, explain: 'It lives in the memory of the process.' },
    { q: 'Why collectAsStateWithLifecycle?', options: ['It stops collecting when the screen cannot be seen', 'It is needed for StateFlow', 'It saves the state on the disk'], answer: 0, explain: 'That saves battery and data.' },
    { q: 'What must a ViewModel never hold?', options: ['An activity or a composable', 'A repository', 'A StateFlow'], answer: 0, explain: 'The old window could not be cleared away.' },
    { q: 'Which value belongs into SavedStateHandle?', options: ['The id of the open product', 'All products', 'A photo'], answer: 0, explain: 'Only a few kilobytes fit in.' }
  ],
  project: { id: 'an-lifecycle-project', title: 'The interrupted order', kind: 'decision',
    instructions: '<p>A customer writes a note for the baker, chooses a pick-up time and taps "Order". While the order is being sent, a phone call comes in. The call takes ten minutes, and Android ends your app. Write down what the customer should see after coming back, and which value is kept where.</p>',
    prompts: [{ label: 'What is on the screen after the call?', rows: 3 }, { label: 'Each value and its place', rows: 5 }, { label: 'How do you avoid two orders?', rows: 3 }, { label: 'How do you test it?', rows: 2 }],
    checklist: ['Note and time are saved outside of the ViewModel.', 'The app does not simply claim "failed" or "sent".', 'The order has a number that was made on the phone, so that sending twice is harmless.', 'The test uses adb shell am kill or a similar way.', 'The repository or WorkManager owns the sending, not the composable.'],
    model: '<p>After the call, the customer sees the order page with "We are checking your order…", and shortly afterwards "Ordered for 8:00". Note and time are in SavedStateHandle while the customer is typing. When Order is tapped, the order is written into the database with a new random id and the status "waiting". Sending is done by WorkManager, which goes on after process death. The server ignores an order with an id it already knows, so there are never two. The screen shows the status from the database. Test: tap Order in flight mode, press Home, adb shell am kill, switch flight mode off, open the app again.</p>',
    hint: 'What does the app know after its start? Only what was written down before.' }
});
