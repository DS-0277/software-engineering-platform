window.LESSONS.push({
  id: 'fl-lists',
  title: 'Lists, grids and images',
  summary: 'Long lists that build only the rows you can see, separators and swipe to delete, grids that fit the width, pages with a header that shrinks (slivers), images from the app and from the network, and pull to refresh.',
  sections: [
    { heading: 'The problem', html: fm`
A bakery has 12 products. An order history has 12,000. If you put 12,000 rows in a ‹Column›, Flutter has to build and measure every one of them before the first picture appears. The app freezes, and then it shows overflow stripes, because a Column does not scroll.

Most screens of most apps are lists. So a list has to start at once, scroll smoothly and use little memory, however long it is.` },
    { heading: 'How it works', html: fm`
**‹ListView.builder›** does not take rows. It takes a **number** and a **function** that makes row ‹i› when it is needed:

~~~
ListView.builder(
  itemCount: orders.length,
  itemBuilder: (context, i) => ListTile(title: Text(orders[i].name)),
)
~~~

It calls the function for the rows on the screen and a few just outside it. When a row scrolls away, it is thrown away.

- **‹ListView.separated›** adds a second function for what goes between the rows, such as a ‹Divider›.
- **‹ListView(children: [...])›** builds everything at once. Fine for a settings page with ten rows.
- **‹GridView.builder›** does the same for tiles. ‹SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 180)› says "tiles of at most 180 wide", so a phone gets two columns and a desktop window gets six.
- **‹Dismissible›** around a row makes it possible to swipe it away. It needs a ‹key› that is unique for that item, not for its position.
- **‹RefreshIndicator›** around a list adds pull to refresh. Its ‹onRefresh› is an ‹async› function: the spinner stays until it is done.

**Images** come from two places:

~~~
Image.asset('images/bun.png')                    // packed with the app, listed in pubspec.yaml
Image.network('https://bakery.example/bun.png')  // downloaded
~~~

~~~
# pubspec.yaml
flutter:
  assets:
    - images/
~~~

Give an image a fixed size or an ‹AspectRatio›, so that the page does not jump when it arrives. ‹fit: BoxFit.cover› fills the space and cuts off what sticks out. ‹loadingBuilder› and ‹errorBuilder› show something else while it loads, or when it fails.` },
    { heading: 'Under the hood', html: fm`
Everything that scrolls has a **viewport**, a window onto a long strip. The parts of the strip are called **slivers**. A normal widget gets a width and a height as its limits. A sliver gets other information: how far the user has scrolled, and how many pixels are still to be filled. A sliver list uses that to build rows until the space is full, plus about 250 pixels extra at each side so that scrolling stays smooth.

‹ListView› and ‹GridView› are viewports with a single sliver. When you want several in one scrolling page, you write them yourself in a ‹CustomScrollView›:

~~~
CustomScrollView(slivers: [
  SliverAppBar(expandedHeight: 180, pinned: true),   // shrinks while you scroll
  SliverGrid(...),
  SliverList(...),
])
~~~

The state of a row that scrolls off the screen is lost, because its element is gone. Keep what matters (an amount, a tick) in your data and not in the row. If all rows are equally tall, tell the list with ‹itemExtent›. Then it can jump to row 9,000 without measuring the ones before it.` },
    { heading: 'Worked example', html: fm`
The first example has a counter that shows how many rows were really built out of 10,000. The second one has a header that shrinks, a grid and a list, all in one scrolling page.` },
    { heading: 'In real tools', html: fm`
- **cached_network_image** keeps downloaded pictures on the phone, with a placeholder and a fade-in.
- **infinite_scroll_pagination** loads the next page of results when the user reaches the end.
- ‹Scrollbar›, and on the desktop also the mouse wheel and Page Down, work with every ‹ListView› without extra code.
- Ask your server for small pictures. ‹cacheWidth: 200› makes Flutter decode a picture at the size you show it, which saves a lot of memory in a grid.` },
    { heading: 'Common mistakes', html: fm`
- **‹shrinkWrap: true›** to silence an error about unbounded height. It makes the list measure all its rows, and you are back to the slow Column. Use ‹Expanded› or slivers.
- **A list in a list**, both scrolling in the same direction. Use one ‹CustomScrollView›.
- **A ‹Dismissible› with ‹ValueKey(i)›.** After a delete, the next row gets the same number, and the wrong one disappears. Use the id of the item.
- **No size for network images**, so that the page jumps while they load.
- **‹itemCount› forgotten.** The list is then endless, and ends with a range error.` },
    { heading: 'Best practices', html: fm`
- More than about twenty rows, or a number you do not know: use ‹.builder›.
- Say something useful when a list is empty: "No orders yet. Start with today's bread."
- Tiles by maximum width, not by a fixed number of columns.
- Put swipe actions also in a menu. A mouse cannot swipe, and not every user finds it.
- Test with 0, 1 and 5,000 items.` }
  ],
  phones: [
    { id: 'fl-lists-lazy', title: 'Ten thousand rows, a dozen built', after: 'How it works',
      brief: 'Every time a row is built, the counter goes up. Press Run, look at the number, then scroll.',
      code: fl`
${flApp('HistoryPage()', 'deepOrange')}

final built = ValueNotifier(0);        // only for counting

class HistoryPage extends StatelessWidget {
  const HistoryPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: ValueListenableBuilder(
          valueListenable: built,
          builder: (context, n, _) => Text('$n of 10000 rows built'),
        ),
      ),
      body: ListView.builder(
        itemCount: 10000,
        itemBuilder: (context, i) {
          WidgetsBinding.instance.addPostFrameCallback((_) => built.value++);
          return ListTile(
            leading: const Icon(Icons.receipt_long),
            title: Text('Order \${10000 - i}'),
            subtitle: Text('\${i % 7 + 2} products'),
          );
        },
      ),
    );
  }
}
`, tryit: ['Scroll a few screens down and back up. The number grows, because rows that left were thrown away and are made again.', 'Change <code>ListView.builder</code> to <code>ListView</code> with <code>children: [for (var i = 0; i &lt; 10000; i++) …]</code>, and feel the difference.'] },
    { id: 'fl-lists-slivers', title: 'One page of slivers', sizes: true,
      brief: 'Scroll: the header shrinks, then the grid passes by, then the list. Try the tablet too. The grid gets more columns by itself.',
      code: fl`
${flApp('ShopPage()', 'teal')}

const icons = [Icons.bakery_dining, Icons.cake, Icons.cookie, Icons.breakfast_dining, Icons.local_cafe, Icons.icecream];

class ShopPage extends StatelessWidget {
  const ShopPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          const SliverAppBar(
            expandedHeight: 170,
            pinned: true,
            backgroundColor: Color(0xFFBFDCCB),
            flexibleSpace: FlexibleSpaceBar(title: Text('Little Oven'), background: Align(alignment: Alignment(0, -0.7), child: Icon(Icons.storefront, size: 80))),
          ),
          SliverPadding(
            padding: const EdgeInsets.all(12),
            sliver: SliverGrid.builder(
              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 180, mainAxisSpacing: 10, crossAxisSpacing: 10),
              itemCount: icons.length,
              itemBuilder: (context, i) => Card(
                margin: EdgeInsets.zero,
                color: Color.lerp(const Color(0xFFF7DDB9), const Color(0xFFD9E3C3), i / 5),
                child: Icon(icons[i], size: 56),
              ),
            ),
          ),
          SliverList.builder(
            itemCount: 40,
            itemBuilder: (context, i) => ListTile(title: Text('Review \${i + 1}'), subtitle: const Text('Lovely bread!')),
          ),
        ],
      ),
    );
  }
}
` }
  ],
  recap: [
    'ListView.builder takes a number and a function, and builds only the rows near the screen.',
    'GridView with a maximum tile width fits phones, tablets and windows.',
    'Slivers combine headers, grids and lists in one scrolling page.',
    'Keep the state of a row in your data. The row itself is thrown away.',
    'Give images a size, and something to show while they load or when they fail.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-lists-x1', title: 'A long price list',
      instructions: fm`
The shop now has 500 products, and the Column cannot show them.

- Show the products in a ‹ListView.builder›: a ‹ListTile› with the name as title and the price as trailing text.
- Rows are built lazily: only a small part of the 500 may exist at the start.
- When ‹products› is empty, show the text ‹Nothing in the oven yet› instead. (‹PriceList› takes the list as a parameter.)`,
      starter: fl`
${flApp('Scaffold(body: Shop())', 'orange')}

class Shop extends StatelessWidget {
  const Shop({super.key});
  @override
  Widget build(BuildContext context) => PriceList(products: [for (var i = 1; i <= 500; i++) (name: 'Bread $i', price: '€\${i % 9 + 1}')]);
}

class PriceList extends StatelessWidget {
  const PriceList({super.key, required this.products});

  final List<({String name, String price})> products;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        for (final p in products.take(5)) Text(p.name),
      ],
    );
  }
}
`,
      solution: fl`
${flApp('Scaffold(body: Shop())', 'orange')}

class Shop extends StatelessWidget {
  const Shop({super.key});
  @override
  Widget build(BuildContext context) => PriceList(products: [for (var i = 1; i <= 500; i++) (name: 'Bread $i', price: '€\${i % 9 + 1}')]);
}

class PriceList extends StatelessWidget {
  const PriceList({super.key, required this.products});

  final List<({String name, String price})> products;

  @override
  Widget build(BuildContext context) {
    if (products.isEmpty) return const Center(child: Text('Nothing in the oven yet'));
    return ListView.builder(
      itemCount: products.length,
      itemBuilder: (context, i) => ListTile(title: Text(products[i].name), trailing: Text(products[i].price)),
    );
  }
}
`,
      tests: fl`
check('the first product has its name and price', (t) async {
  expect(find.widgetWithText(ListTile, 'Bread 1'), findsOneWidget);
  expect(find.descendant(of: find.widgetWithText(ListTile, 'Bread 1'), matching: find.text('€2')), findsOneWidget);
});
check('only a part of the rows exists', (t) async { expect(find.byType(ListTile).evaluate().length, inInclusiveRange(5, 60)); });
check('you can scroll to the last product', (t) async {
  final p = Scrollable.of(t.element(find.byType(ListTile).first)).position;
  for (var i = 0; i < 5; i++) { p.jumpTo(p.maxScrollExtent); await t.pump(const Duration(milliseconds: 50)); }
  expect(find.text('Bread 500'), findsOneWidget);
});
check('an empty list says so', (t) async {
  await t.pumpWidget(const MaterialApp(home: Scaffold(body: PriceList(products: []))));
  expect(find.text('Nothing in the oven yet'), findsOneWidget);
});
`,
      hint: 'Return early for the empty list: if (products.isEmpty) return …; After that, itemCount: products.length and itemBuilder: (context, i) => …' },
    { kind: 'flutter', id: 'fl-lists-x2', title: 'Swipe an order away',
      instructions: fm`
Make the orders removable by swiping.

- Put every row in a ‹Dismissible› with ‹ValueKey(order)› as its key.
- When a row is dismissed, remove that order from the list with ‹setState›.
- The bar shows the current number: ‹3 orders›.`,
      starter: fl`
${flApp('OrdersPage()', 'teal')}

class OrdersPage extends StatefulWidget {
  const OrdersPage({super.key});
  @override
  State<OrdersPage> createState() => _OrdersPageState();
}

class _OrdersPageState extends State<OrdersPage> {
  final orders = ['Rye bread', 'Two croissants', 'Wedding cake'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('3 orders')),
      body: ListView.builder(
        itemCount: orders.length,
        itemBuilder: (context, i) => ListTile(title: Text(orders[i])),
      ),
    );
  }
}
`,
      solution: fl`
${flApp('OrdersPage()', 'teal')}

class OrdersPage extends StatefulWidget {
  const OrdersPage({super.key});
  @override
  State<OrdersPage> createState() => _OrdersPageState();
}

class _OrdersPageState extends State<OrdersPage> {
  final orders = ['Rye bread', 'Two croissants', 'Wedding cake'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('\${orders.length} orders')),
      body: ListView.builder(
        itemCount: orders.length,
        itemBuilder: (context, i) {
          final order = orders[i];
          return Dismissible(
            key: ValueKey(order),
            background: const ColoredBox(color: Color(0xFFD98A7A)),
            onDismissed: (_) => setState(() => orders.remove(order)),
            child: ListTile(title: Text(order)),
          );
        },
      ),
    );
  }
}
`,
      tests: fl`
check('every row can be dismissed', (t) async { expect(find.byType(Dismissible), findsNWidgets(3)); });
check('swiping removes that order and no other', (t) async {
  await t.drag(find.text('Two croissants'), const Offset(-330, 0)); await t.pumpAndSettle();
  expect(find.text('Two croissants'), findsNothing);
  expect(find.text('Rye bread'), findsOneWidget); expect(find.text('Wedding cake'), findsOneWidget);
});
check('the bar counts along', (t) async { expect(find.text('2 orders'), findsOneWidget); });
check('no errors after the swipe', (t) async { expect(firstError, isNull); });
`,
      hint: 'onDismissed: (_) => setState(() => orders.remove(order)). Take the order out of the list first: final order = orders[i];' }
  ],
  quiz: [
    { q: 'A ListView.builder with 10,000 items builds at the start:', options: ['Only the rows on and just outside the screen', 'All 10,000', 'The first 1,000'], answer: 0, explain: 'It asks for rows until the space is full, plus a small margin.' },
    { q: 'You want tiles that fit any width. You use:', options: ['A maximum tile width', 'crossAxisCount: 2', 'A Row in a ListView'], answer: 0, explain: 'Then the number of columns follows from the space.' },
    { q: 'What is the key of a Dismissible?', options: ['Something unique for the item, such as its id', 'Its position in the list', 'Always UniqueKey()'], answer: 0, explain: 'Positions shift after a delete, and then the wrong row disappears.' },
    { q: 'shrinkWrap: true on a long list:', options: ['Makes it measure every row, so it becomes slow', 'Makes it faster', 'Compresses the images'], answer: 0, explain: 'Use Expanded, or slivers in a CustomScrollView.' },
    { q: 'A shrinking header, a grid and a list that scroll as one page:', options: ['CustomScrollView with slivers', 'Three ListViews in a Column', 'A Stack'], answer: 0, explain: 'All parts share one viewport.' }
  ],
  project: { kind: 'flutter', id: 'fl-lists-project', title: 'A photo wall with a filter', sizes: true,
    instructions: fm`
Build a wall of 60 pastries (made up with the given ‹pastries› list).

- A ‹GridView.builder› with tiles of at most 160 pixels wide. Each tile shows the name.
- Above it a row of three ‹FilterChip›s or ‹ChoiceChip›s: ‹All›, ‹Sweet› and ‹Savoury›. ‹All› is chosen at the start.
- Choosing one filters the grid.
- The bar shows how many there are: ‹60 pastries›, and after a tap on ‹Sweet› ‹40 pastries›.`,
    starter: fl`
${flApp('WallPage()', 'pink')}

final pastries = [for (var i = 1; i <= 60; i++) (name: i % 3 == 0 ? 'Cheese roll $i' : 'Bun $i', sweet: i % 3 != 0)];

class WallPage extends StatefulWidget {
  const WallPage({super.key});
  @override
  State<WallPage> createState() => _WallPageState();
}

class _WallPageState extends State<WallPage> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(appBar: AppBar(title: Text('\${pastries.length} pastries')));
  }
}
`,
    solution: fl`
${flApp('WallPage()', 'pink')}

final pastries = [for (var i = 1; i <= 60; i++) (name: i % 3 == 0 ? 'Cheese roll $i' : 'Bun $i', sweet: i % 3 != 0)];

class WallPage extends StatefulWidget {
  const WallPage({super.key});
  @override
  State<WallPage> createState() => _WallPageState();
}

class _WallPageState extends State<WallPage> {
  String filter = 'All';

  @override
  Widget build(BuildContext context) {
    final shown = [for (final p in pastries) if (filter == 'All' || p.sweet == (filter == 'Sweet')) p];
    return Scaffold(
      appBar: AppBar(title: Text('\${shown.length} pastries')),
      body: Column(
        children: [
          Row(
            mainAxisAlignment: .center,
            spacing: 8,
            children: [
              for (final f in ['All', 'Sweet', 'Savoury'])
                ChoiceChip(label: Text(f), selected: f == filter, onSelected: (_) => setState(() => filter = f)),
            ],
          ),
          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.all(12),
              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 160, mainAxisSpacing: 10, crossAxisSpacing: 10),
              itemCount: shown.length,
              itemBuilder: (context, i) => Card(
                margin: EdgeInsets.zero,
                color: shown[i].sweet ? const Color(0xFFF6D3CF) : const Color(0xFFDDE3BE),
                child: Center(child: Text(shown[i].name)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
`,
    tests: fl`
check('it starts with all 60 in a grid', (t) async {
  expect(find.text('60 pastries'), findsOneWidget); expect(find.byType(GridView), findsOneWidget); expect(find.text('Bun 1'), findsOneWidget);
});
check('tiles are at most 160 wide and built lazily', (t) async {
  final d = t.widget<GridView>(find.byType(GridView)).gridDelegate;
  expect(d, isA<SliverGridDelegateWithMaxCrossAxisExtent>());
  expect((d as SliverGridDelegateWithMaxCrossAxisExtent).maxCrossAxisExtent, lessThanOrEqualTo(160));
  expect(find.textContaining(RegExp(r'^(Bun|Cheese roll) \d')).evaluate().length, lessThan(60));
});
check('Sweet shows 40', (t) async {
  await t.tap(find.text('Sweet')); await t.pumpAndSettle();
  expect(find.text('40 pastries'), findsOneWidget); expect(find.textContaining('Cheese'), findsNothing);
});
check('Savoury shows 20, All shows 60 again', (t) async {
  await t.tap(find.text('Savoury')); await t.pumpAndSettle();
  expect(find.text('20 pastries'), findsOneWidget); expect(find.text('Bun 1'), findsNothing);
  await t.tap(find.text('All')); await t.pumpAndSettle();
  expect(find.text('60 pastries'), findsOneWidget);
});
check('no layout errors', (t) async { expect(firstError, isNull); });
`,
    hint: 'State: one String filter. Work out the filtered list in build. Column with the chips and an Expanded around the grid.' }
});
