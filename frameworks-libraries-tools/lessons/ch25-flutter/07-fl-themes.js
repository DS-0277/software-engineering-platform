window.LESSONS.push({
  id: 'fl-themes',
  title: 'Themes, screen sizes and accessibility',
  summary: 'One place for colours and text styles, light and dark mode, layouts that change with the available width, respecting iOS and Android habits, large text, and making an app usable with a screen reader.',
  sections: [
    { heading: 'The problem', html: fm`
The brand colour changes, and it is written down in 140 places. A customer uses dark mode, and your black text is on a black page. A tablet shows your phone screen stretched to a metre wide. Someone with weak eyes has set the text to double size, and the button disappears.

These are not extras for later. They decide whether the app works for a large part of your users.` },
    { heading: 'How it works', html: fm`
**One theme.** Give ‹MaterialApp› a ‹ThemeData›. ‹ColorScheme.fromSeed› calculates a full set of matching colours from a single one:

~~~
MaterialApp(
  theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal)),
  darkTheme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, brightness: .dark)),
  themeMode: .system,      // follow the phone, or .light / .dark
)
~~~

In your widgets you ask for a **role**, not a colour: ‹Theme.of(context).colorScheme.primary›. Colours come in pairs. What stands on ‹primary› is ‹onPrimary›, and it is always readable. Text has roles too: ‹textTheme.titleLarge›, ‹bodyMedium›.

**Screen size.** Two tools:

- ‹LayoutBuilder› tells you how much room **this widget** gets. Best for deciding on a layout.
- ‹MediaQuery.sizeOf(context)› tells you how big the **window** is.

A common border is 600: below it a phone layout, above it a list and the details side by side. Above 1200 there is room for a third column.

~~~
LayoutBuilder(builder: (context, box) =>
    box.maxWidth < 600 ? const PhoneLayout() : const WideLayout())
~~~

**Habits of the platform.** Some widgets have an ‹.adaptive› version: ‹Switch.adaptive›, ‹CircularProgressIndicator.adaptive›. They look like Apple's on an iPhone. Page transitions, scrolling and the back swipe adapt by themselves. In your own code you can look at ‹Theme.of(context).platform›.

**Large text.** Users can make text bigger in the settings of their phone. ‹Text› follows automatically. Your layout has to leave room.

**Screen readers.** VoiceOver (iOS) and TalkBack (Android) read the screen out loud. A ‹Text› and a button with text work by themselves. An icon says nothing, so give it a name: ‹tooltip: 'Add to basket'› on an ‹IconButton›, ‹semanticLabel:› on an ‹Icon› or ‹Image›, or ‹Semantics(label: …)› around your own drawings.` },
    { heading: 'Under the hood', html: fm`
‹Theme.of(context)› walks up the tree to the closest ‹Theme› and **subscribes** your widget to it. When the theme changes, exactly those widgets are rebuilt. ‹MediaQuery.sizeOf(context)› works the same way, for the size only. That is better than ‹MediaQuery.of(context).size›, which also rebuilds when the keyboard opens. How this works inside is the topic of lesson [[#fl-inside|25.9]].

Flutter draws its own buttons, so a screen reader finds nothing to read on the canvas. That is why Flutter keeps another tree next to the picture, the **semantics tree**: for each part a label, a role and the possible actions. The embedder hands it to the phone. On the web it becomes invisible HTML elements.

Flutter measures in **logical pixels**. A width of 360 is about the same size on every phone. A sharp screen simply uses three real pixels for each logical one, and Flutter does that conversion for you. For your own pictures, add versions in the folders ‹2.0x› and ‹3.0x›.` },
    { heading: 'Worked example', html: fm`
A small reading app. Switch between phone, tablet and desktop with the buttons above the screen. Turn on dark mode, and make the text larger. The code never mentions a fixed text colour, so dark mode costs nothing extra.` },
    { heading: 'In real tools', html: fm`
- [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) shows a complete colour scheme for your colour and exports Dart code.
- **device_preview** shows your app in the frames of many phones, in the browser.
- **flutter_adaptive_scaffold** moves the navigation from the bottom to the side when there is room.
- Tests can check accessibility: ‹expect(tester, meetsGuideline(textContrastGuideline))›, and ‹androidTapTargetGuideline› for buttons of at least 48 by 48.
- Your own colours and sizes that Material does not know go into a ‹ThemeExtension›.` },
    { heading: 'Common mistakes', html: fm`
- **‹Colors.black› for text and ‹Colors.white› for backgrounds** in widgets. In dark mode you get black on black.
- **"Is it an iPad?"** as the question. An app can run in half a screen on a tablet, and in a small window on a desktop. Ask how much room there is.
- **A fixed height around text**, such as ‹SizedBox(height: 40)›. With large text it is cut off.
- **Only colour to say something.** Red and green look the same to about one man in twelve. Add an icon or a word.
- **Buttons of 24 pixels.** A thumb needs 48.
- **Rotation locked** to avoid the work of a wide layout.` },
    { heading: 'Best practices', html: fm`
- Colours and text styles come from the theme. A colour code in a widget is a sign that something is missing there.
- Style all buttons in one place: ‹ThemeData(filledButtonTheme: …)›.
- Limit the width of text and forms, for example to 600, and centre them. Long lines are hard to read.
- Once per screen: dark mode, double text size, narrow window, screen reader. It takes five minutes.
- Respect ‹MediaQuery.disableAnimationsOf(context)› for people who get sick from movement.` }
  ],
  phones: [
    { id: 'fl-themes-lab', title: 'Lab: resize and restyle', sizes: true,
      brief: 'One app, three window sizes, two themes and any text size. In a wide window, the list and the text stand next to each other.',
      code: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(const RecipeApp());

const recipes = {
  'Sourdough': 'Mix flour, water, salt and starter. Wait. Fold it. Wait again. Bake it very hot, first with a lid and then without.',
  'Scones': 'Rub cold butter into the flour. Add milk, but do not knead for long. Bake for twelve minutes and eat them the same day.',
  'Focaccia': 'A wet dough, a lot of olive oil, and ten fingers that make holes in it. Finish with salt and rosemary.',
};

class RecipeApp extends StatefulWidget {
  const RecipeApp({super.key});
  @override
  State<RecipeApp> createState() => _RecipeAppState();
}

class _RecipeAppState extends State<RecipeApp> {
  bool dark = false;
  double textSize = 1;
  String chosen = recipes.keys.first;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      darkTheme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, brightness: .dark)),
      themeMode: dark ? .dark : .light,
      builder: (context, child) => MediaQuery(
        data: MediaQuery.of(context).copyWith(textScaler: TextScaler.linear(textSize)),
        child: child!,
      ),
      home: Scaffold(
        appBar: AppBar(
          title: const Text('Recipes'),
          actions: [
            IconButton(tooltip: 'Larger text', icon: const Icon(Icons.text_increase), onPressed: () => setState(() => textSize = textSize > 1.8 ? 1 : textSize + 0.25)),
            IconButton(tooltip: 'Dark mode', icon: Icon(dark ? Icons.light_mode : Icons.dark_mode), onPressed: () => setState(() => dark = !dark)),
          ],
        ),
        body: LayoutBuilder(
          builder: (context, box) {
            final list = RecipeList(chosen: chosen, onChosen: (r) => setState(() => chosen = r));
            final text = RecipeText(name: chosen);
            if (box.maxWidth < 600) {
              return ListView(children: [list, text]);
            }
            return Row(
              crossAxisAlignment: .start,
              children: [SizedBox(width: 280, child: list), const VerticalDivider(width: 1), Expanded(child: text)],
            );
          },
        ),
      ),
    );
  }
}

