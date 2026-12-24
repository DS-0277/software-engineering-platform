window.LESSONS.push({
  id: 'kotlinprimer',
  title: 'Reading Kotlin in Compose code',
  summary: 'The parts of Kotlin that every Compose screen uses, explained on one real screen: functions that make UI, named and default arguments, trailing lambdas, by, nullable values, data classes and extension functions. For the whole language, there is a Kotlin course.',
  sections: [
    { heading: 'The problem', html: fm`
You open a Compose file for the first time and see this: round brackets, then curly brackets, a word ‹by› that nobody explained, dots at the start of a line, and a ‹{ it }› from nowhere. It is ordinary Kotlin, but Compose uses some parts of it much more than other programs do.

This lesson explains only those parts, so that you can **read** the chapter. To **learn** the language, take the [[kt:kt-start|Kotlin course]] in this library. Its code runs in your browser.` },
    { heading: 'How it works', html: fm`
Eight things to recognise. The infographic shows all of them on one screen.

**1. A composable is a function.** ‹@Composable› in front of ‹fun› means: this function describes a part of the screen. Its name starts with a capital letter, and it returns nothing.

**2. Named and default arguments.** ‹Text("Rye", fontSize = 20.sp)› names the argument it sets and leaves out the other twenty, because they have default values. More in [[kt:functions|Functions]].

**3. The trailing lambda.** A lambda is a piece of code in curly brackets that you hand over. If it is the last argument, it may stand outside the round brackets. If it is the only one, the round brackets disappear:

~~~
Column(content = { Text("Rye") })
Column() { Text("Rye") }
Column { Text("Rye") }        // all three are the same
~~~

This one rule makes Compose code look like nested boxes. More in [[kt:lambdas|Lambdas]].

**4. ‹it›.** A lambda with one parameter may leave out its name and call it ‹it›: ‹onValueChange = { name = it }›.

**5. ‹val›, ‹var› and ‹by›.** ‹val› cannot be set again, ‹var› can. ‹by› hands the reading and writing of a variable to a helper. In ‹var count by remember { mutableStateOf(0) }› the helper is Compose's state, which redraws the screen. More in [[kt:delegated-properties|Delegated Properties]].

**6. Question marks.** ‹String?› may be empty, that is, ‹null›. ‹user?.name› asks only if there is a user. ‹?: "Guest"› gives an answer when there is nothing. More in [[kt:safe-calls|Safe Calls]].

**7. Data classes.** ‹data class Bread(val id: Int, val name: String)› holds values. ‹bread.copy(name = "Rye")› makes a changed copy and leaves the old one alone.

**8. Extension functions.** ‹Modifier.padding(16.dp)› and ‹16.dp› itself are functions added to a type from outside. They read as if they belonged to it.` },
    { heading: 'Under the hood', html: fm`
**Why does a composable return nothing?** ‹Text("Rye")› looks like a value that somebody throws away. In fact the call itself does the work: it tells Compose "here is a text", and Compose writes it down in its own list. A plugin of the Kotlin compiler changes every ‹@Composable› function during the build and adds a hidden parameter, the notebook to write in. That is also why you can call a composable only from another composable.

**Why can ‹if› and ‹for› stand between the texts?** Because it is ordinary code. If the ‹if› is false, the call does not happen, and the text is not written down. There is no special language for screens to learn, as in XML or HTML templates.

**Scopes.** Inside ‹Row { … }› you may write ‹Modifier.weight(1f)›, and outside you may not. The lambda runs with an invisible helper called ‹RowScope›, and ‹weight› belongs to it. The Kotlin course explains these [[kt:receivers|lambdas with a receiver]].` },
    { heading: 'Worked example', html: fm`
Read this screen aloud, line by line, and use the numbers from above:

~~~
data class Bread(val id: Int, val name: String, val origin: String?)      // 7, 6

@Composable                                                               // 1
fun BreadCard(bread: Bread, onOrder: (Int) -> Unit, modifier: Modifier = Modifier) {   // 2
    var amount by remember { mutableIntStateOf(1) }                       // 5

    Column(modifier.padding(16.dp)) {                                     // 3, 8
        Text(bread.name, fontSize = 20.sp)                                // 2
        Text(bread.origin ?: "Our own recipe")                            // 6
        if (amount > 5) Text("That is a lot of bread")
        Button(onClick = { amount++ }) { Text("More") }                   // 3
        Button(onClick = { onOrder(amount) }) { Text("Order $amount") }
    }
}
~~~

- ‹onOrder: (Int) -> Unit› is a parameter that is itself a function: it takes a number and returns nothing. The card does not know what "order" means. It only reports it.
- ‹Button› gets two lambdas. The first, in round brackets, runs at a tap. The second, outside, describes what stands on the button.
- ‹"Order $amount"› puts the value into the text.
- ‹modifier: Modifier = Modifier› lets the caller add spacing or a size. If the caller says nothing, an empty modifier is used.` },
    { heading: 'In real tools', html: fm`
- **Hold Cmd (Ctrl on Windows) and click a name** in Android Studio to see where it is defined. It is the fastest way to answer "what is this?".
- **Small grey hints** in the editor show names of arguments and types that the code leaves out.
- **Alt Enter** on a red or yellow line offers repairs, such as a missing import.
- **Imports matter for ‹by›.** It needs ‹androidx.compose.runtime.getValue› and ‹setValue›. Alt Enter adds them.` },
    { heading: 'Common mistakes', html: fm`
- **‹onClick = amount++›** without curly brackets. That runs at once and passes a result on. A tap needs a lambda: ‹{ amount++ }›.
- **‹onClick = { order }›.** It mentions the function but does not call it. Write ‹{ order() }› or ‹onClick = order›.
- **‹!!›** to silence a red line. It says "trust me, not null", and the app crashes when you are wrong.
- **Calling ‹Text(…)› inside ‹onClick›.** A tap is not part of the drawing. Change a value there, and let the screen show it.` },
    { heading: 'Best practices', html: fm`
- Name the arguments, except for the obvious first one.
- Put events as functions in the parameters: ‹onOrder›, ‹onBack›.
- Always offer a ‹modifier› parameter, as the first one with a default value.
- Prefer ‹val› and ‹copy› to changing objects. Compose notices new values, not secret changes.` }
  ],
  recap: [
    'A composable is a function that describes a part of the screen when it is called.',
    'Curly brackets after a call are a lambda, handed over as the last argument.',
    'by connects a variable to a helper, usually Compose\'s state.',
    '? and ?: deal with values that may be missing.',
    'onClick needs a lambda: { do it later }.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'choice', id: 'kt-null', title: 'Read the Kotlin',
      instructions: '<p>What does this print?</p><pre><code>data class User(val id: Int, val nickname: String?)\nval users = listOf(User(1, "Ana"), User(2, null))\nprintln(users.map { it.nickname?.uppercase() ?: "GUEST" })</code></pre>',
      options: [
        { text: '[ANA, GUEST]', why: 'The safe call gives null for user 2, and ?: replaces it.' },
        { text: '[ANA, null]', why: 'The Elvis operator replaces the null.' },
        { text: 'It throws NullPointerException', why: 'No !! is used.' },
        { text: '[Ana, Guest]', why: 'uppercase() and the literal "GUEST".' }
      ],
      answer: 0,
      hint: 'Follow user 2 through ?. and then ?:.'
    },
    { kind: 'scenario', type: 'sort', id: 'cj-kotlin-parts', title: 'Name the part',
      instructions: '<p>Which part of Kotlin is it?</p>',
      buckets: ['Trailing lambda', 'Named argument', 'Extension function', 'Null handling'],
      items: [
        { text: 'Row { … }', bucket: 'Trailing lambda', why: 'The content is the last argument, so it stands outside.' },
        { text: 'fontSize = 20.sp', bucket: 'Named argument', why: 'It sets one of many arguments by its name.' },
        { text: 'bread.origin ?: "Our own recipe"', bucket: 'Null handling', why: 'A second choice if there is no origin.' },
        { text: 'price.asPounds()', bucket: 'Extension function', why: 'A function of your own, added to Double.' },
        { text: 'order?.shelf', bucket: 'Null handling', why: 'Ask only if there is an order.' },
        { text: 'LazyColumn { items(breads) { … } }', bucket: 'Trailing lambda', why: 'Two of them, one inside the other.' }
      ],
      hint: 'Look at the shape: {}, name =, a dot with a function, or a question mark.' },
    { id: 'cj-composer', title: 'The invisible notebook',
      instructions: '<p>Model how composables write themselves down. Write <code>compose(content)</code>: it calls <code>content(ui)</code> and returns the list of lines that were written. <code>ui</code> has two functions:</p><ul><li><code>ui.text(words)</code> writes the words.</li><li><code>ui.column(inner)</code> writes <code>\'Column\'</code>, then calls <code>inner()</code>. Everything written inside is indented by two more spaces.</li></ul>',
      starter: `function compose(content) {
  const lines = [];
  const ui = {
    text(words) { lines.push(words); },
    column(inner) { inner(); }
  };
  content(ui);
  return lines;
}`,
      solution: `function compose(content) {
  const lines = [];
  let depth = 0;
  const write = words => lines.push('  '.repeat(depth) + words);
  const ui = {
    text(words) { write(words); },
    column(inner) { write('Column'); depth++; inner(); depth--; }
  };
  content(ui);
  return lines;
}`,
      tests: `
        test('one text', () => assertEqual(compose(ui => ui.text('Rye')), ['Rye']));
        test('a column', () => assertEqual(compose(ui => ui.column(() => { ui.text('Rye'); ui.text('£3.20'); })), ['Column', '  Rye', '  £3.20']));
        test('column in a column, then outside again', () => assertEqual(compose(ui => { ui.column(() => { ui.column(() => ui.text('a')); ui.text('b'); }); ui.text('c'); }), ['Column', '  Column', '    a', '  b', 'c']));
        test('if is ordinary code', () => { const many = false; assertEqual(compose(ui => ui.column(() => { ui.text('Rye'); if (many) ui.text('That is a lot'); })), ['Column', '  Rye']); });
        test('for is ordinary code', () => assertEqual(compose(ui => { for (const b of ['Rye', 'Baguette']) ui.text(b); }), ['Rye', 'Baguette']));
      `,
      hint: 'Keep a depth. Add one before the inner call, and take it away after.' }
  ],
  quiz: [
    { q: 'What are the curly brackets in Column { … }?', options: ['A lambda, passed as the last argument', 'The body of a class', 'A list'], answer: 0, explain: 'Column(content = { … }) is the long form.' },
    { q: 'What does it mean in onValueChange = { name = it }?', options: ['The one value that the lambda receives', 'The text field', 'The screen'], answer: 0, explain: 'Here: the new text.' },
    { q: 'What does ?: do in name ?: "Guest"?', options: ['Gives "Guest" when name is null', 'Throws an error when name is null', 'Compares the two'], answer: 0, explain: 'It is the second choice.' },
    { q: 'Where can you call a @Composable function?', options: ['In another @Composable function', 'Anywhere', 'Only in MainActivity'], answer: 0, explain: 'It needs the hidden notebook.' },
    { q: 'onClick = order() is wrong because:', options: ['order runs while the screen is drawn, not at the tap', 'order needs a name', 'Buttons cannot call functions'], answer: 0, explain: 'Write { order() } or just order.' }
  ],
  project: { id: 'cj-read-project', title: 'Explain a screen to a colleague', kind: 'decision',
    instructions: '<p>A colleague who knows JavaScript, but no Kotlin, will read <code>BreadCard</code> from the worked example tomorrow. Write the explanation: what the card shows, what happens at each tap, and the three pieces of Kotlin that will surprise them most.</p>',
    prompts: [{ label: 'What it shows and what happens', rows: 4 }, { label: 'Three surprises', rows: 4 }],
    checklist: ['The card is a function that is called again when amount changes.', 'onOrder is a function passed in from outside.', 'Trailing lambda explained.', 'by explained as "handled by a helper".', '? and ?: or the default modifier explained.'],
    model: '<p>The card shows the name, the origin (or "Our own recipe"), a warning above five, and two buttons. "More" adds one, and the function runs again with the new number. "Order" calls the function onOrder that the card got from its parent. Surprises: 1. Curly brackets after a call are just the last argument, like a callback in JavaScript. 2. by means that reading and writing the variable goes through a helper that tells Compose to redraw. 3. origin is a String?, so Kotlin forces us to say what happens when it is missing: ?: is close to ?? in JavaScript.</p>',
    hint: 'Compare each thing with something they know from JavaScript.' }
});
