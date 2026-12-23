window.LESSONS.push({
  id: 'fl-offline',
  title: 'Saving data and working offline',
  summary: 'Small settings with shared_preferences, secrets with flutter_secure_storage, a real database with Drift, showing saved data first and refreshing it, keeping orders made without a connection until they can be sent, and what is different on the web and the desktop.',
  sections: [
    { heading: 'The problem', html: fm`
The user closes the app, and the basket is empty. In the lift there is no signal, and the menu they saw a minute ago is replaced by an error page. In the cellar of the bakery, where the flour is counted, there is never any signal at all.

An app that only works with a connection feels broken half of the time. To change that, you need a place on the device itself, and a plan for what happens when the connection returns.` },
    { heading: 'How it works', html: fm`
Three kinds of places, for three kinds of data:

<table><tr><th>What</th><th>Package</th><th>For example</th></tr><tr><td>Small settings</td><td>‹shared_preferences›</td><td>dark mode, the last tab, the chosen language</td></tr><tr><td>Secrets</td><td>‹flutter_secure_storage›</td><td>a login token, kept in the Keychain or Keystore of the phone</td></tr><tr><td>Many records</td><td>‹drift› (SQLite)</td><td>the menu, orders, a stock list that you can search and sort</td></tr></table>

**Settings.**

~~~
final prefs = SharedPreferencesAsync();
await prefs.setBool('dark', true);
final dark = await prefs.getBool('dark') ?? false;      // null the first time
~~~

**A database with Drift.** You describe tables in Dart. Drift generates typed classes for you, and can **watch** a query: the [[reading-streams|stream]] sends a new list whenever the table changes.

~~~
class Orders extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get product => text()();
  BoolColumn get sent => boolean().withDefault(const Constant(false))();
}

Stream<List<Order>> waiting() => (select(orders)..where((o) => o.sent.equals(false))).watch();
~~~

**Offline first.** The screen always reads from the device. The network only refreshes the device:

1. Show what is saved, immediately.
2. Ask the server in the background.
3. Save the answer. The screen follows by itself, because it watches the database.

**Writing without a connection.** Do not send directly. Put the change in an **outbox**, a table of things to send, and show it as "waiting". When there is a connection, send them one by one, and remove what the server has accepted.` },
    { heading: 'Under the hood', html: fm`
- ‹shared_preferences› uses what each platform offers: ‹NSUserDefaults› on Apple, a DataStore file on Android, ‹localStorage› in the browser, a JSON file on Windows and Linux. It is not encrypted and not meant for hundreds of items.
- Drift runs SQLite. On phones and desktops it is a file, best opened in a background isolate. In the browser it is SQLite compiled to WebAssembly, with its file in the private storage of the site. The same Dart code works in all of them.
- **Migrations.** In a new version you add a column. The phones of your users still have the old table. You raise ‹schemaVersion› and describe the step: ‹onUpgrade: (m, from, to) async { if (from < 2) await m.addColumn(orders, orders.note); }›. Test it with an old database file, because a mistake here destroys data of real people.

**Two devices, one record.** Changed on the phone and at the counter while both were offline: who wins? The simplest rule is "last write wins", with a time from the server. It loses the other change without a word. For a stock list it is better to send **what happened** ("took 3 bags") and not the result ("7 bags left"). Then both changes can be added up.

**Sent twice.** The answer of the server gets lost, so the app sends the order again. Give each order a random id on the device, before the first attempt. The server sees that it already has this id, and does not bake a second cake.` },
    { heading: 'Worked example', html: fm`
An order page with an outbox. Switch off the connection, order a few things, close the app (the button does that), and switch the connection on again.

In this course ‹shared_preferences› is a stand-in with the same methods that keeps its data in the page. In a real app you would use a Drift table for the outbox, and the ‹connectivity_plus› package to hear when the connection returns.` },
    { heading: 'In real tools', html: fm`
- **path_provider** gives you the right folder for files on each platform, for example for downloaded recipes.
- **sqflite** is SQLite with hand-written SQL. **Isar** and **Hive** are fast stores without SQL; check how well they are maintained before you choose them.
- **workmanager** runs a short task in the background to empty the outbox while the app is closed. The phone decides when that happens.
- **PowerSync**, **Firestore** and **Supabase** with a sync engine take over the whole synchronisation.
- Databases in depth are the subject of the Data Engineering course.` },
    { heading: 'Common mistakes', html: fm`
- **A login token in ‹shared_preferences›.** It is a readable file. Use secure storage.
- **A long list as one JSON text in the preferences.** Each small change writes everything again. That is what a database is for.
- **Trusting "connected".** The phone may have Wi-Fi without internet. Only a request that succeeds proves it.
- **Changing a table without a migration.** The app works for you, because you reinstalled it, and crashes for all others.
- **Silence.** The user must see that an order is still waiting.
- **Counting on browser storage.** A browser may delete the data of a site it has not seen for a while.` },
    { heading: 'Best practices', html: fm`
- Decide for each kind of data how old it may be: a menu from yesterday is fine, a price at the checkout is not.
- Hide the storage behind a repository (lesson [[#fl-architecture|25.13]]). The view model does not know where data comes from.
- Show when something was last refreshed.
- Test in flight mode, and also with a very slow connection.
- On logout, delete everything that belongs to that person.` }
  ],
  phones: [{
    id: 'fl-offline-outbox', title: 'Orders from the cellar',
    brief: 'Switch the connection off and order. Then press <b>Close and reopen</b>: the waiting orders are still there. Switch it on again to send them.',
    code: fl`
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Orders wait here until the server has accepted them.
class Outbox extends ChangeNotifier {
  Outbox() { _open(); }
  final _prefs = SharedPreferencesAsync();
  List<String> waiting = [];
  List<String> sent = [];
  bool _online = true;
  bool _sending = false;

  bool get online => _online;
  set online(bool v) {
    _online = v;
    notifyListeners();
    _send();
  }

  Future<void> _open() async {
    waiting = await _prefs.getStringList('outbox') ?? [];
    notifyListeners();
    await _send();
  }

  Future<void> order(String product) async {
    waiting = [...waiting, product];
    await _prefs.setStringList('outbox', waiting);       // first save, then try to send
    notifyListeners();
    await _send();
  }

  Future<void> _send() async {
    if (_sending) return;
    _sending = true;
    while (_online && waiting.isNotEmpty) {
      await Future<void>.delayed(const Duration(milliseconds: 700));       // the server
      if (!_online) break;
      sent = [...sent, waiting.first];
      waiting = waiting.sublist(1);
      await _prefs.setStringList('outbox', waiting);     // only now is it gone
      notifyListeners();
    }
    _sending = false;
  }
}

void main() => start();
void start() => runApp(MaterialApp(
      key: UniqueKey(),
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.blueGrey, surface: const Color(0xFFF3EADB))),
      home: CellarPage(outbox: Outbox()),
    ));

class CellarPage extends StatelessWidget {
  const CellarPage({super.key, required this.outbox});
  final Outbox outbox;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: outbox,
        builder: (context, _) => Scaffold(
          appBar: AppBar(title: const Text('Cellar'), actions: const [TextButton(onPressed: start, child: Text('Close and reopen'))]),
          body: ListView(
            children: [
              SwitchListTile(
                secondary: Icon(outbox.online ? Icons.wifi : Icons.wifi_off),
                title: Text(outbox.online ? 'Connected' : 'No connection'),
                value: outbox.online,
                onChanged: (v) => outbox.online = v,
              ),
              Row(
                mainAxisAlignment: .center,
                spacing: 8,
                children: [
                  for (final p in ['Flour', 'Butter', 'Yeast']) FilledButton.tonal(onPressed: () => outbox.order(p), child: Text(p)),
                ],
              ),
              for (final p in outbox.waiting) ListTile(leading: const Icon(Icons.schedule), title: Text(p), subtitle: const Text('Waiting')),
              for (final p in outbox.sent.reversed) ListTile(leading: const Icon(Icons.check_circle, color: Colors.green), title: Text(p), subtitle: const Text('Sent')),
            ],
          ),
        ),
      );
}
`,
    tryit: ['Swap the two steps in <code>order</code>: send first, then save. In which moment could an order get lost?', 'Give every order a random id, as described above. Where do you create it?']
  }],
  recap: [
    'Settings: shared_preferences. Secrets: secure storage. Many records: a database such as Drift.',
    'Offline first: the screen reads from the device, the network refreshes the device.',
    'Changes go into an outbox and are sent when possible, each with its own id.',
    'A new table layout needs a migration, tested with old data.',
    'Show users what is waiting and how fresh the data is.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-offline-x1', title: 'Remember the setting',
      instructions: fm`
The switch forgets its position when the app is started again. Use ‹SharedPreferencesAsync› with the key ‹'vegan'›:

- when the page opens, read the saved value (‹false› if there is none),
- save every change.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() => runApp(const MaterialApp(home: SettingsPage()));

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});
  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  final prefs = SharedPreferencesAsync();
  bool vegan = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: SwitchListTile(title: const Text('Only vegan'), value: vegan, onChanged: (v) => setState(() => vegan = v)),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() => runApp(const MaterialApp(home: SettingsPage()));

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});
  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  final prefs = SharedPreferencesAsync();
  bool vegan = false;

  @override
  void initState() {
    super.initState();
    load();
  }

  Future<void> load() async {
    final saved = await prefs.getBool('vegan') ?? false;
    if (mounted) setState(() => vegan = saved);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: SwitchListTile(
        title: const Text('Only vegan'),
        value: vegan,
        onChanged: (v) {
          setState(() => vegan = v);
          prefs.setBool('vegan', v);
        },
      ),
    );
  }
}
`,
      tests: fl`
import 'package:shared_preferences/shared_preferences.dart';
bool on(WidgetTester t) => t.widget<SwitchListTile>(find.byType(SwitchListTile)).value;
Future<void> restart(WidgetTester t) async { await t.pumpWidget(const MaterialApp(home: SettingsPage())); await t.pumpAndSettle(); }
check('the first time it is off', (t) async { await t.pumpAndSettle(); expect(on(t), isFalse); });
check('a change is saved', (t) async {
  await t.tap(find.byType(SwitchListTile)); await t.pumpAndSettle();
  expect(on(t), isTrue); expect(await SharedPreferencesAsync().getBool('vegan'), isTrue);
});
check('after a restart it is still on', (t) async { await restart(t); expect(on(t), isTrue); });
check('switching off is remembered too', (t) async {
  await t.tap(find.byType(SwitchListTile)); await t.pumpAndSettle(); await restart(t); expect(on(t), isFalse);
});
`,
      hint: 'initState cannot be async. Call an async method from it: load() reads the value and then calls setState.' },
    { kind: 'flutter', id: 'fl-offline-x2', title: 'Saved first, then fresh',
      instructions: fm`
Write ‹MenuRepository.watch()›, an ‹async*› method that gives a stream ([[async-star|Dart course]]):

- first the saved menu (‹store.menu›), but only if there is one,
- then it asks ‹api()›. If that works, it saves the result in ‹store.menu› and sends it too,
- if ‹api()› throws and there was a saved menu, the stream simply ends. Without a saved menu, the error is passed on.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

class Store { List<String>? menu; }

class MenuRepository {
  MenuRepository({required this.store, required this.api});
  final Store store;
  final Future<List<String>> Function() api;

  Stream<List<String>> watch() async* {
    yield await api();
  }
}

final repository = MenuRepository(
  store: Store()..menu = ['Rye (yesterday)'],
  api: () async { await Future<void>.delayed(const Duration(seconds: 1)); return ['Rye', 'Spelt']; },
);

void main() => runApp(MaterialApp(
      home: Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: StreamBuilder(
          stream: repository.watch(),
          builder: (context, s) => ListView(children: [for (final b in s.data ?? <String>[]) ListTile(title: Text(b))]),
        ),
      ),
    ));
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

class Store { List<String>? menu; }

class MenuRepository {
  MenuRepository({required this.store, required this.api});
  final Store store;
  final Future<List<String>> Function() api;

  Stream<List<String>> watch() async* {
    final saved = store.menu;
    if (saved != null) yield saved;
    try {
      final fresh = await api();
      store.menu = fresh;
      yield fresh;
    } catch (_) {
      if (saved == null) rethrow;
    }
  }
}

final repository = MenuRepository(
  store: Store()..menu = ['Rye (yesterday)'],
  api: () async { await Future<void>.delayed(const Duration(seconds: 1)); return ['Rye', 'Spelt']; },
);

void main() => runApp(MaterialApp(
      home: Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: StreamBuilder(
          stream: repository.watch(),
          builder: (context, s) => ListView(children: [for (final b in s.data ?? <String>[]) ListTile(title: Text(b))]),
        ),
      ),
    ));
`,
      tests: fl`
check('saved first, then fresh', (t) async {
  final s = Store()..menu = ['old'];
  expect(await MenuRepository(store: s, api: () async => ['new']).watch().toList(), [['old'], ['new']]);
  expect(s.menu, ['new'], reason: 'The fresh menu should be saved.');
});
check('nothing saved: only the fresh menu', (t) async {
  expect(await MenuRepository(store: Store(), api: () async => ['new']).watch().toList(), [['new']]);
});
check('offline with a saved menu: no error', (t) async {
  final s = Store()..menu = ['old'];
  expect(await MenuRepository(store: s, api: () async => throw Exception('offline')).watch().toList(), [['old']]);
  expect(s.menu, ['old']);
});
check('offline without a saved menu: the error is passed on', (t) async {
  Object? error;
  try { await MenuRepository(store: Store(), api: () async => throw Exception('offline')).watch().toList(); } catch (e) { error = e; }
  expect(error, isNotNull);
});
`,
      hint: 'final saved = store.menu; if (saved != null) yield saved; then try/catch around the call, with if (saved == null) rethrow;' },
    { kind: 'scenario', type: 'sort', id: 'fl-offline-x3', title: 'Which place?',
      instructions: '<p>Where do you keep it?</p>',
      buckets: ['shared_preferences', 'Secure storage', 'Database', 'Do not save it'],
      items: [
        { text: 'The language the user chose', bucket: 'shared_preferences', why: 'One small setting.' },
        { text: 'The token that proves who is logged in', bucket: 'Secure storage', why: 'Whoever has it can act as this person.' },
        { text: '3,000 products with prices, to search in', bucket: 'Database', why: 'Many records, with queries.' },
        { text: 'A card number', bucket: 'Do not save it', why: 'Leave that to the payment provider.' },
        { text: 'Orders that still have to be sent', bucket: 'Database', why: 'An outbox: added and removed one by one.' },
        { text: 'Whether the welcome tour was shown', bucket: 'shared_preferences', why: 'A yes or no.' }
      ], hint: 'How much is it, and what happens if someone else reads it?' }
  ],
  quiz: [
    { q: 'Where does a login token belong?', options: ['In flutter_secure_storage', 'In shared_preferences', 'In a constant'], answer: 0, explain: 'It uses the Keychain or the Keystore.' },
    { q: 'In an offline-first app, the screen reads from:', options: ['The storage on the device', 'The server, with the device as a fallback', 'Both at the same time'], answer: 0, explain: 'The network only refreshes the device, and the screen watches the device.' },
    { q: 'An order is made without a connection. You:', options: ['Save it in an outbox, show it as waiting and send it later', 'Show an error', 'Try again until the battery is empty'], answer: 0, explain: 'Saved first, sent when possible.' },
    { q: 'How do you prevent an order from being carried out twice?', options: ['An id made on the device that the server recognises', 'A longer timeout', 'Never send again'], answer: 0, explain: 'The server ignores an id it already knows.' },
    { q: 'You add a column to a Drift table. What else is needed?', options: ['A higher schemaVersion and a migration', 'Nothing', 'All users reinstall the app'], answer: 0, explain: 'Existing phones still have the old table.' }
  ],
  project: { kind: 'decision', id: 'fl-offline-project', title: 'The stock count in the cellar',
    instructions: '<p>Every evening, two bakers count flour, butter and yeast in a cellar without a signal, each with their own phone. Upstairs the results go to the server. Plan how the app saves, sends and combines the counts.</p>',
    prompts: [{ label: 'What is saved on the phone, and with which package?', rows: 3 }, { label: 'What does the outbox send, and when?', rows: 3 }, { label: 'Both changed the same product. What happens?', rows: 3 }, { label: 'What does the baker see at each moment?', rows: 3 }],
    checklist: ['The app opens and works without a connection.', 'It sends events ("took 3 bags"), or explains another rule for conflicts.', 'Every entry has an id from the device.', 'Waiting and sent are visible.'],
    model: '<p>Drift with three tables: products, movements and an outbox. Each movement ("flour, minus 3 bags, 18:05, Sokha") gets a random id on the phone, is saved at once and added to the outbox. When a request succeeds, the outbox sends the movements in order. The server adds them up, so two changes to the same product are both counted, and an id that comes twice is ignored. The baker sees a clock next to movements that are waiting, a tick when they were sent, and "Last updated 17:40" at the top.</p>',
    hint: 'Send what happened, not the final number.' }
});
