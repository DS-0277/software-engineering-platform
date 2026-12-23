window.LESSONS.push({
  id: 'fl-riverpod-bloc',
  title: 'Riverpod and Bloc',
  summary: 'The two most used state packages, shown with the same basket: providers, Notifier and ref in Riverpod, Cubit, events and states in Bloc, how each handles loading and errors, and how to choose one for your team.',
  sections: [
    { heading: 'The problem', html: fm`
‹provider› works well, until the app grows. You find out that a provider is missing only when that page opens. Data from the server has three faces (loading, error, result), and you write the same three variables again and again. In a large team, nobody can say any more what changed the basket, or why.

Two packages answer these questions, each in its own way. You will meet both in job advertisements, so you should be able to read both.` },
    { heading: 'How it works', html: fm`
**Riverpod: providers outside the widget tree.** A provider is a global, constant *description* of a piece of state. The state itself lives in a ‹ProviderScope› at the top of the app:

~~~
class BasketNotifier extends Notifier<List<String>> {
  @override
  List<String> build() => [];                          // the first state

  void add(String name) => state = [...state, name];   // a new list: listeners are told
}

final basketProvider = NotifierProvider<BasketNotifier, List<String>>(BasketNotifier.new);

// one provider made from another
final countProvider = Provider((ref) => ref.watch(basketProvider).length);
~~~

A widget extends ‹ConsumerWidget› and gets a ‹ref›:

- ‹ref.watch(countProvider)› in ‹build›: give me the value and rebuild me when it changes.
- ‹ref.read(basketProvider.notifier).add('Bun')› in events.
- ‹ref.listen› for side effects, such as a message at the bottom.

**Bloc: states go in one direction.** A **Cubit** has methods and sends out states:

~~~
class BasketCubit extends Cubit<List<String>> {
  BasketCubit() : super([]);
  void add(String name) => emit([...state, name]);
}
~~~

A full **Bloc** receives **events** instead of method calls. That is more code, but every change has a name that you can write down in a log:

~~~
sealed class BasketEvent {}
class BreadAdded extends BasketEvent { BreadAdded(this.name); final String name; }

class BasketBloc extends Bloc<BasketEvent, List<String>> {
  BasketBloc() : super([]) {
    on<BreadAdded>((event, emit) => emit([...state, event.name]));
  }
}
~~~

‹BlocProvider› hands it out, ‹BlocBuilder› rebuilds, and ‹BlocListener› reacts once, for example by opening a page.

**Loading and errors.** With Riverpod, a ‹FutureProvider› or ‹AsyncNotifier› gives you an ‹AsyncValue›, and a [[switch|switch expression]] covers the three cases. With Bloc you write the cases yourself as [[sealed|sealed classes]]: ‹MenuLoading›, ‹MenuLoaded›, ‹MenuFailed›. In both cases, the compiler tells you when you forget one.` },
    { heading: 'Under the hood', html: fm`
Both packages compare states with ‹==›. If the new state equals the old one, nothing happens. This is why you always make a **new** list: ‹state = [...state, name]›. With ‹state.add(name)› it is the same list, and no widget hears about it. For your own state classes you need ‹==› and ‹copyWith›. The package **freezed** writes them for you, and **equatable** helps with ‹==›.

**Riverpod** keeps a graph of all providers. ‹countProvider› is worked out when somebody first watches it, remembered, and only worked out again when ‹basketProvider› changes. Providers that nobody watches can be cleaned up by themselves (‹isAutoDispose: true›). Since version 3, a failed provider tries again after a short wait. Because nothing depends on the widget tree, there is no "provider not found".

**Bloc** is a [[controllers|stream]] of states with a door at the front. ‹BlocObserver› sees every event and every change in the whole app in one place. That is what large teams like about it: a bug report can contain the list of events that led to it.` },
    { heading: 'Worked example', html: fm`
The same small shop, first with Riverpod, then with a Cubit. Compare them line by line. The biggest difference is not the length. It is where the state lives, and how you get to it.` },
    { heading: 'In real tools', html: fm`
- Riverpod can generate providers from a function with ‹@riverpod› (package **riverpod_generator**). You run ‹dart run build_runner watch›, as described in [[codegen|code generation]].
- **riverpod_lint** and **bloc_lint** find typical mistakes in the editor.
- **bloc_test** checks a list of states: ‹blocTest(..., act: (b) => b.add(BreadAdded('Rye')), expect: () => [['Rye']])›.
- **hydrated_bloc** saves states on the phone and restores them.
- You will also see GetX in older projects. For new ones, use one of the packages in this lesson: they are better maintained and easier to test.` },
    { heading: 'Common mistakes', html: fm`
- **Changing the state in place**: ‹state.add(x)›. Nothing is rebuilt.
- **‹ref.read› in ‹build›**, or ‹ref.watch› in ‹onPressed›. The same rule as with provider.
- **Forgetting ‹ProviderScope›** around the app. Riverpod says so in its error message.
- **Side effects in ‹BlocBuilder›**, such as opening a dialog. The builder may run many times. Use ‹BlocListener›.
- **Everything in global state.** An open menu still belongs in ‹setState›.
- **Two state packages in one app.** Choose one, and stay with it.` },
    { heading: 'Best practices', html: fm`
- Alone or in a small team, with a lot of data from a server: Riverpod is a comfortable choice.
- Many developers, strict rules, a need for a log of events: Bloc.
- A small app, or the first one: ‹provider› or plain ‹ChangeNotifier›.
- Always unchangeable states, and new objects for each change.
- Widgets show the state and pass on events. The rules live in the notifier or the bloc.` }
  ],
  phones: [
    { id: 'fl-riverpod-shop', title: 'The shop with Riverpod',
      brief: 'The menu loads for a second. Every third loading fails, so that you can see the error. Pull it back with the button.',
      code: fl`
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

var loads = 0;
final menuProvider = FutureProvider<List<String>>((ref) async {
  await Future<void>.delayed(const Duration(seconds: 1));
  if (++loads % 3 == 0) throw Exception('The oven is on fire');
  return ['Cinnamon bun', 'Rye bread', 'Cheesecake'];
}, retry: (count, error) => null);          // we retry by hand here

class BasketNotifier extends Notifier<List<String>> {
  @override
  List<String> build() => [];

  void add(String name) => state = [...state, name];
}

final basketProvider = NotifierProvider<BasketNotifier, List<String>>(BasketNotifier.new);
final countProvider = Provider((ref) => ref.watch(basketProvider).length);

void main() => runApp(ProviderScope(
      child: MaterialApp(
        theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
        home: const ShopPage(),
      ),
    ));

class ShopPage extends ConsumerWidget {
  const ShopPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final menu = ref.watch(menuProvider);
    return Scaffold(
      appBar: AppBar(title: Text('Basket: \${ref.watch(countProvider)}')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => ref.invalidate(menuProvider),
        child: const Icon(Icons.refresh),
      ),
      body: switch (menu) {
        AsyncValue(isLoading: true) => const Center(child: CircularProgressIndicator()),
        AsyncValue(:final error?) => Center(child: Text('$error')),
        AsyncValue(:final value?) => ListView(
            children: [
              for (final name in value)
                ListTile(title: Text(name), trailing: const Icon(Icons.add), onTap: () => ref.read(basketProvider.notifier).add(name)),
            ],
          ),
        _ => const SizedBox(),
      },
    );
  }
}
`, tryit: ['Press refresh twice to see the error.', 'Change <code>state = [...state, name]</code> to <code>state.add(name)</code>. The basket fills, but the number stays 0.'] },
    { id: 'fl-bloc-shop', title: 'The same shop with a Cubit',
      brief: 'The three faces of the menu are now your own sealed classes. The console shows each change, thanks to a <code>BlocObserver</code>.',
      code: fl`
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

sealed class MenuState {}
class MenuLoading extends MenuState {}
class MenuLoaded extends MenuState { MenuLoaded(this.names); final List<String> names; }
class MenuFailed extends MenuState { MenuFailed(this.message); final String message; }

class MenuCubit extends Cubit<MenuState> {
  MenuCubit() : super(MenuLoading()) { load(); }
  int loads = 0;

  Future<void> load() async {
    emit(MenuLoading());
    await Future<void>.delayed(const Duration(seconds: 1));
    emit(++loads % 3 == 0 ? MenuFailed('The oven is on fire') : MenuLoaded(['Cinnamon bun', 'Rye bread', 'Cheesecake']));
  }
}

class BasketCubit extends Cubit<List<String>> {
  BasketCubit() : super([]);
  void add(String name) => emit([...state, name]);
}

class Logger extends BlocObserver {
  @override
  void onChange(BlocBase<dynamic> bloc, Change<dynamic> change) {
    super.onChange(bloc, change);
    print('\${bloc.runtimeType}: \${change.nextState}');
  }
}

void main() {
  Bloc.observer = Logger();
  runApp(MultiBlocProvider(
    providers: [
      BlocProvider(create: (_) => MenuCubit()),
      BlocProvider(create: (_) => BasketCubit()),
    ],
    child: MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.indigo, surface: const Color(0xFFF3EADB))),
      home: const ShopPage(),
    ),
  ));
}

class ShopPage extends StatelessWidget {
  const ShopPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: BlocBuilder<BasketCubit, List<String>>(builder: (context, basket) => Text('Basket: \${basket.length}')),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<MenuCubit>().load(),
        child: const Icon(Icons.refresh),
      ),
      body: BlocBuilder<MenuCubit, MenuState>(
        builder: (context, menu) => switch (menu) {
          MenuLoading() => const Center(child: CircularProgressIndicator()),
          MenuFailed(:final message) => Center(child: Text(message)),
          MenuLoaded(:final names) => ListView(
              children: [
                for (final name in names)
                  ListTile(title: Text(name), trailing: const Icon(Icons.add), onTap: () => context.read<BasketCubit>().add(name)),
              ],
            ),
        },
      ),
    );
  }
}
` }
  ],
  recap: [
    'Riverpod: global provider descriptions, a ref to read them, AsyncValue for loading and errors.',
    'Bloc: events or methods go in, states come out, and an observer sees everything.',
    'Both only react to a new state object. Never change the old one.',
    'watch in build, read in events, listen for side effects.',
    'Choose one package per app. provider is fine for small apps.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-riverpod-x1', title: 'Riverpod: a counter with a double',
      instructions: fm`
Finish this Riverpod app.

- ‹CounterNotifier› starts at 0. ‹increase()› adds one.
- ‹doubleProvider› is a ‹Provider› that watches the counter and gives twice its value.
- The page shows ‹Count: 0› and ‹Double: 0›, and the button increases the counter.`,
      starter: fl`
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

class CounterNotifier extends Notifier<int> {
  @override
  int build() => 0;

  void increase() {}
}

final counterProvider = NotifierProvider<CounterNotifier, int>(CounterNotifier.new);
final doubleProvider = Provider((ref) => 0);

void main() => runApp(const ProviderScope(child: MaterialApp(home: CountPage())));

class CountPage extends ConsumerWidget {
  const CountPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: const Center(child: Column(mainAxisSize: .min, children: [Text('Count: ?'), Text('Double: ?')])),
      floatingActionButton: FloatingActionButton(onPressed: () {}, child: const Icon(Icons.add)),
    );
  }
}
`,
      solution: fl`
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

class CounterNotifier extends Notifier<int> {
  @override
  int build() => 0;

  void increase() => state++;
}

final counterProvider = NotifierProvider<CounterNotifier, int>(CounterNotifier.new);
final doubleProvider = Provider((ref) => ref.watch(counterProvider) * 2);

void main() => runApp(const ProviderScope(child: MaterialApp(home: CountPage())));

class CountPage extends ConsumerWidget {
  const CountPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [Text('Count: \${ref.watch(counterProvider)}'), Text('Double: \${ref.watch(doubleProvider)}')],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => ref.read(counterProvider.notifier).increase(),
        child: const Icon(Icons.add),
      ),
    );
  }
}
`,
      tests: fl`
import 'package:flutter_riverpod/flutter_riverpod.dart';
check('it starts at 0', (t) async { expect(find.text('Count: 0'), findsOneWidget); expect(find.text('Double: 0'), findsOneWidget); });
check('three taps', (t) async {
  for (var i = 0; i < 3; i++) { await t.tap(find.byType(FloatingActionButton)); }
  await t.pumpAndSettle();
  expect(find.text('Count: 3'), findsOneWidget); expect(find.text('Double: 6'), findsOneWidget);
});
check('the providers work without a screen', (t) {
  final c = ProviderContainer();
  c.read(counterProvider.notifier).increase(); c.read(counterProvider.notifier).increase();
  expect(c.read(doubleProvider), 4); c.dispose();
});
`,
      hint: 'state is the current value: state++ gives it a new one. ref.watch(counterProvider) inside the other provider connects them.' },
    { kind: 'flutter', id: 'fl-riverpod-x2', title: 'Bloc: events for an order',
      instructions: fm`
Write a Bloc with events. The events are ready.

- ‹OrderBloc› starts with ‹0›. ‹BreadAdded(n)› adds ‹n› breads, and ‹OrderCleared› sets it back to 0.
- An event with a negative number is ignored.
- The page shows ‹Breads: 0›. The buttons ‹One› and ‹Dozen› add 1 and 12, and ‹Clear› empties the order.`,
      starter: fl`
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

sealed class OrderEvent {}
class BreadAdded extends OrderEvent { BreadAdded(this.amount); final int amount; }
class OrderCleared extends OrderEvent {}

class OrderBloc extends Bloc<OrderEvent, int> {
  OrderBloc() : super(0) {
    on<OrderEvent>((event, emit) {});
  }
}

void main() => runApp(BlocProvider(create: (_) => OrderBloc(), child: const MaterialApp(home: OrderPage())));

class OrderPage extends StatelessWidget {
  const OrderPage({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: Color(0xFFF3EADB),
      body: Center(child: Text('Breads: ?')),
    );
  }
}
`,
      solution: fl`
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

sealed class OrderEvent {}
class BreadAdded extends OrderEvent { BreadAdded(this.amount); final int amount; }
class OrderCleared extends OrderEvent {}

class OrderBloc extends Bloc<OrderEvent, int> {
  OrderBloc() : super(0) {
    on<BreadAdded>((event, emit) {
      if (event.amount > 0) emit(state + event.amount);
    });
    on<OrderCleared>((event, emit) => emit(0));
  }
}

void main() => runApp(BlocProvider(create: (_) => OrderBloc(), child: const MaterialApp(home: OrderPage())));

class OrderPage extends StatelessWidget {
  const OrderPage({super.key});

  @override
  Widget build(BuildContext context) {
    final bloc = context.read<OrderBloc>();
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: Center(
        child: Column(
          mainAxisSize: .min,
          spacing: 8,
          children: [
            BlocBuilder<OrderBloc, int>(builder: (context, n) => Text('Breads: $n', style: const TextStyle(fontSize: 32))),
            FilledButton(onPressed: () => bloc.add(BreadAdded(1)), child: const Text('One')),
            FilledButton(onPressed: () => bloc.add(BreadAdded(12)), child: const Text('Dozen')),
            TextButton(onPressed: () => bloc.add(OrderCleared()), child: const Text('Clear')),
          ],
        ),
      ),
    );
  }
}
`,
      tests: fl`
check('the bloc sends out the right states', (t) async {
  final b = OrderBloc(); final seen = <int>[]; final sub = b.stream.listen(seen.add);
  b..add(BreadAdded(3))..add(BreadAdded(12))..add(BreadAdded(-5))..add(OrderCleared());
  await Future<void>.delayed(const Duration(milliseconds: 60));
  expect(seen, [3, 15, 0]); await sub.cancel(); await b.close();
});
check('One and Dozen', (t) async {
  await t.tap(find.text('One')); await t.tap(find.text('Dozen')); await t.pumpAndSettle();
  expect(find.text('Breads: 13'), findsOneWidget);
});
check('Clear', (t) async { await t.tap(find.text('Clear')); await t.pumpAndSettle(); expect(find.text('Breads: 0'), findsOneWidget); });
`,
      hint: 'on<BreadAdded>((event, emit) { … emit(state + event.amount); }). In the page: context.read<OrderBloc>().add(BreadAdded(12)).' },
    { kind: 'scenario', type: 'choice', id: 'fl-riverpod-x3', title: 'Why does nothing happen?',
      instructions: '<p><code>void add(String name) { state.add(name); }</code> in a Riverpod <code>Notifier&lt;List&lt;String&gt;&gt;</code>. The list grows, but the screen does not change. Why?</p>',
      options: [
        { text: 'It is still the same list object, so Riverpod sees no new state', why: 'state = [...state, name] makes a new list, and assigning to state is what tells the listeners.' },
        { text: 'notifyListeners() is missing', why: 'That belongs to ChangeNotifier. A Notifier has no such method.' },
        { text: 'The widget must use ref.read', why: 'read would make it worse: it never listens.' },
        { text: 'Lists are not allowed as a state', why: 'They are fine, as long as you replace them and do not change them.' }
      ], answer: 0, hint: 'What does the package compare?' }
  ],
  quiz: [
    { q: 'Where does the state of a Riverpod provider live?', options: ['In the ProviderScope', 'In the provider variable', 'In the widget that watches it'], answer: 0, explain: 'The variable is only a description. That makes tests with their own container easy.' },
    { q: 'What is the difference between a Cubit and a Bloc?', options: ['A Cubit has methods, a Bloc receives events', 'A Cubit is for lists only', 'A Bloc cannot be tested'], answer: 0, explain: 'Events give every change a name that can be logged.' },
    { q: 'How do you change a list in either package?', options: ['Make a new list and set or emit it', 'state.add(item)', 'setState'], answer: 0, explain: 'Both compare the old and the new state with ==.' },
    { q: 'You want to show a message once when an order fails. In Bloc:', options: ['BlocListener', 'BlocBuilder', 'BlocObserver'], answer: 0, explain: 'A builder can run at any time. A listener runs once for each change.' },
    { q: 'What does AsyncValue give you?', options: ['Loading, error and data in one type', 'A faster server', 'A background thread'], answer: 0, explain: 'And a switch over it reminds you of all three.' }
  ],
  project: { kind: 'decision', id: 'fl-riverpod-project', title: 'Choose for three teams',
    instructions: '<p>Recommend a way to handle state for each team, with a reason and one risk.</p><ol><li>A student builds a recipe app with four pages, alone, as the first app.</li><li>A startup with three developers builds a shop: a lot of data from a server, filters, offline later.</li><li>A bank with 25 developers must be able to explain afterwards how each payment came about.</li></ol>',
    prompts: [{ label: 'The student', rows: 3 }, { label: 'The startup', rows: 3 }, { label: 'The bank', rows: 3 }],
    checklist: ['Each team has one clear choice.', 'The reason fits the situation, not a fashion.', 'Each choice has an honest risk.', 'The bank gets a log of events.'],
    model: '<p>The student: setState plus one ChangeNotifier with provider. Little to learn; the risk is one big class that grows. The startup: Riverpod, because loading, errors and combined data come ready-made; the risk is too many small providers without order, so agree on folders. The bank: Bloc with events and a BlocObserver that writes a log; the risk is a lot of code for simple pages, so allow Cubits there.</p>',
    hint: 'Look at the number of people, the amount of server data and the need for a history.' }
});
