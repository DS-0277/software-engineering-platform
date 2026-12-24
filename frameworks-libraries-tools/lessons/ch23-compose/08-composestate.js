window.LESSONS.push({
  id: 'composestate',
  title: 'State: remember, save and hoist',
  summary: 'The heart of Compose: values that redraw the screen when they change. mutableStateOf, remember and rememberSaveable, why a plain variable does nothing, passing state down and events up, and who should own which value.',
  sections: [
    { heading: 'The problem', html: fm`
You write a quantity picker. ‹var quantity = 1›, a plus button with ‹quantity++›, a text that shows it. You tap plus, and nothing happens. Tap ten times: still 1.

The value did change. But Compose was never told, and even if it had drawn the text again, the function would have started with 1 again. A screen that follows its data needs data that can **speak up**, and that **survives** the next run of the function.` },
    { heading: 'How it works', html: fm`
**Two helpers, two jobs:**

~~~
var quantity by remember { mutableIntStateOf(1) }
~~~

- ‹mutableIntStateOf(1)› makes a **state object**: a box with a value that tells Compose when it changes. (‹mutableStateOf› for everything that is not a plain number.)
- ‹remember { … }› keeps the box from one run of the function to the next.
- ‹by› lets you write ‹quantity› instead of ‹quantity.value›.

**What survives what?**

<table><tr><th></th><th>Function runs again</th><th>Phone is rotated</th><th>Android ends the app in the background</th></tr><tr><td>‹var x = 1›</td><td>lost</td><td>lost</td><td>lost</td></tr><tr><td>‹remember›</td><td>kept</td><td>lost</td><td>lost</td></tr><tr><td>‹rememberSaveable›</td><td>kept</td><td>kept</td><td>kept</td></tr></table>

Take ‹rememberSaveable› for what a person has typed or chosen: text, a tab, an open section. It is for **small** things: numbers, texts, short lists. Large data belongs in a ViewModel or a database, [[#an-lifecycle|lesson 23.14]].

**State goes down, events go up.** If two composables need the same value, their common parent owns it. It passes the value down and gets a function call back:

~~~
@Composable
fun QuantityPicker(quantity: Int, onQuantityChange: (Int) -> Unit) { … }
~~~

This is called **hoisting**, "lifting up". The picker is now **stateless**: it shows what it gets, and it can be used in the basket, on the product page and in a preview.

In the 3D lab you can watch who is redrawn after a tap. In the simulated Android Studio you repair the picker.` },
    { heading: 'Under the hood', html: fm`
**How does Compose know whom to call?** While a composable runs, Compose writes down which state objects it **reads**. When a value changes, exactly those functions run again. This is called **recomposition**. A function that did not read the value, and whose arguments are the same, is skipped.

So a change does not travel "from top to bottom through everything". One tap can redraw one text.

**The value must really be new.** ‹list.add(bread)› on an ordinary mutable list changes the contents, but the box still holds the same list. Nobody is told. Two cures:

- Make a new list: ‹breads = breads + bread›.
- Take a list that speaks up itself: ‹mutableStateListOf<Bread>()›.

**Values that follow from others are not state.** ‹val total = quantity * price› is calculated at each run and can never be out of date. If the calculation is expensive, ‹remember(quantity, price) { … }› repeats it only when one of the two changes.

‹derivedStateOf› is for a special case: the source changes very often, the result rarely. "Has the list been scrolled past the first item?" changes once, while the scroll position changes a hundred times per second.` },
    { heading: 'Worked example', html: fm`
~~~
@Composable
fun ProductPage(product: Product, onAdd: (Int) -> Unit) {
    var quantity by rememberSaveable { mutableIntStateOf(1) }
    var showDetails by rememberSaveable { mutableStateOf(false) }
    val total = product.price * quantity                       // calculated, not stored

    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(product.name, style = MaterialTheme.typography.headlineMedium)

        QuantityPicker(quantity, onQuantityChange = { quantity = it })

        TextButton(onClick = { showDetails = !showDetails }) {
            Text(if (showDetails) "Hide ingredients" else "Show ingredients")
        }
        if (showDetails) Text(product.ingredients)

        Button(onClick = { onAdd(quantity) }) {
            Text("Add $quantity for \${total.asPounds()}")
        }
    }
}

@Composable
fun QuantityPicker(quantity: Int, onQuantityChange: (Int) -> Unit, modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = { onQuantityChange(quantity - 1) }, enabled = quantity > 1) {
            Icon(Icons.Default.Remove, contentDescription = "One less")
        }
        Text("$quantity", Modifier.widthIn(min = 32.dp), textAlign = TextAlign.Center)
        IconButton(onClick = { onQuantityChange(quantity + 1) }, enabled = quantity < 12) {
            Icon(Icons.Default.Add, contentDescription = "One more")
        }
    }
}
~~~

- There is **one** ‹quantity›. The picker, the button text and the total all follow it.
- The picker does not change anything. It asks for a change, and the page could say no.
- After a rotation, quantity and the open ingredients are still there.` },
    { heading: 'In real tools', html: fm`
- **Layout Inspector** counts how often each composable was recomposed, and how often it was skipped.
- **Android Studio underlines ‹mutableStateOf› without ‹remember›** and explains why.
- **"Don't keep activities"** in the developer options of a phone ends each screen as soon as you leave it. Use it to test what survives.
- **Coming from SwiftUI?** ‹remember { mutableStateOf }› is ‹@State›, and the pair of value and function is ‹@Binding›.` },
    { heading: 'Common mistakes', html: fm`
- **State without ‹remember›.** It speaks up, the function runs again, and starts with the first value again.
- **Two states for one truth**, such as ‹items› and ‹itemCount›. One day they disagree.
- **A copy of a parameter:** ‹var name by remember { mutableStateOf(user.name) }› keeps the old name when the user changes. If you want that to restart, write ‹remember(user.id) { … }›.
- **Changing state while drawing:** ‹quantity++› directly in the composable. It redraws, changes, redraws, without end.
- **Passing the state object itself down** instead of value and function. The child can then change anything.` },
    { heading: 'Best practices', html: fm`
- Keep state as low as possible and as high as necessary: at the lowest parent of all who need it.
- Store as little as you can. Calculate the rest.
- Small things that people have entered: ‹rememberSaveable›.
- Stateless composables are easy to preview and to test. Aim for most of yours.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build the page above. Start with ‹var quantity = 1› and see that nothing happens. Then use ‹remember›, rotate the emulator, and lose the number. Then ‹rememberSaveable›.` }
  ],
  recap: [
    'mutableStateOf speaks up, remember survives the next run of the function.',
    'rememberSaveable also survives rotation and the end of the app in the background.',
    'Only composables that read a changed state run again.',
    'Hoisting: the value goes down, a function call comes up.',
    'What can be calculated is not state.'
  ],
  exercises: [
    { id: 'cj-who-redraws', title: 'Who runs again?',
      instructions: '<p>Write <code>createState(value)</code> and <code>compose(name, fn)</code> to model how Compose finds the readers.</p><ul><li><code>createState(v)</code> returns an object with a <code>value</code> that can be read and set.</li><li><code>compose(name, fn)</code> adds <code>name</code> to the global list <code>runs</code>, then calls <code>fn()</code>. Every state whose <code>value</code> is read during <code>fn</code> remembers this composable.</li><li>If a state is set to a <b>different</b> value, all composables that read it run again. Setting the same value does nothing.</li></ul><p><code>runs</code> is given.</p>',
      starter: `const runs = [];
let current = null;

function createState(value) {
  return { value };
}
function compose(name, fn) {
  runs.push(name);
  fn();
}`,
      solution: `const runs = [];
let current = null;

function createState(value) {
  const readers = new Set();
  return {
    get value() {
      if (current) { readers.add(current); current.reads.push(readers); }
      return value;
    },
    set value(next) {
      if (next === value) return;
      value = next;
      [...readers].forEach(run => run());
    }
  };
}
function compose(name, fn) {
  const run = () => {
    run.reads.forEach(readers => readers.delete(run));
    run.reads = [];
    runs.push(name);
    const before = current;
    current = run;
    fn();
    current = before;
  };
  run.reads = [];
  run();
}`,
      tests: `
        const fresh = () => { runs.length = 0; };
        test('only the reader runs again', () => { fresh(); const q = createState(1); compose('Price', () => {}); compose('Quantity', () => { q.value; }); q.value = 2; assertEqual(runs, ['Price', 'Quantity', 'Quantity']); });
        test('the same value: nothing happens', () => { fresh(); const q = createState(1); compose('Quantity', () => { q.value; }); q.value = 1; assertEqual(runs, ['Quantity']); });
        test('two readers', () => { fresh(); const q = createState(1); compose('A', () => { q.value; }); compose('B', () => { q.value; }); q.value = 5; assertEqual(runs, ['A', 'B', 'A', 'B']); });
        test('it reads the new value', () => { fresh(); const q = createState(1); let shown; compose('Q', () => { shown = q.value; }); q.value = 7; assertEqual(shown, 7); });
        test('a reader can stop reading', () => { fresh(); const open = createState(true), text = createState('a'); compose('Box', () => { if (open.value) text.value; }); open.value = false; text.value = 'b'; assertEqual(runs, ['Box', 'Box']); });
      `,
      hint: 'A getter can note who is running at the moment. Before a composable runs again, take it off the lists of all states it has read, because each run notes anew what it reads.' },
    {
      kind: 'scenario', type: 'choice', id: 'vms-hoist', title: 'The stepper that won\'t talk',
      instructions: '<p>A reusable <code>QuantityStepper()</code> keeps <code>var q by remember { mutableIntStateOf(1) }</code> inside itself. The product screen\'s "Add 1 to basket" button never changes when the user taps +. What is the fix?</p>',
      options: [
        { text: 'Hoist the state: QuantityStepper(quantity, onQuantityChange) and keep the value in the screen or its ViewModel', why: 'The screen owns the value; the stepper only shows it and reports taps.' },
        { text: 'Use rememberSaveable inside the stepper', why: 'Survives rotation, but the parent still can\'t see it.' },
        { text: 'Make q a global variable', why: 'Not observable and shared by every stepper.' },
        { text: 'Call recompose() manually', why: 'There is no such thing; state reads drive recomposition.' }
      ],
      answer: 0,
      hint: 'Who needs to read the value?'
    },
    { kind: 'scenario', type: 'sort', id: 'cj-where-state', title: 'How do you keep it?',
      instructions: '<p>Choose the simplest way that is enough.</p>',
      buckets: ['Calculate it', 'remember', 'rememberSaveable', 'ViewModel or database'],
      items: [
        { text: 'The total price of the basket', bucket: 'Calculate it', why: 'It follows from the items.' },
        { text: 'Whether a small hint is unfolded for a moment', bucket: 'remember', why: 'If it closes at a rotation, nobody minds.' },
        { text: 'The delivery note that somebody is typing', bucket: 'rememberSaveable', why: 'It hurts to type it twice.' },
        { text: '300 products from the server', bucket: 'ViewModel or database', why: 'Too large to save with the screen, and loading again is expensive.' },
        { text: '"3 breads" next to the basket icon', bucket: 'Calculate it', why: 'Count the items.' },
        { text: 'The chosen tab', bucket: 'rememberSaveable', why: 'Small, and people expect to find it again.' }
      ],
      hint: 'Can it be calculated? Would it hurt to lose it? Is it large?' }
  ],
  quiz: [
    { q: 'Why does var q = 1 with q++ in onClick not change the screen?', options: ['Nobody tells Compose about the change', 'onClick is too slow', 'Int cannot change'], answer: 0, explain: 'Only state objects speak up.' },
    { q: 'What does remember do?', options: ['Keeps a value from one run of the function to the next', 'Saves a value on the disk', 'Sends a value to the parent'], answer: 0, explain: 'It is lost at a rotation.' },
    { q: 'After rotating the phone, which value is still there?', options: ['The one in rememberSaveable', 'The one in remember', 'Both'], answer: 0, explain: 'The screen is created again.' },
    { q: 'breads.add(x) on a plain mutable list inside mutableStateOf:', options: ['Changes nothing on the screen', 'Redraws the list', 'Crashes'], answer: 0, explain: 'The box still holds the same list. Set a new one.' },
    { q: 'A stateless composable:', options: ['Gets values and reports events', 'Cannot show changing data', 'Has no parameters'], answer: 0, explain: 'Its parent owns the state.' }
  ],
  project: { id: 'vms-project', title: 'Who owns what?', kind: 'decision',
    instructions: '<p>The order page has: a quantity, a gift switch with a message field, a total that includes £2 for gift wrapping, and a sticky bar at the bottom with the total and "Order". Draw the tree of composables. For every value say: state or calculated, who owns it, and what happens at a rotation.</p>',
    prompts: [{ label: 'The tree', rows: 4 }, { label: 'Values and owners', rows: 5 }, { label: 'After a rotation', rows: 2 }],
    checklist: ['The total is calculated.', 'Quantity and gift live in the common parent of the form and the bar.', 'The message survives a rotation.', 'Children get values and functions, no state objects.', 'The field keeps its text when the switch is off and on again.'],
    model: '<p>OrderPage owns quantity, isGift and message, all with rememberSaveable, because the form and the bottom bar both need them. total = price × quantity + (if isGift 2 else 0) is calculated in OrderPage. OrderForm(quantity, onQuantity, isGift, onGift, message, onMessage) shows the fields. BottomBar(total, onOrder) shows the sum. Because message lives in OrderPage and not in the field, it is still there when somebody switches the gift off and on. After a rotation everything is as before.</p>',
    hint: 'Which two places show the total? Who is the parent of both?' }
});