class RecipeList extends StatelessWidget {
  const RecipeList({super.key, required this.chosen, required this.onChosen});
  final String chosen;
  final ValueChanged<String> onChosen;

  @override
  Widget build(BuildContext context) => Column(
        children: [
          for (final r in recipes.keys)
            ListTile(title: Text(r), selected: r == chosen, leading: const Icon(Icons.menu_book), onTap: () => onChosen(r)),
        ],
      );
}

class RecipeText extends StatelessWidget {
  const RecipeText({super.key, required this.name});
  final String name;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Card(
        color: theme.colorScheme.secondaryContainer,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: .start,
            children: [
              Text(name, style: theme.textTheme.headlineMedium),
              const SizedBox(height: 8),
              Text(recipes[name]!, style: theme.textTheme.bodyLarge!.copyWith(color: theme.colorScheme.onSecondaryContainer)),
            ],
          ),
        ),
      ),
    );
  }
}
`, tryit: ['Change the seed colour in both themes.', 'Replace <code>onSecondaryContainer</code> by <code>Colors.black</code>, then switch to dark mode.', 'Move the border from 600 to 900 and look at the tablet.'] }
  ],
  recap: [
    'Colours and text styles live in the theme. Widgets ask for roles, not for colours.',
    'darkTheme and themeMode give you dark mode, as long as no widget uses fixed colours.',
    'Choose a layout by the room there is (LayoutBuilder), not by the kind of device.',
    'Text grows with the settings of the user. Leave room for it.',
    'Icons and pictures need a label for screen readers, and buttons need 48 by 48 pixels.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-themes-x1', title: 'Make it survive dark mode',
      instructions: fm`
