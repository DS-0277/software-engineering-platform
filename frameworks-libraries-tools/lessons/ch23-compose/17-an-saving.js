window.LESSONS.push({
  id: 'an-saving',
  title: 'Saving data: DataStore, files and Room',
  summary: 'What should still be there tomorrow: settings in DataStore, pictures in files, everything else in Room 3. Tables, queries that keep the screen up to date, changing the tables without losing data, and an app that works in the underground.',
  sections: [
    { heading: 'The problem', html: fm`
You open the bakery app in the underground to see at what time your cake is ready. The app says "No connection". It loaded that order an hour ago. It simply did not write it down.

Phones are often offline, apps are ended all the time, and people expect an app to remember. So where do you put things, and how do you get them back?` },
    { heading: 'How it works', html: fm`
**Three shelves in the pantry:**

- **DataStore** for small settings: dark theme yes or no, the chosen shop, "has seen the introduction". It replaces the older ‹SharedPreferences›.
- **Files** for large things: photos, PDFs, recordings. ‹context.filesDir› belongs to your app and stays. ‹context.cacheDir› may be cleared by Android at any time.
- **Room** for everything you want to search, sort or count: products, orders, the basket. It is a friendly layer on top of **SQLite**, a small database that is built into each phone. ([SQL](../sql/index.html) has its own course.)

**DataStore** gives you a flow, so the screen follows the setting:

~~~
val Context.settings by preferencesDataStore(name = "settings")
val DARK = booleanPreferencesKey("dark")

val dark: Flow<Boolean> = context.settings.data.map { it[DARK] ?: false }
suspend fun setDark(on: Boolean) { context.settings.edit { it[DARK] = on } }
~~~

**Room has three parts:** an entity is a row, a DAO holds the questions, the database holds both together.

~~~
@Entity(tableName = "basket")
data class BasketRow(@PrimaryKey val productId: Int, val name: String, val quantity: Int)

@Dao
interface BasketDao {
    @Query("SELECT * FROM basket ORDER BY name") fun all(): Flow<List<BasketRow>>
    @Upsert suspend fun put(row: BasketRow)
    @Query("DELETE FROM basket WHERE productId = :id") suspend fun remove(id: Int)
}

@Database(entities = [BasketRow::class], version = 1)
abstract class BakeryDatabase : RoomDatabase() { abstract fun basket(): BasketDao }
~~~

A query that returns a ‹Flow› sends a new list whenever the table changes. So the number at the basket icon is right on every page, and nobody has to refresh anything.

In the 3D pantry you put each thing on its shelf and see what is left after a restart.` },
    { heading: 'Under the hood', html: fm`
**Room checks your SQL during the build.** Write ‹SELECT * FROM baskett›, and the build fails: no such table. The code behind the interface is written by KSP.

**Room 3** (since 2026) has a new package, ‹androidx.room3›, and is stricter: only KSP, each function of a DAO is ‹suspend› or returns a flow, and it also runs on iOS and the desktop. You will still find Room 2 with ‹androidx.room› in many projects. It is being maintained, and the annotations look almost the same.

**A migration is a removal plan.** Version 2 of your app has a new column ‹note›. On the phones of your customers there is still the old table. Without a plan the app crashes at its start: "A migration from 1 to 2 was required but not found."

- **Simple changes** Room does by itself: a new table, or a new column with a default value. ‹autoMigrations = [AutoMigration(from = 1, to = 2)]›.
- **Everything else** you write yourself:

~~~
val MIGRATION_2_3 = object : Migration(2, 3) {
    override suspend fun migrate(connection: SQLiteConnection) {
        connection.executeSQL("ALTER TABLE basket ADD COLUMN gift INTEGER NOT NULL DEFAULT 0")
    }
}
~~~

‹executeSQL› comes from the small extra library ‹androidx.sqlite:sqlite-async›.

‹fallbackToDestructiveMigration› solves it brutally: it deletes everything. Fine for a cache, terrible for a basket.

**Offline first.** The screen reads **only** from the database. The network writes **only** into the database. If the network is missing, the screen shows what is there. This sounds like a detour, but it makes the app simpler: there is one truth.` },
    { heading: 'Worked example', html: fm`
~~~
class OrderRepository(private val api: BakeryApi, private val dao: OrderDao) {

    val orders: Flow<List<Order>> = dao.all().map { rows -> rows.map(OrderRow::toOrder) }

    suspend fun refresh(): Boolean = try {
        dao.upsertAll(api.orders().map(OrderDto::toRow))
        true
    } catch (e: IOException) {
        false                                          // the old orders stay
    }
}

class OrdersViewModel(private val repository: OrderRepository) : ViewModel() {
    private val offline = MutableStateFlow(false)

    val state = combine(repository.orders, offline, ::OrdersUiState)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), OrdersUiState())

    init { refresh() }
    fun refresh() = viewModelScope.launch { offline.value = !repository.refresh() }
}

data class OrdersUiState(val orders: List<Order> = emptyList(), val offline: Boolean = false)
~~~

And the database, once for the whole app:

~~~
val db = Room.databaseBuilder<BakeryDatabase>(context, "bakery.db")
    .setDriver(BundledSQLiteDriver())
    .addMigrations(MIGRATION_2_3)
    .build()
~~~

- In the underground: the last orders, with a line "Offline. Last updated at 9:12".
- When a refresh arrives, nobody tells the screen. The table changes, the flow brings the new list.
- ‹BundledSQLiteDriver› brings its own, current SQLite, so that all phones behave the same.` },
    { heading: 'In real tools', html: fm`
- **App Inspection → Database Inspector** shows the tables of the running app. Change a price in it, and watch the screen follow.
- **Schema files:** Room writes a JSON file for each version. Commit it. It is what the migration tests compare with.
- **MigrationTestHelper** builds an old database, moves it to the new version, and checks the result.
- **Backup:** Android copies the data of your app to the account of the user, unless you switch it off in the manifest. Exclude tokens and caches.
- **Secrets** such as a login token: encrypt them with a key from the **Android Keystore**, or let the Credential Manager do the work, [[#androidship|lesson 23.26]].` },
    { heading: 'Common mistakes', html: fm`
- **Changing an entity without a new version.** On your phone it works after "clear data". On all others it crashes.
- **Changing the number and forgetting the migration.** The same crash.
- **Pictures in the database.** Rows get heavy and queries slow. Store the file, and its name in the table.
- **Two DataStore objects for one file.** It throws an exception. Make one, at the top of a file.
- **The screen reads from the network and from the database.** One day they show different things.
- **A cache as the only place** for something the user made. Android may delete it.` },
    { heading: 'Best practices', html: fm`
- One table for each kind of thing, and a primary key that never changes.
- Test each migration with real old data before you publish.
- Show how old the data is, if it matters.
- Store what the user made at once, not when they press "Save".` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build the basket with Room. Put in two breads, end the app, and start it again. Then add a column ‹note›, and get the app to start without deleting anything.` }
  ],
  recap: [
    'DataStore for settings, files for large things, Room for everything you search.',
    'A query with Flow keeps the screen up to date.',
    'New tables or columns need a new version and a migration.',
    'Offline first: the screen reads the database, the network fills it.',
    'The cache folder can be emptied at any time.'
  ],
  exercises: [
    { id: 'cj-migrate', title: 'The way to version 5',
      instructions: '<p>A phone has an old database. Write <code>migrationPath(migrations, from, to)</code>, which finds the steps like Room does. <code>migrations</code> is a list of pairs such as <code>[1, 2]</code> or <code>[1, 4]</code>.</p><ul><li>At each version, take the step that leads <b>furthest</b>, but not past <code>to</code>.</li><li>Return the list of steps. If <code>from</code> equals <code>to</code>, that is an empty list.</li><li>If there is no way on, throw an <code>Error</code> with <code>A migration from X to Y was required but not found</code>, where X is <code>from</code> and Y is <code>to</code>.</li></ul>',
      starter: `function migrationPath(migrations, from, to) {
  return [];
}`,
      solution: `function migrationPath(migrations, from, to) {
  const path = [];
  let at = from;
  while (at < to) {
    const next = migrations.filter(m => m[0] === at && m[1] > at && m[1] <= to).sort((a, b) => b[1] - a[1])[0];
    if (!next) throw new Error('A migration from ' + from + ' to ' + to + ' was required but not found');
    path.push(next);
    at = next[1];
  }
  return path;
}`,
      tests: `
        test('step by step', () => assertEqual(migrationPath([[1, 2], [2, 3]], 1, 3), [[1, 2], [2, 3]]));
        test('nothing to do', () => assertEqual(migrationPath([[1, 2]], 2, 2), []));
        test('takes the short cut', () => assertEqual(migrationPath([[1, 2], [2, 3], [1, 3], [3, 4]], 1, 4), [[1, 3], [3, 4]]));
        test('not past the goal', () => assertEqual(migrationPath([[1, 5], [1, 2], [2, 3]], 1, 3), [[1, 2], [2, 3]]));
        test('a gap', () => { let m = ''; try { migrationPath([[1, 2], [3, 4]], 1, 4); } catch (e) { m = e.message; } assertEqual(m, 'A migration from 1 to 4 was required but not found'); });
      `,
      hint: 'Start at from. Look for the steps that begin here, take the longest one that is allowed, and go on from its end.' },
    { kind: 'scenario', type: 'sort', id: 'cj-pantry', title: 'On which shelf?',
      instructions: '<p>Put each thing where it belongs.</p>',
      buckets: ['DataStore', 'File', 'Room', 'Not on the phone'],
      items: [
        { text: 'Dark theme: always', bucket: 'DataStore', why: 'One small setting.' },
        { text: 'All orders of the last two years', bucket: 'Room', why: 'You search and sort them.' },
        { text: 'The photo of a cake for an order', bucket: 'File', why: 'Large. Its name goes into the table.' },
        { text: 'The API key of the payment service', bucket: 'Not on the phone', why: 'It belongs on your server.' },
        { text: 'The basket', bucket: 'Room', why: 'Rows that change, and a screen that follows.' },
        { text: 'The shop that was chosen last', bucket: 'DataStore', why: 'A single value.' }
      ], hint: 'One value, one large thing, or many rows?' },
    { kind: 'scenario', type: 'choice', id: 'cj-crash-update', title: 'It crashes only for old customers',
      instructions: '<p>You added <code>val note: String</code> to <code>OrderRow</code> and raised the version from 3 to 4. New installations work. After the update, everybody else gets a crash at the start. What do you do?</p>',
      options: [
        { text: 'Add a migration from 3 to 4 that adds the column with a default value', why: 'The table on the phones gets the column, and all orders stay.' },
        { text: 'Use fallbackToDestructiveMigration', why: 'No crash, but all orders of your customers are gone.' },
        { text: 'Set the version back to 3', why: 'Then the table and the class do not match, and it crashes with another message.' },
        { text: 'Ask the customers to install the app again', why: 'They would lose everything, and most of them would not do it.' }
      ], answer: 0, hint: 'Which table is on the phone of an old customer?' }
  ],
  quiz: [
    { q: 'Where does "show prices with VAT" belong?', options: ['DataStore', 'Room', 'cacheDir'], answer: 0, explain: 'One small setting.' },
    { q: 'What does @Query with a Flow do?', options: ['Sends a new list whenever the table changes', 'Loads the list once', 'Loads from the network'], answer: 0, explain: 'So the screen is never out of date.' },
    { q: 'What is different in Room 3?', options: ['New package, only KSP, all DAO functions suspend or return a flow', 'It no longer uses SQL', 'It needs the internet'], answer: 0, explain: 'androidx.room3.' },
    { q: 'What does offline first mean?', options: ['The screen reads only from the database', 'The app never uses the network', 'The app asks before it loads'], answer: 0, explain: 'The network fills the database.' },
    { q: 'Which folder may Android empty?', options: ['cacheDir', 'filesDir', 'None of them'], answer: 0, explain: 'Only put things there that you can get again.' }
  ],
  project: {
    id: 'kco-project', title: 'Offline-first menu and orders',
    kind: 'decision',
    instructions: '<p>Design the data layer for the bakery\'s menu and order history on Android: where data comes from, how the UI is kept up to date, what happens offline, and how placed orders reach the server.</p>',
    prompts: [{ label: 'Sources, repositories and flows.', rows: 5 }, { label: 'Offline behaviour and background sync.', rows: 4 }],
    checklist: ['Room entities and DAOs returning Flow.', 'Retrofit/Ktor API; refresh writes into Room.', 'ViewModels combine flows into StateFlow UI state.', 'Errors shown without wiping cached data.', 'WorkManager uploads an outbox with idempotency keys.'],
    model: '<p>Room holds products and orders; DAOs return <code>Flow</code>. <code>MenuRepository.refresh()</code> fetches with Retrofit and upserts; the menu screen\'s ViewModel combines the DAO flow with a refresh status into <code>StateFlow&lt;MenuUiState&gt;</code>, so offline users see the last menu plus a banner. New orders are written to an <code>outbox</code> table and a unique <code>WorkManager</code> job with a network constraint uploads them with an idempotency key, then marks them sent; the order history observes both tables so pending orders show "Waiting to send".</p>',
    hint: 'This is lesson 21.3\'s outbox, built with Android\'s tools.'
  }
});
