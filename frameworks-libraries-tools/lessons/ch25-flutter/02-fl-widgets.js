window.LESSONS.push({
  id: 'fl-widgets',
  title: 'Widgets: building blocks inside building blocks',
  summary: 'Why almost everything in Flutter is a widget, how to write your own StatelessWidget with parameters, building big screens from small widgets, what const saves, the Material and Cupertino widget packages, and how to take a design apart into widgets.',
  sections: [
    { heading: 'The problem', html: fm`
In HTML you have elements, attributes and a separate language for style. In other toolkits a button is a big object with forty settings. Flutter has one idea instead: the **widget**. A text is a widget. A button is a widget. The space around a button is a widget, and so is putting something in the middle.

That sounds strange at first, and it leads to code with many brackets. The reward is that you can combine everything with everything, and that you build your own widgets in exactly the same way as the ones Flutter gives you.` },
    { heading: 'How it works', html: fm`
A widget is a small Dart object that **describes** a piece of the screen. It holds settings and nothing more. It does not draw by itself.

You write your own by extending ‹StatelessWidget› and giving it a ‹build› method. ‹build› returns other widgets:

~~~
class PriceTag extends StatelessWidget {
  const PriceTag({super.key, required this.amount});

  final double amount;                       // settings are final

  @override
  Widget build(BuildContext context) {
    return Text('€\${amount.toStringAsFixed(2)}');
  }
}
~~~

Then you use it like any other widget: ‹const PriceTag(amount: 2.40)›.

- **Settings come in through the constructor** as named parameters, and are stored in ‹final› fields. If this is new, see [[parameters|parameters]] and [[constructors|constructors]] in the Dart course.
- **‹super.key›** passes on an optional name tag for the widget. You will need it in lesson [[#fl-inside|25.9]]. Until then, just include it.
- **‹child›** takes one widget and **‹children›** takes a list.
- **‹context›** tells the widget where it is. ‹Theme.of(context)› uses it to find the theme above.

**Two design languages.** The package ‹material_ui› has Google's Material widgets: ‹Scaffold›, ‹AppBar›, ‹Card›, ‹FilledButton›. The package ‹cupertino_ui› has widgets that look like Apple's: ‹CupertinoButton›, ‹CupertinoSwitch›. Below both sits ‹package:flutter/widgets.dart›, with everything that has no style of its own: ‹Row›, ‹Padding›, ‹Text›. Use either one, or both, on any platform.` },
    { heading: 'Under the hood', html: fm`
Widgets are **immutable**: once made, they never change. To show something different, Flutter calls ‹build› again and gets new widgets. It compares them with the old ones and updates only what is different on the screen. Making widgets is cheap, because they are small objects without any pictures or positions inside.

‹const› makes it cheaper still. A ‹const Text('Bread')› is created once, when the program is compiled, and the same object is used every time. When Flutter meets **the same object** again, it knows nothing below it changed and skips that whole part. That is why your editor keeps suggesting ‹const›. The details of const objects are in [[const-factory|const constructors]].

‹build› may be called many times a second. So it must only describe the screen. Do not load data in it, do not start timers in it, and do not change variables in it.` },
    { heading: 'Worked example', html: fm`
Here is a product card made of small widgets, and a page that uses it three times. ‹ProductCard› takes its name, price and an optional badge. The page does not know how a card is built, and the card does not know which page it is on.

‹if (badge != null)› inside a list of children is plain Dart: the widget is only added when the condition is true. See [[building|building lists]].` },
    { heading: 'In real tools', html: fm`
- The **widget inspector** in DevTools shows the tree of a running app. Click on something on the phone, and the editor jumps to its line of code.
- The editor's menu has **Extract Widget**: select a piece of a big ‹build› method and it becomes a class with the right parameters.
- **Widgetbook** shows your own widgets one by one in many settings, like Storybook does for the web (lesson [[#doctools|26.2]]).
- The [widget catalog](https://docs.flutter.dev/ui/widgets) lists the built-in widgets by purpose, with pictures.` },
    { heading: 'Common mistakes', html: fm`
- **One ‹build› method of 300 lines.** Nobody can find anything in it, and every change rebuilds all of it.
- **Helper methods that return widgets** (‹Widget _buildCard()›) instead of widget classes. A class can be ‹const›, can be skipped when nothing changed, and shows up by name in the inspector.
- **Changing a field of a StatelessWidget.** Its fields are final. If something must change while the app runs, you need state (lesson [[#fl-state|25.4]]).
- **Work inside ‹build›**, such as loading data. It runs again and again.
- **Fearing deep nesting.** Many small widgets inside each other are normal and fast. Split them up for readability, not for speed.` },
    { heading: 'Best practices', html: fm`
- When you can give a part of the screen a name, make it a widget with that name.
- Pass in only what the widget needs: ‹amount›, not the whole shop.
- Write ‹const› wherever the editor suggests it.
- Let callers fill gaps: a ‹child› or ‹trailing› parameter of type ‹Widget› makes a widget much more useful than ten switches.
- One public widget per file, with the file named after it: ‹product_card.dart›.` }
  ],
  phones: [{
    id: 'fl-widgets-card', title: 'A card made of small widgets',
    brief: 'One <code>ProductCard</code> class, used three times with different settings.',
    code: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(const BakeryApp());

class BakeryApp extends StatelessWidget {
  const BakeryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: Scaffold(
        appBar: AppBar(title: const Text('Today')),
        body: const Column(
          children: [
            ProductCard(name: 'Sourdough', price: 5.20, icon: Icons.breakfast_dining, badge: 'New'),
            ProductCard(name: 'Croissant', price: 2.40, icon: Icons.bakery_dining),
            ProductCard(name: 'Birthday cake', price: 24, icon: Icons.cake, badge: 'Order ahead'),
          ],
        ),
      ),
    );
  }
}

class ProductCard extends StatelessWidget {
  const ProductCard({super.key, required this.name, required this.price, required this.icon, this.badge});

  final String name;
  final double price;
  final IconData icon;
  final String? badge;

  @override
  Widget build(BuildContext context) {
    return Card(
      color: const Color(0xFFFBF4E6),
      margin: const EdgeInsets.fromLTRB(16, 6, 16, 6),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Icon(icon, size: 36, color: Theme.of(context).colorScheme.primary),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(name, style: Theme.of(context).textTheme.titleMedium),
                  if (badge != null) Badge(label: Text(badge!)),
                ],
              ),
            ),
            PriceTag(amount: price),
          ],
        ),
      ),
    );
  }
}

