window.LESSONS.push({
  id: 'an-structure',
  title: 'Structuring a real app: layers, Hilt and modules',
  summary: 'Where does this code go? Three layers and one direction, a repository as the only door to the data, dependency injection by hand, with Hilt or with Koin, folders by feature, and when an app is worth splitting into modules.',
  sections: [
    { heading: 'The problem', html: fm`
After three months ‹MainActivity.kt› has 1,900 lines. The price is calculated in four places, once with a rounding mistake. Nobody dares to touch the login. And testing the basket needs a real server, because the code that calculates also fetches.

None of these lines is wrong. They only live in the wrong place. This lesson gives each kind of code an address.` },
    { heading: 'How it works', html: fm`
**Three layers, one direction.** Each layer knows only the one below:

- **UI layer:** composables and ViewModels. It shows state and reports events.
- **Domain layer** (optional): rules of the business that several screens need, such as "from 10 breads on there is a discount". Plain Kotlin, without Android.
- **Data layer:** repositories, and behind them the API, the database, the files.

**A repository is the only door to one kind of data.** The ViewModel asks ‹MenuRepository› for the menu. It does not know whether it comes from the network, the database or both. So you can change that later without touching a screen.

**Data goes up, events go down.** The database changes, a flow brings the new list up to the screen. The user taps, a function call goes down. In the infographic you can follow both ways, and find code that lives on the wrong floor.

**Dependency injection** is a long word for a simple habit: an object does not build what it needs, it **gets** it.

~~~
class MenuViewModel {                                  // builds it itself: cannot be tested
    private val repository = MenuRepository(RetrofitApi())
}

class MenuViewModel(private val repository: MenuRepository) : ViewModel()   // gets it
~~~

But then somebody has to build everything and hand it round. In a small app you do it by hand, in one class. In a large one, a library does it:

- **Hilt** from Google writes the code during the build. If something is missing, the build fails.
- **Koin** is a Kotlin library without generated code. You list your objects, and it looks them up when they are needed. It also runs with Kotlin Multiplatform.` },
    { heading: 'Under the hood', html: fm`
**Hilt works with annotations:**

- ‹@HiltAndroidApp› on the application class: here lives the container.
- ‹@AndroidEntryPoint› on the activity: it may ask the container.
- ‹@HiltViewModel› and ‹@Inject constructor(…)›: "this is what I need".
- ‹@Module› with ‹@Provides› or ‹@Binds›: "this is how you build it", for classes that are not yours.
- ‹@Singleton›: one for the whole app. Without it, everybody gets a new one.

From this, KSP writes ordinary Kotlin and Java classes. You can open them in the build folder. There is no magic, only code you did not have to type.

**Folders by feature, not by kind.** A folder ‹viewmodels› with 40 files does not tell you anything. A folder ‹basket› with the screen, the ViewModel and the state does. If you remove a feature, you delete one folder.

**Modules** are folders with a wall around them. Each one has its own ‹build.gradle.kts›, and it can only see the modules that it lists. That gives you shorter builds, because only what changed is compiled, and a team per module. It costs some work at the start. A common cut:

~~~
:app                 // puts everything together
:feature:menu        // one screen or a few
:feature:basket
:core:data           // repositories
:core:database
:core:designsystem   // theme and own components
~~~

Features never know each other. If the menu has to open the basket, it calls a function, and ‹:app› decides what it does.` },
    { heading: 'Worked example', html: fm`
~~~
// data
interface MenuRepository {
    val menu: Flow<List<Product>>
    suspend fun refresh()
}

@Singleton
class OnlineMenuRepository @Inject constructor(
    private val api: BakeryApi,
    private val dao: ProductDao
) : MenuRepository {
    override val menu = dao.all().map { rows -> rows.map { it.toProduct() } }
    override suspend fun refresh() = dao.replaceAll(api.menu().map { it.toRow() })
}

@Module
@InstallIn(SingletonComponent::class)
interface DataModule {
    @Binds fun menuRepository(real: OnlineMenuRepository): MenuRepository

    companion object {
        @Provides @Singleton
        fun api(): BakeryApi = Retrofit.Builder()
            .baseUrl("https://api.example.com/")
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build().create()
    }
}

// ui
@HiltViewModel
class MenuViewModel @Inject constructor(private val repository: MenuRepository) : ViewModel() { … }

@Composable
fun MenuRoute(viewModel: MenuViewModel = hiltViewModel()) { … }
~~~

The same list for Koin:

~~~
val dataModule = module {
    single<MenuRepository> { OnlineMenuRepository(get(), get()) }
    viewModel { MenuViewModel(get()) }
}
~~~

- ‹MenuRepository› is an interface. In a test you hand over a fake one with three breads and no network.
- Nobody writes ‹OnlineMenuRepository(…)› by hand any more. Hilt sees that it needs an api and a dao, and builds them first.` },
    { heading: 'In real tools', html: fm`
- **The gutter icons** next to ‹@Inject› and ‹@Provides› in Android Studio jump from the place that needs something to the place that builds it.
- **After a Kotlin update** Hilt can stop with "Provided Metadata instance has version 2.5.0, while maximum supported version is 2.4.0". Hilt is one step behind Kotlin then. Take a newer Hilt, or add ‹annotationProcessor("org.jetbrains.kotlin:kotlin-metadata-jvm:2.5.0")› until there is one.
- **"Now in Android"** is Google's sample app with layers, Hilt and modules. Its code is [open on GitHub](https://github.com/android/nowinandroid). It is larger than most apps need, so take ideas and not the whole.
- **Android Studio → New Module** makes a module with its build file.
- **Convention plugins** keep twenty build files from repeating the same thirty lines.` },
    { heading: 'Common mistakes', html: fm`
- **A layer that only passes things on.** ‹GetMenuUseCase› with one line helps nobody. Add the domain layer when there is a rule to put in it.
- **The composable calls the API.** Then it can be neither previewed nor tested.
- **‹@Singleton› on everything.** A screen's state would then outlive the screen, and the next customer sees the basket of the last one.
- **Ten modules for three screens.** You spend the week with Gradle.
- **An interface for each class,** "just in case". You need one where a test or a second version needs it.` },
    { heading: 'Best practices', html: fm`
- Start with one module and folders by feature. Split when builds or teams get in each other's way.
- The rules of the business know nothing about Android. Then they can be tested in milliseconds.
- One repository per kind of data, not per screen.
- Take Hilt for an Android app, Koin if the code also runs elsewhere, and nothing at all for a small one.` }
  ],
  recap: [
    'UI, domain, data: each layer knows only the one below.',
    'A repository is the only door to one kind of data.',
    'An object gets what it needs instead of building it.',
    'Hilt checks during the build, Koin looks up while the app runs.',
    'Folders by feature first, modules when they pay off.'
  ],
  exercises: [
    { id: 'cj-container', title: 'A tiny injector',
      instructions: '<p>Write <code>createContainer()</code>, a small model of Hilt and Koin. It has:</p><ul><li><code>single(name, build)</code>: <code>build(get)</code> is called at most once, and only when it is needed.</li><li><code>factory(name, build)</code>: <code>build(get)</code> is called for each request.</li><li><code>get(name)</code>: returns the object. If the name is unknown, throw an <code>Error</code> with the message <code>Missing: name</code>. If objects need each other in a circle, throw <code>Circle: a -> b -> a</code>.</li></ul>',
      starter: `function createContainer() {
  const recipes = {};
  return {
    single(name, build) { recipes[name] = build; },
    factory(name, build) { recipes[name] = build; },
    get(name) { return recipes[name](); }
  };
}`,
      solution: `function createContainer() {
  const recipes = {}, made = {}, path = [];
  function get(name) {
    if (name in made) return made[name];
    if (!recipes[name]) throw new Error('Missing: ' + name);
    if (path.includes(name)) throw new Error('Circle: ' + path.slice(path.indexOf(name)).concat(name).join(' -> '));
    path.push(name);
    try {
      const object = recipes[name].build(get);
      if (recipes[name].once) made[name] = object;
      return object;
    } finally { path.pop(); }
  }
  return {
    single(name, build) { recipes[name] = { build, once: true }; },
    factory(name, build) { recipes[name] = { build, once: false }; },
    get
  };
}`,
      tests: `
        test('hands over what is needed', () => { const c = createContainer(); c.single('api', () => ({ url: 'x' })); c.factory('repo', get => ({ api: get('api') })); assertEqual(c.get('repo').api.url, 'x'); });
        test('single: the same object', () => { const c = createContainer(); c.single('api', () => ({})); assert(c.get('api') === c.get('api')); });
        test('factory: a new one each time', () => { const c = createContainer(); c.factory('vm', () => ({})); assert(c.get('vm') !== c.get('vm')); });
        test('built only when needed', () => { let n = 0; const c = createContainer(); c.single('db', () => { n++; return {}; }); assertEqual(n, 0); c.get('db'); c.get('db'); assertEqual(n, 1); });
        test('missing', () => { let m = ''; const c = createContainer(); c.factory('repo', get => ({ api: get('api') })); try { c.get('repo'); } catch (e) { m = e.message; } assertEqual(m, 'Missing: api'); });
        test('circle', () => { let m = ''; const c = createContainer(); c.single('a', get => get('b')); c.single('b', get => get('a')); try { c.get('a'); } catch (e) { m = e.message; } assertEqual(m, 'Circle: a -> b -> a'); });
      `,
      hint: 'Keep a list of the names that are being built right now. If a name appears twice in it, you have a circle.' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-layer', title: 'On which floor does it live?',
      instructions: '<p>Put each piece of code into its layer.</p>',
      buckets: ['UI', 'Domain', 'Data'],
      items: [
        { text: 'LazyColumn { items(products) … }', bucket: 'UI', why: 'It draws.' },
        { text: 'From 10 breads on, 5% off', bucket: 'Domain', why: 'A rule of the business. Several screens need it.' },
        { text: '@GET("menu") suspend fun menu()', bucket: 'Data', why: 'It knows the server.' },
        { text: 'MutableStateFlow(MenuUiState.Loading)', bucket: 'UI', why: 'The ViewModel belongs to the UI layer.' },
        { text: 'If the stored menu is older than an hour, load it again', bucket: 'Data', why: 'Only the repository knows where the data comes from.' },
        { text: 'Orders after 18:00 are ready on the next day', bucket: 'Domain', why: 'A rule, without Android and without a server.' }
      ], hint: 'Does it draw, decide or fetch?' },
    { kind: 'scenario', type: 'choice', id: 'cj-basket-ghost', title: 'Somebody else\'s basket',
      instructions: '<p>Ana signs out, Ben signs in on the same phone, and sees Ana\'s breads. <code>BasketHolder</code> is a class with <code>@Singleton</code> and a list in it. What is the best repair?</p>',
      options: [
        { text: 'Store the basket per user in the database, and let a repository deliver the one of the current user', why: 'The basket belongs to a person, not to the app. The flow changes by itself when the user changes.' },
        { text: 'Remove @Singleton', why: 'Then each screen gets a basket of its own, and the basket page is always empty.' },
        { text: 'Restart the app when somebody signs out', why: 'It hides the mistake and annoys people.' },
        { text: 'Empty the list in the onClick of "Sign out"', why: 'It works until somebody is signed out in another way, for example by the server.' }
      ], answer: 0, hint: 'How long does a singleton live? How long should the basket live?' }
  ],
  quiz: [
    { q: 'Which layer may know Retrofit?', options: ['The data layer', 'The UI layer', 'All of them'], answer: 0, explain: 'Only the repository talks to the API.' },
    { q: 'What is dependency injection?', options: ['An object gets what it needs from outside', 'An object builds what it needs', 'A Gradle feature'], answer: 0, explain: 'So a test can hand over something else.' },
    { q: 'When does Hilt notice that something is missing?', options: ['During the build', 'When the screen opens', 'Never'], answer: 0, explain: 'Koin notices it while running, or in its own check.' },
    { q: 'What is the advantage of folders by feature?', options: ['What changes together is together', 'Smaller files', 'Faster start of the app'], answer: 0, explain: 'And a feature can be removed in one go.' },
    { q: 'When is a second module worth it?', options: ['When builds take long or teams get in each other\'s way', 'From the first day', 'When there are three screens'], answer: 0, explain: 'Modules cost work as well.' }
  ],
  project: { id: 'an-structure-project', title: 'Tidy up the bakery', kind: 'decision',
    instructions: '<p>The app has one folder with these files: <code>MainActivity.kt</code> (1,900 lines with all screens), <code>Api.kt</code>, <code>Database.kt</code>, <code>Utils.kt</code> (price format, discount, date format) and <code>Globals.kt</code> (current user, basket). Three people work on it. Plan the new structure and the first three steps, so that the app still runs after each of them.</p>',
    prompts: [{ label: 'Folders or modules, with contents', rows: 6 }, { label: 'What becomes of Globals.kt and Utils.kt?', rows: 3 }, { label: 'The first three steps', rows: 4 }],
    checklist: ['Folders are named after features.', 'The current user and the basket each get a repository.', 'The discount is plain Kotlin with a test.', 'Each step is small and the app runs after it.', 'Modules are not the first step.'],
    model: '<p>One module, folders menu, product, basket, account (each with screen, ViewModel, state), data (MenuRepository, BasketRepository, UserRepository, api, database), pricing (discount and rounding, without Android) and design (theme, components). Globals.kt disappears: the user goes into UserRepository, the basket into the database behind BasketRepository. Utils.kt is split: discount to pricing, formats to design. Step 1: cut each screen out of MainActivity into its own file, without changing anything. Step 2: move the discount to pricing and write tests for it. Step 3: MenuRepository and a MenuViewModel with constructor parameters, and Hilt for these two only. Then one feature per week.</p>',
    hint: 'What hurts most today? Which step can you do on Monday without anybody noticing?' }
});
