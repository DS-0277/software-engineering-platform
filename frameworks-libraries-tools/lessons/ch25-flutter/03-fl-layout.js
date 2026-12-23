window.LESSONS.push({
  id: 'fl-layout',
  title: 'Layout: rows, columns and constraints',
  summary: 'Placing widgets with Row, Column, Expanded, Stack, Padding, SizedBox and Align, the one rule behind all Flutter layout (constraints go down, sizes go up, the parent sets the position), and what the yellow and black overflow stripes and "unbounded" errors mean.',
  sections: [
    { heading: 'The problem', html: fm`
You put a list below a title, and yellow and black stripes appear. You set a box to 100 by 100, and it fills the whole screen. You add an ‹Expanded›, and the app shows a red error about "unbounded constraints".

These three surprises have the same cause, and one short rule explains all of them. If you learn it now, you save yourself weeks of trying things at random.` },
    { heading: 'How it works', html: fm`
**The rule: constraints go down, sizes go up, the parent sets the position.**

1. A parent tells its child the smallest and largest size it may have. These are the **constraints**.
2. The child picks a size within those limits and reports it back.
3. The parent decides where to put the child.

A widget cannot choose its own position, and it can only choose its size within the limits it was given.

**The widgets you need most:**

<table><tr><th>Widget</th><th>What it does</th></tr><tr><td>‹Row›, ‹Column›</td><td>Children next to each other, or below each other</td></tr><tr><td>‹Expanded›</td><td>A child of a Row or Column that takes the space that is left. ‹flex› sets the shares</td></tr><tr><td>‹Padding›</td><td>Space around one child</td></tr><tr><td>‹SizedBox›</td><td>A fixed size, or simply a gap: ‹SizedBox(height: 12)›</td></tr><tr><td>‹Center›, ‹Align›</td><td>Places a child inside the space that is available</td></tr><tr><td>‹Stack›, ‹Positioned›</td><td>Children on top of each other, such as a badge on a picture</td></tr><tr><td>‹Wrap›</td><td>Like a Row, but it starts a new line when the row is full</td></tr><tr><td>‹Container›</td><td>Padding, colour, border and size in one</td></tr></table>

**Two directions.** A Row has a **main axis** from left to right and a **cross axis** from top to bottom. In a Column it is the other way round. ‹mainAxisAlignment› spreads the children along the main axis, for example ‹.spaceBetween›. ‹crossAxisAlignment› places them across it, for example ‹.start› or ‹.stretch›. ‹spacing: 12› puts a gap between all children.

The short form ‹.center› instead of ‹MainAxisAlignment.center› is a [[dot-shorthands|dot shorthand]] of Dart.` },
    { heading: 'Under the hood', html: fm`
Constraints are four numbers: a smallest and largest width, and a smallest and largest height. They come in three kinds:

- **Tight**: smallest and largest are equal. The child has no choice. The page itself gives tight constraints, so a ‹Container(width: 100)› directly under it fills the screen anyway. Put a ‹Center› between them: it passes on loose constraints.
- **Loose**: from zero up to a limit. The child may be as small as it likes.
- **Unbounded**: the largest size is infinite. A scrolling list gives its children endless height, and a Row or Column gives endless space along its main axis to children that are not ‹Expanded›.

A **Row or Column** works in two rounds. First it asks every normal child for its size, with no limit along the main axis. Then it divides what is left between the ‹Expanded› children. That explains both famous errors:

- The normal children together are bigger than the space: **"A RenderFlex overflowed by 42 pixels"**, with stripes in debug mode.
- An ‹Expanded› child inside endless space: there is no "space that is left" to divide. **"RenderFlex children have non-zero flex but incoming height constraints are unbounded."**

Because every widget is visited once on the way down and once on the way up, layout stays fast even for large screens.` },
    { heading: 'Worked example', html: fm`
An order page with three parts: a header that is as tall as it needs to be, a middle that takes all the remaining space, and a bar at the bottom. The picture has a badge on top of it, made with a ‹Stack›.

Change the size with the buttons above the screen, and see which parts grow.` },
    { heading: 'In real tools', html: fm`
- The **widget inspector** has a layout view for Rows and Columns. You can click other alignments and see the result in the running app.
- Set ‹debugPaintSizeEnabled = true› in ‹main()› to see the edges of every box.
- ‹LayoutBuilder› gives you the constraints of its parent, so a widget can choose another layout when it gets less room. See lesson [[#fl-themes|25.7]].
- The page [Understanding constraints](https://docs.flutter.dev/ui/layout/constraints) in the Flutter documentation has 29 small examples of the rule.` },
    { heading: 'Common mistakes', html: fm`
- **A long text in a Row.** The Row lets it be as wide as it wants, and it runs off the screen. Put the text in ‹Expanded›, and it wraps.
- **A ‹ListView› directly in a ‹Column›.** Both want endless height. Put the list in ‹Expanded›.
- **Hiding stripes by making things smaller** until it fits on your own phone. It breaks again on a smaller phone or with larger text. Make the page scroll, or let one part be flexible.
- **Fixed widths for everything**, copied from a design. Phones, tablets and windows all have other sizes.
- **‹Container› for a gap.** ‹SizedBox› says what you mean and can be ‹const›.
- **‹Expanded› outside a Row or Column.** It only works as a direct child of one of them (or of a ‹Flex›).` },
    { heading: 'Best practices', html: fm`
- Sketch the screen as boxes first: which are fixed, and which one takes the rest?
- In every Row or Column, have at most a few flexible children, and let one of them be the obvious "rest".
- Test each screen at 320 pixels wide and with large text.
- Use ‹SafeArea› so that nothing hides behind the camera or the rounded corners. ‹AppBar› does it for you.
- When something has the wrong size, ask what constraints its **parent** gives. The answer is nearly always there.` }
  ],
  phones: [
    {
      id: 'fl-layout-order', title: 'Fixed, flexible, fixed', sizes: true,
      brief: 'The header and the bar at the bottom keep their height. <code>Expanded</code> gives the rest to the middle.',
      code: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB))),
      home: const OrderPage(),
    ));