class PriceTag extends StatelessWidget {
  const PriceTag({super.key, required this.amount});

  final double amount;

  @override
  Widget build(BuildContext context) {
    return Text('€\${amount.toStringAsFixed(2)}', style: const TextStyle(fontWeight: FontWeight.bold));
  }
}
`,
    tryit: ['Add a fourth product to the list.', 'Give <code>ProductCard</code> a parameter <code>soldOut</code> that greys out the icon.', 'Wrap the <code>PriceTag</code> in a <code>Chip(label: …)</code>. Every card changes, because all three use the same class.']
  }],
  recap: [
    'A widget is a small, unchangeable description of a piece of the screen.',
    'Extend StatelessWidget, take settings as final fields, return other widgets from build.',
    'Build big screens from small named widgets, and pass in only what each one needs.',
    'const widgets are made once, and Flutter can skip them when it rebuilds.',
    'material_ui has the Material look, cupertino_ui the Apple look. Both work on every platform.'
  ],
  exercises: [
    {
      kind: 'flutter', id: 'fl-widgets-x1', title: 'Write your own widget: OpeningHours',
      instructions: fm`
The page shows the same three lines of widgets for every day. Replace the repetition by your own widget.

- Write a ‹StatelessWidget› called ‹OpeningHours› with two required named parameters, ‹day› and ‹hours›, both of type ‹String›, and an optional ‹bool isToday› that is ‹false› by default.
- It shows a ‹ListTile› with the day as ‹title› and the hours as ‹trailing›.
- When ‹isToday› is true, the ‹leading› widget is ‹Icon(Icons.star)›. Otherwise there is no leading widget.
- Use it for Monday (07:00-18:00), Tuesday (07:00-18:00, today) and Sunday (Closed).`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.orange, surface: const Color(0xFFF3EADB))),
      home: const HoursPage(),
    ));

class HoursPage extends StatelessWidget {
  const HoursPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Opening hours')),
      body: const Column(
        children: [
          ListTile(title: Text('Monday'), trailing: Text('07:00-18:00')),
          // Tuesday (today) and Sunday are missing
        ],
      ),
    );
  }
}

// class OpeningHours ...
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.orange, surface: const Color(0xFFF3EADB))),
      home: const HoursPage(),
    ));

class HoursPage extends StatelessWidget {
  const HoursPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Opening hours')),
      body: const Column(
        children: [
          OpeningHours(day: 'Monday', hours: '07:00-18:00'),
          OpeningHours(day: 'Tuesday', hours: '07:00-18:00', isToday: true),
          OpeningHours(day: 'Sunday', hours: 'Closed'),
        ],
      ),
    );
  }
}

class OpeningHours extends StatelessWidget {
  const OpeningHours({super.key, required this.day, required this.hours, this.isToday = false});

  final String day;
  final String hours;
  final bool isToday;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: isToday ? const Icon(Icons.star) : null,
      title: Text(day),
      trailing: Text(hours),
    );
  }
}
`,
      tests: fl`
final own = find.byWidgetPredicate((w) => w is StatelessWidget && w.runtimeType.toString() == 'OpeningHours');
check('there are three OpeningHours widgets', (t) async { expect(own, findsNWidgets(3)); });
check('each one shows a ListTile', (t) async { expect(find.descendant(of: own, matching: find.byType(ListTile)), findsNWidgets(3)); });
check('Monday, Tuesday and Sunday have their hours', (t) async {
  for (final (day, hours) in [('Monday', '07:00-18:00'), ('Tuesday', '07:00-18:00'), ('Sunday', 'Closed')]) {
    final row = find.ancestor(of: find.text(day), matching: find.byType(ListTile));
    expect(row, findsOneWidget);
    expect(find.descendant(of: row, matching: find.text(hours)), findsOneWidget, reason: '$day should show $hours');
  }
});
check('only today has a star', (t) async {
  expect(find.byIcon(Icons.star), findsOneWidget);
  final row = find.ancestor(of: find.text('Tuesday'), matching: find.byType(ListTile));
  expect(find.descendant(of: row, matching: find.byIcon(Icons.star)), findsOneWidget);
});
check('without a star there is no empty leading widget', (t) async {
  expect(t.widget<ListTile>(find.ancestor(of: find.text('Monday'), matching: find.byType(ListTile))).leading, isNull);
});
`,
      hint: 'leading accepts null, so leading: isToday ? const Icon(Icons.star) : null does the job.'
    },
    {
      kind: 'flutter', id: 'fl-widgets-x2', title: 'A frame for any content',
      instructions: fm`
A widget that accepts **another widget** is much more useful. Write ‹Section›:

- It takes a required ‹String title› and a required ‹Widget child›.
- It shows the title in bold (‹FontWeight.bold›), and the child below it.
- There are 16 pixels of ‹Padding› around the whole section.

The page already uses it twice, with very different content.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Section(title: 'About us', child: Text('Three bakers and one old oven.')),
            Section(title: 'Our bread', child: Wrap(spacing: 8, children: [Chip(label: Text('Rye')), Chip(label: Text('Spelt')), Chip(label: Text('Wheat'))])),
          ],
        ),
      ),
    ));

class Section extends StatelessWidget {
  const Section({super.key, required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Text(title);
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Section(title: 'About us', child: Text('Three bakers and one old oven.')),
            Section(title: 'Our bread', child: Wrap(spacing: 8, children: [Chip(label: Text('Rye')), Chip(label: Text('Spelt')), Chip(label: Text('Wheat'))])),
          ],
        ),
      ),
    ));

class Section extends StatelessWidget {
  const Section({super.key, required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          child,
        ],
      ),
    );
  }
}
`,
      tests: fl`
check('both titles and both contents are there', (t) async {
  for (final s in ['About us', 'Three bakers and one old oven.', 'Our bread', 'Rye', 'Spelt', 'Wheat']) { expect(find.text(s), findsOneWidget); }
});
check('the content is below its title', (t) async {
  expect(t.getTopLeft(find.text('Rye')).dy, greaterThanOrEqualTo(t.getBottomLeft(find.text('Our bread')).dy));
  expect(t.getTopLeft(find.text('Three bakers and one old oven.')).dy, greaterThanOrEqualTo(t.getBottomLeft(find.text('About us')).dy));
});
check('the title is bold', (t) async { expect(t.widget<Text>(find.text('About us')).style?.fontWeight, FontWeight.bold); });
check('16 pixels of space around the section', (t) async {
  expect(t.getTopLeft(find.text('About us')), const Offset(16, 16));
});
`,
      hint: 'Padding( padding: const EdgeInsets.all(16), child: Column(children: [title, child]) ). A widget in a variable goes into the list just like any other.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'fl-widgets-x3', title: 'Method or widget class?',
      instructions: '<p>A colleague splits a long <code>build</code> method into <code>Widget _header()</code>, <code>Widget _list()</code> and <code>Widget _footer()</code>. What do you suggest?</p>',
      options: [
        { text: 'Turn them into small StatelessWidget classes', why: 'Classes can be const, can be skipped when nothing changed, have their own context, and show up by name in the inspector.' },
        { text: 'Leave it: methods and classes are the same thing in Flutter', why: 'They look the same on screen, but the methods run every time the big build runs, and the inspector cannot show them.' },
        { text: 'Put everything back into one build method, because fewer calls are faster', why: 'Calling a method costs almost nothing. The long method was hard to read, and that was a real problem.' }
      ],
      answer: 0,
      hint: 'Think about what happens when only the footer changes.'
    }
  ],
  quiz: [
    { q: 'What is a widget?', options: ['A description of a piece of the screen', 'The pixels of a button', 'A native control of the phone'], answer: 0, explain: 'It only holds settings. Flutter turns the description into something drawn.' },
    { q: 'How does a widget get its settings?', options: ['Through its constructor, kept in final fields', 'Through setters', 'From a style sheet'], answer: 0, explain: 'A widget never changes. New settings mean a new widget.' },
    { q: 'What does const give you?', options: ['The widget is made once and Flutter can skip it in a rebuild', 'The text can be translated', 'The widget is drawn first'], answer: 0, explain: 'The same object means that nothing below it changed.' },
    { q: 'May build() load data from a server?', options: ['No, it can run many times a second', 'Yes, but only once per page', 'Yes, if it is async'], answer: 0, explain: 'build only describes. It cannot be async either.' },
    { q: 'Where does the space around a button come from?', options: ['A Padding widget', 'A margin attribute of every widget', 'CSS'], answer: 0, explain: 'Spacing is a widget too. A few widgets, such as Card, also take a margin for convenience.' }
  ],
  project: {
    kind: 'flutter', id: 'fl-widgets-project', title: 'A profile page of your own widgets',
    instructions: fm`
Build a page that introduces a baker, only from small widgets:

- ‹ProfileHeader› with required ‹name› and ‹role›: a ‹CircleAvatar› and both texts.
- ‹SkillChip› with a required ‹label›: shows a ‹Chip›.
- The page shows one ‹ProfileHeader› and at least three ‹SkillChip›s in a ‹Wrap›.
- Both classes have ‹const› constructors.`,
    starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const ProfilePage(),
    ));

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Our baker')),
      body: const Placeholder(),
    );
  }
}
`,
    solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const ProfilePage(),
    ));

class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Our baker')),
      body: const Padding(
        padding: EdgeInsets.all(20),
        child: Column(
          children: [
            ProfileHeader(name: 'Sokha', role: 'Head baker'),
            SizedBox(height: 20),
            Wrap(
              spacing: 8,
              children: [
                SkillChip(label: 'Sourdough'),
                SkillChip(label: 'Croissants'),
                SkillChip(label: 'Wedding cakes'),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class ProfileHeader extends StatelessWidget {
  const ProfileHeader({super.key, required this.name, required this.role});

  final String name;
  final String role;

  @override
  Widget build(BuildContext context) {
    final texts = Theme.of(context).textTheme;
    return Column(
      children: [
        CircleAvatar(radius: 48, child: Text(name[0], style: texts.headlineLarge)),
        const SizedBox(height: 12),
        Text(name, style: texts.headlineSmall),
        Text(role, style: texts.bodyLarge),
      ],
    );
  }
}

class SkillChip extends StatelessWidget {
  const SkillChip({super.key, required this.label});

  final String label;

  @override
  Widget build(BuildContext context) => Chip(avatar: const Icon(Icons.check), label: Text(label));
}
`,
    tests: fl`
Finder named(String n) => find.byWidgetPredicate((w) => w is StatelessWidget && w.runtimeType.toString() == n);
check('one ProfileHeader with an avatar', (t) async {
  expect(named('ProfileHeader'), findsOneWidget);
  expect(find.descendant(of: named('ProfileHeader'), matching: find.byType(CircleAvatar)), findsOneWidget);
});
check('the header shows a name and a role', (t) async {
  expect(find.descendant(of: named('ProfileHeader'), matching: find.byType(Text)), findsAtLeastNWidgets(2));
});
check('at least three SkillChips in a Wrap', (t) async {
  expect(find.descendant(of: find.byType(Wrap), matching: named('SkillChip')), findsAtLeastNWidgets(3));
  expect(find.descendant(of: named('SkillChip'), matching: find.byType(Chip)), findsAtLeastNWidgets(3));
});
check('both classes have const constructors', (t) async {
  expect(source.contains('const ProfileHeader({') && source.contains('const SkillChip({'), isTrue, reason: 'Write const in front of both constructors.');
});
`,
    hint: 'Start with the page: write down the widgets you wish you had, then make them.'
  }
});
