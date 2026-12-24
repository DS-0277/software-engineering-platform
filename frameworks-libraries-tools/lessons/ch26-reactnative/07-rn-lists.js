{
const MENU = fl`
const menu = [
  { id: 1, name: 'Croissant', price: 2.4, photo: 'https://img.littleoven.example/croissant.jpg' },
  { id: 2, name: 'Rye loaf', price: 4.8, photo: 'https://img.littleoven.example/rye.jpg' },
  { id: 3, name: 'Baguette', price: 1.9, photo: 'https://img.littleoven.example/baguette.jpg' },
  { id: 4, name: 'Cinnamon bun', price: 2.9, photo: 'https://img.littleoven.example/bun.jpg' },
  { id: 5, name: 'Carrot cake', price: 3.6, photo: 'https://img.littleoven.example/cake.jpg' },
  { id: 6, name: 'Pretzel', price: 1.7, photo: 'https://img.littleoven.example/pretzel.jpg' },
];
`;
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  list: { padding: 16 },
  search: { margin: 16, marginBottom: 0, padding: 12, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, marginBottom: 8, borderRadius: 14, backgroundColor: '#fbf4e8' },
  photo: { width: 64, height: 48, borderRadius: 8 },
  name: { flex: 1, fontSize: 17, color: '#3a2a1c' },
  price: { fontSize: 16, color: '#5c4a38' },
  title: { fontSize: 18, fontWeight: '700', paddingVertical: 8, color: '#3a2a1c', backgroundColor: '#efe4d2' },
  empty: { padding: 40, textAlign: 'center', fontSize: 16, color: '#5c4a38' },
});
`;
window.LESSONS.push({
  id: 'rn-lists',
  title: 'Lists and images',
  summary: 'Why a long list needs FlatList and not map, what a key really does, groups with SectionList, the faster FlashList, search, "pull to refresh", loading more at the end, and pictures that appear quickly with Expo Image.',
  sections: [
    { heading: 'The problem', html: fm`
The menu has 6 breads. ‹menu.map(…)› in a ‹ScrollView› works well. Then the bakery opens its archive: 900 orders, each one with a photo. The page now takes four seconds to open, the phone gets warm, and on old phones the app closes.

The reason is simple: ‹map› builds **all 900 rows**, although eight of them fit on the screen. Lists on a phone work differently.` },
    { heading: 'How it works', html: fm`
**FlatList** builds only the rows that are visible, and a few more above and below:

~~~
<FlatList
  data={menu}
  keyExtractor={bread => String(bread.id)}
  renderItem={({ item }) => <BreadRow bread={item} />}
/>
~~~

It gets data and a function that draws one row. It decides itself when to call it. What else it can do:

<table><tr><th>Prop</th><th>What it does</th></tr><tr><td>‹ListHeaderComponent›, ‹ListFooterComponent›</td><td>Something above and below that scrolls with the list</td></tr><tr><td>‹ListEmptyComponent›</td><td>What people see when there is nothing: "No bread found"</td></tr><tr><td>‹onRefresh›, ‹refreshing›</td><td>Pull down to load again</td></tr><tr><td>‹onEndReached›</td><td>Near the end: load the next page</td></tr><tr><td>‹horizontal›, ‹numColumns={2}›</td><td>Sideways, or as a grid</td></tr></table>

**SectionList** is for groups with headings: ‹sections={[{ title: 'Bread', data: […] }]}› and ‹renderSectionHeader›.

**FlashList** by Shopify has the same props and is faster in long lists. It does not throw rows away, but fills old ones with new content. For an app with many lists, use it everywhere: change the name of the import, and you are done.

**The key** says who is who. If the rows are sorted or one is removed, React finds the right row by its key, with everything it remembers: a switched-on heart, an opened text. With the index as a key, the heart stays at position 3, and another bread now has it.

**Pictures:** ‹Image› from ‹expo-image› keeps each picture on the phone after the first load, shows a blurred preview with ‹placeholder={{ blurhash }}›, and fades the real one in with ‹transition={200}›.` },
    { heading: 'Under the hood', html: fm`
**What is built when?** FlatList keeps a **window** of about ten screens in each direction. It fills it in the background, in small portions, so that your taps still get through. If you scroll faster than the rows can be built, you see empty space for a moment.

