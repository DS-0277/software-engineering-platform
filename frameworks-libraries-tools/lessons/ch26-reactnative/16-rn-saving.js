{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, marginBottom: 8, borderRadius: 14, backgroundColor: '#fbf4e8' },
  text: { fontSize: 16, color: '#3a2a1c' },
  soft: { fontSize: 15, color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  button: { padding: 15, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-saving',
  title: 'Saving data on the phone',
  summary: 'Four places on the phone and what belongs in each: settings, secrets, files, and a real database with Expo SQLite. Questions with SQL, changing tables after an update, and an app that also takes orders without a connection.',
  sections: [
    { heading: 'The problem', html: fm`
The bakery has a second app, for the van. The driver has a list of 300 deliveries, marks each one as done, and is without a signal half of the day. In the evening, everything should be on the server.

The first version saved the whole list as **one** text, again at each tick. With 300 deliveries and photos, each tick took a second, and once the battery died in the middle of writing. The text was only half there, and the day was lost.` },
    { heading: 'How it works', html: fm`
There are four places. Ask "how much is it, and how secret?":

<table><tr><th>Place</th><th>For what</th><th>Library</th></tr><tr><td>**Settings**</td><td>Small things with a name: theme, chosen shop, basket</td><td>AsyncStorage, or MMKV (faster, answers at once)</td></tr><tr><td>**Safe**</td><td>Sign-in token, PIN</td><td>‹expo-secure-store›: the keychain of the iPhone, the keystore of Android</td></tr><tr><td>**Database**</td><td>Many things of the same kind, which you want to search, sort and change one by one</td><td>‹expo-sqlite›</td></tr><tr><td>**Files**</td><td>Photos, PDFs, sound</td><td>‹expo-file-system›</td></tr></table>

**SQLite** is a complete SQL database in one file. It is on every phone already. You open it with a provider:

~~~
<SQLiteProvider databaseName="van.db" onInit={migrate}>
  <Deliveries />
</SQLiteProvider>
~~~

And ask in any component below it:

~~~
const db = useSQLiteContext();
const open = await db.getAllAsync<Delivery>('SELECT * FROM deliveries WHERE done = 0 ORDER BY street');
await db.runAsync('UPDATE deliveries SET done = 1 WHERE id = ?', id);
~~~

SQL itself has a <a href="../sql/index.html">whole course of its own</a>. Here, four sentences are enough: SELECT, INSERT, UPDATE, DELETE.` },
    { heading: 'Under the hood', html: fm`
**Never put values into the text of the SQL.** ‹'… WHERE name = "' + name + '"'› breaks at the first customer called O'Brien, and lets strangers write commands into your database. Write ‹?› and hand over the values separately, as above.

**All or nothing.** When several changes belong together, put them into a **transaction**. If the battery dies in the middle, the database is afterwards as it was before:

~~~
await db.withTransactionAsync(async () => {
  await db.runAsync('UPDATE deliveries SET done = 1 WHERE id = ?', id);
  await db.runAsync('INSERT INTO outbox (delivery, at) VALUES (?, ?)', id, Date.now());
});
~~~

A transaction also makes many changes fast. 1,000 single INSERTs need seconds, together in one transaction a few milliseconds.

**Changing tables later.** On the phones of your customers, there is the database of the version before. SQLite can remember a number for you: ‹PRAGMA user_version›. At the start you compare it, and do the missing steps, one after the other. You see it in the example. This is called a **migration**. Rule: a step that has been published is never changed again. You add a new one.

**Working without a connection.** The app does not wait for the server at all. It writes into its own database, and shows what is in it. Next to it, there is a table **outbox**: "this must still be sent". When there is a connection, the outbox is worked off, in order, with an id for each entry, so that nothing arrives twice ([[#rn-data|the id from lesson 26.14]]).

And if two people changed the same thing? You need a rule: the last one wins, or the server decides, or you ask. If this gets complicated, there are ready-made systems: **PowerSync**, **ElectricSQL**, **WatermelonDB**, **Legend-State**.

**How safe is it?** Other apps cannot read your files. But with a computer and an unlocked phone, some can. So secrets go into the safe. And: on an iPhone, the keychain **survives** deleting the app. After a new installation, the old token may still be there.` },
    { heading: 'Worked example', html: fm`
The list of the van, with a **real SQLite database** in the phone below. Tick some deliveries, press "✕ Close and reopen", and they are still ticked.

- ‹migrate› creates the table at the first start, and adds a column in step 2.
- ‹reload› asks the database again after each change. The database is the truth, the state is only its picture.
- Search uses ‹LIKE ?›. The database does the work, not ‹filter›.` },
    { heading: 'In real tools', html: fm`
- **Look inside:** in the terminal of Expo, press ‹shift + m› and choose the SQLite inspector. You see tables and rows of the running app.
- **Drizzle ORM** writes the SQL for you, with types, and makes the migrations out of your tables: ‹db.select().from(deliveries).where(eq(deliveries.done, false))›.
- **‹expo-sqlite/kv-store›** is a drop-in replacement for AsyncStorage. So one library is enough for both.
- **Files:** ‹new File(Paths.document, 'proof.jpg')›. ‹Paths.document› stays, ‹Paths.cache› may be emptied by the system at any time.
- **Realm** is no longer developed further. In older apps you will still meet it.` },
    { heading: 'Common mistakes', html: fm`
- **A token in AsyncStorage.** It lies there as plain text.
- **Large things in SecureStore.** It is made for short texts, up to about 2 KB.
- **The full path of a file in the database.** On the iPhone, the folder of the app gets another name after an update. Save only the file name.
- **Changing an old migration.** Phones that already did it never do it again.
- **Loading all 10,000 rows and filtering in JavaScript.** Let the database search, with ‹LIMIT 50›.` },
    { heading: 'Best practices', html: fm`
- Write first to the phone, then to the server. The app feels immediate and works in the tunnel.
- One file per subject with all the SQL for it: ‹features/deliveries/db.ts›. No SQL in components.
- Test an update: install the old version, use it, then install the new one over it.
- Offer "delete my data", and mean it. The stores ask for it when there is an account.` }
  ],
  apps: [
    { id: 'vandb', title: 'The deliveries of the van', after: 'Worked example', knobs: ['wipe'],
      brief: 'Tick deliveries, search for a street, close and reopen. This is a real SQLite.',
      code: fl`
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';

type Delivery = { id: number; street: string; bread: string; done: number };

async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(\`
      CREATE TABLE deliveries (id INTEGER PRIMARY KEY, street TEXT NOT NULL, bread TEXT NOT NULL);
      INSERT INTO deliveries (street, bread) VALUES
        ('Harbour Road 3', '2 rye loaves'), ('Mill Lane 18', '10 rolls'), ('Harbour Road 11', '1 carrot cake'), ('Station Square 1', '40 croissants');
    \`);
  }
  if (version < 2) {
    await db.execAsync('ALTER TABLE deliveries ADD COLUMN done INTEGER NOT NULL DEFAULT 0');
  }
  await db.execAsync('PRAGMA user_version = 2');
}

export default function App() {
  return (
    <SQLiteProvider databaseName="van.db" onInit={migrate}>
      <Deliveries />
    </SQLiteProvider>
  );
}

function Deliveries() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Delivery[]>([]);

  async function reload(text: string) {
    setRows(await db.getAllAsync<Delivery>('SELECT * FROM deliveries WHERE street LIKE ? ORDER BY done, street', '%' + text + '%'));
  }
  useEffect(() => { reload(query); }, [query]);

  async function toggle(d: Delivery) {
    await db.runAsync('UPDATE deliveries SET done = ? WHERE id = ?', d.done ? 0 : 1, d.id);
    await reload(query);
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{rows.filter(r => !r.done).length} to deliver</Text>
      <TextInput style={s.input} placeholder="Search street" placeholderTextColor="#8a7763" value={query} onChangeText={setQuery} />
      <FlatList
        data={rows}
        keyExtractor={d => String(d.id)}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!item.done }} style={s.row} onPress={() => toggle(item)}>
            <Text style={s.text}>{item.done ? '✓ ' : ''}{item.street}</Text>
            <Text style={s.soft}>{item.bread}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

${S}`,
      tests: "test('tick, restart, search', async () => { await screen.findByText('4 to deliver'); fireEvent.press(screen.getByRole('checkbox', { name: /Mill Lane/ })); await screen.findByText('3 to deliver'); await phone.restart(); await screen.findByText('3 to deliver'); fireEvent.changeText(screen.getByPlaceholderText('Search street'), 'harb'); await screen.findByText('2 to deliver'); });",
      tryit: ['Change the SELECT to <code>ORDER BY bread</code>.', 'Misspell a column name. Read the message of SQLite.', 'Add a step 3 with a column <code>note</code>, set <code>user_version</code> to 3, and press "✕ Close and reopen". The ticks must still be there.'] }
  ],
  recap: [
    'Settings, safe, database, files: ask how much and how secret.',
    'Values go in with ?, never into the text of the SQL.',
    'Changes that belong together go into a transaction.',
    'user_version and small steps bring old databases up to date.',
    'Offline: write to your own database, and put the rest into an outbox.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-token', title: 'Into the safe',
      instructions: fm`
The app keeps the token as plain text in AsyncStorage, under ‹token›. Move it.

- ‹Sign in› saves the token ‹abc-123› in **SecureStore**, under ‹token›. Nothing of it may be in AsyncStorage.
- At the start, the app reads it. If there is one, it says ‹Welcome back›, if not, ‹Please sign in›.
- People with the old version still have it in AsyncStorage. At the start, move it to SecureStore, and delete the old one. They must not have to sign in again.
- ‹Sign out› deletes it.`,
      starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export default function App() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('token').then(setToken);
  }, []);

  async function signIn() {
    await AsyncStorage.setItem('token', 'abc-123');
    setToken('abc-123');
  }
  async function signOut() {
    setToken(null);
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{token ? 'Welcome back' : 'Please sign in'}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={token ? signOut : signIn}>
        <Text style={s.buttonText}>{token ? 'Sign out' : 'Sign in'}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

${S}`,
      solution: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

async function readToken() {
  const old = await AsyncStorage.getItem('token');
  if (old) {
    await SecureStore.setItemAsync('token', old); // first save it, then delete the old one
    await AsyncStorage.removeItem('token');
    return old;
  }
  return SecureStore.getItemAsync('token');
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    readToken().then(setToken);
  }, []);

  async function signIn() {
    await SecureStore.setItemAsync('token', 'abc-123');
    setToken('abc-123');
  }
  async function signOut() {
    await SecureStore.deleteItemAsync('token');
    setToken(null);
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{token ? 'Welcome back' : 'Please sign in'}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={token ? signOut : signIn}>
        <Text style={s.buttonText}>{token ? 'Sign out' : 'Sign in'}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

${S}`,
      tests: `
const press = async n => { fireEvent.press(await screen.findByRole('button', { name: n })); await wait(80); };
test('the token is in the safe', async () => { await press('Sign in'); expect(phone.secret.token).toBe('abc-123'); expect(phone.saved.token).toBeUndefined(); });
test('still signed in after a restart', async () => { await press('Sign in'); await phone.restart(); expect(await screen.findByText('Welcome back')).toBeOnTheScreen(); });
test('an old token moves', async () => { phone.saved.token = 'old-9'; await phone.restart(); expect(await screen.findByText('Welcome back')).toBeOnTheScreen(); await wait(60); expect(phone.secret.token).toBe('old-9'); expect(phone.saved.token).toBeUndefined(); });
test('Sign out deletes it', async () => { await press('Sign in'); await press('Sign out'); await phone.restart(); await wait(60); expect(screen.getByText('Please sign in')).toBeOnTheScreen(); expect(phone.secret.token).toBeUndefined(); });
`,
      hint: 'First save in the new place, then delete in the old one. If the phone dies in between, the token exists twice, but never not at all.' },
    { kind: 'scenario', type: 'sort', id: 'rx-fourplaces', title: 'Four places', instructions: '<p>Where do you save it?</p>',
      buckets: ['AsyncStorage or MMKV', 'SecureStore', 'SQLite', 'File system'],
      items: [
        { text: 'Dark mode: on', bucket: 'AsyncStorage or MMKV', why: 'One small thing with a name.' },
        { text: 'The token of the sign-in', bucket: 'SecureStore', why: 'Whoever has it is you.' },
        { text: '3,000 orders of the last years, searchable', bucket: 'SQLite', why: 'Many things of the same kind. The database searches in milliseconds.' },
        { text: 'The photo of a delivered parcel', bucket: 'File system', why: 'And its file name goes into the database.' },
        { text: 'The outbox: what must still be sent', bucket: 'SQLite', why: 'In the same transaction as the change itself.' },
        { text: 'The last chosen shop', bucket: 'AsyncStorage or MMKV', why: 'Small, and not secret.' }
      ], hint: 'How much is it, and how secret?' },
    { kind: 'scenario', type: 'choice', id: 'rx-migration', title: 'A mistake in step 2', instructions: '<p>Version 2 of your app is in the stores. Its migration step 2 called a column <code>stret</code> in place of <code>street</code>. 5,000 people have it. What do you do?</p>',
      options: [
        { text: 'Add step 3, which renames the column', why: 'Everybody who has done step 2 does step 3 next. New people do 1, 2 and 3 in a row.' },
        { text: 'Correct step 2', why: 'The 5,000 phones have done step 2 and never do it again. They keep the wrong name.' },
        { text: 'Delete the database at the start', why: 'Then their data is gone too.' },
        { text: 'Ask people to install the app again', why: 'Most will install another one.' }
      ], answer: 0, hint: 'What do the 5,000 phones do when they get your new version?' }
  ],
  quiz: [
    { q: 'Where does the token of a sign-in belong?', options: ['SecureStore', 'AsyncStorage', 'In a file called token.txt'], answer: 0, explain: 'It uses the keychain and the keystore.' },
    { q: 'Why ? in place of joining texts in SQL?', options: ['Values cannot turn into commands, and O\'Brien works', 'It is shorter', 'SQLite cannot read texts'], answer: 0, explain: 'The database gets the values separately.' },
    { q: 'What does a transaction promise?', options: ['All changes or none', 'More memory', 'A connection to the server'], answer: 0, explain: 'Even if the battery dies in the middle.' },
    { q: 'What is an outbox?', options: ['A table with what must still be sent to the server', 'A folder for photos', 'The history of deleted things'], answer: 0, explain: 'The app writes at once to the phone, and sends when there is a signal.' },
    { q: 'You delete an app on the iPhone and install it again. What may still be there?', options: ['What was in SecureStore', 'The SQLite file', 'AsyncStorage'], answer: 0, explain: 'The keychain survives. So check whether an old token still works.' }
  ],
  project: { kind: 'native', id: 'rx-offline', title: 'The van without a signal', knobs: ['net', 'wipe'],
    instructions: fm`
Build the ticking of deliveries so that it also works in a tunnel.

- The table ‹deliveries› is there (see ‹migrate›). Add a second table ‹outbox› with ‹id›, ‹delivery› and ‹key› in a step 2.
- A tap on a delivery marks it as done **and** puts an entry with a new ‹randomUUID()› into the outbox, in one transaction. The row then begins with ‹✓›.
- ‹Send› works off the outbox: each entry goes to ‹/orders› as ‹POST› with ‹{ delivery }› and its ‹key› as ‹Idempotency-Key›. If it worked, the entry is deleted. If not, stop, and keep the rest.
- The line ‹2 to send› shows how many entries there are. With none: ‹All sent›.`,
    starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';
import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';

type Delivery = { id: number; street: string; done: number };

async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) < 1) {
    await db.execAsync(\`
      CREATE TABLE deliveries (id INTEGER PRIMARY KEY, street TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
      INSERT INTO deliveries (street) VALUES ('Harbour Road 3'), ('Mill Lane 18'), ('Station Square 1');
      PRAGMA user_version = 1;
    \`);
  }
}

export default function App() {
  return <SQLiteProvider databaseName="van.db" onInit={migrate}><Van /></SQLiteProvider>;
}

function Van() {
  const db = useSQLiteContext();
  const [rows, setRows] = useState<Delivery[]>([]);

  async function reload() {
    setRows(await db.getAllAsync<Delivery>('SELECT * FROM deliveries ORDER BY id'));
  }
  useEffect(() => { reload(); }, []);

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>All sent</Text>
      {rows.map(d => (
        <Pressable key={d.id} accessibilityRole="button" style={s.row}><Text style={s.text}>{d.street}</Text></Pressable>
      ))}
    </SafeAreaView>
  );
}

${S}`,
    solution: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';
import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';

type Delivery = { id: number; street: string; done: number };
type Entry = { id: number; delivery: number; key: string };

async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;
  if (version < 1) {
    await db.execAsync(\`
      CREATE TABLE deliveries (id INTEGER PRIMARY KEY, street TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
      INSERT INTO deliveries (street) VALUES ('Harbour Road 3'), ('Mill Lane 18'), ('Station Square 1');
      PRAGMA user_version = 1;
    \`);
  }
  if (version < 2) {
    await db.execAsync(\`
      CREATE TABLE outbox (id INTEGER PRIMARY KEY, delivery INTEGER NOT NULL, key TEXT NOT NULL);
      PRAGMA user_version = 2;
    \`);
  }
}

export default function App() {
  return <SQLiteProvider databaseName="van.db" onInit={migrate}><Van /></SQLiteProvider>;
}

function Van() {
  const db = useSQLiteContext();
  const [rows, setRows] = useState<Delivery[]>([]);
  const [waiting, setWaiting] = useState(0);

  async function reload() {
    setRows(await db.getAllAsync<Delivery>('SELECT * FROM deliveries ORDER BY id'));
    setWaiting((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM outbox'))?.n ?? 0);
  }
  useEffect(() => { reload(); }, []);

  async function finish(d: Delivery) {
    if (d.done) return;
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE deliveries SET done = 1 WHERE id = ?', d.id);
      await db.runAsync('INSERT INTO outbox (delivery, key) VALUES (?, ?)', d.id, randomUUID());
    });
    await reload();
  }

  async function send() {
    try {
      for (const entry of await db.getAllAsync<Entry>('SELECT * FROM outbox ORDER BY id')) {
        const answer = await fetch('https://api.littleoven.example/orders', {
          method: 'POST',
          headers: { 'Idempotency-Key': entry.key },
          body: JSON.stringify({ delivery: entry.delivery }),
        });
        if (!answer.ok) break;
        await db.runAsync('DELETE FROM outbox WHERE id = ?', entry.id);
      }
    } catch {
      // no connection: the rest stays in the outbox
    }
    await reload();
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{waiting ? waiting + ' to send' : 'All sent'}</Text>
      {rows.map(d => (
        <Pressable key={d.id} accessibilityRole="button" style={s.row} onPress={() => finish(d)}>
          <Text style={s.text}>{d.done ? '✓ ' : ''}{d.street}</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" style={s.button} onPress={send}><Text style={s.buttonText}>Send</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
    tests: `
const press = async n => { fireEvent.press(await screen.findByRole('button', { name: n })); await wait(150); };
test('a tick goes into the outbox', async () => { await screen.findByText('All sent'); await press('Mill Lane 18'); expect(screen.getByText('✓ Mill Lane 18')).toBeOnTheScreen(); expect(screen.getByText('1 to send')).toBeOnTheScreen(); expect(phone.server.orders).toHaveLength(0); });
test('it survives a restart', async () => { await press('Mill Lane 18'); await press('Harbour Road 3'); await phone.restart(); expect(await screen.findByText('2 to send')).toBeOnTheScreen(); expect(screen.getByText('✓ Harbour Road 3')).toBeOnTheScreen(); });
test('sending', async () => { await press('Mill Lane 18'); await press('Station Square 1'); await press('Send'); expect(await screen.findByText('All sent')).toBeOnTheScreen(); expect(phone.server.orders.map(o => o.delivery)).toEqual([2, 3]); });
test('without a signal, nothing is lost', async () => { await phone.set('net', 'off'); await press('Mill Lane 18'); await press('Send'); await wait(300); expect(screen.getByText('1 to send')).toBeOnTheScreen(); await phone.set('net', 'good'); await press('Send'); expect(await screen.findByText('All sent')).toBeOnTheScreen(); });
test('a lost answer does not make two of it', async () => { await press('Mill Lane 18'); phone.server.lose = 1; await press('Send'); expect(await screen.findByText('1 to send')).toBeOnTheScreen(); await press('Send'); expect(await screen.findByText('All sent')).toBeOnTheScreen(); expect(phone.server.orders).toHaveLength(1); });
`,
    hint: 'withTransactionAsync for the tick and the outbox entry. When sending: a loop over the entries, delete each one only after answer.ok, and let catch keep the rest.' }
});
}