class OrderPage extends StatelessWidget {
  const OrderPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        crossAxisAlignment: .stretch,
        children: [
          Container(
            color: const Color(0xFFE9CDA9),
            padding: const EdgeInsets.all(20),
            child: const Text('Your order', style: TextStyle(fontSize: 24)),
          ),
          Expanded(
            child: Center(
              child: Stack(
                clipBehavior: Clip.none,
                children: [
                  Container(
                    width: 180,
                    height: 180,
                    decoration: BoxDecoration(color: const Color(0xFFF7DDB9), borderRadius: BorderRadius.circular(24)),
                    child: const Icon(Icons.cake, size: 96, color: Colors.deepOrange),
                  ),
                  const Positioned(right: -10, top: -10, child: Badge(label: Text('  2  '), largeSize: 28)),
                ],
              ),
            ),
          ),
          Container(
            color: const Color(0xFF3F5B4B),
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                const Expanded(
                  child: Text('Two birthday cakes with a very long description', style: TextStyle(color: Color(0xFFFBF4E6))),
                ),
                const SizedBox(width: 12),
                FilledButton(onPressed: () {}, child: const Text('Pay €48')),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
`,
      tryit: ['Remove the <code>Expanded</code> around the long text at the bottom, but keep the <code>Text</code>. The stripes appear.', 'Remove the <code>Center</code>. The Stack gets the full size of its parent, and the picture moves to the corner.', 'Give the picture part <code>flex: 2</code> and add another <code>Expanded</code> below it.']
    },
    {
      id: 'fl-layout-broken', title: 'An overflow, on purpose', expect: 'overflowed', after: 'Common mistakes',
      brief: 'This row is too wide for the phone. Run it, read the message in the console, then repair it by wrapping the text in <code>Expanded</code>.',
      code: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(
        body: Center(
          child: Row(
            children: [
              Icon(Icons.local_shipping, size: 40),
              Text('Your bread is on its way and arrives in ten minutes', style: TextStyle(fontSize: 20)),
            ],
          ),
        ),
      ),
    ));
`
    }
  ],
  recap: [
    'Constraints go down, sizes go up, the parent sets the position.',
    'Row and Column first measure their normal children, then share the rest between Expanded children.',
    'Overflow stripes: the normal children need more space than there is.',
    'Unbounded errors: Expanded, or a list, inside something with endless space.',
    'A widget with the wrong size usually has a parent with surprising constraints.'
  ],
  exercises: [
    {
      kind: 'flutter', id: 'fl-layout-x1', title: 'Repair the delivery card',
      instructions: fm`
This card overflows on the right, and the button is in the wrong place. Change the layout so that:

- there is no overflow,
- the long address uses all the width that is left and wraps to a second line,
- there is a gap of 12 pixels between the icon and the address,
- the button is at the bottom of the screen, across the full width. (The page has 16 pixels of padding.)`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: const DeliveryPage(),
    ));

class DeliveryPage extends StatelessWidget {
  const DeliveryPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            const Row(
              children: [
                Icon(Icons.home, size: 40),
                Text('Riverside Street 128, second floor, next to the old pharmacy'),
              ],
            ),
            FilledButton(onPressed: () {}, child: const Text('Deliver here')),
          ],
        ),
      ),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: const DeliveryPage(),
    ));