**FlashList recycles.** Imagine a shelf with twelve boxes. When a box leaves at the top, it is taken to the bottom, and gets new bread. No box is made, none is thrown away. That is why it is quick. And it has a consequence: a row that remembers something with ‹useState› takes this memory along to the next bread. So keep such things in the data, or use ‹useRecyclingState› from FlashList. You can watch this in the 3D scene.

**Rows that do not have to be drawn again.** If the basket changes, the list gets new props. Are all visible rows drawn again? Not if a row gets the same props as before. The **React Compiler** takes care of that in new Expo projects. In older code you will see ‹React.memo› and ‹useCallback› for the same purpose.

**Pictures take the most memory.** A photo of 4,000 by 3,000 pixels takes 48 MB when it is unpacked, however small you show it. So the server should send small versions. Expo Image helps by making the picture smaller while loading it.` },
    { heading: 'Worked example', html: fm`
A menu with search and refresh. It runs below.

- The search does not change ‹menu›. It calculates a new list ‹found› from the text: one truth, and one view of it.
- ‹ListEmptyComponent› says what to do, not only that there is nothing.
- ‹keyboardShouldPersistTaps="handled"›: without it, the first tap on a row only closes the keyboard, and people have to tap twice.
- Pull to refresh: on a real phone you pull with a finger. Here, a strip at the top stands for it.` },
    { heading: 'In real tools', html: fm`
