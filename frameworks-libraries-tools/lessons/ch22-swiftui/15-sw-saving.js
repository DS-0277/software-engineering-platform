window.LESSONS.push({
  id: 'sw-saving',
  title: 'Saving data on the device',
  summary: 'Four places to keep things and how to choose: AppStorage for small settings, the Keychain for secrets, files, and SwiftData for your own records with @Model, @Query, relationships and migrations. Plus iCloud sync, and what happens when the app is closed or the phone is replaced.',
  sections: [
    { heading: 'The problem', html: fm`
A customer fills the basket, takes a phone call, and comes back. The basket is empty. iOS has closed the app in the background to free memory, and ‹@State› lives only in memory.

What should stay has to be written down. But where? A password does not belong in the same place as a colour, and 5,000 orders do not belong in a settings file.` },
    { heading: 'How it works', html: fm`
Think of a bakery: a note on the door, a safe, a shelf, and a pantry with a list.

<table><tr><th>Place</th><th>For</th><th>In code</th></tr><tr><td>**UserDefaults** (note on the door)</td><td>A few small settings</td><td>‹@AppStorage("sortByPrice") private var sortByPrice = false›</td></tr><tr><td>**Keychain** (safe)</td><td>Passwords, login tokens</td><td>The Security framework, or a small package around it</td></tr><tr><td>**Files** (shelf)</td><td>Photos, PDFs, one JSON file</td><td>‹URL.documentsDirectory.appending(path: "basket.json")›</td></tr><tr><td>**SwiftData** (pantry with a list)</td><td>Many records you search and sort</td><td>‹@Model›, ‹@Query›</td></tr></table>

**SwiftData in three steps.**

1. Describe what to keep. ‹@Model› turns a class into a table:

~~~
import SwiftData

@Model
final class SavedOrder {
    @Attribute(.unique) var number: Int
    var date: Date
    var total: Decimal
    @Relationship(deleteRule: .cascade) var lines: [OrderLine] = []

    init(number: Int, date: Date, total: Decimal) {
        self.number = number; self.date = date; self.total = total
    }
}
~~~

2. Open the store once, at the root: ‹WindowGroup { RootTabs() }.modelContainer(for: SavedOrder.self)›

3. Read with ‹@Query›, write through the context:

~~~
@Query(sort: \SavedOrder.date, order: .reverse) private var orders: [SavedOrder]
@Environment(\.modelContext) private var context

context.insert(SavedOrder(number: 12, date: .now, total: 8.40))
context.delete(order)
order.total = 9.10            // a change is noticed by itself
~~~

‹@Query› is alive: insert an order anywhere, and the list shows it.` },
    { heading: 'Under the hood', html: fm`
**Three parts work together.** The **container** is the file on the disk, an SQLite database. The **context** is a table where you work: you insert, change and delete there. **Saving** carries all changes to the file at once, or none of them.

The main context saves by itself at good moments, for example when the app goes to the background. After something important, call ‹try context.save()›, so that a crash in the next second costs nothing.

**A filter runs in the database**, not in your code:

~~~
@Query(filter: #Predicate<SavedOrder> { $0.total > 20 }, sort: \.date)
private var bigOrders: [SavedOrder]
~~~

‹#Predicate› is translated to a database question. So it knows only what a database can answer. Your own functions do not work in it. Only the matching records are loaded, and that makes 5,000 orders fast.

**The app changes, the data stays.** In version 2, orders get a tip. A new property with a default value (‹var tip: Decimal = 0›) is added by itself. If you rename something, tell SwiftData the old name: ‹@Attribute(originalName: "sum")›. For bigger changes, you describe the versions and the steps between them in a ‹SchemaMigrationPlan›.

**One context per actor.** A model object must not wander to another thread. For a big import, make a type with ‹@ModelActor›. It has a context of its own. Pass ids between the two, not objects.

**What is new in iOS 27?** ‹@Query› can group its results with ‹sectionBy›, for example orders by month. ‹ResultsObserver› brings the same live results to code outside of views.` },
    { heading: 'Worked example', html: fm`
The basket survives, and the order history can be searched.

~~~
struct OrderHistory: View {
    @Environment(\.modelContext) private var context
    @Query private var orders: [SavedOrder]

    init(minimum: Decimal) {
        _orders = Query(
            filter: #Predicate { $0.total >= minimum },
            sort: \.date, order: .reverse
        )
    }

    var body: some View {
        List {
            ForEach(orders) { order in
                LabeledContent("Order \(order.number)") {
                    Text(order.total, format: .currency(code: "GBP"))
                }
            }
            .onDelete { offsets in
                for i in offsets { context.delete(orders[i]) }
            }
        }
        .overlay {
            if orders.isEmpty { ContentUnavailableView("No orders yet", systemImage: "bag") }
        }
    }
}

#Preview {
    OrderHistory(minimum: 0)
        .modelContainer(for: SavedOrder.self, inMemory: true)     // nothing is written
}
~~~

‹minimum› comes from the parent. When it changes, the view is made anew with another question. ‹inMemory: true› gives previews and tests a pantry that is empty each time.` },
    { heading: 'In real tools', html: fm`
- **Look into the file**: print ‹URL.applicationSupportDirectory›, and open ‹default.store› in the folder of the simulated phone with any SQLite viewer.
- **iCloud**: add the capability for iCloud and CloudKit, and SwiftData keeps the devices of one person in step. Conditions: no ‹.unique›, and every property is optional or has a default value.
- **Core Data** is the older sister. SwiftData uses it inside, and many existing apps still work with it.
- **GRDB** is a popular package if you prefer SQL and full control.
- **‹-com.apple.CoreData.SQLDebug 1›** as a launch argument prints each database question.` },
    { heading: 'Common mistakes', html: fm`
- **A token in ‹UserDefaults›.** It is a plain file and lands in backups.
- **Loading all records and filtering in Swift.** Let the database do it.
- **A model object in a background task.** Pass its ‹persistentModelID›.
- **Renaming a property without ‹originalName›.** The old values are gone, or the app does not start.
- **Trying only a fresh installation.** Your customers have old data. Test the update.
- **Files that can be downloaded again in Documents.** They fill the backup. Use the caches folder.` },
    { heading: 'Best practices', html: fm`
- Ask three questions: is it secret? How much is it? Do I search in it?
- Save what the customer has made. The rest can be loaded again.
- Give new properties a default value from the start.
- Keep one copy of an old store in your tests, and open it with each new version.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: save the orders with SwiftData, add three, and stop the app. Start it again: they are still there. Then add ‹var tip: Decimal = 0› and start once more. No order may be lost.` }
  ],
  recap: [
    'Settings go to AppStorage, secrets to the Keychain, big things to files, records to SwiftData.',
    '@Model describes, @Query reads and stays up to date, the context writes.',
    'Filters run in the database with #Predicate.',
    'New properties need a default value; renamed ones need the old name.',
    'Test the update with old data, not only a fresh installation.'
  ],
  exercises: [
    { id: 'svd-context', title: 'A context with save and rollback',
      instructions: '<p>Model the work table of SwiftData. <code>createStore()</code> returns <code>{ context, saved }</code>.</p><ul><li><code>context.insert(record)</code>: a record has an <code>id</code>. If the id is already there, the record replaces the old one.</li><li><code>context.delete(id)</code></li><li><code>context.all()</code>: all records as the context sees them, sorted by id.</li><li><code>context.save()</code>: carries everything to the disk.</li><li><code>context.rollback()</code>: back to the last save.</li><li><code>saved()</code>: what is on the disk, sorted by id. This is what is left after a crash.</li></ul>',
      starter: `function createStore() {
  const rows = [];
  return {
    context: {
      insert(r) { rows.push(r); }, delete(id) {}, all() { return rows; }, save() {}, rollback() {}
    },
    saved() { return rows; }
  };
}`,
      solution: `function createStore() {
  let disk = new Map(), work = new Map();
  const list = m => [...m.values()].sort((a, b) => a.id - b.id);
  return {
    context: {
      insert(r) { work.set(r.id, r); },
      delete(id) { work.delete(id); },
      all() { return list(work); },
      save() { disk = new Map(work); },
      rollback() { work = new Map(disk); }
    },
    saved() { return list(disk); }
  };
}`,
      tests: `
        test('not saved is only on the table', () => { const s = createStore(); s.context.insert({ id: 1, total: 4 }); assertEqual([s.context.all().length, s.saved().length], [1, 0]); });
        test('save carries it to the disk', () => { const s = createStore(); s.context.insert({ id: 2 }); s.context.insert({ id: 1 }); s.context.save(); assertEqual(s.saved(), [{ id: 1 }, { id: 2 }]); });
        test('the same id replaces', () => { const s = createStore(); s.context.insert({ id: 1, total: 4 }); s.context.insert({ id: 1, total: 9 }); assertEqual(s.context.all(), [{ id: 1, total: 9 }]); });
        test('rollback', () => { const s = createStore(); s.context.insert({ id: 1 }); s.context.save(); s.context.delete(1); s.context.insert({ id: 2 }); s.context.rollback(); assertEqual(s.context.all(), [{ id: 1 }]); });
        test('the disk does not notice later changes', () => { const s = createStore(); s.context.insert({ id: 1 }); s.context.save(); s.context.delete(1); assertEqual([s.saved().length, s.context.all().length], [1, 0]); });
      `,
      hint: 'Two maps: the table and the disk. Save and rollback copy one to the other.' },
    { kind: 'scenario', type: 'sort', id: 'svd-place', title: 'Where does it belong?',
      instructions: '<p>Choose the place for each thing.</p>',
      buckets: ['AppStorage', 'Keychain', 'File', 'SwiftData', 'Not at all'],
      items: [
        { text: 'Sort the menu by price: yes or no', bucket: 'AppStorage', why: 'One small setting.' },
        { text: 'The login token', bucket: 'Keychain', why: 'A secret, encrypted by the system.' },
        { text: '3,000 past orders with search', bucket: 'SwiftData', why: 'Many records, sorted and filtered.' },
        { text: 'The invoice as a PDF', bucket: 'File', why: 'A large piece, read as a whole.' },
        { text: 'The total of the basket', bucket: 'Not at all', why: 'It can be calculated from the lines at any time.' },
        { text: 'The chosen shop', bucket: 'AppStorage', why: 'One number is enough.' }
      ],
      hint: 'Secret? Many records? Large? Or can it be calculated?' },
    { kind: 'scenario', type: 'choice', id: 'svd-rename', title: 'The totals are gone',
      instructions: '<p>In version 2 you rename <code>sum</code> to <code>total</code> and give it the default 0. After the update, all old orders show £0.00. How do you prevent this?</p>',
      options: [
        { text: '@Attribute(originalName: "sum") var total: Decimal', why: 'SwiftData now knows that it is the same column with a new name.' },
        { text: 'Ask the customers to install the app again', why: 'That deletes the data for good.' },
        { text: 'Make total optional', why: 'Then it says nil instead of 0. The old values are still lost.' },
        { text: 'Rename the class as well', why: 'Then even the orders are gone.' }
      ],
      answer: 0,
      hint: 'For the database, a new name is a new column. How do you tell it the truth?' }
  ],
  quiz: [
    { q: 'What happens to @State when iOS closes the app in the background?', options: ['It is lost', 'It is saved by itself', 'It moves to iCloud'], answer: 0, explain: 'State lives only in memory.' },
    { q: 'Where does a password belong?', options: ['In the Keychain', 'In UserDefaults', 'In a text file'], answer: 0, explain: 'The Keychain is encrypted.' },
    { q: 'What does @Query do when a record is added elsewhere?', options: ['It updates the view', 'Nothing until the next start', 'It asks the user'], answer: 0, explain: 'The result is alive.' },
    { q: 'Why does #Predicate not accept your own function?', options: ['It is translated to a question for the database', 'Functions are too slow', 'It is a bug'], answer: 0, explain: 'The database does not know your Swift code.' },
    { q: 'How do you give a preview an empty store?', options: ['.modelContainer(for: …, inMemory: true)', 'Delete the app', 'Turn off the network'], answer: 0, explain: 'Nothing is written to the disk.' }
  ],
  project: { id: 'svd-project', title: 'What does the bakery app keep?', kind: 'decision',
    instructions: '<p>Decide for the bakery app what is saved, where, and what happens on a new phone: basket, order history, login, favourite breads, chosen shop, photos of cakes, and the last loaded menu.</p>',
    prompts: [{ label: 'Each thing with its place', rows: 7 }, { label: 'What moves to a new phone, and how', rows: 3 }, { label: 'What happens at logout', rows: 3 }],
    checklist: ['The token is in the Keychain.', 'Records are in SwiftData.', 'The loaded menu is marked as something that can be loaded again.', 'Photos are files, only their names are in the records.', 'Favourites come along to a new phone.', 'Logout removes personal data.'],
    model: '<p>Basket, orders, favourites: SwiftData. Login token: Keychain. Shop: AppStorage. Cake photos: files, with the file name in the record. Last menu: a JSON file in the caches folder, because the server has it. New phone: orders and login come from the server after signing in; favourites come with iCloud or our server. Logout: delete the token, the basket and the orders on this phone. Keep the shop, it says nothing about the person.</p>',
    hint: 'For each thing: who has the original, the phone or the server?' }
});
