window.LESSONS.push({
  id: 'an-forms',
  title: 'Forms and gestures',
  summary: 'Letting people enter things without annoying them: text fields with state, the right keyboard and autofill, checking input at the right moment, switches, choices and dates, and gestures from tap to drag, with a second way for everyone who cannot make them.',
  sections: [
    { heading: 'The problem', html: fm`
Nobody likes forms. The keyboard covers the field. The email field starts with a capital letter. After the first letter a red text shouts "Invalid email!". You press Order, nothing happens, and you do not know why.

All of this can be avoided, mostly with one line each. You have to know the lines.` },
    { heading: 'How it works', html: fm`
**A text field** needs a place for its text, a ‹TextFieldState›:

~~~
val name = rememberTextFieldState()

OutlinedTextField(
    state = name,
    label = { Text("Name") },
    lineLimits = TextFieldLineLimits.SingleLine
)
~~~

‹name.text› is the current text. ‹rememberTextFieldState› also survives a rotation. (In many projects you will meet the older form with ‹value› and ‹onValueChange›. It still works.)

**Help people type less:**

<table><tr><th>Line</th><th>What it does</th></tr><tr><td>‹keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)›</td><td>A keyboard with @, without a capital at the start</td></tr><tr><td>‹imeAction = ImeAction.Next›</td><td>The key at the bottom right goes to the next field</td></tr><tr><td>‹inputTransformation = InputTransformation.maxLengthReject(120)›</td><td>Changes or refuses input while typing</td></tr><tr><td>‹Modifier.semantics { contentType = ContentType.EmailAddress }›</td><td>The phone offers the saved address (autofill)</td></tr><tr><td>‹SecureTextField(state = password)›</td><td>Dots instead of letters</td></tr></table>

**Choosing instead of typing:** ‹Switch› for on and off, ‹Checkbox› for several of many, ‹RadioButton› or ‹SegmentedButton› for one of a few, a menu for one of many, ‹DatePickerDialog› for a day, ‹Slider› for "about this much".

**When to complain.** Show an error when somebody **leaves** a field or presses the button, and remove it as soon as the input is right. Say what to do: "Enter an email address like ana@example.com", and not "Invalid".

**Gestures.** Most are included: buttons, lists and sheets know taps and swipes. For your own things there are modifiers:

- ‹clickable { }› for a tap, ‹combinedClickable(onClick, onLongClick)› for a long press too
- ‹draggable›, ‹transformable› for moving and for zooming with two fingers
- ‹pointerInput { detectTapGestures(onDoubleTap = { … }) }› for everything else` },
    { heading: 'Under the hood', html: fm`
**Why does a text field have its own state object?** The keyboard and your app both work on the same text. The keyboard underlines words, corrects them and moves the cursor, many times per second. In the older form, each letter went to your code and came back. If you answered late, letters jumped around. ‹TextFieldState› is the one place for text, cursor and selection. Your code reads it, and changes it with ‹name.edit { … }›.

**What does the keyboard cover?** With edge to edge, your app draws behind the keyboard. ‹Modifier.imePadding()› adds as much space at the bottom as the keyboard needs. Together with ‹verticalScroll›, the field with the cursor stays visible.

**How does a gesture find its owner?** A finger goes down on a button in a card in a list. All three get the events, from the innermost to the outermost. The first that recognises its gesture "consumes" it, and the others give up. A tap belongs to the button. As soon as the finger moves far enough, the list takes over and scrolls.` },
    { heading: 'Worked example', html: fm`
The order form: an email with a calm check, a gift message, and a button that explains itself.

~~~
@Composable
fun OrderForm(onOrder: (email: String, message: String?) -> Unit, modifier: Modifier = Modifier) {
    val email = rememberTextFieldState()
    val message = rememberTextFieldState()
    var isGift by rememberSaveable { mutableStateOf(false) }
    var showErrors by rememberSaveable { mutableStateOf(false) }

    val emailOk = Patterns.EMAIL_ADDRESS.matcher(email.text).matches()

    Column(
        modifier.verticalScroll(rememberScrollState()).imePadding().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        OutlinedTextField(
            state = email,
            label = { Text("Email") },
            isError = showErrors && !emailOk,
            supportingText = { if (showErrors && !emailOk) Text("Enter an address like ana@example.com") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
            lineLimits = TextFieldLineLimits.SingleLine,
            modifier = Modifier.fillMaxWidth().semantics { contentType = ContentType.EmailAddress }
        )

        Row(
            Modifier.fillMaxWidth().toggleable(isGift, role = Role.Switch, onValueChange = { isGift = it }),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("This is a gift", Modifier.weight(1f))
            Switch(checked = isGift, onCheckedChange = null)
        }
        if (isGift) {
            OutlinedTextField(
                state = message,
                label = { Text("Message on the card") },
                inputTransformation = InputTransformation.maxLengthReject(120),
                supportingText = { Text("\${message.text.length} of 120") },
                modifier = Modifier.fillMaxWidth()
            )
        }
        Button(
            onClick = {
                showErrors = true
                if (emailOk) onOrder(email.text.toString(), message.text.toString().takeIf { isGift })
            },
            modifier = Modifier.fillMaxWidth()
        ) { Text("Order") }
    }
}
~~~

- The button is **always** active. A grey button does not say why it is grey. This one shows what is missing.
- The **whole row** switches the gift, not only the small switch. ‹Switch› itself gets ‹null›, so there is one thing to tap and to read aloud.
- ‹message› lives outside the ‹if›. Switch the gift off and on again: the text is still there.` },
    { heading: 'In real tools', html: fm`
- **The emulator uses your computer's keyboard.** Press Cmd M (Ctrl M) and switch the on-screen keyboard on, or you will not see what it covers.
- **Format while typing**, such as a phone number with spaces: ‹outputTransformation› changes what is shown, not the value.
- **Haptic feedback:** ‹LocalHapticFeedback.current.performHapticFeedback(HapticFeedbackType.Confirm)› gives a short tick.
- **The server checks again.** Your form is for convenience. Somebody can send orders without your app.` },
    { heading: 'Common mistakes', html: fm`
- **Red texts from the first letter on.** Nobody has a finished address after one letter.
- **A placeholder instead of a label.** When you type, it is gone, and nobody knows what the field was for.
- **The keyboard covers the button.** ‹imePadding()› and scrolling are missing.
- **Clearing the form after an error.** Never throw away what somebody has typed.
- **A feature only by swipe or long press.** Many people never find it, and some cannot do it.` },
    { heading: 'Best practices', html: fm`
- Ask for as little as you can. Each field costs customers.
- Right keyboard, autofill, "next" key: three lines that everybody feels.
- Touch areas of at least 48 × 48 dp.
- For every gesture, a visible second way: a button, a menu.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build the form. Then switch on TalkBack in the emulator (Settings, Accessibility) and fill it in with closed eyes.` }
  ],
  recap: [
    'A text field keeps its text in a TextFieldState.',
    'Keyboard type, next key and autofill save people typing.',
    'Show errors when a field is left or the button is pressed, and say what to do.',
    'imePadding and scrolling keep fields above the keyboard.',
    'Every gesture needs a visible second way.'
  ],
  exercises: [
    { id: 'cj-check-form', title: 'Check the form at the right moment',
      instructions: '<p>Write <code>errors(form)</code>. <code>form</code> has <code>email</code>, <code>isGift</code>, <code>message</code>, <code>left</code> (a list of the fields that were already left) and <code>pressed</code> (was the order button pressed?).</p><ul><li>email: needs exactly one <code>@</code> with something before it, and a dot with something on both sides after it. Error: <code>\'Enter an address like ana@example.com\'</code></li><li>message: only for a gift, 1 to 120 characters. Too long: <code>\'Please shorten it by 5 characters\'</code> (with the right number). Empty: <code>\'Write a message or switch the gift off\'</code></li></ul><p>Return an object with the errors that are <b>shown</b>: a field is judged only if it was left or the button was pressed.</p>',
      starter: `function errors(form) {
  const out = {};
  if (!form.email.includes('@')) out.email = 'Enter an address like ana@example.com';
  return out;
}`,
      solution: `function errors(form) {
  const out = {};
  const judge = field => form.pressed || form.left.includes(field);
  if (judge('email') && !/^[^@\\s]+@[^@\\s.]+(\\.[^@\\s.]+)+$/.test(form.email)) out.email = 'Enter an address like ana@example.com';
  if (form.isGift && judge('message')) {
    const n = form.message.length;
    if (n === 0) out.message = 'Write a message or switch the gift off';
    if (n > 120) out.message = 'Please shorten it by ' + (n - 120) + ' characters';
  }
  return out;
}`,
      tests: `
        const F = o => ({ email: 'ana@example.com', isGift: false, message: '', left: [], pressed: false, ...o });
        test('all good', () => assertEqual(errors(F({ pressed: true })), {}));
        test('still typing: silence', () => assertEqual(errors(F({ email: 'a' })), {}));
        test('field was left', () => assertEqual(errors(F({ email: 'ana@', left: ['email'] })), { email: 'Enter an address like ana@example.com' }));
        test('two @', () => assertEqual(errors(F({ email: 'a@b@c.com', pressed: true })), { email: 'Enter an address like ana@example.com' }));
        test('no dot after the @', () => assertEqual(Object.keys(errors(F({ email: 'a.b@c', pressed: true }))), ['email']));
        test('empty gift message', () => assertEqual(errors(F({ isGift: true, pressed: true })), { message: 'Write a message or switch the gift off' }));
        test('too long', () => assertEqual(errors(F({ isGift: true, message: 'x'.repeat(125), left: ['message'] })), { message: 'Please shorten it by 5 characters' }));
        test('not a gift: the message does not matter', () => assertEqual(errors(F({ message: 'x'.repeat(125), pressed: true })), {}));
      `,
      hint: 'Write a small helper first: may this field be judged yet?' },
    { kind: 'scenario', type: 'sort', id: 'cj-control', title: 'Which control?',
      instructions: '<p>Choose the best control for each question.</p>',
      buckets: ['Text field', 'Switch', 'Segmented buttons', 'Picker or menu'],
      items: [
        { text: 'Send me news: yes or no', bucket: 'Switch', why: 'On or off, and it takes effect at once.' },
        { text: 'Pick up or delivery', bucket: 'Segmented buttons', why: 'Two choices, both visible.' },
        { text: 'Day of the pick-up', bucket: 'Picker or menu', why: 'A date picker avoids wrong formats.' },
        { text: 'Message on the card', bucket: 'Text field', why: 'Free words.' },
        { text: 'One of 14 shops', bucket: 'Picker or menu', why: 'Too many for buttons.' }
      ],
      hint: 'How many answers are there, and are they known in advance?' },
    { kind: 'scenario', type: 'choice', id: 'cj-grey-button', title: 'The grey button',
      instructions: '<p>Customers write: "I cannot order, the button does not work." The button is inactive until all fields are right. Someone forgot the house number. What do you change?</p>',
      options: [
        { text: 'Keep the button active; after a press, show what is missing and go to that field', why: 'The form answers the question "why not?".' },
        { text: 'Make the grey darker', why: 'It is easier to see, but the reason is still missing.' },
        { text: 'Show all errors from the start', why: 'Then an empty form is full of red texts.' },
        { text: 'Remove the house number', why: 'The driver needs it.' }
      ],
      answer: 0,
      hint: 'What does a grey button tell you?' }
  ],
  quiz: [
    { q: 'What does rememberTextFieldState hold?', options: ['Text, cursor and selection of a field', 'The colour of the field', 'The error message'], answer: 0, explain: 'One place for the keyboard and your code.' },
    { q: 'When should "wrong email" appear?', options: ['After leaving the field or pressing the button', 'After the first letter', 'Never'], answer: 0, explain: 'While typing, every address is unfinished.' },
    { q: 'What does imePadding() do?', options: ['Adds space for the keyboard', 'Makes the text larger', 'Hides the keyboard'], answer: 0, explain: 'IME is the name for on-screen keyboards.' },
    { q: 'Why is a placeholder no replacement for a label?', options: ['It disappears when you type', 'It cannot be translated', 'It is too long'], answer: 0, explain: 'Then nobody knows what the field is for.' },
    { q: 'You delete by swiping. What else is needed?', options: ['A visible way, such as a button or menu', 'A longer animation', 'Nothing'], answer: 0, explain: 'Not everyone finds or can do the swipe.' }
  ],
  project: { id: 'cj-forms-project', title: 'Order a birthday cake', kind: 'decision',
    instructions: '<p>Design the form for a birthday cake: size, flavour, text on the cake (at most 30 characters), day of pick-up (at least two days ahead), phone number. For every field: control, keyboard, check and message. Then say what the button does.</p>',
    prompts: [{ label: 'Fields', rows: 6 }, { label: 'Checks and messages', rows: 4 }, { label: 'The button', rows: 2 }],
    checklist: ['Few text fields; choices where the answers are known.', 'The date picker does not offer impossible days.', 'Characters are counted while typing.', 'Phone keyboard and autofill.', 'The button is active and explains what is missing.'],
    model: '<p>Size: segmented buttons 6, 10, 16 people. Flavour: a menu with pictures. Text: a field with maxLengthReject(30) and "12 of 30". Day: a date picker in which days before the day after tomorrow and Sundays cannot be chosen. Phone: KeyboardType.Phone, autofill, checked when the field is left: "Enter a number we can call". The button "Order for £34" is always active; if something is missing, it scrolls there and shows the message. All values survive a rotation.</p>',
    hint: 'Which mistakes can you make impossible, so that no message is needed?' }
});