In dark mode this card is unreadable, because its colours are fixed.

- Give ‹MaterialApp› a ‹darkTheme› with the same seed colour and ‹brightness: .dark›. (‹themeMode› is already set to dark.)
- The card uses the role ‹primaryContainer› and its text ‹onPrimaryContainer›.
- The title uses the style ‹textTheme.titleLarge› (with that same text colour).`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal)),
      themeMode: .dark,
      home: const Scaffold(body: Center(child: OfferCard())),
    ));

class OfferCard extends StatelessWidget {
  const OfferCard({super.key});

  @override
  Widget build(BuildContext context) {
    return const Card(
      color: Color(0xFFFFFFFF),
      child: Padding(
        padding: EdgeInsets.all(24),
        child: Text('Two for one', style: TextStyle(fontSize: 22, color: Color(0xFF000000))),
      ),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal)),
      darkTheme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, brightness: .dark)),
      themeMode: .dark,
      home: const Scaffold(body: Center(child: OfferCard())),
    ));

class OfferCard extends StatelessWidget {
  const OfferCard({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      color: theme.colorScheme.primaryContainer,
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Text('Two for one', style: theme.textTheme.titleLarge!.copyWith(color: theme.colorScheme.onPrimaryContainer)),
      ),
    );
  }
}
`,
      tests: fl`
ThemeData theme(WidgetTester t) => Theme.of(t.element(find.byType(OfferCard)));
check('the app is really dark', (t) async { expect(theme(t).colorScheme.brightness, Brightness.dark); });
check('the card uses primaryContainer', (t) async { expect(t.widget<Card>(find.byType(Card)).color, theme(t).colorScheme.primaryContainer); });
check('the text uses onPrimaryContainer and titleLarge', (t) async {
  final s = t.widget<Text>(find.text('Two for one')).style!;
  expect(s.color, theme(t).colorScheme.onPrimaryContainer);
  expect(s.fontSize, theme(t).textTheme.titleLarge!.fontSize);
});
check('it also works in a light, red app', (t) async {
  await t.pumpWidget(MaterialApp(theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.red)), home: const Scaffold(body: OfferCard())));
  expect(t.widget<Card>(find.byType(Card)).color, ColorScheme.fromSeed(seedColor: Colors.red).primaryContainer);
});
`,
      hint: 'final theme = Theme.of(context); then theme.colorScheme.primaryContainer. The const in front of Card has to go, because the colours are only known while the app runs.' },
    { kind: 'flutter', id: 'fl-themes-x2', title: 'One column or two', sizes: true,
      instructions: fm`
‹MenuPage› should fit the room it gets:

- narrower than 600: ‹Categories› above ‹Products›,
- 600 and wider: ‹Categories› at the left, 220 wide, and ‹Products› next to it.

Use ‹LayoutBuilder›. Look at it as a phone and as a tablet.`,
      starter: fl`
${flApp('Scaffold(body: MenuPage())', 'orange')}

class MenuPage extends StatelessWidget {
  const MenuPage({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(children: [Categories(), Products()]);
  }
}

class Categories extends StatelessWidget {
  const Categories({super.key});
  @override
  Widget build(BuildContext context) => Container(color: const Color(0xFFE9CDA9), height: 120, alignment: .center, child: const Text('Categories'));
}

class Products extends StatelessWidget {
  const Products({super.key});
  @override
  Widget build(BuildContext context) => Container(color: const Color(0xFFD9E3C3), height: 300, alignment: .center, child: const Text('Products'));
}
`,
      solution: fl`
${flApp('Scaffold(body: MenuPage())', 'orange')}

class MenuPage extends StatelessWidget {
  const MenuPage({super.key});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        if (box.maxWidth < 600) return const Column(children: [Categories(), Products()]);
        return const Row(
          crossAxisAlignment: .start,
          children: [SizedBox(width: 220, child: Categories()), Expanded(child: Products())],
        );
      },
    );
  }
}

class Categories extends StatelessWidget {
  const Categories({super.key});
  @override
  Widget build(BuildContext context) => Container(color: const Color(0xFFE9CDA9), height: 120, alignment: .center, child: const Text('Categories'));
}

class Products extends StatelessWidget {
  const Products({super.key});
  @override
  Widget build(BuildContext context) => Container(color: const Color(0xFFD9E3C3), height: 300, alignment: .center, child: const Text('Products'));
}
`,
      tests: fl`
Future<void> at(WidgetTester t, double w) => t.pumpWidget(MaterialApp(home: OverflowBox(alignment: Alignment.topLeft, minWidth: 0, maxWidth: w, child: SizedBox(width: w, child: const Scaffold(body: MenuPage())))));
check('599 wide: below each other', (t) async {
  await at(t, 599);
  expect(t.getTopLeft(find.byType(Products)).dy, greaterThanOrEqualTo(t.getBottomLeft(find.byType(Categories)).dy));
});
check('600 wide: next to each other, 220 for the categories', (t) async {
  await at(t, 600);
  expect(t.getSize(find.byType(Categories)).width, 220);
  expect(t.getTopLeft(find.byType(Products)).dx, greaterThanOrEqualTo(220));
  expect(t.getTopLeft(find.byType(Products)).dy, t.getTopLeft(find.byType(Categories)).dy);
});
check('the products take the rest', (t) async {
  await at(t, 900);
  expect(t.getSize(find.byType(Products)).width, closeTo(680, 2));
});
check('no layout errors', (t) async { expect(firstError, isNull); });
`,
      hint: 'LayoutBuilder(builder: (context, box) => box.maxWidth < 600 ? Column(…) : Row(…)). In the Row: SizedBox(width: 220) and Expanded.' },
    { kind: 'scenario', type: 'sort', id: 'fl-themes-x3', title: 'Who is left out?',
      instructions: '<p>Each of these screens has a problem. For whom?</p>',
      buckets: ['Screen reader users', 'People with large text', 'Colour-blind users', 'Dark mode users'],
      items: [
        { text: 'An IconButton with a bin, without a tooltip', bucket: 'Screen reader users', why: 'It is read as "button". Which one?' },
        { text: 'A price tag in a box of exactly 24 pixels high', bucket: 'People with large text', why: 'The digits are cut off.' },
        { text: 'Paid orders have a green dot, unpaid ones a red dot', bucket: 'Colour-blind users', why: 'Add a word or an icon.' },
        { text: 'TextStyle(color: Colors.black87)', bucket: 'Dark mode users', why: 'Black on nearly black.' },
        { text: 'A chart drawn with CustomPaint, without Semantics', bucket: 'Screen reader users', why: 'A drawing has no words by itself.' },
        { text: 'A Row with three texts and no Expanded', bucket: 'People with large text', why: 'It fits exactly, until the text gets larger.' }
      ],
      hint: 'Ask how each person would find out what is on the screen.' }
  ],
  quiz: [
    { q: 'Where should a widget get its text colour?', options: ['From the colour scheme of the theme', 'From a constant in the widget', 'From the phone\'s wallpaper'], answer: 0, explain: 'Then dark mode and a new brand colour work everywhere.' },
    { q: 'Text on a surface with the colour primary uses:', options: ['onPrimary', 'secondary', 'Colors.white'], answer: 0, explain: 'The pairs are chosen for enough contrast, also in dark mode.' },
    { q: 'To choose between one and two columns, ask:', options: ['How much width is available', 'Whether it is an iPad', 'Whether it is Android or iOS'], answer: 0, explain: 'A window on a tablet or desktop can be narrow too.' },
    { q: 'How does a screen reader know what is on a Flutter screen?', options: ['From the semantics tree', 'From the pixels', 'From the names of the widgets'], answer: 0, explain: 'Flutter keeps a second tree with labels, roles and actions.' },
    { q: 'What is the smallest comfortable size of a touch target?', options: ['48 by 48', '24 by 24', '100 by 100'], answer: 0, explain: 'The icon may be smaller. The area around it counts.' }
  ],
  project: { kind: 'decision', id: 'fl-themes-project', title: 'Check a real app',
    instructions: '<p>Take an app that you use often. Set your phone to dark mode, then to the largest text size, then switch on the screen reader for two minutes (VoiceOver or TalkBack). Write a short report with repairs in Flutter terms.</p>',
    prompts: [{ label: 'What broke with dark mode and with large text?', rows: 4 }, { label: 'What did the screen reader say about the icons?', rows: 3 }, { label: 'Three repairs, in Flutter words.', rows: 5 }],
    checklist: ['I tried all three settings.', 'Every problem names the screen and the element.', 'The repairs name a widget or a theme role.', 'I learned how to switch the screen reader off again.'],
    model: '<p>Example: in a delivery app the total was dark grey on black: use <code>colorScheme.onSurface</code>. With the largest text the "Pay" button moved off the screen: the page needs a scroll view, with the button pinned below it. The heart icon was read as "button": <code>IconButton(tooltip: \'Add to favourites\')</code>.</p>',
    hint: 'Look up how to switch the screen reader off before you switch it on. All gestures change.' }
});
