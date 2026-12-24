{
window.LESSONS.push({
  id: 'rn-performance',
  title: 'Speed, size and memory',
  summary: 'Measure first, then repair: components that are drawn too often, lists that are too long, a start that takes four seconds, and an app of 90 megabytes.',
  sections: [
    { heading: 'The problem', html: fm`
"The app is slow." You put ‹memo› around everything, three days long. It is still slow, because the real reason was a photo of 6 megabytes in a circle of 40 points.

Speed is detective work. "Slow" can mean five different things: it starts slowly, it scrolls in jerks, a tap gets no answer, a page is empty for long, or it closes by itself because the memory is full. Each has its own tool and its own repair.` },
    { heading: 'How it works', html: fm`
Always in this order: **measure, find the largest part, repair, measure again.** And always in the finished app, not in development:

~~~
npx expo run:ios --configuration Release
npx expo run:android --variant release
~~~

<table><tr><th>What people say</th><th>Look here</th><th>Often the reason</th></tr><tr><td>"It starts slowly"</td><td>Time until the first tap works</td><td>Too much at the start, waiting for a server</td></tr><tr><td>"It scrolls in jerks"</td><td>Performance monitor: UI and JS</td><td>‹ScrollView› with 500 rows, large pictures</td></tr><tr><td>"The tap does nothing"</td><td>Profiler, JS thread</td><td>A long calculation, too much is drawn again</td></tr><tr><td>"It is empty for long"</td><td>Network page</td><td>Three requests one after another, no saved data</td></tr><tr><td>"It closes by itself"</td><td>Memory in Xcode or Android Studio</td><td>Large pictures, a timer that is never stopped</td></tr></table>

**Numbers to aim for:** ready for the first tap in under 3 seconds, on a phone of middle price. 60 pictures per second while scrolling. An answer to each tap within 0.1 seconds.` },
    { heading: 'Under the hood', html: fm`
**Drawing again.** When a component is called again, all its children are called too. The **React Compiler** saves you most of this: it notices which parts have the same props. It cannot help if a prop is really new each time, or if one state stands too high up in the tree. A search field in ‹App› draws the whole app with each letter. The same field in its own component draws only itself.

**Lists.** ‹ScrollView› with ‹map› builds **all** rows at once, also the 480 that nobody sees. ‹FlatList› and ‹FlashList› build only those near the screen ([[#rn-lists|lesson 26.7]]). In a row: no large calculations, a fixed picture size, and pictures as small as they are shown.

**Pictures.** In memory, a photo is not as large as its file. It needs width × height × 4 bytes. A photo of 4000 × 3000 points needs 48 megabytes, even if it is shown the size of a stamp. Ask your server for the right size, and use ‹expo-image›, which keeps finished pictures.

**The start** has four parts, one after another:

1. The system starts the process and shows the splash screen.
2. Hermes loads your JavaScript. More code, more time.
3. Your first components are drawn.
4. Data arrives, and the page is really useful.

You can shorten all four: fewer libraries, no work at the top of files (it runs at each start), and show the **saved** menu at once while the new one is loading.

**The size.** ‹npx expo export› followed by ‹npx expo-atlas› draws a map of your JavaScript: large boxes are large libraries. The usual suspects are a date library with all languages, a package of 3,000 icons, and Skia for one single circle.

**Memory that never comes back.** A listener or a timer without cleaning up holds its component forever. After 50 visits to a page, there are 50 of them.` },
    { heading: 'Worked example', html: fm`
**Who is drawn again?** Each box counts how often it was called. Type into the field: all boxes count up, although only the text has changed. Switch to "Field in its own component" and type again.

This page works **without** the React Compiler, so you see it more clearly than in a new project. The repair (keep state low) is good in both cases.

**Typing must not wait.** The second app searches 4,000 breads. The first way calculates with each letter, and the letters come late. ‹useDeferredValue› lets React draw the field first and the long list afterwards, when there is time.` },
    { heading: 'In real tools', html: fm`
- **React Native DevTools** (press j): "Profiler" shows each component with time and reason. "Performance" shows threads, network and your own marks side by side.
- **Instruments** in Xcode and **Perfetto** or the profiler in Android Studio see the native side: pictures, memory, start.
- **Expo Observe** (‹expo-observe›) collects start times from the phones of real people. ‹useObserve().markInteractive()› says "from now on, a tap works". Sentry can do something similar.
- **Android:** R8 removes unused native code, and is switched on by default since SDK 58. The store gives each phone only its part: a download is much smaller than the file that you upload.
- ‹npx expo-doctor› finds packages that are there twice or do not fit.` },
    { heading: 'Common mistakes', html: fm`
- **Measuring in development** or in a simulator. Both lie, in different directions.
- **Repairing before measuring.** You make fast what was never slow.
- **‹console.log›** in a list. It costs time even in the finished app.
- **Loading everything at the start.** The settings page is not needed before somebody opens it.
- **One huge store and components that read all of it.** Each change draws all of them. Read only what you need: ‹useBasket(s => s.count)›.` },
    { heading: 'Best practices', html: fm`
- Own an old Android phone. If it is good there, it is good everywhere.
- Write the numbers down, for example start 2.1 s and size 24 MB, and compare them at each release.
- Large tasks belong on the server.
- Fast **feels** also different from fast: an answer to the finger at once, and the right space for what is still coming.` }
  ],
  apps: [
    { id: 'redraw', title: 'Who is drawn again?', after: 'Worked example',
      brief: 'Type a few letters into the field and watch the numbers. Then press the button and type again.',
      code: fl`
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

function useCalls() {
  const calls = useRef(0);
  calls.current += 1; // only for this experiment
  return calls.current;
}

export default function App() {
  const [good, setGood] = useState(false);
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setGood(!good)}>
        <Text style={s.label}>{good ? 'Field in its own component' : 'State at the top'}</Text>
      </Pressable>
      {good ? <GoodPage /> : <SlowPage />}
    </View>
  );
}

function SlowPage() {
  const [text, setText] = useState(''); // everything below is called with each letter
  return (
    <>
      <TextInput accessibilityLabel="Search" placeholder="Type here" placeholderTextColor="#7a6a58" style={s.input} value={text} onChangeText={setText} />
      <Boxes />
    </>
  );
}

function GoodPage() {
  return (
    <>
      <SearchField />
      <Boxes />
    </>
  );
}

function SearchField() {
  const [text, setText] = useState(''); // only this component is called again
  return <TextInput accessibilityLabel="Search" placeholder="Type here" placeholderTextColor="#7a6a58" style={s.input} value={text} onChangeText={setText} />;
}

function Boxes() {
  return (
    <View style={s.boxes}>
      {['Croissant', 'Rye loaf', 'Baguette', 'Pretzel', 'Bagel', 'Bun'].map(name => <Box key={name} name={name} />)}
    </View>
  );
}

function Box({ name }: { name: string }) {
  const calls = useCalls();
  return (
    <View style={[s.box, { backgroundColor: calls > 1 ? '#eeb98f' : '#fbf4e8' }]}>
      <Text style={s.name}>{name}</Text>
      <Text testID="calls" style={s.calls}>{calls}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, gap: 14, padding: 20, paddingTop: 70, backgroundColor: '#efe4d2' },
  input: { padding: 14, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#3f5b4b' },
  label: { fontSize: 16, color: '#fbf4e6' },
  boxes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  box: { width: '48%', padding: 14, borderRadius: 14 },
  name: { fontSize: 15, color: '#3a2a1c' },
  calls: { fontSize: 28, fontWeight: '700', color: '#3a2a1c' },
});
`,
      tests: "test('state low', async () => { const type = async () => { for (const t of ['a', 'ab', 'abc']) { fireEvent.changeText(screen.getByLabelText('Search'), t); await wait(20); } }; const calls = () => +screen.getAllByTestId('calls')[0].textContent; await type(); expect(calls()).toBe(4); fireEvent.press(screen.getByRole('button')); await wait(20); await type(); expect(calls()).toBe(1); });",
      tryit: ['Wrap <code>Box</code> into <code>memo()</code> from <code>react</code> instead. What changes on the slow page? This is what the compiler does for you.'] },
    { id: 'deferred', title: 'Typing must not wait', after: 'Worked example',
      brief: 'Type "loaf" quickly. Then switch over and type it again.',
      code: fl`
import { memo, useDeferredValue, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const KINDS = ['Rye loaf', 'Croissant', 'Walnut loaf', 'Baguette', 'Pretzel'];
const BREADS = Array.from({ length: 4000 }, (_, i) => KINDS[i % 5] + ' ' + (i + 1));

export default function App() {
  const [text, setText] = useState('');
  const [wait, setWait] = useState(false);
  const later = useDeferredValue(text); // the same text, but it may come later

  return (
    <View style={s.screen}>
      <TextInput accessibilityLabel="Search" placeholder="Search 4,000 breads" placeholderTextColor="#7a6a58" style={s.input} value={text} onChangeText={setText} />
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: wait }} style={s.button} onPress={() => setWait(!wait)}>
        <Text style={s.label}>{wait ? 'List may come later' : 'List at once'}</Text>
      </Pressable>
      <Results text={wait ? later : text} />
    </View>
  );
}

const Results = memo(function Results({ text }: { text: string }) {
  const end = performance.now() + 120; // pretend that the search is difficult
  const found = BREADS.filter(b => b.toLowerCase().includes(text.toLowerCase()));
  while (performance.now() < end) Math.sqrt(2);
  return (
    <>
      <Text style={s.name}>{found.length} found</Text>
      <FlatList data={found} keyExtractor={b => b} renderItem={({ item }) => <Text style={s.row}>{item}</Text>} />
    </>
  );
});

const s = StyleSheet.create({
  screen: { flex: 1, gap: 12, padding: 20, paddingTop: 70, backgroundColor: '#efe4d2' },
  input: { padding: 14, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  button: { padding: 12, borderRadius: 12, alignItems: 'center', backgroundColor: '#3f5b4b' },
  label: { fontSize: 16, color: '#fbf4e6' },
  name: { fontSize: 16, fontWeight: '600', color: '#3a2a1c' },
  row: { paddingVertical: 11, fontSize: 16, color: '#3a2a1c', borderBottomWidth: 1, borderColor: '#d3c1a2' },
});
`,
      tests: "test('search', async () => { expect(screen.getByText('4000 found')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('switch')); await wait(200); fireEvent.changeText(screen.getByLabelText('Search'), 'walnut'); await waitFor(() => expect(screen.getByText('800 found')).toBeOnTheScreen(), { timeout: 3000 }); });",
      tryit: ['The list is made with <code>FlatList</code>. Replace it by <code>ScrollView</code> and <code>map</code>, and feel the difference.', 'Take <code>memo</code> away. Why does the trick not work any more?'] }
  ],
  recap: [
    'Measure in the release build, repair the largest part, measure again.',
    'Keep state as low as possible. The compiler does the rest.',
    'Long lists: FlatList or FlashList. Pictures: as large as they are shown.',
    'Start: less code, no work at the top of files, saved data first.',
    'Clean up timers and listeners, otherwise the memory fills up.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-longlist', title: 'Five hundred orders',
      instructions: fm`
The page with all orders needs two seconds to open. Repair it:

- Only the rows near the screen are built, not all 500. ‹FlatList› from ‹react-native› is enough.
- The day total at the top stays, and it is calculated **once**, not again with each tap on a row.
- A tap still marks the order with ✓.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ORDERS, dayTotal } from './orders';

export default function App() {
  const [done, setDone] = useState<number[]>([]);
  return (
    <View style={s.screen}>
      <Text style={s.title}>Today: £{dayTotal(ORDERS).toFixed(2)}</Text>
      <ScrollView>
        {ORDERS.map(order => (
          <Pressable key={order.id} testID="row" accessibilityRole="button" style={s.row} onPress={() => setDone([...done, order.id])}>
            <Text style={s.text}>{done.includes(order.id) ? '✓ ' : ''}Order {order.id}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingTop: 60, backgroundColor: '#efe4d2' },
  title: { padding: 16, fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { padding: 16, borderBottomWidth: 1, borderColor: '#d3c1a2' },
  text: { fontSize: 16, color: '#3a2a1c' },
});

// === orders.ts ===
export type Order = { id: number; price: number };
export const ORDERS: Order[] = Array.from({ length: 500 }, (_, i) => ({ id: 1000 + i, price: 2 + (i % 7) }));

export const count = { totals: 0 }; // how often was it calculated?

export function dayTotal(orders: Order[]) {
  count.totals += 1;
  return orders.reduce((sum, o) => sum + o.price, 0);
}
`.replace(/^\s*/, '// === App.tsx ===\n'),
      solution: fl`
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ORDERS, dayTotal } from './orders';

export default function App() {
  const [done, setDone] = useState<number[]>([]);
  const total = useMemo(() => dayTotal(ORDERS), []);
  return (
    <View style={s.screen}>
      <Text style={s.title}>Today: £{total.toFixed(2)}</Text>
      <FlatList
        data={ORDERS}
        extraData={done}
        keyExtractor={order => String(order.id)}
        renderItem={({ item }) => (
          <Pressable testID="row" accessibilityRole="button" style={s.row} onPress={() => setDone(done => [...done, item.id])}>
            <Text style={s.text}>{done.includes(item.id) ? '✓ ' : ''}Order {item.id}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingTop: 60, backgroundColor: '#efe4d2' },
  title: { padding: 16, fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { padding: 16, borderBottomWidth: 1, borderColor: '#d3c1a2' },
  text: { fontSize: 16, color: '#3a2a1c' },
});

// === orders.ts ===
export type Order = { id: number; price: number };
export const ORDERS: Order[] = Array.from({ length: 500 }, (_, i) => ({ id: 1000 + i, price: 2 + (i % 7) }));

export const count = { totals: 0 }; // how often was it calculated?

export function dayTotal(orders: Order[]) {
  count.totals += 1;
  return orders.reduce((sum, o) => sum + o.price, 0);
}
`.replace(/^\s*/, '// === App.tsx ===\n'),
      tests: `
test('only some rows are built', async () => { const n = screen.getAllByTestId('row').length; expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(120); });
test('the total is calculated once', async () => { expect(screen.getByText(/Today: £\\d+\\.00/)).toBeOnTheScreen(); for (const id of [1001, 1002, 1003]) { fireEvent.press(screen.getByRole('button', { name: 'Order ' + id })); await wait(20); } expect(load('orders').count.totals).toBe(1); });
test('a tap marks the order', async () => { fireEvent.press(screen.getByRole('button', { name: 'Order 1002' })); await wait(30); expect(screen.getByText('✓ Order 1002')).toBeOnTheScreen(); });
`,
      hint: 'FlatList redraws its rows only when data changes, so tell it with extraData={done}. For the total: useMemo(…, []), or calculate it once outside of the component.' },
    { kind: 'scenario', type: 'order', id: 'rx-detective', title: 'The detective', instructions: '<p>"The app starts slowly." Put your steps into the right order.</p>',
      items: ['Build the release version and put it on a real phone', 'Measure the start, five times, and write the number down', 'Look at the timeline: which part is the longest?', 'Repair only this part', 'Measure again and compare'],
      why: 'Without the first number you do not know if your repair helped.', hint: 'Where do you measure, and what do you compare with?' },
    { kind: 'scenario', type: 'sort', id: 'rx-repair', title: 'Which repair?', instructions: '<p>Match each finding with the repair that helps most.</p>',
      buckets: ['Move the state down', 'Smaller pictures', 'Load it later or from storage', 'Clean up in the effect'],
      items: [
        { text: 'With each letter in the search field, the whole page is drawn', bucket: 'Move the state down', why: 'The field belongs into its own component.' },
        { text: 'The memory grows by 40 MB for each photo', bucket: 'Smaller pictures', why: 'Width × height × 4 bytes, no matter how small it is shown.' },
        { text: 'The app waits 3 seconds for the menu before showing anything', bucket: 'Load it later or from storage', why: 'Show the menu of yesterday, and refresh it.' },
        { text: 'After opening a page ten times, the same message comes ten times', bucket: 'Clean up in the effect', why: 'Ten listeners are still alive.' },
        { text: 'The code for the map is loaded at the start, but only one in twenty people opens it', bucket: 'Load it later or from storage', why: 'React.lazy, or a screen of its own that is loaded when it is opened.' }
      ], hint: 'Too often, too large, too early, or never stopped?' }
  ],
  quiz: [
    { q: 'Where do you measure speed?', options: ['In the release build on a real phone', 'In the simulator with Fast Refresh', 'On the web'], answer: 0, explain: 'Development mode is several times slower, and a Mac several times faster than a phone.' },
    { q: 'A photo has 4000 × 3000 points and 2 MB as a file. How much memory does it need when shown?', options: ['About 48 MB', '2 MB', 'It depends on the size on the screen'], answer: 0, explain: 'Four bytes for each point.' },
    { q: 'The monitor says UI 58, JS 6. What do you look for?', options: ['Long work in your own JavaScript', 'Large shadows', 'A slow network'], answer: 0, explain: 'The UI thread is fine. See lesson 26.12.' },
    { q: 'What does the React Compiler not repair?', options: ['State that stands too high in the tree', 'Functions that are made anew each time', 'Children with the same props'], answer: 0, explain: 'If a value really changes, everything that uses it must be drawn.' },
    { q: 'What makes the start shorter for sure?', options: ['Less JavaScript that is loaded at the start', 'A longer splash screen', 'More useMemo'], answer: 0, explain: 'Everything at the top of each loaded file runs before the first picture.' }
  ],
  project: { kind: 'native', id: 'rx-speedup', title: 'Three brakes',
    instructions: fm`
The menu page of a colleague has three brakes. Find and release all of them. What people see must stay the same.

1. With each letter in the note field, **the whole list** is drawn again.
2. ‹rating(bread)› is a difficult calculation (it is counted in ‹stats.ts›). It runs for all breads each time the heart of one bread is tapped. It should run once for each bread.
3. Each row starts a timer for the clock ("fresh for 1 min") and never stops it. After ‹Hide the list›, no timer may be running.

Do not change ‹stats.ts›.`,
    starter: fl`
// === App.tsx ===
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { rating, startClock, stats, stopClock } from './stats';

const BREADS = ['Croissant', 'Rye loaf', 'Baguette', 'Pretzel'];

export default function App() {
  const [text, setText] = useState('');
  const [liked, setLiked] = useState<string[]>([]);
  const [open, setOpen] = useState(true);
  return (
    <View style={s.screen}>
      <TextInput accessibilityLabel="Note" placeholder="A note for the baker" style={s.input} value={text} onChangeText={setText} />
      {open && BREADS.map(name => <Row key={name} name={name} liked={liked.includes(name)} onLike={() => setLiked([...liked, name])} />)}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setOpen(!open)}>
        <Text style={s.label}>{open ? 'Hide the list' : 'Show the list'}</Text>
      </Pressable>
    </View>
  );
}

function Row({ name, liked, onLike }: { name: string; liked: boolean; onLike: () => void }) {
  stats.rows += 1;
  const [minutes, setMinutes] = useState(0);
  useEffect(() => {
    startClock(() => setMinutes(m => m + 1));
  }, []);
  return (
    <View style={s.row}>
      <Text style={s.text}>{name} · {rating(name)} ★ · fresh for {minutes} min</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={'Like ' + name} hitSlop={8} onPress={onLike}>
        <Text style={s.text}>{liked ? '♥' : '♡'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, gap: 12, padding: 16, paddingTop: 70, backgroundColor: '#efe4d2' },
  input: { padding: 14, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 15, color: '#3a2a1c' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, color: '#fff6e8' },
});

// === stats.ts ===
export const stats = { rows: 0, ratings: 0, clocks: 0 };

export function rating(name: string) {
  stats.ratings += 1;
  return (4 + (name.length % 10) / 10).toFixed(1);
}

export function startClock(tick: () => void) {
  stats.clocks += 1;
  return setInterval(tick, 60_000);
}

export function stopClock(id: ReturnType<typeof setInterval>) {
  stats.clocks -= 1;
  clearInterval(id);
}
`,
    solution: fl`
// === App.tsx ===
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { rating, startClock, stats, stopClock } from './stats';

const BREADS = ['Croissant', 'Rye loaf', 'Baguette', 'Pretzel'];

export default function App() {
  const [liked, setLiked] = useState<string[]>([]);
  const [open, setOpen] = useState(true);
  return (
    <View style={s.screen}>
      <Note />
      {open && BREADS.map(name => <Row key={name} name={name} liked={liked.includes(name)} onLike={() => setLiked([...liked, name])} />)}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setOpen(!open)}>
        <Text style={s.label}>{open ? 'Hide the list' : 'Show the list'}</Text>
      </Pressable>
    </View>
  );
}

// 1. The text lives here. The list does not hear of it.
function Note() {
  const [text, setText] = useState('');
  return <TextInput accessibilityLabel="Note" placeholder="A note for the baker" style={s.input} value={text} onChangeText={setText} />;
}

function Row({ name, liked, onLike }: { name: string; liked: boolean; onLike: () => void }) {
  stats.rows += 1;
  const [minutes, setMinutes] = useState(0);
  const stars = useMemo(() => rating(name), [name]); // 2. once for each bread
  useEffect(() => {
    const clock = startClock(() => setMinutes(m => m + 1));
    return () => stopClock(clock); // 3. clean up
  }, []);
  return (
    <View style={s.row}>
      <Text style={s.text}>{name} · {stars} ★ · fresh for {minutes} min</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={'Like ' + name} hitSlop={8} onPress={onLike}>
        <Text style={s.text}>{liked ? '♥' : '♡'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, gap: 12, padding: 16, paddingTop: 70, backgroundColor: '#efe4d2' },
  input: { padding: 14, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 15, color: '#3a2a1c' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, color: '#fff6e8' },
});

// === stats.ts ===
export const stats = { rows: 0, ratings: 0, clocks: 0 };

export function rating(name: string) {
  stats.ratings += 1;
  return (4 + (name.length % 10) / 10).toFixed(1);
}

export function startClock(tick: () => void) {
  stats.clocks += 1;
  return setInterval(tick, 60_000);
}

export function stopClock(id: ReturnType<typeof setInterval>) {
  stats.clocks -= 1;
  clearInterval(id);
}
`,
    tests: `
const st = () => load('stats').stats;
test('it still looks the same', async () => { expect(screen.getByText('Rye loaf · 4.8 ★ · fresh for 0 min')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button', { name: 'Like Rye loaf' })); await wait(20); expect(screen.getByText('♥')).toBeOnTheScreen(); expect(screen.getAllByText('♡')).toHaveLength(3); });
test('1. typing does not draw the list', async () => { const before = st().rows; for (const t of ['s', 'sl', 'sli']) { fireEvent.changeText(screen.getByLabelText('Note'), t); await wait(20); } expect(screen.getByLabelText('Note')).toHaveDisplayValue('sli'); expect(st().rows - before).toBe(0); });
test('2. one rating for each bread', async () => { fireEvent.press(screen.getByRole('button', { name: 'Like Rye loaf' })); await wait(20); fireEvent.press(screen.getByRole('button', { name: 'Like Pretzel' })); await wait(20); expect(st().ratings).toBe(4); });
test('3. no timer stays behind', async () => { expect(st().clocks).toBe(4); fireEvent.press(screen.getByRole('button', { name: 'Hide the list' })); await wait(30); expect(st().clocks).toBe(0); });
`,
    hint: 'A component Note with its own state, useMemo(() => rating(name), [name]), and return () => stopClock(clock) in the effect.' }
});
}