- **The Performance page** of React Native DevTools shows how long a row takes to draw. Your goal is under 8 ms.
- **‹npx expo install @shopify/flash-list›** adds FlashList. Version 2 does not need a guess of the row height any more.
- **LegendList** is another quick list, written only in JavaScript.
- **‹useInfiniteQuery›** from TanStack Query fits ‹onEndReached› ([[#rn-data|lesson 26.14]]).
- **[blurha.sh](https://blurha.sh)** makes the short text for a preview, for example ‹LKO2?U%2Tw=w›. The server stores it with the picture.` },
    { heading: 'Common mistakes', html: fm`
- **A ‹FlatList› inside a ‹ScrollView›.** The outer one gives endless height, so all rows are built. The console warns: "VirtualizedLists should never be nested". Put what is above the list into ‹ListHeaderComponent›.
- **‹key={index}›** in a list that changes.
- **‹key={Math.random()}›.** Every row is new at every drawing. Everything flickers.
- **A header component defined in the component:** ‹ListHeaderComponent={() => <TextInput …/>}›. It is a new component each time, and the field loses its cursor after every letter. Give it an element instead: ‹ListHeaderComponent={<Search …/>}›.
- **‹onEndReached› without a check.** It can fire several times. Ask whether you are already loading.` },
    { heading: 'Best practices', html: fm`
- More than twenty rows, or an unknown number: FlatList or FlashList.
- The server gives each row an id. Use it as the key.
- Design the empty list and the loading list too.
- Test with 2,000 rows, on the cheapest phone you have.` }
  ],
  apps: [
    { id: 'menulist', title: 'Search, refresh, pictures', after: 'Worked example', knobs: ['os'], keyboard: true,
      brief: 'Type <code>ca</code>, then <code>pizza</code>. Click the strip at the top to refresh.',
      code: fl`
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

${MENU}
export default function App() {
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const found = menu.filter(b => b.name.toLowerCase().includes(query.trim().toLowerCase()));

  async function refresh() {
    setRefreshing(true);
    await new Promise(done => setTimeout(done, 1200)); // here you would ask the server
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={s.screen}>
      <TextInput style={s.search} value={query} onChangeText={setQuery} placeholder="Search bread" placeholderTextColor="#8a7763" />
      <FlatList
        data={found}
        keyExtractor={b => String(b.id)}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={refresh}
        ListEmptyComponent={<Text style={s.empty}>No bread with "{query}". Try "bun" or "rye".</Text>}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Image source={item.photo} style={s.photo} contentFit="cover" transition={200} />
            <Text style={s.name}>{item.name}</Text>
            <Text style={s.price}>£{item.price.toFixed(2)}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

${S}`,
      tests: "test('search', async () => { fireEvent.changeText(screen.getByPlaceholderText('Search bread'), 'ca'); expect(screen.getByText('Carrot cake')).toBeOnTheScreen(); expect(screen.queryByText('Pretzel')).toBeNull(); fireEvent.changeText(screen.getByPlaceholderText('Search bread'), 'pizza'); expect(screen.getByText(/No bread/)).toBeOnTheScreen(); });",
      tryit: ['Give the <code>FlatList</code> <code>numColumns={2}</code>, and the row <code>flexDirection: \'column\'</code> and <code>flex: 1</code>.', 'Change one address to <code>…/missing.jpg</code>. What do people see now? Add <code>backgroundColor</code> to <code>photo</code>.', 'Add <code>horizontal</code>, and give each row a width of 220.'] },
    { id: 'howmany', title: 'How many rows exist?', after: 'Under the hood',
      brief: 'The same 500 orders, once with <code>map</code> and once with <code>FlatList</code>. The counter shows how many rows were really built.',
      code: fl`
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const orders = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, text: 'Order ' + (i + 1) }));

export default function App() {
  const [lazy, setLazy] = useState(false);
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setLazy(!lazy)}>
        <Text style={s.buttonText}>Now: {lazy ? 'FlatList' : 'ScrollView with map'}</Text>
      </Pressable>
      <Counted key={String(lazy)} lazy={lazy} />
    </View>
  );
}

function Counted({ lazy }: { lazy: boolean }) {
  const built = useRef(new Set<number>());
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setCount(built.current.size), 300);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <Text style={s.count}>{count} of 500 rows built</Text>
      {lazy ? (
        <FlatList data={orders} keyExtractor={o => String(o.id)} renderItem={({ item }) => <Row {...item} built={built.current} />} />
      ) : (
        <ScrollView>{orders.map(o => <Row key={o.id} {...o} built={built.current} />)}</ScrollView>
      )}
    </>
  );
}

function Row({ id, text, built }: { id: number; text: string; built: Set<number> }) {
  useEffect(() => { built.add(id); }, [built, id]);
  return <Text style={s.row}>{text}</Text>;
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 64, backgroundColor: '#efe4d2' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#3f5b4b' },
  buttonText: { color: '#fbf4e6', fontSize: 16 },
  count: { fontSize: 20, fontWeight: '700', paddingVertical: 14, color: '#3a2a1c' },
  row: { padding: 14, marginBottom: 6, borderRadius: 10, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
});
`,
      tests: "test('map builds all, FlatList few', async () => { await wait(500); expect(screen.getByText('500 of 500 rows built')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button')); await wait(900); const n = +screen.getByText(/rows built/).textContent.split(' ')[0]; expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(250); });",
      tryit: ['Scroll in the FlatList, and watch the number grow.', 'Add <code>initialNumToRender={3}</code> to the FlatList.'] }
  ],
  recap: [
    'FlatList builds only the rows near the screen; map builds all.',
    'The key says who is who. Use the id from the server, never the index.',
    'FlashList fills old rows with new content and is faster.',
    'Search calculates a new list from the text. The data stays as it is.',
    'Design the empty list, and keep pictures small.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-search', title: 'From map to FlatList, with a search',
      instructions: fm`
The page shows all 300 orders with ‹map›. Change it:

- Use a ‹FlatList›, so that at the start fewer than 100 rows exist.
- A field with the placeholder ‹Search name› filters by name. Capital letters and spaces at the edges do not matter.
- When nothing is found, it says ‹No orders›.`,
      starter: fl`
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const names = ['Ada', 'Ben', 'Chloe', 'Dev', 'Emma', 'Femi'];
const orders = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, name: names[i % 6] }));

export default function App() {
  return (
    <View style={s.screen}>
      <ScrollView>
        {orders.map(o => (
          <View key={o.id} testID="order" style={s.row}>
            <Text>{o.name}</Text>
            <Text>No. {o.id}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 64, gap: 12, backgroundColor: '#efe4d2' },
  search: { padding: 12, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, marginBottom: 6, borderRadius: 10, backgroundColor: '#fbf4e8' },
});
`,
      solution: fl`
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

const names = ['Ada', 'Ben', 'Chloe', 'Dev', 'Emma', 'Femi'];
const orders = Array.from({ length: 300 }, (_, i) => ({ id: i + 1, name: names[i % 6] }));

export default function App() {
  const [query, setQuery] = useState('');
  const word = query.trim().toLowerCase();
  const found = orders.filter(o => o.name.toLowerCase().includes(word));

  return (
    <View style={s.screen}>
      <TextInput style={s.search} placeholder="Search name" value={query} onChangeText={setQuery} />
      <FlatList
        data={found}
        keyExtractor={o => String(o.id)}
        ListEmptyComponent={<Text>No orders</Text>}
        renderItem={({ item }) => (
          <View testID="order" style={s.row}>
            <Text>{item.name}</Text>
            <Text>No. {item.id}</Text>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 64, gap: 12, backgroundColor: '#efe4d2' },
  search: { padding: 12, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, marginBottom: 6, borderRadius: 10, backgroundColor: '#fbf4e8' },
});
`,
      tests: `
const type = t => fireEvent.changeText(screen.getByPlaceholderText('Search name'), t);
test('not all 300 rows are built', async () => { const n = screen.getAllByTestId('order').length; expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(100); });
test('searching for " EMMA "', async () => { type(' EMMA '); await wait(60); expect(screen.getByText('No. 5')).toBeOnTheScreen(); expect(screen.queryByText('No. 1')).toBeNull(); expect(screen.queryByText('Ada')).toBeNull(); });
test('nothing found', async () => { type('Zoe'); await wait(60); expect(screen.getByText('No orders')).toBeOnTheScreen(); });
test('an empty search shows all again', async () => { type('Ben'); type(''); await wait(60); expect(screen.getByText('No. 1')).toBeOnTheScreen(); });
`,
      hint: 'const found = orders.filter(…) is calculated at each drawing. No useEffect and no second state are needed.' },
    { id: 'rx-sections', title: 'Data for a SectionList',
      instructions: '<p>A <code>SectionList</code> wants groups. Write <code>toSections(orders)</code>. It gets orders <code>{ id, day, total }</code> and returns <code>[{ title, data, sum }]</code>:</p><ul><li>one group per <code>day</code>, in the order in which the days first appear,</li><li><code>data</code> are the orders of this day, in their old order,</li><li><code>sum</code> is their total, rounded to 2 decimals.</li></ul>',
      starter: `function toSections(orders) {
  return [{ title: 'All', data: orders, sum: 0 }];
}`,
      solution: `function toSections(orders) {
  const groups = new Map();
  for (const o of orders) {
    if (!groups.has(o.day)) groups.set(o.day, []);
    groups.get(o.day).push(o);
  }
  return [...groups].map(([title, data]) => ({
    title, data,
    sum: Math.round(data.reduce((a, o) => a + o.total, 0) * 100) / 100
  }));
}`,
      tests: `
        const a = { id: 1, day: 'Today', total: 0.1 }, b = { id: 2, day: 'Monday', total: 5 }, c = { id: 3, day: 'Today', total: 0.2 };
        test('two days', () => assertEqual(toSections([a, b, c]).map(s => s.title), ['Today', 'Monday']));
        test('the orders of a day', () => assertEqual(toSections([a, b, c])[0].data, [a, c]));
        test('the sum is rounded', () => assertEqual(toSections([a, b, c])[0].sum, 0.3));
        test('nothing', () => assertEqual(toSections([]), []));
      `,
      hint: 'A Map remembers the order in which its keys were added.' },
    { kind: 'scenario', type: 'choice', id: 'rx-heart', title: 'The heart jumps to another bread',
      instructions: '<p>In a list, people can mark breads with a heart. When the first bread is sold out and removed, the heart of the second one suddenly stands at the third. What is the reason?</p>',
      options: [
        { text: 'The key is the index, so React keeps the memory by position', why: 'Use the id of the bread, and the heart moves along with it.' },
        { text: 'FlatList is too slow', why: 'Then the heart would come late, but to the right bread.' },
        { text: 'useState does not work in lists', why: 'It does, if the key is right.' },
        { text: 'The server sends the wrong order', why: 'The names are right. Only the heart is not.' }
      ], answer: 0, hint: 'How does React know which row is which?' }
  ],
  quiz: [
    { q: 'What does FlatList do better than map in a ScrollView?', options: ['It builds only the rows near the screen', 'It draws text more sharply', 'It loads data from the server'], answer: 0, explain: 'With 900 rows, that is the difference between 4 seconds and none.' },
    { q: 'What makes FlashList fast?', options: ['It fills rows that left the screen with new content', 'It draws only every second row', 'It needs no key'], answer: 0, explain: 'And that is why a row should not remember things by itself.' },
    { q: 'Where do you put a title that should scroll with a FlatList?', options: ['Into ListHeaderComponent', 'Into a ScrollView around it', 'Into the first row of the data'], answer: 0, explain: 'A ScrollView around it would build all rows.' },
    { q: 'Which key is right?', options: ['The id from the server', 'The index', 'A random number'], answer: 0, explain: 'It stays with the bread, wherever the row goes.' },
    { q: 'A list with photos uses too much memory. What helps most?', options: ['Smaller pictures from the server', 'Rounded corners', 'More rows on each screen'], answer: 0, explain: '4,000 by 3,000 pixels take 48 MB, however small you show them.' }
  ],
  project: { kind: 'native', id: 'rx-shoplist', title: 'The menu in groups',
    instructions: fm`
Build the menu of the bakery with a ‹SectionList›.

- Groups ‹Bread› and ‹Sweet› with headings (role ‹header›).
- A tap on a bread puts one into the basket. The row then shows ‹× 1›, ‹× 2› and so on. Rows without any show nothing.
- Above the list, and scrolling with it, stands ‹Good morning!›.
- Below the list, always visible, stands ‹3 in the basket› with the right number.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const sections = [
  { title: 'Bread', data: [{ id: 1, name: 'Rye loaf' }, { id: 2, name: 'Baguette' }, { id: 3, name: 'Pretzel' }] },
  { title: 'Sweet', data: [{ id: 4, name: 'Croissant' }, { id: 5, name: 'Carrot cake' }] },
];

export default function App() {
  return (
    <SafeAreaView style={s.screen}>
      <Text>The menu goes here.</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: '#efe4d2' },
  hello: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  title: { fontSize: 18, fontWeight: '700', paddingVertical: 10, color: '#a8481c', backgroundColor: '#efe4d2' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, marginBottom: 8, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 16, color: '#3a2a1c' },
  bar: { padding: 16, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 16, fontWeight: '600', color: '#fbf4e6' },
});
`,
    solution: fl`
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const sections = [
  { title: 'Bread', data: [{ id: 1, name: 'Rye loaf' }, { id: 2, name: 'Baguette' }, { id: 3, name: 'Pretzel' }] },
  { title: 'Sweet', data: [{ id: 4, name: 'Croissant' }, { id: 5, name: 'Carrot cake' }] },
];

export default function App() {
  const [basket, setBasket] = useState<Record<number, number>>({});
  const total = Object.values(basket).reduce((a, n) => a + n, 0);

  return (
    <SafeAreaView style={s.screen}>
      <SectionList
        style={{ flex: 1 }}
        sections={sections}
        extraData={basket}
        keyExtractor={b => String(b.id)}
        ListHeaderComponent={<Text style={s.hello}>Good morning!</Text>}
        renderSectionHeader={({ section }) => <Text accessibilityRole="header" style={s.title}>{section.title}</Text>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" style={s.row} onPress={() => setBasket({ ...basket, [item.id]: (basket[item.id] ?? 0) + 1 })}>
            <Text style={s.text}>{item.name}</Text>
            {basket[item.id] > 0 && <Text style={s.text}>× {basket[item.id]}</Text>}
          </Pressable>
        )}
      />
      <View style={s.bar}><Text style={s.barText}>{total} in the basket</Text></View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: '#efe4d2' },
  hello: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  title: { fontSize: 18, fontWeight: '700', paddingVertical: 10, color: '#a8481c', backgroundColor: '#efe4d2' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, marginBottom: 8, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 16, color: '#3a2a1c' },
  bar: { padding: 16, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 16, fontWeight: '600', color: '#fbf4e6' },
});
`,
    tests: `
const tap = n => fireEvent.press(screen.getByText(n));
test('groups with headings', async () => { expect(screen.getByRole('header', { name: 'Bread' })).toBeOnTheScreen(); expect(screen.getByRole('header', { name: 'Sweet' })).toBeOnTheScreen(); });
test('all five breads and the greeting', async () => { ['Good morning!', 'Rye loaf', 'Baguette', 'Pretzel', 'Croissant', 'Carrot cake'].forEach(t => expect(screen.getByText(t)).toBeOnTheScreen()); });
test('an empty basket', async () => { expect(screen.getByText('0 in the basket')).toBeOnTheScreen(); expect(screen.queryByText(/×/)).toBeNull(); });
test('counting per bread and in total', async () => {
  tap('Pretzel'); await wait(30); tap('Pretzel'); await wait(30); tap('Croissant'); await wait(30);
  expect(screen.getByText('× 2')).toBeOnTheScreen(); expect(screen.getByText('× 1')).toBeOnTheScreen(); expect(screen.getByText('3 in the basket')).toBeOnTheScreen();
});
`,
    hint: 'Remember the basket as an object from id to number. extraData={basket} tells the list that rows have to be drawn again although sections has not changed.' }
});
}
