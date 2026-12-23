window.LESSONS.push({
  id: 'sw-lists',
  title: 'Lists, grids and images',
  summary: 'Showing many things: List and its sections, ForEach and why every row needs an identity, lazy stacks and grids that only build what is visible, swipe actions, reordering, search and pull to refresh, and pictures from the app and from the internet.',
  sections: [
    { heading: 'The problem', html: fm`
Most screens in most apps are lists: messages, orders, products. A list looks simple until it gets real. A thousand rows make the app stutter. You delete the second row, and the tick of the third one disappears. The pictures flicker while you scroll.

SwiftUI solves all three, if you tell it two things: **what identifies a row**, and **that it may be lazy**.` },
    { heading: 'How it works', html: fm`
**‹List›** is the ready-made one. It scrolls, draws lines between rows, and knows swipes, selection and sections:

~~~
List {
    Section("Bread") {
        ForEach(breads) { bread in
            BreadRow(bread: bread)
        }
    }
    Section("Cake") { … }
}
~~~

**Identity.** ‹ForEach› has to know which row belongs to which item after a change. So each item is ‹Identifiable›: it has an ‹id› that is **unique** and **stays the same**. The number from your database is good. The name is not, because two breads may share it. ‹UUID()› made anew at each access is worst of all: every row is a stranger every time.

**Which container?**

<table><tr><th>Container</th><th>Builds</th><th>Good for</th></tr><tr><td>‹VStack› in a ‹ScrollView›</td><td>All rows at once</td><td>Up to a few dozen, all different</td></tr><tr><td>‹LazyVStack› in a ‹ScrollView›</td><td>Rows when they come into view</td><td>Long pages in your own style</td></tr><tr><td>‹List›</td><td>Rows when they come into view</td><td>Rows with swipes, sections, selection</td></tr><tr><td>‹LazyVGrid› in a ‹ScrollView›</td><td>Rows of tiles when they come into view</td><td>Photos and products side by side</td></tr></table>

**A grid** needs a description of its columns. This one fits as many as possible, each at least 150 points wide:

~~~
ScrollView {
    LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 12)], spacing: 12) {
        ForEach(cakes) { CakeTile(cake: $0) }
    }
}
~~~

**What people expect from a list** is one line each:

- ‹.swipeActions { Button("Delete", role: .destructive) { delete(bread) } }› on a row
- ‹.onDelete { … }› and ‹.onMove { … }› on ‹ForEach›, for delete and reorder
- ‹.searchable(text: $query)› on the list
- ‹.refreshable { await reload() }› for pulling down

**Images.** ‹Image("rye")› comes from the asset catalog. It appears in its natural size until you add ‹.resizable()›. ‹Image(systemName: "cart")› is a symbol and behaves like text. ‹AsyncImage(url:)› loads from the internet.` },
    { heading: 'Under the hood', html: fm`
**What does lazy mean?** The stack builds the rows on the screen, and a few more. When you scroll, it builds the next ones just in time. So a list with 10,000 rows starts as fast as one with ten. The price: it cannot know the height of rows it has not built, so the scroll bar is an estimate.

**What happens at a change?** SwiftUI compares the ids of before and after. Same id: keep the row and its ‹@State›. New id: insert a row. Missing id: remove it. From this it also works out the animation. If ids are the positions (0, 1, 2 …), then removing the first row looks like "all texts changed and the last row went away". State ends up at the wrong item, and the animation is wrong too.

**Pictures cost memory by their pixels.** A photo from a phone has 12 million pixels, and needs about 48 MB once it is unpacked, even if you show it as a thumbnail. Ask the server for small ones. ‹AsyncImage› respects the caching rules that the server sends. Since iOS 27 it also keeps pictures between visits by itself.` },
    { heading: 'Worked example', html: fm`
The bakery's menu: search, swipe to mark a favourite, a picture per row, and a friendly answer when nothing is found.

~~~
struct Bread: Identifiable {
    let id: Int
    var name: String
    var price: Double
    var photo: URL?
    var isFavourite = false
}

struct MenuList: View {
    @State private var breads: [Bread] = Bread.samples
    @State private var query = ""

    private var found: [Bread] {
        query.isEmpty ? breads : breads.filter { $0.name.localizedStandardContains(query) }
    }

    var body: some View {
        List {
            ForEach(found) { bread in
                HStack(spacing: 12) {
                    AsyncImage(url: bread.photo) { image in
                        image.resizable().scaledToFill()
                    } placeholder: {
                        Color.brown.opacity(0.2)
                    }
                    .frame(width: 52, height: 52)
                    .clipShape(.rect(cornerRadius: 8))

                    Text(bread.name)
                    if bread.isFavourite { Image(systemName: "heart.fill").foregroundStyle(.pink) }
                    Spacer()
                    Text(bread.price, format: .currency(code: "GBP")).foregroundStyle(.secondary)
                }
                .swipeActions(edge: .leading) {
                    Button("Favourite", systemImage: "heart") { toggle(bread) }.tint(.pink)
                }
            }
        }
        .searchable(text: $query, prompt: "Search the menu")
        .overlay {
            if found.isEmpty { ContentUnavailableView.search(text: query) }
        }
    }

    private func toggle(_ bread: Bread) {
        guard let i = breads.firstIndex(where: { $0.id == bread.id }) else { return }
        breads[i].isFavourite.toggle()
    }
}
~~~

- ‹found› is calculated, not stored. There is only one list.
- ‹localizedStandardContains› ignores capitals and accents: "pate" finds "Pâté".
- The placeholder has the same size as the picture, so nothing jumps.
- ‹toggle› looks for the id. The position in ‹found› is not the position in ‹breads›.` },
    { heading: 'In real tools', html: fm`
- **‹.listStyle(.plain)›** and ‹.insetGrouped› change the look of the whole list.
- **‹.listRowSeparator(.hidden)›** and ‹.listRowBackground(…)› change single rows.
- **Reordering outside of ‹List›**, for example in a grid, is new in iOS 27. On older versions you need ‹List› with ‹.onMove›, or your own drag and drop.
- **Packages such as Nuke and Kingfisher** add more control over image loading. Try ‹AsyncImage› first.
- **The SwiftUI instrument** in Instruments shows which rows are slow. Lesson 22.23 uses it.` },
    { heading: 'Common mistakes', html: fm`
- **‹ForEach(breads, id: \.name)›** with names that are not unique. Rows disappear or show up twice.
- **‹ForEach(0..<breads.count, id: \.self)›** for a list that changes. The id is then the position.
- **‹var id: UUID { UUID() }›.** A new id at each access: rows are rebuilt and lose their state.
- **A ‹List› inside a ‹ScrollView›.** Both want to scroll, and the list collapses.
- **Filtering or sorting in every row.** Do it once, before the ‹ForEach›.
- **Deleting by the position in the filtered list.** You remove the wrong bread.` },
    { heading: 'Best practices', html: fm`
- Give every model a real, lasting id from the start.
- Take ‹List› unless you need a look that it cannot have.
- Keep rows light: no loading, no heavy calculation, few layers.
- Plan the empty list and the search without results.
- Reserve the space for pictures before they arrive.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: copy the worked example, and add ‹static let samples› with five breads. Then give two breads the same id and try to mark one as a favourite. Watch what happens, and repair it.` }
  ],
  recap: [
    'Every row needs an id that is unique and never changes.',
    'List, LazyVStack and LazyVGrid build rows only when they are needed.',
    'Swipe, search, refresh and reorder are one modifier each.',
    'Change items by their id, never by their position in a filtered list.',
    'resizable() lets an image follow its frame; AsyncImage loads from the internet.'
  ],
  exercises: [
    { id: 'swi-diff', title: 'Compare two lists by id',
      instructions: '<p>Write <code>changes(before, after)</code>, as SwiftUI does it for a <code>ForEach</code>. Both are arrays of items with an <code>id</code>. Return <code>{ inserted, removed, kept }</code>, each an array of ids: <code>inserted</code> and <code>kept</code> in the order of <code>after</code>, <code>removed</code> in the order of <code>before</code>.</p><p>If an id appears twice in <code>after</code>, throw <code>Error(\'Duplicate id: 7\')</code>.</p>',
      starter: `function changes(before, after) {
  return { inserted: after.map(x => x.id), removed: before.map(x => x.id), kept: [] };
}`,
      solution: `function changes(before, after) {
  const old = new Set(before.map(x => x.id)), now = new Set();
  after.forEach(x => {
    if (now.has(x.id)) throw new Error('Duplicate id: ' + x.id);
    now.add(x.id);
  });
  return {
    inserted: after.filter(x => !old.has(x.id)).map(x => x.id),
    removed: before.filter(x => !now.has(x.id)).map(x => x.id),
    kept: after.filter(x => old.has(x.id)).map(x => x.id)
  };
}`,
      tests: `
        const L = (...ids) => ids.map(id => ({ id }));
        test('remove the first', () => assertEqual(changes(L(1, 2, 3), L(2, 3)), { inserted: [], removed: [1], kept: [2, 3] }));
        test('insert in the middle', () => assertEqual(changes(L(1, 3), L(1, 2, 3)), { inserted: [2], removed: [], kept: [1, 3] }));
        test('a new order keeps all rows', () => assertEqual(changes(L(1, 2, 3), L(3, 1, 2)), { inserted: [], removed: [], kept: [3, 1, 2] }));
        test('everything new', () => assertEqual(changes(L(1), L(9)), { inserted: [9], removed: [1], kept: [] }));
        test('duplicate', () => assertThrows(() => changes(L(1), L(7, 7)), 'Duplicate id: 7'));
      `,
      hint: 'Two sets of ids are enough: one for before, one for after.' },
    { kind: 'scenario', type: 'sort', id: 'swi-container', title: 'Which container?',
      instructions: '<p>Choose the best container for each screen.</p>',
      buckets: ['VStack', 'List', 'LazyVGrid', 'LazyVStack'],
      items: [
        { text: 'Three fixed lines: name, address, phone', bucket: 'VStack', why: 'Few and fixed. Nothing to be lazy about.' },
        { text: 'Orders that can be deleted with a swipe', bucket: 'List', why: 'Swipe actions are at home in a List.' },
        { text: '400 cake photos, as many columns as fit', bucket: 'LazyVGrid', why: 'Use an adaptive GridItem.' },
        { text: 'A news feed with large cards in your own design, without end', bucket: 'LazyVStack', why: 'Long, and the look of a List would be in the way.' },
        { text: 'Settings in groups with switches', bucket: 'List', why: 'Sections come for free. Form, in the next lesson, is its close relative.' }
      ],
      hint: 'How many rows are there? Do they need swipes? Do they stand side by side?' },
    { kind: 'scenario', type: 'choice', id: 'swi-wrong', title: 'The wrong bread is deleted',
      instructions: '<p>A customer searches for "rye", swipes the first result and taps Delete. The croissant disappears. The code: <code>.onDelete { offsets in breads.remove(atOffsets: offsets) }</code>. Why?</p>',
      options: [
        { text: 'The offset counts in the filtered list, but the item is removed from the full one', why: 'Row 0 of the search is not row 0 of all breads. Find the id first, then remove by id.' },
        { text: 'The list was built lazily', why: 'Lazy or not, the positions are the same.' },
        { text: 'The croissant has no id', why: 'Then it would not compile, or the rows would be mixed up at each change.' },
        { text: 'onDelete works only with sections', why: 'It works in any ForEach in a List.' }
      ],
      answer: 0,
      hint: 'Two lists are involved. Which one does the position belong to?' }
  ],
  quiz: [
    { q: 'What makes a good id for a row?', options: ['Unique, and the same tomorrow', 'The position in the list', 'The displayed name'], answer: 0, explain: 'Positions and names can change or repeat.' },
    { q: 'Why does a List with 10,000 rows open quickly?', options: ['It builds only the rows near the screen', 'It draws them on the server', 'It shows the first 100 only'], answer: 0, explain: 'That is what lazy means.' },
    { q: 'An image ignores its frame. What is missing?', options: ['.resizable()', '.padding()', '.lazy()'], answer: 0, explain: 'Without it, an image keeps its natural size.' },
    { q: 'Where does .searchable(text: $query) do the search?', options: ['Nowhere: it shows the field, you filter the list', 'In SwiftUI', 'On the server'], answer: 0, explain: 'It only fills your query value.' },
    { q: 'What does GridItem(.adaptive(minimum: 150)) mean?', options: ['As many columns as fit, each at least 150 points wide', 'Exactly 150 columns', 'Tiles that are 150 points high'], answer: 0, explain: 'On an iPad you get more columns without extra code.' }
  ],
  project: { id: 'swi-project', title: 'The order history', kind: 'decision',
    instructions: '<p>Plan the order history of the bakery app: up to several thousand orders, grouped by month, with search, a swipe to order the same again, and a small picture. Say which container, which id, and what people see in the special cases.</p>',
    prompts: [{ label: 'Container and sections', rows: 3 }, { label: 'Model and id', rows: 3 }, { label: 'Special cases: empty, nothing found, no picture', rows: 4 }],
    checklist: ['A List with a Section for each month.', 'Lazy by nature, no VStack.', 'The id comes from the server or database.', 'The search filters once, before the ForEach.', 'Empty history and empty search have different texts.', 'A placeholder with the size of the picture.'],
    model: '<p>A List with one Section per month and a ForEach of orders inside. <code>struct Order: Identifiable</code> with the order number from the server as id. Months are calculated once when the orders arrive. Search with .searchable; the filtered list is a computed value. The swipe on the leading edge says "Order again" and works with order.id. Empty history: "Your orders will appear here", with a button to the menu. Nothing found: ContentUnavailableView.search. Pictures are requested in thumbnail size, with a brown square of 52 points until they arrive.</p>',
    hint: 'What would go wrong with order number, date or position as the id?' }
});
