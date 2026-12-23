window.LESSONS.push({
  id: 'fl-animation',
  title: 'Animation and drawing',
  summary: 'Movement that explains what happens: implicit animations that need one extra word, explicit ones with an AnimationController, curves and staggered steps, Hero transitions between pages, and drawing your own shapes with CustomPainter.',
  sections: [
    { heading: 'The problem', html: fm`
You remove an item from the basket, and the list jumps. Did it work? Which one was it? Without movement, the user has to search for what is different.

Good animation is not decoration. It answers a question: where did this come from, where did it go, is something still happening? Flutter draws every pixel itself, so movement is easy. Knowing how much is enough is the harder part.` },
    { heading: 'How it works', html: fm`
**Implicit animations: give a new value, and Flutter does the rest.** Many widgets have a twin with ‹Animated› in front of its name:

~~~
AnimatedContainer(
  duration: const Duration(milliseconds: 300),
  curve: Curves.easeOut,
  width: open ? 300 : 120,
  color: open ? Colors.orange : Colors.brown,
)
~~~

Change ‹open› with ‹setState›, and the box grows and changes its colour. There are also ‹AnimatedOpacity›, ‹AnimatedAlign›, ‹AnimatedSize›, ‹AnimatedSwitcher› (fades between two different widgets) and ‹TweenAnimationBuilder› for any other value.

**Explicit animations: you hold the controls.** Use an ‹AnimationController› to repeat, go backwards, stop, or move several things in step:

~~~
class _OvenState extends State<Oven> with SingleTickerProviderStateMixin {
  late final controller = AnimationController(vsync: this, duration: const Duration(seconds: 1))..repeat(reverse: true);

  @override
  void dispose() { controller.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => FadeTransition(opacity: controller, child: const Icon(Icons.local_fire_department));
}
~~~

The controller goes from 0.0 to 1.0. A ‹Tween› turns that into other values, and a ‹Curve› changes the pace: ‹Tween(begin: 0.8, end: 1.0).chain(CurveTween(curve: Curves.elasticOut)).animate(controller)›. With an ‹Interval(0.5, 1.0)›, one part starts only in the second half. This gives **staggered** animations.

**Hero.** Put the same picture on two pages, each in a ‹Hero› with the same ‹tag›. When you change pages, it flies from its old place to the new one.

**Drawing.** ‹CustomPaint› gives you a ‹Canvas› for lines, circles, arcs and paths. Good for charts, gauges and shapes that no widget has.` },
    { heading: 'Under the hood', html: fm`
A **Ticker** calls the controller once for each frame. ‹vsync: this› connects it to the screen, so that nothing is calculated while the page is not visible. The [[mixins|mixin]] ‹SingleTickerProviderStateMixin› gives your State that ability (use ‹TickerProviderStateMixin› for several controllers).

‹AnimatedBuilder› rebuilds only the part inside its ‹builder›. What does not change goes into its ‹child› and is built once. The ready-made ‹FadeTransition›, ‹SlideTransition› and ‹ScaleTransition› are even cheaper: they only change how something is painted, and skip build and layout.

‹CustomPainter› has two methods. ‹paint(canvas, size)› draws. ‹shouldRepaint(old)› says whether the picture is out of date. Compare the values that matter there. If you always return ‹true›, it is drawn at every rebuild. If you always return ‹false›, it never changes. To redraw for each frame, pass the animation as ‹super(repaint: animation)›. Then neither build nor layout has to run.` },
    { heading: 'Worked example', html: fm`
The lab is a timeline. One controller drives four parts of an order confirmation, each in its own piece of the timeline. Move the slider by hand, or play it.` },
    { heading: 'In real tools', html: fm`
- **animations** (from the Flutter team) has the standard page transitions of Material: container transform, shared axis, fade through.
- **flutter_animate** writes simple effects in one line: ‹Text('Hi').animate().fadeIn().slideY()›.
- **Lottie** and **Rive** play animations that a designer made in another program. Rive can also react to input.
- **fl_chart** draws charts, so that you do not have to do it with ‹CustomPaint›.
- DevTools can slow down all animations to a fifth of the speed, which makes mistakes visible.
- For games there is **Flame**, a game engine on top of Flutter.` },
    { heading: 'Common mistakes', html: fm`
- **Forgetting to dispose the controller.** Flutter reports it: "was disposed with an active Ticker".
- **Everything moves, for a second.** People use an app a hundred times. 150 to 300 milliseconds is enough for most changes.
- **‹AnimatedSwitcher› that does nothing.** Both children have the same type, so the element is kept. Give them different keys: ‹key: ValueKey(count)›.
- **‹setState› in ‹controller.addListener›** on a big page. It rebuilds the page 60 times a second. Use ‹AnimatedBuilder› around the small part.
- **Two Heroes with the same tag on one page.**
- **Ignoring "reduce motion".** Check ‹MediaQuery.disableAnimationsOf(context)›.` },
    { heading: 'Best practices', html: fm`
- Try the implicit version first. It is enough in most cases.
- Things that come in slow down at the end (‹easeOut›). Things that leave speed up (‹easeIn›).
- Something that a finger moves should follow it exactly, without a delay.
- Never let the user wait for an animation.
- Give drawings a ‹Semantics› label, because a canvas says nothing to a screen reader.` }
  ],
  phones: [
    { id: 'fl-animation-timeline', title: 'Lab: one timeline, four parts',
      brief: 'Drag the slider to move through the animation by hand. Then press play.',
      code: fl`
${flApp('ConfirmPage()', 'green')}

class ConfirmPage extends StatefulWidget {
  const ConfirmPage({super.key});
  @override
  State<ConfirmPage> createState() => _ConfirmPageState();
}

class _ConfirmPageState extends State<ConfirmPage> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1600), value: 1);

  // each part has its own piece of the timeline
  late final circle = CurvedAnimation(parent: c, curve: const Interval(0.0, 0.45, curve: Curves.easeOutBack));
  late final tick = CurvedAnimation(parent: c, curve: const Interval(0.35, 0.6, curve: Curves.easeOut));
  late final title = CurvedAnimation(parent: c, curve: const Interval(0.55, 0.8, curve: Curves.easeOut));
  late final button = CurvedAnimation(parent: c, curve: const Interval(0.75, 1.0, curve: Curves.easeOut));

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        mainAxisAlignment: .center,
        children: [
          ScaleTransition(
            scale: circle,
            child: CircleAvatar(
              radius: 64,
              backgroundColor: const Color(0xFF5F8A2E),
              child: FadeTransition(opacity: tick, child: const Icon(Icons.check, size: 80, color: Color(0xFFFBF4E6))),
            ),
          ),
          const SizedBox(height: 24),
          SlideTransition(
            position: Tween(begin: const Offset(0, 0.6), end: Offset.zero).animate(title),
            child: FadeTransition(opacity: title, child: const Text('Your cake is ordered', style: TextStyle(fontSize: 26))),
          ),
          const SizedBox(height: 24),
          FadeTransition(opacity: button, child: OutlinedButton(onPressed: () {}, child: const Text('Follow my order'))),
          const SizedBox(height: 60),
          AnimatedBuilder(
            animation: c,
            builder: (context, _) => Slider(value: c.value, onChanged: (v) => c.value = v),
          ),
          IconButton.filled(icon: const Icon(Icons.play_arrow), onPressed: () => c.forward(from: 0)),
        ],
      ),
    );
  }
}
`, tryit: ['Change the first curve to <code>Curves.elasticOut</code>.', 'Let the title start at 0.2. Everything now happens at once, and the eye does not know where to look.', 'Add <code>c.reverse()</code> to a second button.'] },
    { id: 'fl-animation-paint', title: 'Draw an oven gauge', after: 'Under the hood',
      brief: 'A gauge drawn with <code>CustomPainter</code>. <code>TweenAnimationBuilder</code> moves the needle to each new temperature.',
      code: fl`
import 'dart:math';
${flApp('OvenPage()', 'deepOrange')}

class OvenPage extends StatefulWidget {
  const OvenPage({super.key});
  @override
  State<OvenPage> createState() => _OvenPageState();
}

class _OvenPageState extends State<OvenPage> {
  double degrees = 80;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: TweenAnimationBuilder(
          tween: Tween(end: degrees),
          duration: const Duration(milliseconds: 700),
          curve: Curves.easeOutBack,
          builder: (context, value, _) => Semantics(
            label: 'Oven: \${degrees.round()} degrees',
            child: CustomPaint(
              size: const Size.square(260),
              painter: GaugePainter(value / 300),
              child: SizedBox.square(dimension: 260, child: Align(alignment: const Alignment(0, 0.6), child: Text('\${value.round()} °C', style: const TextStyle(fontSize: 30)))),
            ),
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => degrees = degrees > 240 ? 80 : degrees + 60),
        child: const Icon(Icons.local_fire_department),
      ),
    );
  }
}

class GaugePainter extends CustomPainter {
  const GaugePainter(this.part);
  final double part;           // 0 to 1

  @override
  void paint(Canvas canvas, Size size) {
    final centre = size.center(Offset.zero);
    final box = Rect.fromCircle(center: centre, radius: size.width / 2 - 16);
    final line = Paint()
      ..style = .stroke
      ..strokeWidth = 22
      ..strokeCap = .round;
    canvas.drawArc(box, pi * 0.75, pi * 1.5, false, line..color = const Color(0xFFE2CDB0));
    canvas.drawArc(box, pi * 0.75, pi * 1.5 * part.clamp(0, 1), false, line..color = Color.lerp(Colors.amber, Colors.red, part.clamp(0, 1))!);
    final angle = pi * 0.75 + pi * 1.5 * part;
    canvas.drawLine(centre, centre + Offset(cos(angle), sin(angle)) * (size.width / 2 - 50), Paint()..strokeWidth = 6..strokeCap = .round..color = const Color(0xFF3B3430));
    canvas.drawCircle(centre, 12, Paint()..color = const Color(0xFF3B3430));
  }

  @override
  bool shouldRepaint(GaugePainter old) => old.part != part;
}
` }
  ],
  recap: [
    'Animated… widgets move to each new value by themselves.',
    'An AnimationController gives you play, reverse, repeat and a timeline. Dispose it.',
    'Tween changes the range, Curve the pace, Interval the piece of the timeline.',
    'Hero moves a shared element between two pages.',
    'CustomPainter draws; shouldRepaint compares the values that matter.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-animation-x1', title: 'A card that opens',
      instructions: fm`
A tap opens the card at once. Make it smooth:

- Use an ‹AnimatedContainer› with a duration of 300 milliseconds for the height (80 closed, 220 open).
- The arrow turns with an ‹AnimatedRotation›: ‹turns› 0 when closed and 0.5 when open, in the same time.`,
      starter: fl`
${flApp('Scaffold(body: Center(child: RecipeCard()))', 'teal')}

class RecipeCard extends StatefulWidget {
  const RecipeCard({super.key});
  @override
  State<RecipeCard> createState() => _RecipeCardState();
}

class _RecipeCardState extends State<RecipeCard> {
  bool open = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => setState(() => open = !open),
      child: Container(
        width: 280,
        height: open ? 220 : 80,
        padding: const EdgeInsets.all(20),
        color: const Color(0xFFBFDCCB),
        alignment: .topCenter,
        child: const Icon(Icons.expand_more, size: 40),
      ),
    );
  }
}
`,
      solution: fl`
${flApp('Scaffold(body: Center(child: RecipeCard()))', 'teal')}

class RecipeCard extends StatefulWidget {
  const RecipeCard({super.key});
  @override
  State<RecipeCard> createState() => _RecipeCardState();
}

class _RecipeCardState extends State<RecipeCard> {
  static const time = Duration(milliseconds: 300);
  bool open = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => setState(() => open = !open),
      child: AnimatedContainer(
        duration: time,
        curve: Curves.easeOut,
        width: 280,
        height: open ? 220 : 80,
        padding: const EdgeInsets.all(20),
        color: const Color(0xFFBFDCCB),
        alignment: .topCenter,
        child: AnimatedRotation(duration: time, turns: open ? 0.5 : 0, child: const Icon(Icons.expand_more, size: 40)),
      ),
    );
  }
}
`,
      tests: fl`
final card = find.byType(AnimatedContainer);
check('it is an AnimatedContainer of 300 ms, 80 high', (t) async {
  expect(card, findsOneWidget); expect(t.widget<AnimatedContainer>(card).duration, const Duration(milliseconds: 300));
  expect(t.getSize(card).height, 80);
});
check('halfway it is somewhere in between', (t) async {
  await t.tap(card); final h = t.getSize(card).height;
  expect(h, greaterThan(80)); expect(h, lessThan(220));
});
check('at the end it is 220 high, and the arrow turned half way round', (t) async {
  await t.pumpAndSettle();
  expect(t.getSize(card).height, 220); expect(t.widget<AnimatedRotation>(find.byType(AnimatedRotation)).turns, 0.5);
});
check('it closes again', (t) async {
  await t.tap(card); await t.pumpAndSettle();
  expect(t.getSize(card).height, 80); expect(t.widget<AnimatedRotation>(find.byType(AnimatedRotation)).turns, 0);
});
`,
      hint: 'AnimatedContainer takes the same parameters as Container, plus duration and curve.' },
    { kind: 'flutter', id: 'fl-animation-x2', title: 'Draw a progress ring',
      instructions: fm`
Write ‹RingPainter› with a ‹double part› from 0 to 1.

- ‹paint› draws an arc that starts at the top (angle ‹-pi / 2›) and goes round clockwise for ‹part› of the full circle. Use ‹drawArc› with ‹useCenter: false› and a line of 20 pixels.
- ‹shouldRepaint› is true only when ‹part› is different.

The buttons are ready.`,
      starter: fl`
import 'dart:math';
${flApp('RingPage()', 'indigo')}

class RingPage extends StatefulWidget {
  const RingPage({super.key});
  @override
  State<RingPage> createState() => _RingPageState();
}

class _RingPageState extends State<RingPage> {
  double part = 0.25;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: CustomPaint(size: const Size.square(220), painter: RingPainter(part))),
      floatingActionButton: FloatingActionButton(onPressed: () => setState(() => part = part >= 1 ? 0 : part + 0.25), child: const Icon(Icons.add)),
    );
  }
}

class RingPainter extends CustomPainter {
  const RingPainter(this.part);
  final double part;

  @override
  void paint(Canvas canvas, Size size) {
    final box = (Offset.zero & size).deflate(10);
    // draw the arc inside box
  }

  @override
  bool shouldRepaint(RingPainter old) => true;
}
`,
      solution: fl`
import 'dart:math';
${flApp('RingPage()', 'indigo')}

class RingPage extends StatefulWidget {
  const RingPage({super.key});
  @override
  State<RingPage> createState() => _RingPageState();
}

class _RingPageState extends State<RingPage> {
  double part = 0.25;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: CustomPaint(size: const Size.square(220), painter: RingPainter(part))),
      floatingActionButton: FloatingActionButton(onPressed: () => setState(() => part = part >= 1 ? 0 : part + 0.25), child: const Icon(Icons.add)),
    );
  }
}

class RingPainter extends CustomPainter {
  const RingPainter(this.part);
  final double part;

  @override
  void paint(Canvas canvas, Size size) {
    final box = (Offset.zero & size).deflate(10);
    canvas.drawArc(
      box,
      -pi / 2,
      2 * pi * part,
      false,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 20
        ..color = const Color(0xFF7A4B78),
    );
  }

  @override
  bool shouldRepaint(RingPainter old) => old.part != part;
}
`,
      tests: fl`
import 'dart:math';
class Spy implements Canvas {
  final arcs = <List<Object?>>[];
  @override void drawArc(Rect rect, double startAngle, double sweepAngle, bool useCenter, Paint paint) => arcs.add([startAngle, sweepAngle, useCenter, paint.strokeWidth, paint.style]);
  @override dynamic noSuchMethod(Invocation i) => null;
}
List<Object?> arc(double part) { final s = Spy(); RingPainter(part).paint(s, const Size.square(220)); return s.arcs.isEmpty ? [] : s.arcs.last; }
check('a quarter: from the top, 90 degrees', (t) {
  final a = arc(0.25); expect(a, isNotEmpty, reason: 'No drawArc was called.');
  expect(a[0], closeTo(-pi / 2, 0.001)); expect(a[1], closeTo(pi / 2, 0.001)); expect(a[2], isFalse);
});
check('a line of 20 pixels, not filled', (t) { final a = arc(0.5); expect(a[3], 20); expect(a[4], PaintingStyle.stroke); });
check('full is a complete circle', (t) { expect(arc(1)[1], closeTo(2 * pi, 0.001)); });
check('it repaints only for another value', (t) {
  expect(const RingPainter(0.5).shouldRepaint(const RingPainter(0.5)), isFalse);
  expect(const RingPainter(0.5).shouldRepaint(const RingPainter(0.75)), isTrue);
});
`,
      hint: 'canvas.drawArc(box, -pi / 2, 2 * pi * part, false, paint). The paint needs style: PaintingStyle.stroke and strokeWidth: 20.' }
  ],
  quiz: [
    { q: 'A box should grow smoothly when a bool changes. The simplest way:', options: ['AnimatedContainer', 'An AnimationController with a listener', 'A Timer'], answer: 0, explain: 'Implicit animations need only a new value and a duration.' },
    { q: 'What is vsync for?', options: ['It ties the controller to the screen, and stops it when the page is hidden', 'It loads the animation from the server', 'It makes it run backwards'], answer: 0, explain: 'That is what the TickerProvider mixin is for.' },
    { q: 'AnimatedSwitcher shows no fade between two numbers. Why?', options: ['Both are Texts without different keys', 'The duration is too long', 'It only works with images'], answer: 0, explain: 'For Flutter it is the same widget with a new setting. Add ValueKey(number).' },
    { q: 'shouldRepaint should:', options: ['Compare the values that change the picture', 'Always return true', 'Draw the picture'], answer: 0, explain: 'Then Flutter draws again only when it is needed.' },
    { q: 'How long should a normal change take?', options: ['150 to 300 milliseconds', 'One second', 'Three seconds, so that everybody sees it'], answer: 0, explain: 'Longer animations get in the way when you use an app every day.' }
  ],
  project: { kind: 'flutter', id: 'fl-animation-project', title: 'Fly into the basket',
    instructions: fm`
Give three moments in the shop a helpful movement:

- The number in the bar changes with an ‹AnimatedSwitcher›. (Think of the key.)
- A tap on a product opens a details page. The icon of the product flies there, with a ‹Hero› and a tag that is different for each product.
- On the details page, ‹Add› adds one piece. The bar on the first page shows the number, for example ‹2›.`,
    starter: fl`
${flApp('ShopPage()', 'orange')}

const products = {'Bun': Icons.bakery_dining, 'Cake': Icons.cake, 'Cookie': Icons.cookie};

class ShopPage extends StatefulWidget {
  const ShopPage({super.key});
  @override
  State<ShopPage> createState() => _ShopPageState();
}

class _ShopPageState extends State<ShopPage> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('$count')),
      body: Row(
        mainAxisAlignment: .spaceEvenly,
        children: [
          for (final MapEntry(key: name, value: icon) in products.entries)
            GestureDetector(onTap: () {}, child: Icon(icon, size: 72)),
        ],
      ),
    );
  }
}
`,
    solution: fl`
${flApp('ShopPage()', 'orange')}

const products = {'Bun': Icons.bakery_dining, 'Cake': Icons.cake, 'Cookie': Icons.cookie};

class ShopPage extends StatefulWidget {
  const ShopPage({super.key});
  @override
  State<ShopPage> createState() => _ShopPageState();
}

class _ShopPageState extends State<ShopPage> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: AnimatedSwitcher(
          duration: const Duration(milliseconds: 250),
          transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
          child: Text('$count', key: ValueKey(count)),
        ),
      ),
      body: Row(
        mainAxisAlignment: .spaceEvenly,
        children: [
          for (final MapEntry(key: name, value: icon) in products.entries)
            GestureDetector(
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => DetailsPage(name: name, icon: icon, onAdd: () => setState(() => count++))),
              ),
              child: Hero(tag: name, child: Icon(icon, size: 72)),
            ),
        ],
      ),
    );
  }
}

class DetailsPage extends StatelessWidget {
  const DetailsPage({super.key, required this.name, required this.icon, required this.onAdd});
  final String name;
  final IconData icon;
  final VoidCallback onAdd;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(name)),
        body: Center(
          child: Column(
            mainAxisSize: .min,
            children: [
              Hero(tag: name, child: Icon(icon, size: 200)),
              FilledButton(onPressed: onAdd, child: const Text('Add')),
            ],
          ),
        ),
      );
}
`,
    tests: fl`
check('every product has a Hero with its own tag', (t) async {
  final tags = {for (final h in t.widgetList<Hero>(find.byType(Hero))) h.tag};
  expect(tags.length, 3, reason: 'Found \${tags.length} different tags.');
});
check('the details page has a Hero with the same tag', (t) async {
  final tag = t.widget<Hero>(find.ancestor(of: find.byIcon(Icons.cake), matching: find.byType(Hero))).tag;
  await t.tap(find.byIcon(Icons.cake)); await t.pumpAndSettle();
  expect(t.widget<Hero>(find.byType(Hero).hitTestable()).tag, tag); expect(find.text('Add'), findsOneWidget);
});
check('Add counts, and the number is there after going back', (t) async {
  await t.tap(find.text('Add')); await t.tap(find.text('Add')); await t.tap(find.byType(BackButton)); await t.pumpAndSettle();
  expect(find.text('2'), findsOneWidget);
});
check('the number has an AnimatedSwitcher that really switches', (t) async {
  final s = find.byType(AnimatedSwitcher); expect(s, findsOneWidget);
  expect(t.widget<AnimatedSwitcher>(s).child?.key, isNotNull, reason: 'Without a key, the switcher sees the same Text.');
});
check('no errors', (t) async { expect(firstError, isNull); });
`,
    hint: 'Hero(tag: name, …) on both pages. AnimatedSwitcher(child: Text(\'$count\', key: ValueKey(count))). Pass a callback onAdd to the details page.' }
});
