window.LESSONS.push({
  id: 'sw-forms',
  title: 'Forms, input and gestures',
  summary: 'Asking people for something: Form and its controls, text fields with the right keyboard, moving the focus, checking input at the right moment, sending only once, and taps, long presses and drags for everything that is not a control.',
  sections: [
    { heading: 'The problem', html: fm`
A form is where an app loses people. The keyboard covers the field. The Order button is grey, and nobody says why. An error appears while you are still typing your address. You tap twice because nothing happens, and get two cakes.

SwiftUI gives you the controls. The behaviour is up to you, and this lesson shows a version that people like.` },
    { heading: 'How it works', html: fm`
**‹Form›** arranges controls the way people know them from Settings. Each control edits a value of yours through a binding, the ‹$›:

~~~
Form {
    Section("Your order") {
        TextField("Name", text: $name)
        Picker("Pick up", selection: $shop) {
            ForEach(Shop.allCases) { Text($0.title).tag($0) }
        }
        DatePicker("When", selection: $date, in: Date.now...)
        Stepper("Croissants: \(count)", value: $count, in: 1...24)
        Toggle("Gift wrap", isOn: $isGift)
    }
}
~~~

**The right keyboard** saves people work:

- ‹.keyboardType(.phonePad)›, ‹.emailAddress›, ‹.decimalPad›
- ‹.textContentType(.name)›, ‹.emailAddress›, ‹.oneTimeCode›: iOS offers to fill it in
- ‹.textInputAutocapitalization(.never)› and ‹.autocorrectionDisabled()› for emails and codes
- ‹SecureField› for passwords

**The focus** is the field that receives the keys. You can read it and set it:

~~~
enum Field { case name, phone }
@FocusState private var focus: Field?

TextField("Name", text: $name)
    .focused($focus, equals: .name)
    .submitLabel(.next)
    .onSubmit { focus = .phone }          // Return goes to the next field
~~~

‹focus = nil› closes the keyboard.

**When to check?** Not at the first letter. Check a field when the person leaves it, and check everything when they tap the button. Once an error is shown, take it away as soon as it is repaired.

**Gestures** are for things that are not controls:

<table><tr><th>Gesture</th><th>Code</th></tr><tr><td>Tap</td><td>‹.onTapGesture { }›. Better: a ‹Button›</td></tr><tr><td>Double tap</td><td>‹.onTapGesture(count: 2) { }›</td></tr><tr><td>Long press with choices</td><td>‹.contextMenu { }›</td></tr><tr><td>Drag</td><td>‹.gesture(DragGesture().onChanged { }.onEnded { })›</td></tr><tr><td>Pinch</td><td>‹.gesture(MagnifyGesture())›</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**A binding is a pair of instructions**: how to read a value, and how to write it. ‹TextField› never stores your text. For each letter it calls the writing part, your state changes, and the field shows what it reads back. This is why you can put rules in between:

~~~
TextField("Voucher", text: Binding(
    get: { voucher },
    set: { voucher = String($0.uppercased().prefix(8)) }
))
~~~

**Numbers and dates** have their own fields: ‹TextField("Amount", value: $amount, format: .number)›. The value changes only when the text makes sense, and the format follows the country of the user.

**Which gesture wins?** If a view and its parent both listen, the inner one goes first. ‹.highPriorityGesture› turns that around, and ‹.simultaneousGesture› lets both work. A drag inside a ‹ScrollView› competes with scrolling. Give it a ‹minimumDistance›, or start it with a long press.

**Why a ‹Button› and not a tap gesture?** A button reacts while the finger is down, works with a keyboard, and VoiceOver announces it as a button. With ‹.onTapGesture› you would have to add all of that yourself.` },
    { heading: 'Worked example', html: fm`
~~~
struct OrderForm: View {
    enum Field { case name, phone }

    @State private var name = ""
    @State private var phone = ""
    @State private var showErrors = false
    @State private var isSending = false
    @FocusState private var focus: Field?
    let send: (String, String) async -> Void

    private var nameError: String? {
        name.trimmingCharacters(in: .whitespaces).isEmpty ? "Please enter your name" : nil
    }
    private var phoneError: String? {
        phone.filter(\.isNumber).count < 9 ? "At least 9 digits, for example 020 7946 0000" : nil
    }

    var body: some View {
        Form {
            Section {
                TextField("Name", text: $name)
                    .textContentType(.name)
                    .focused($focus, equals: .name)
                    .submitLabel(.next)
                    .onSubmit { focus = .phone }
                if showErrors, let nameError { ErrorText(nameError) }

                TextField("Phone", text: $phone)
                    .keyboardType(.phonePad)
                    .textContentType(.telephoneNumber)
                    .focused($focus, equals: .phone)
                if showErrors, let phoneError { ErrorText(phoneError) }
            }
            Button(isSending ? "Sending…" : "Order") { submit() }
                .disabled(isSending)
        }
    }

    private func submit() {
        showErrors = true
        if nameError != nil { focus = .name; return }
        if phoneError != nil { focus = .phone; return }
        isSending = true
        Task {
            await send(name, phone)
            isSending = false
        }
    }
}
~~~

- The errors are **calculated** from the input. There is no second value that could be out of date.
- They appear after the first try, and vanish the moment the input is right.
- The button is never grey without a reason. A tap leads to the first problem.
- ‹isSending› prevents the second cake.` },
    { heading: 'In real tools', html: fm`
- **The keyboard in a simulated device**: if it does not appear, the Mac's keyboard is connected. Device Hub can switch that off. Test with the keyboard on the screen, because it covers half of it.
- **‹Form› scrolls** the active field above the keyboard by itself. In your own ‹ScrollView›, add ‹.scrollDismissesKeyboard(.interactively)›.
- **A Done button for the number pad**, which has no Return key: ‹.toolbar { ToolbarItemGroup(placement: .keyboard) { Spacer(); Button("Done") { focus = nil } } }›.
- **‹.sensoryFeedback(.success, trigger: orderID)›** gives a small tap in the hand when the order is through.` },
    { heading: 'Common mistakes', html: fm`
- **A grey button without an explanation.** People do not know what is missing.
- **Red text after the first letter.** Nobody has a valid phone number after one digit.
- **Only a red border.** Not everyone sees red. Say it in words, next to the field.
- **Strict patterns for names and emails.** There are more kinds than you think.
- **Actions that exist only as a gesture.** A swipe or a long press is invisible. Offer the action somewhere else too.
- **A picker that ignores the choice**, because ‹.tag› has another type than ‹selection›.` },
    { heading: 'Best practices', html: fm`
- Ask only for what you need today.
- Choose the keyboard and the content type for each field.
- Say how to repair a mistake, not only that there is one.
- Block the second tap while sending, and keep the input if it fails.
- Fill in the form once with the largest text and once with VoiceOver.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: build ‹OrderForm› with ‹send: { _, _ in try? await Task.sleep(for: .seconds(2)) }›. ‹ErrorText› is a ‹Text› with ‹.font(.footnote)› and ‹.foregroundStyle(.red)›. Then run it in Device Hub and go through the form with the Return key only.` }
  ],
  recap: [
    'Controls edit your values through a binding, the $.',
    'Choose the keyboard and content type; move the focus with @FocusState.',
    'Calculate errors from the input, and show them after the first try.',
    'Prevent sending twice, and keep the input if it fails.',
    'Use a Button for taps; gestures are extras, never the only way.'
  ],
  exercises: [
    { id: 'swo-form', title: 'Errors at the right moment',
      instructions: '<p>Write <code>createForm(rules)</code>. <code>rules</code> maps a field to a function that returns an error text or <code>null</code>. The form has:</p><ul><li><code>set(field, value)</code></li><li><code>visibleErrors()</code>: an object with the current errors. It is empty until <code>submit</code> was called once. After that, it always follows the input.</li><li><code>submit()</code>: returns <code>{ sent: true, values }</code> if all is well, otherwise <code>{ sent: false, focus: firstFieldWithError }</code>, in the order of <code>rules</code>.</li></ul><p>Fields start as an empty string.</p>',
      starter: `function createForm(rules) {
  const values = {};
  return {
    set(field, value) { values[field] = value; },
    visibleErrors() { return {}; },
    submit() { return { sent: true, values }; }
  };
}`,
      solution: `function createForm(rules) {
  const values = {}, fields = Object.keys(rules);
  let tried = false;
  fields.forEach(f => { values[f] = ''; });
  function errors() {
    const out = {};
    fields.forEach(f => { const e = rules[f](values[f]); if (e) out[f] = e; });
    return out;
  }
  return {
    set(field, value) { values[field] = value; },
    visibleErrors() { return tried ? errors() : {}; },
    submit() {
      tried = true;
      const first = fields.find(f => f in errors());
      return first ? { sent: false, focus: first } : { sent: true, values: { ...values } };
    }
  };
}`,
      tests: `
        const rules = { name: v => v.trim() ? null : 'Please enter your name', phone: v => v.replace(/\\D/g, '').length >= 9 ? null : 'At least 9 digits' };
        test('quiet while typing', () => { const f = createForm(rules); f.set('phone', '0'); assertEqual(f.visibleErrors(), {}); });
        test('the first try shows all errors and names the first field', () => { const f = createForm(rules); assertEqual(f.submit(), { sent: false, focus: 'name' }); assertEqual(f.visibleErrors(), { name: 'Please enter your name', phone: 'At least 9 digits' }); });
        test('errors vanish as soon as they are repaired', () => { const f = createForm(rules); f.submit(); f.set('name', 'Ana'); assertEqual(f.visibleErrors(), { phone: 'At least 9 digits' }); assertEqual(f.submit().focus, 'phone'); });
        test('sends when all is well', () => { const f = createForm(rules); f.set('name', 'Ana'); f.set('phone', '020 7946 0000'); assertEqual(f.submit(), { sent: true, values: { name: 'Ana', phone: '020 7946 0000' } }); });
      `,
      hint: 'One flag, tried, decides if errors are visible. Calculate the errors, never store them.' },
    { kind: 'scenario', type: 'choice', id: 'swo-twice', title: 'Two cakes instead of one',
      instructions: '<p>On a slow network, some customers get two orders. What is the best repair?</p>',
      options: [
        { text: 'Disable the button while sending and send an order number that the server accepts only once', why: 'The button stops impatient fingers, and the server is safe even if a request is repeated.' },
        { text: 'Make the button smaller', why: 'People would still tap twice.' },
        { text: 'Use a double tap to order', why: 'Nobody would find it.' },
        { text: 'Write "Tap only once" above the button', why: 'It moves your problem to the customer.' }
      ],
      answer: 0,
      hint: 'Think of the finger and of the network.' },
    { kind: 'scenario', type: 'sort', id: 'swo-control', title: 'Which control?',
      instructions: '<p>Choose the control that fits the question.</p>',
      buckets: ['Toggle', 'Picker', 'Stepper', 'TextField', 'DatePicker'],
      items: [
        { text: 'Gift wrap: yes or no', bucket: 'Toggle', why: 'Two states, effective at once.' },
        { text: 'Which of our six shops?', bucket: 'Picker', why: 'One of a few known answers.' },
        { text: 'How many rolls, usually 2 to 6?', bucket: 'Stepper', why: 'Small numbers with small steps.' },
        { text: 'The text on the birthday cake', bucket: 'TextField', why: 'Free text.' },
        { text: 'Pick-up on Saturday morning', bucket: 'DatePicker', why: 'It can also forbid days in the past.' }
      ],
      hint: 'Can you list all the answers? Then nobody should have to type.' }
  ],
  quiz: [
    { q: 'What does the $ in TextField("Name", text: $name) pass on?', options: ['A way to read and write the value', 'A copy of the text', 'The price'], answer: 0, explain: 'It is a binding.' },
    { q: 'How do you move the keyboard to the next field?', options: ['Set the @FocusState value', 'Rebuild the form', 'It is not possible'], answer: 0, explain: 'For example focus = .phone in onSubmit.' },
    { q: 'When should the first error message appear?', options: ['When the person leaves the field or tries to send', 'At the first letter', 'After sending, from the server only'], answer: 0, explain: 'And it should vanish as soon as it is repaired.' },
    { q: 'Why is Button better than onTapGesture for an action?', options: ['VoiceOver and keyboards understand it', 'It is faster', 'Gestures work only on iPads'], answer: 0, explain: 'It also shows that it is pressed.' },
    { q: 'A Picker does not react to a choice. What is a likely cause?', options: ['The tag has another type than the selection', 'The list is too long', 'The form has no section'], answer: 0, explain: 'If selection is optional, the tags must be optional too.' }
  ],
  project: { id: 'swo-project', title: 'Order a birthday cake', kind: 'decision',
    instructions: '<p>Plan the form for a birthday cake: size, flavour, text on the cake (at most 30 letters), candles, pick-up day (two days ahead at the earliest) and a phone number.</p>',
    prompts: [{ label: 'Each question with its control', rows: 6 }, { label: 'Checks and messages', rows: 4 }, { label: 'What happens at the tap, and if sending fails', rows: 3 }],
    checklist: ['Pickers for size and flavour.', 'A counter or limit for the text.', 'The date control does not offer days that are too early.', 'Messages say how to repair the mistake.', 'No second order by a second tap.', 'The input is still there after a failure.'],
    model: '<p>Size: a segmented Picker (S, M, L). Flavour: Picker. Text: TextField with "12 of 30" below it, longer text is cut while typing. Candles: Stepper from 0 to 99. Day: DatePicker with a range that starts in two days. Phone: phone keyboard and content type. Checks: only the phone can really be wrong, "At least 9 digits, so that we can call you". At the tap: show errors and move the focus to the first one; otherwise the button says "Sending…" and is off. If it fails: a message with Try again, and every field as it was.</p>',
    hint: 'The best check is a control that does not allow the mistake.' }
});