class DeliveryPage extends StatelessWidget {
  const DeliveryPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: .stretch,
          children: [
            const Row(
              children: [
                Icon(Icons.home, size: 40),
                SizedBox(width: 12),
                Expanded(child: Text('Riverside Street 128, second floor, next to the old pharmacy')),
              ],
            ),
            const Spacer(),
            FilledButton(onPressed: () {}, child: const Text('Deliver here')),
          ],
        ),
      ),
    );
  }
}
`,
      tests: fl`
final address = find.textContaining('Riverside Street');
check('nothing overflows', (t) async { expect(firstError, isNull, reason: 'Flutter still reports: $firstError'); });
check('the address wraps and ends at the right edge of the padding', (t) async {
  expect(t.getSize(address).height, greaterThan(30));
  final right = find.ancestor(of: address, matching: find.byType(Expanded));
  expect(right, findsOneWidget, reason: 'Put the text in an Expanded.');
  expect(t.getRect(right).right, closeTo(t.getSize(find.byType(Scaffold)).width - 16, 1));
});
check('a gap of 12 pixels after the icon', (t) async {
  expect(t.getTopLeft(address).dx - t.getTopRight(find.byIcon(Icons.home)).dx, closeTo(12, 0.5));
});
check('the button is at the bottom, across the full width', (t) async {
  final page = t.getSize(find.byType(Scaffold)), b = t.getRect(find.byType(FilledButton));
  expect(b.width, closeTo(page.width - 32, 1), reason: 'The button is \${b.width} wide, expected \${page.width - 32}.');
  expect(b.bottom, closeTo(page.height - 16, 5));
});
`,
      hint: 'Expanded around the Text. Spacer() is an Expanded without a child: it pushes the button down. crossAxisAlignment: .stretch makes the children of a Column as wide as the Column.',
      starterError: false
    },
    {
      id: 'flt-flex', title: 'Write the layout of a Column yourself',
      instructions: '<p>Nothing explains a Column better than writing its arithmetic. This one is in plain JavaScript. <code>layoutColumn(maxHeight, children)</code> takes the available height and children <code>{ name, height }</code> or <code>{ name, flex }</code> (an <code>Expanded</code>). Rules:</p><ul><li>Fixed children take their height. <code>Expanded</code> children share whatever is left in proportion to <code>flex</code>.</li><li>If the fixed heights add up to more than <code>maxHeight</code>, return <code>{ overflow: n, message }</code>, where <code>n</code> is the number of pixels too many and the message is <code>\'A RenderFlex overflowed by &lt;n&gt; pixels on the bottom.\'</code></li><li>If <code>maxHeight</code> is <code>Infinity</code> (a Column inside a scroll view) and there is an <code>Expanded</code> child, throw <code>Error(\'RenderFlex children have non-zero flex but incoming height constraints are unbounded.\')</code>.</li><li>Otherwise return <code>{ boxes: [{ name, y, height }] }</code> from top to bottom.</li></ul>',
      starter: `function layoutColumn(maxHeight, children) {
  let y = 0;
  return { boxes: children.map(c => { const b = { name: c.name, y, height: c.height || 0 }; y += b.height; return b; }) };
}`,
      solution: `function layoutColumn(maxHeight, children) {
  const flexSum = children.reduce((a, c) => a + (c.flex || 0), 0);
  if (maxHeight === Infinity && flexSum > 0) throw new Error('RenderFlex children have non-zero flex but incoming height constraints are unbounded.');
  const fixed = children.reduce((a, c) => a + (c.flex ? 0 : c.height), 0);
  if (fixed > maxHeight) { const n = fixed - maxHeight; return { overflow: n, message: 'A RenderFlex overflowed by ' + n + ' pixels on the bottom.' }; }
  const free = Math.max(0, maxHeight - fixed);
  let y = 0;
  return { boxes: children.map(c => { const h = c.flex ? free * c.flex / flexSum : c.height; const b = { name: c.name, y, height: h }; y += h; return b; }) };
}`,
      tests: `
        test('fits', () => assertEqual(layoutColumn(600, [{ name: 'header', height: 100 }, { name: 'list', flex: 1 }, { name: 'button', height: 60 }]), { boxes: [{ name: 'header', y: 0, height: 100 }, { name: 'list', y: 100, height: 440 }, { name: 'button', y: 540, height: 60 }] }));
        test('overflow', () => assertEqual(layoutColumn(640, Array.from({ length: 12 }, (_, i) => ({ name: 'row' + i, height: 56 }))), { overflow: 32, message: 'A RenderFlex overflowed by 32 pixels on the bottom.' }));
        test('unbounded + Expanded', () => assertThrows(() => layoutColumn(Infinity, [{ name: 'a', flex: 1 }]), 'RenderFlex children have non-zero flex but incoming height constraints are unbounded.'));
        test('unbounded, fixed only, fine', () => assertEqual(layoutColumn(Infinity, [{ name: 'a', height: 10 }]).boxes[0].height, 10));
        test('two flexes', () => assertEqual(layoutColumn(300, [{ name: 'a', flex: 1 }, { name: 'b', flex: 2 }]).boxes.map(b => b.height), [100, 200]));
      `,
      hint: 'Check the unbounded case first, then the overflow, then share the free space.'
    }
  ],
  quiz: [
    { q: 'Finish the rule: constraints go down, sizes go up, and…', options: ['the parent sets the position', 'the child sets the position', 'the theme sets the colours'], answer: 0, explain: 'A widget never knows or chooses its own place on the screen.' },
    { q: 'A long Text in a Row overflows. The best repair:', options: ['Wrap it in Expanded', 'Use a smaller font', 'Give it a width of 200'], answer: 0, explain: 'Then it gets the width that is left, and wraps. The other two break again on another phone.' },
    { q: 'A Container(width: 100, height: 100) as the whole home page:', options: ['Fills the screen, because the page gives tight constraints', 'Is 100 by 100 in the corner', 'Causes an error'], answer: 0, explain: 'With tight constraints the child has no choice. Center passes on loose ones.' },
    { q: 'Two Expanded children have flex 1 and flex 3 and 400 pixels to share. The second gets:', options: ['300', '200', '133'], answer: 0, explain: '3 of 4 parts.' },
    { q: 'You want a badge on the corner of a picture. You use:', options: ['Stack with Positioned', 'Row', 'Two Columns'], answer: 0, explain: 'A Stack places children on top of each other.' }
  ],
  project: {
    kind: 'flutter', id: 'fl-layout-project', title: 'A calculator keypad',
    instructions: fm`
