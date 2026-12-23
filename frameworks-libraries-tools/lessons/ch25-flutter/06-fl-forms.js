window.LESSONS.push({
  id: 'fl-forms',
  title: 'Forms, input and gestures',
  summary: 'Text fields and their controllers, validating a whole form, keyboards that fit the field, moving the focus, dropdowns, switches and dates, reacting to taps, long presses and drags, and preventing a double order.',
  sections: [
    { heading: 'The problem', html: fm`
A customer orders a birthday cake: name, phone number, date, a text on the cake. Everybody dislikes forms, and phones make them harder. The wrong keyboard appears, it covers the button, an error message comes too early, and after a slow second tap there are two cakes.

The widgets for input are simple. A form that feels good is made of the details around them.` },
    { heading: 'How it works', html: fm`
**Text.** ‹TextField› is one box. ‹TextFormField› is the same box with a place in a ‹Form›. What the user typed lives in a **controller**:

~~~
final name = TextEditingController();     // a field of your State; dispose it!
TextFormField(controller: name, decoration: const InputDecoration(labelText: 'Name'))
// later: name.text
~~~

**Validation.** Every field in a ‹Form› can have a ‹validator›. It gets the text and returns an error message, or ‹null› when all is well. A ‹GlobalKey› gives you access to the form:

~~~
final form = GlobalKey<FormState>();

Form(key: form, child: Column(children: [ ...fields... ]))

if (form.currentState!.validate()) { send(); }    // runs every validator and shows the messages
~~~

‹autovalidateMode: .onUnfocus› checks a field when the user leaves it. That is a good moment: not while they are still typing, and not only at the end.

**The right keyboard.** ‹keyboardType: .phone›, ‹.emailAddress› or ‹.number›. ‹textInputAction: .next› puts a "next" key on it. ‹autofillHints› lets the phone fill in an address. ‹obscureText: true› hides a password. ‹inputFormatters› refuse characters while typing.

**Other input.** ‹Checkbox›, ‹Switch›, ‹Slider›, ‹RadioGroup›, ‹DropdownMenu›, ‹SegmentedButton›. They all have the same shape: you give them a value and ‹onChanged› (or ‹onSelected›), and keep the value in your State. ‹showDatePicker› opens a calendar and gives back a [[futures|Future]] with the chosen date, or ‹null›.

**Gestures.** Buttons have ‹onPressed›. For anything else there are two widgets: ‹InkWell› shows a ripple when you tap it, and ‹GestureDetector› shows nothing but knows many gestures: ‹onTap›, ‹onDoubleTap›, ‹onLongPress›, ‹onPanUpdate› for dragging.` },
    { heading: 'Under the hood', html: fm`
A controller is a [[#fl-provider|ChangeNotifier]]: an object that others can listen to. The text field listens to it and draws the text. You can listen too, or set ‹name.text = 'Dara'› and the field follows.

**Focus** is a tree of its own. Exactly one node has the focus and gets the keys. ‹FocusNode.requestFocus()› moves it, and ‹FocusScope.of(context).unfocus()› lets go, which closes the keyboard. On a desktop, the Tab key walks through the same tree. A form that works with "next" on a phone also works with Tab.

When you touch the screen, Flutter finds all the widgets below your finger and asks each one for its gesture recognisers. They compete in the **gesture arena**. A tap and a scroll both start with a finger going down. If it moves more than 18 pixels, the scroll wins and the tap is cancelled. That is why you can scroll a list of buttons without pressing them.` },
    { heading: 'Worked example', html: fm`
A complete order form for a cake. Look at four details:

- the fields check themselves when you leave them, and all together when you press the button,
- the button shows a spinner and is switched off while the order is being sent, so a second tap does nothing,
- ‹if (!mounted) return;› after the ‹await›,
- both controllers are disposed.` },
    { heading: 'In real tools', html: fm`
- **reactive_forms** and **flutter_form_builder** help with very large forms.
- **mask_text_input_formatter** formats phone numbers and card numbers while you type.
- For payments, use the ready-made screens of the payment provider. Card numbers should not pass through your own code.
- Always check the input again on the server. An app can be changed, and a request can be sent without your app.` },
    { heading: 'Common mistakes', html: fm`
- **A controller made inside ‹build›.** Every rebuild makes a new, empty one, and the text disappears. Make it a field of the State.
- **Forgetting to dispose the controllers.**
- **A form in a Column that does not scroll.** The keyboard takes half of the screen, and stripes appear. Use a ‹ListView› or ‹SingleChildScrollView›.
- **"Invalid input" as a message.** Say what is expected: "8 digits, for example 012 345 678".
- **Red errors while the user is typing the first letter.**
- **A ‹GestureDetector› instead of a button.** A keyboard and a screen reader cannot reach it.` },
    { heading: 'Best practices', html: fm`
- Ask for as little as possible. Every extra field costs you customers.
- Always a ‹labelText›. A hint alone disappears as soon as someone types.
- Switch off the button while sending, and show that something is happening.
- Keep what the user typed when sending fails.
- Put validators in ordinary functions outside the widget. Then you can test them without a screen.` }
  ],
  phones: [
    { id: 'fl-forms-order', title: 'Lab: order a cake',
      brief: 'Press <b>Order</b> with empty fields. Then fill it in properly, and press the button twice, quickly.',
      code: fl`
${flApp('CakePage()', 'pink')}

String? checkName(String? s) => (s ?? '').trim().isEmpty ? 'What is your name?' : null;
String? checkPhone(String? s) => RegExp(r'^\d{8,10}$').hasMatch((s ?? '').replaceAll(' ', '')) ? null : '8 to 10 digits, for example 012 345 678';

class CakePage extends StatefulWidget {
  const CakePage({super.key});
  @override
  State<CakePage> createState() => _CakePageState();
}

class _CakePageState extends State<CakePage> {
  final form = GlobalKey<FormState>();
  final name = TextEditingController();
  final phone = TextEditingController();
  int layers = 2;
  bool sending = false;

  @override
  void dispose() {
    name.dispose();
    phone.dispose();
    super.dispose();
  }

  Future<void> order() async {
    if (!form.currentState!.validate()) return;
    setState(() => sending = true);
    await Future<void>.delayed(const Duration(seconds: 2));        // the server
    if (!mounted) return;
    setState(() => sending = false);
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Thank you, \${name.text}! $layers layers.')));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Birthday cake')),
      body: Form(
        key: form,
        autovalidateMode: .onUnfocus,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            TextFormField(controller: name, validator: checkName, textInputAction: .next, decoration: const InputDecoration(labelText: 'Name', border: OutlineInputBorder())),
            const SizedBox(height: 16),
            TextFormField(controller: phone, validator: checkPhone, keyboardType: .phone, decoration: const InputDecoration(labelText: 'Phone', border: OutlineInputBorder())),
            const SizedBox(height: 16),
            const Text('Layers'),
            SegmentedButton(
              segments: const [ButtonSegment(value: 1, label: Text('1')), ButtonSegment(value: 2, label: Text('2')), ButtonSegment(value: 3, label: Text('3'))],
              selected: {layers},
              onSelectionChanged: (s) => setState(() => layers = s.first),
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: sending ? null : order,
              child: sending ? const SizedBox.square(dimension: 20, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Order'),
            ),
          ],
        ),
      ),
    );
  }
}
`, tryit: ['Use Tab and Shift+Tab to walk through the form without a mouse.', 'Add a <code>SwitchListTile</code> "With candles" that is on by default.'] },
    { id: 'fl-forms-gestures', title: 'Drag, tap and long press', after: 'Under the hood',
      brief: 'Drag the cookie. Double tap to eat it. Hold it down to get a new one.',
      code: fl`
${flApp('CookiePage()', 'orange')}

class CookiePage extends StatefulWidget {
  const CookiePage({super.key});
  @override
  State<CookiePage> createState() => _CookiePageState();
}

class _CookiePageState extends State<CookiePage> {
  Offset place = const Offset(110, 200);
  bool eaten = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned(
            left: place.dx,
            top: place.dy,
            child: GestureDetector(
              onPanUpdate: (d) => setState(() => place += d.delta),
              onDoubleTap: () => setState(() => eaten = true),
              onLongPress: () => setState(() => eaten = false),
              child: Icon(eaten ? Icons.breakfast_dining_outlined : Icons.cookie, size: 140, color: eaten ? Colors.brown.shade200 : Colors.brown),
            ),
          ),
        ],
      ),
    );
  }
}
` }
  ],
  recap: [
    'A TextEditingController holds the text. Make it a field of the State and dispose it.',
    'A validator returns a message or null. form.currentState!.validate() runs them all.',
    'Choose the keyboard, the next key and the labels for each field.',
    'Switch the button off while sending, and check mounted after await.',
    'Use real buttons when you can: keyboards and screen readers know them.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-forms-x1', title: 'Validate a login',
      instructions: fm`
Complete the login form.

- E-mail: must contain ‹@›. Otherwise the message is ‹That is not an e-mail address›.
- Password: at least 8 characters. Otherwise ‹At least 8 characters›. The password is hidden.
- When everything is fine, the text ‹Welcome!› appears above the form. When not, it does not.`,
      starter: fl`
${flApp('LoginPage()', 'indigo')}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final form = GlobalKey<FormState>();
  bool welcome = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Form(
        key: form,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            if (welcome) const Text('Welcome!'),
            TextFormField(decoration: const InputDecoration(labelText: 'E-mail')),
            TextFormField(decoration: const InputDecoration(labelText: 'Password')),
            const SizedBox(height: 20),
            FilledButton(onPressed: () => setState(() => welcome = true), child: const Text('Log in')),
          ],
        ),
      ),
    );
  }
}
`,
      solution: fl`
${flApp('LoginPage()', 'indigo')}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final form = GlobalKey<FormState>();
  bool welcome = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Form(
        key: form,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            if (welcome) const Text('Welcome!'),
            TextFormField(
              keyboardType: .emailAddress,
              decoration: const InputDecoration(labelText: 'E-mail'),
              validator: (s) => s!.contains('@') ? null : 'That is not an e-mail address',
            ),
            TextFormField(
              obscureText: true,
              decoration: const InputDecoration(labelText: 'Password'),
              validator: (s) => s!.length >= 8 ? null : 'At least 8 characters',
            ),
            const SizedBox(height: 20),
            FilledButton(onPressed: () => setState(() => welcome = form.currentState!.validate()), child: const Text('Log in')),
          ],
        ),
      ),
    );
  }
}
`,
      tests: fl`
Future<void> login(WidgetTester t, String mail, String pass) async {
  await t.enterText(find.widgetWithText(TextFormField, 'E-mail'), mail);
  await t.enterText(find.widgetWithText(TextFormField, 'Password'), pass);
  await t.tap(find.text('Log in')); await t.pumpAndSettle();
}
check('wrong input shows both messages and no welcome', (t) async {
  await login(t, 'dara', '123');
  expect(find.text('That is not an e-mail address'), findsOneWidget);
  expect(find.text('At least 8 characters'), findsOneWidget);
  expect(find.text('Welcome!'), findsNothing);
});
check('a good password removes only that message', (t) async {
  await login(t, 'dara', 'croissant');
  expect(find.text('At least 8 characters'), findsNothing);
  expect(find.text('That is not an e-mail address'), findsOneWidget);
});
check('good input shows Welcome!', (t) async {
  await login(t, 'dara@bakery.example', 'croissant');
  expect(find.text('Welcome!'), findsOneWidget);
});
check('the password is hidden', (t) async {
  final fields = t.widgetList<EditableText>(find.byType(EditableText)).toList();
  expect(fields[0].obscureText, isFalse); expect(fields[1].obscureText, isTrue);
});
`,
      hint: 'validator: (s) => s!.contains(\'@\') ? null : \'message\'. validate() returns true when every validator returned null.' },
    { kind: 'flutter', id: 'fl-forms-x2', title: 'No double orders',
      instructions: fm`
This button sends an order. A quick second tap sends it again, and nothing shows that something is happening.

- While an order is being sent, the button is switched off (‹onPressed: null›) and shows the text ‹Sending…›.
- Afterwards it shows ‹Order› again and works again.
- Do not call ‹setState› when the page is already gone.

‹sendOrder()› is given. It takes 300 milliseconds and counts how often it was called.`,
      starter: fl`
${flApp('OrderPage()', 'teal')}

int sent = 0;
Future<void> sendOrder() async {
  sent++;
  await Future<void>.delayed(const Duration(milliseconds: 300));
}

class OrderPage extends StatefulWidget {
  const OrderPage({super.key});
  @override
  State<OrderPage> createState() => _OrderPageState();
}

class _OrderPageState extends State<OrderPage> {
  Future<void> order() async {
    await sendOrder();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(body: Center(child: FilledButton(onPressed: order, child: const Text('Order'))));
  }
}
`,
      solution: fl`
${flApp('OrderPage()', 'teal')}

int sent = 0;
Future<void> sendOrder() async {
  sent++;
  await Future<void>.delayed(const Duration(milliseconds: 300));
}

class OrderPage extends StatefulWidget {
  const OrderPage({super.key});
  @override
  State<OrderPage> createState() => _OrderPageState();
}

class _OrderPageState extends State<OrderPage> {
  bool sending = false;

  Future<void> order() async {
    setState(() => sending = true);
    await sendOrder();
    if (!mounted) return;
    setState(() => sending = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: FilledButton(onPressed: sending ? null : order, child: Text(sending ? 'Sending…' : 'Order')),
      ),
    );
  }
}
`,
      tests: fl`
final button = find.byType(FilledButton);
check('two quick taps send one order', (t) async {
  sent = 0;
  await t.tap(button); await t.tap(button);
  expect(sent, 1, reason: 'sendOrder was called $sent times.');
});
check('while sending the button is off and says Sending…', (t) async {
  await t.pump(const Duration(milliseconds: 500));
  await t.tap(button);
  expect(find.text('Sending…'), findsOneWidget);
  expect(t.widget<FilledButton>(button).onPressed, isNull);
});
check('afterwards it works again', (t) async {
  await t.pump(const Duration(milliseconds: 500));
  expect(find.text('Order'), findsOneWidget);
  expect(t.widget<FilledButton>(button).onPressed, isNotNull);
});
check('leaving the page while sending gives no error', (t) async {
  await t.tap(button);
  await t.pumpWidget(const MaterialApp(home: Text('Another page')));
  await t.pump(const Duration(milliseconds: 500));
  expect(source.contains('mounted'), isTrue, reason: 'Check mounted after the await.');
  expect(firstError, isNull);
});
`,
      hint: 'A bool sending. setState to true, await, if (!mounted) return; setState to false.' }
  ],
  quiz: [
    { q: 'Where do you create a TextEditingController?', options: ['As a field of the State, disposed in dispose', 'In build', 'In the constructor of the page'], answer: 0, explain: 'In build you would get a new, empty one at every rebuild.' },
    { q: 'What does a validator return when the input is fine?', options: ['null', 'true', 'An empty string'], answer: 0, explain: 'Any string counts as an error message.' },
    { q: 'The keyboard opens and overflow stripes appear. You:', options: ['Make the form scroll', 'Make the fields smaller', 'Hide the title'], answer: 0, explain: 'The keyboard takes part of the height. The content has to be able to move.' },
    { q: 'How do you prevent a double order?', options: ['onPressed: null while sending', 'A warning text', 'A faster server'], answer: 0, explain: 'A button without onPressed is switched off and looks that way too. The server should also refuse duplicates.' },
    { q: 'A finger goes down on a button in a list and moves. What decides between tap and scroll?', options: ['The gesture arena', 'The order in the Column', 'The Scaffold'], answer: 0, explain: 'The recognisers compete. After about 18 pixels of movement the scroll wins.' }
  ],
  project: { kind: 'flutter', id: 'fl-forms-project', title: 'A table reservation',
    instructions: fm`
Build a page to book a table:

- Two ‹TextFormField›s, ‹Name› and ‹Guests›. The name is required (‹Please fill in a name›). Guests is a number from 1 to 8 (‹Between 1 and 8 guests›).
- A ‹SwitchListTile› with the title ‹On the terrace›, off at the start.
- A ‹FilledButton› with ‹Book›. When everything is correct, the form is replaced by a summary, for example ‹Sokha, 4 guests, terrace› or ‹Sokha, 4 guests, inside›.
- Under the summary, a ‹TextButton› ‹Change› brings back the form, and the text fields still contain what was typed.`,
    starter: fl`
${flApp('BookingPage()', 'green')}

class BookingPage extends StatefulWidget {
  const BookingPage({super.key});
  @override
  State<BookingPage> createState() => _BookingPageState();
}

class _BookingPageState extends State<BookingPage> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(appBar: AppBar(title: const Text('Book a table')), body: const Placeholder());
  }
}
`,
    solution: fl`
${flApp('BookingPage()', 'green')}

class BookingPage extends StatefulWidget {
  const BookingPage({super.key});
  @override
  State<BookingPage> createState() => _BookingPageState();
}

class _BookingPageState extends State<BookingPage> {
  final form = GlobalKey<FormState>();
  final name = TextEditingController();
  final guests = TextEditingController();
  bool terrace = false;
  bool booked = false;

  @override
  void dispose() {
    name.dispose();
    guests.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Book a table')),
      body: Padding(padding: const EdgeInsets.all(20), child: booked ? summary() : bookingForm()),
    );
  }

  Widget summary() => Column(
        children: [
          Text('\${name.text}, \${guests.text} guests, \${terrace ? 'terrace' : 'inside'}'),
          TextButton(onPressed: () => setState(() => booked = false), child: const Text('Change')),
        ],
      );

  Widget bookingForm() => Form(
        key: form,
        child: ListView(
          children: [
            TextFormField(
              controller: name,
              decoration: const InputDecoration(labelText: 'Name'),
              validator: (s) => s!.trim().isEmpty ? 'Please fill in a name' : null,
            ),
            TextFormField(
              controller: guests,
              keyboardType: .number,
              decoration: const InputDecoration(labelText: 'Guests'),
              validator: (s) {
                final n = int.tryParse(s!) ?? 0;
                return n >= 1 && n <= 8 ? null : 'Between 1 and 8 guests';
              },
            ),
            SwitchListTile(title: const Text('On the terrace'), value: terrace, onChanged: (v) => setState(() => terrace = v)),
            FilledButton(
              onPressed: () {
                if (form.currentState!.validate()) setState(() => booked = true);
              },
              child: const Text('Book'),
            ),
          ],
        ),
      );
}
`,
    tests: fl`
Finder field(String l) => find.widgetWithText(TextFormField, l);
check('empty fields give two messages', (t) async {
  await t.tap(find.text('Book')); await t.pumpAndSettle();
  expect(find.text('Please fill in a name'), findsOneWidget);
  expect(find.text('Between 1 and 8 guests'), findsOneWidget);
});
check('9 guests and "four" are refused', (t) async {
  await t.enterText(field('Name'), 'Sokha');
  for (final s in ['9', 'four', '0']) {
    await t.enterText(field('Guests'), s); await t.tap(find.text('Book')); await t.pumpAndSettle();
    expect(find.text('Between 1 and 8 guests'), findsOneWidget, reason: '"$s" should be refused.');
  }
});
check('a good booking shows the summary', (t) async {
  await t.enterText(field('Guests'), '4');
  await t.tap(find.text('On the terrace')); await t.pumpAndSettle();
  await t.tap(find.text('Book')); await t.pumpAndSettle();
  expect(find.text('Sokha, 4 guests, terrace'), findsOneWidget);
  expect(find.text('Book'), findsNothing);
});
check('Change brings back the form with the texts', (t) async {
  await t.tap(find.text('Change')); await t.pumpAndSettle();
  expect(find.text('Sokha'), findsOneWidget); expect(find.text('4'), findsOneWidget);
  await t.tap(find.text('On the terrace')); await t.pumpAndSettle();
  await t.tap(find.text('Book')); await t.pumpAndSettle();
  expect(find.text('Sokha, 4 guests, inside'), findsOneWidget);
});
`,
    hint: 'Two controllers, bool terrace and bool booked. The controllers live in the State, so the texts survive while the form is not on the screen.' }
});
