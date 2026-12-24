window.LESSONS.push({
  id: 'km-saving',
  title: 'Saving data on both phones',
  summary: 'Which tool keeps which kind of data in shared code: DataStore for settings, Room or SQLDelight for a database, the system\'s safe for passwords. Where the files live, how tables change, and an app that works offline.',
  sections: [
    { heading: 'The problem', html: fm`
Somebody marks three breads as favourites, closes the app, and opens it again. The favourites should be there. On Android you would take DataStore or Room, on the iPhone UserDefaults or SwiftData. Two different tools, two formats, and two places where a change of the table can go wrong.

In shared code you need one tool that works on both. Good news: **Google has made its own libraries, DataStore and Room, multiplatform.** So what you learned in [[#an-saving|Chapter 23]] also works for the iPhone.` },
    { heading: 'How it works', html: fm`
Think of the pantry of the bakery. Not everything stands on the same shelf:

<table><tr><th>What</th><th>Tool</th><th>Example</th></tr><tr><td>**A few small values**</td><td>DataStore</td><td>Dark mode, last shop, "has seen the welcome page"</td></tr><tr><td>**Much data that you search in**</td><td>Room or SQLDelight</td><td>Orders of the last two years</td></tr><tr><td>**Secrets**</td><td>Keystore on Android, Keychain on the iPhone</td><td>The login token</td></tr><tr><td>**Large files**</td><td>Files, with Okio or kotlinx-io</td><td>A photo, a PDF receipt</td></tr></table>

**DataStore** in shared code looks as it does on Android:

~~~
val DARK = booleanPreferencesKey("dark")

class Settings(private val store: DataStore<Preferences>) {
    val dark: Flow<Boolean> = store.data.map { it[DARK] ?: false }

    suspend fun setDark(on: Boolean) {
        store.edit { it[DARK] = on }
    }
}
~~~

Reading gives a ‹Flow›. When the value changes, everybody who listens gets the new one.` },
    { heading: 'Under the hood', html: fm`
**Where is the file?** This is the only thing that differs. Android needs a ‹Context› to know its folder, and the iPhone asks its file manager. So the path comes from each platform, and the rest is shared:

~~~
// commonMain
fun createStore(path: String): DataStore<Preferences> =
    PreferenceDataStoreFactory.createWithPath(produceFile = { path.toPath() })

// androidMain
fun createStore(context: Context) =
    createStore(context.filesDir.resolve("bakery.preferences_pb").absolutePath)
~~~

On the iPhone, the folder is the app's documents folder, from ‹NSFileManager›. Make only **one** store for each file. Two of them lead to an error.

**Room 3** is the first version made for Kotlin on all platforms. You write tables and questions with classes, and a tool called KSP writes the rest while building:

~~~
@Entity
data class OrderRow(@PrimaryKey val number: Int, val bread: String, val cents: Int)

@Dao
interface OrderDao {
    @Query("SELECT * FROM OrderRow ORDER BY number DESC")
    fun all(): Flow<List<OrderRow>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun save(order: OrderRow)
}

@Database(entities = [OrderRow::class], version = 1)
@ConstructedBy(BakeryDatabaseConstructor::class)
abstract class BakeryDatabase : RoomDatabase() {
    abstract fun orders(): OrderDao
}

@Suppress("KotlinNoActualForExpect")
expect object BakeryDatabaseConstructor : RoomDatabaseConstructor<BakeryDatabase> {
    override fun initialize(): BakeryDatabase
}
~~~

The last lines look strange. On Android, Room can find its written class while the app runs. The iPhone can't search for classes like that, so you name it, and Room writes the ‹actual› for you.

‹.setDriver(BundledSQLiteDriver())› brings its own SQLite along. The benefit: both phones have exactly the same version, and a query behaves the same on both.

**SQLDelight** goes the other way round. You write SQL in ‹.sq› files, and it makes Kotlin functions from it. It is older on the iPhone, very solid, and also runs in the browser. Take it if your team likes SQL.` },
    { heading: 'Worked example', html: fm`
**An app that works without a connection.** The trick has a name: the database is the **one source of truth**. The screen only ever reads from the database. The network only ever writes into it.

1. The screen listens to ‹dao.all()›. It shows at once what was saved yesterday.
2. The repository asks the server.
3. The answer goes into the database.
4. The ‹Flow› sends the new list, and the screen changes by itself.

If step 2 fails, steps 1 is still true: people see yesterday's menu, and a small line that says so. In the example below, a simple list in the memory plays the database.` },
    { heading: 'In real tools', html: fm`
- **Room needs KSP for each target:** ‹add("kspAndroid", …)›, ‹add("kspIosArm64", …)›, ‹add("kspIosSimulatorArm64", …)›. If one is missing, the ‹actual› is missing for that phone.
- **Look into the database:** the Database Inspector of Android Studio shows it for Android. For the simulator, open the file with a program such as DB Browser for SQLite.
- **When a table changes,** raise ‹version› and add an ‹AutoMigration›, exactly as on Android. The rules are the same, and so is the danger: without a migration, the app closes at the start for people with old data.
- **Secrets:** Google's and Apple's safes have no common library from Google or JetBrains. Teams use a small interface with two parts, or a community library such as KVault.
- **Moving from an old app?** The new DataStore does not know the old ‹UserDefaults›. Read them once at the first start and copy them over.` },
    { heading: 'Common mistakes', html: fm`
- **A login token in DataStore.** It is a normal file. Use the safe of the system.
- **A database for three settings.** And the opposite: a JSON text with 2,000 orders in one setting.
- **Reading once and keeping the list.** Listen to the ‹Flow›. Otherwise the screen shows old data.
- **Changing a table without a new version.** On your phone it works, because you installed the app again. For your users it does not.` },
    { heading: 'Best practices', html: fm`
- Hide the tool behind a repository. The screens never see ‹OrderRow›.
- Pass the path or the builder from the platform, and keep everything else in ‹commonMain›.
- Test each migration with a real old file, on both phones.
- Decide what may be deleted. A cache can be loaded again, an order that was not sent can't.` }
  ],
  shared: [
    { id: 'offline-first', title: 'Live: the database is the truth', after: 'Worked example',
      brief: 'The screen listens to the database. The first start is offline, the second one is not.',
      code: fl`
// === commonMain/MenuRepository.kt ===
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow

interface MenuTable {                   // Room would write this for us
    fun all(): Flow<List<String>>
    suspend fun replace(breads: List<String>)
}

class MemoryTable(saved: List<String>) : MenuTable {
    private val rows = MutableStateFlow(saved)
    override fun all(): Flow<List<String>> = rows
    override suspend fun replace(breads: List<String>) { rows.value = breads }
}

class MenuRepository(private val table: MenuTable, private val server: suspend () -> List<String>) {
    val menu: Flow<List<String>> = table.all()          // the screen reads only here

    suspend fun refresh(): Boolean = try {
        table.replace(server())                          // the server writes only here
        true
    } catch (e: IllegalStateException) {
        false
    }
}
// === commonMain/Main.kt ===
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

fun main(): Unit = runBlocking {
    var online = false
    val repository = MenuRepository(MemoryTable(listOf("Rye bread (yesterday)"))) {
        delay(800)
        if (!online) error("No connection")
        listOf("Rye bread", "Pretzel", "Plum tart")
    }

    val screen = launch { repository.menu.collect { println("The screen shows $it") } }

    delay(100)
    if (!repository.refresh()) println("You are offline. This is yesterday's menu.")
    online = true
    repository.refresh()
    delay(100)
    screen.cancel()
}
`,
      tryit: ['Start with <code>online = true</code>. The message disappears.', 'Let <code>refresh()</code> return the list itself, and print it on the screen. What is missing when the app is offline?'] }
  ],
  recap: [
    'DataStore for a few values, Room or SQLDelight for much data, the system\'s safe for secrets.',
    'DataStore and Room are Google\'s Android libraries, now also for the iPhone.',
    'Only the place of the file comes from each platform.',
    'The database is the one source of truth: the screen reads it, the network fills it.',
    'A changed table needs a new version and a migration on both phones.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-datastore', title: 'Remember the favourites',
      instructions: '<p>Complete <code>Favourites</code>. It keeps the names in one DataStore value, as one text, with <code>|</code> between the names.</p><ul><li><code>names</code> is a <code>Flow&lt;Set&lt;String&gt;&gt;</code>. Without a saved value it gives an empty set.</li><li><code>toggle(name)</code> adds the name, or removes it if it is there.</li></ul><p>On this page, DataStore is a small stand-in that keeps its values in memory. The names and the way it works are the real ones.</p>',
      starter: fl`
// === commonMain/Favourites.kt ===
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map

private val NAMES = stringPreferencesKey("favourites")

class Favourites(private val store: DataStore<Preferences>) {
    val names: Flow<Set<String>> = flowOf(emptySet())

    suspend fun toggle(name: String) {
    }
}
// === commonMain/Main.kt ===
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking

// A DataStore without a file
class MemoryStore : DataStore<Preferences> {
    override val data = MutableStateFlow(Preferences(emptyMap()))
    override suspend fun updateData(transform: suspend (Preferences) -> Preferences): Preferences {
        data.value = transform(data.value)
        return data.value
    }
}

fun main(): Unit = runBlocking {
    val favourites = Favourites(MemoryStore())
    favourites.toggle("Rye bread")
    favourites.toggle("Pretzel")
    favourites.toggle("Rye bread")
    println(favourites.names.first())
}
`,
      solution: fl`
// === commonMain/Favourites.kt ===
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map

private val NAMES = stringPreferencesKey("favourites")

class Favourites(private val store: DataStore<Preferences>) {
    val names: Flow<Set<String>> = store.data.map { read(it) }

    suspend fun toggle(name: String) {
        store.edit { settings ->
            val now = read(settings)
            val next = if (name in now) now - name else now + name
            settings[NAMES] = next.joinToString("|")
        }
    }

    private fun read(settings: Preferences): Set<String> =
        settings[NAMES].orEmpty().split("|").filter { it.isNotEmpty() }.toSet()
}
// === commonMain/Main.kt ===
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking

// A DataStore without a file
class MemoryStore : DataStore<Preferences> {
    override val data = MutableStateFlow(Preferences(emptyMap()))
    override suspend fun updateData(transform: suspend (Preferences) -> Preferences): Preferences {
        data.value = transform(data.value)
        return data.value
    }
}

fun main(): Unit = runBlocking {
    val favourites = Favourites(MemoryStore())
    favourites.toggle("Rye bread")
    favourites.toggle("Pretzel")
    favourites.toggle("Rye bread")
    println(favourites.names.first())
}
`,
      tests: fl`
test("nothing saved: an empty set") { runTest { assertEquals(emptySet<String>(), Favourites(MemoryStore()).names.first()) } }
test("a tap adds") { runTest { val f = Favourites(MemoryStore()); f.toggle("Bun"); f.toggle("Pretzel"); assertEquals(setOf("Bun", "Pretzel"), f.names.first()) } }
test("a second tap removes") { runTest { val f = Favourites(MemoryStore()); f.toggle("Bun"); f.toggle("Bun"); assertEquals(emptySet<String>(), f.names.first()) } }
test("it is still there after a new start") { runTest { val s = MemoryStore(); Favourites(s).toggle("Rye bread"); assertEquals(setOf("Rye bread"), Favourites(s).names.first(), "Read from the store, not from a variable in the class.") } }
`,
      hint: 'names is store.data.map { … }. In toggle, use store.edit { settings -> … }, read the old text from settings, and write the new one back.' },
    { kind: 'scenario', type: 'sort', id: 'kx-which-shelf', title: 'Which shelf in the pantry?',
      instructions: '<p>Where does shared code keep each of these?</p>',
      buckets: ['DataStore', 'Room or SQLDelight', 'Keystore and Keychain', 'A file'],
      items: [
        { text: 'All orders since 2024, with a search', bucket: 'Room or SQLDelight', why: 'Much data and questions about it.' },
        { text: 'The language that somebody chose', bucket: 'DataStore', why: 'One small value.' },
        { text: 'The token that keeps you logged in', bucket: 'Keystore and Keychain', why: 'A secret. The system protects it.' },
        { text: 'A receipt as a PDF', bucket: 'A file', why: 'Large, and nobody searches in it.' },
        { text: 'Ingredients that belong to breads', bucket: 'Room or SQLDelight', why: 'Things that point to each other are the job of a database.' },
        { text: 'Whether the welcome page was shown', bucket: 'DataStore', why: 'Yes or no.' }
      ],
      hint: 'How much is it, do you search in it, and is it secret?' }
  ],
  quiz: [
    { q: 'What must each platform bring for DataStore?', options: ['Only the place of the file', 'Its own copy of the library', 'A server', 'All keys and values'], answer: 0, explain: 'The rest of the code is shared.' },
    { q: 'Why does Room need an expect object for the iPhone?', options: ['The iPhone can\'t search for classes while the app runs', 'Swift needs it', 'It protects the data', 'It makes queries shorter'], answer: 0, explain: 'You name the class, and Room writes the actual while building.' },
    { q: 'What does BundledSQLiteDriver give you?', options: ['The same version of SQLite on every platform', 'A database on the server', 'Encryption', 'A graphical tool'], answer: 0, explain: 'Otherwise each phone uses the version of its system.' },
    { q: 'An app works offline. Where does the screen read from?', options: ['Always from the database', 'From the server, and from the database only after an error', 'From a variable', 'From the log'], answer: 0, explain: 'The network writes into the database, and the Flow brings the change to the screen.' },
    { q: 'Where does a login token belong?', options: ['In the Keystore or the Keychain', 'In DataStore', 'In a text file', 'In the Git repository'], answer: 0, explain: 'Both systems have a safe for it.' }
  ],
  project: { id: 'km-saving-project', title: 'The pantry of your app', kind: 'decision',
    instructions: '<p>Plan everything that an app keeps on the phone, for an app of your choice.</p>',
    prompts: [{ label: 'A list: what is kept, with which tool, and why', rows: 6 }, { label: 'What does the app show when it starts without a connection?', rows: 3 }, { label: 'What may be deleted, and what never?', rows: 3 }],
    checklist: ['Each kind of data has a fitting tool.', 'Secrets are in the safe of the system.', 'The screen reads from one place.', 'Data that exists only on the phone is protected.'],
    model: '<p><b>Kept:</b> the menu and the orders in Room, because I search in them. The chosen shop and dark mode in DataStore. The token in the Keychain and the Keystore, behind an interface <code>TokenSafe</code>. Photos of breads: Coil keeps them by itself. <b>Offline start:</b> the last menu with the line "Menu of yesterday, 18:20". The order button is there, but says "Will be sent when you are online". <b>Deleting:</b> menu and photos may go at any time. Orders that were not sent yet must never be lost, so they have a column <code>sent</code>.</p>',
    hint: 'Ask for each thing: can I get it back from the server?' }
});