Build the screen of a calculator. It does not have to calculate.

- At the top a display: the text ‹0›, aligned to the right, in all the space that the keys do not need.
- Below it 4 rows of 4 buttons: ‹7 8 9 ÷›, ‹4 5 6 ×›, ‹1 2 3 -›, ‹0 . = +›. The display already shows a ‹0›, so there are two of them in total.
- All 16 buttons are ‹FilledButton›s and equally wide.
- It fits on a phone without overflow. Look at it on a tablet too.`,
    sizes: true,
    starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.indigo, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(body: SafeArea(child: Calculator())),
    ));

class Calculator extends StatelessWidget {
  const Calculator({super.key});

  static const rows = ['789÷', '456×', '123-', '0.=+'];

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        Text('0', style: TextStyle(fontSize: 64)),
      ],
    );
  }
}
`,
    solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.indigo, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(body: SafeArea(child: Calculator())),
    ));

class Calculator extends StatelessWidget {
  const Calculator({super.key});

  static const rows = ['789÷', '456×', '123-', '0.=+'];

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(12),
      child: Column(
        spacing: 10,
        children: [
          const Expanded(
            child: Align(
              alignment: Alignment.bottomRight,
              child: Text('0', style: TextStyle(fontSize: 64)),
            ),
          ),
          for (final row in rows)
            Row(
              spacing: 10,
              children: [
                for (final key in row.split('')) Expanded(child: Key4(key)),
              ],
            ),
        ],
      ),
    );
  }
}

class Key4 extends StatelessWidget {
  const Key4(this.label, {super.key});

  final String label;

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      style: FilledButton.styleFrom(minimumSize: const Size(0, 72), padding: EdgeInsets.zero),
      onPressed: () {},
      child: Text(label, style: const TextStyle(fontSize: 26)),
    );
  }
}
`,
    tests: fl`
check('nothing overflows', (t) async { expect(firstError, isNull); });
check('there are 16 buttons', (t) async { expect(find.byType(FilledButton), findsNWidgets(16)); });
check('every button is equally wide', (t) async {
  final widths = [for (var i = 0; i < 16; i++) t.getSize(find.byType(FilledButton).at(i)).width];
  expect(widths.every((w) => (w - widths.first).abs() < 0.6), isTrue, reason: 'Widths: $widths');
});
check('4 rows of 4', (t) async {
  final rows = <int>{for (var i = 0; i < 16; i++) t.getTopLeft(find.byType(FilledButton).at(i)).dy.round()};
  expect(rows.length, 4, reason: 'The buttons are on \${rows.length} different heights.');
});
check('the display is at the right, above the keys', (t) async {
  final display = find.byWidgetPredicate((w) => w is Text && w.data == '0' && (w.style?.fontSize ?? 0) >= 40);
  expect(display, findsOneWidget);
  expect(t.getRect(display).right, greaterThan(t.getSize(find.byType(Scaffold)).width - 40));
  expect(t.getRect(display).bottom, lessThanOrEqualTo(t.getTopLeft(find.byType(FilledButton).first).dy));
});
check('the keys sit at the bottom', (t) async {
  expect(t.getSize(find.byType(Scaffold)).height - t.getRect(find.byType(FilledButton).last).bottom, lessThan(40));
});
`,
    hint: 'Column: one Expanded with the display, then four Rows. In a Row, put every button in Expanded. A for loop inside the children list saves a lot of typing.'
  }
});
