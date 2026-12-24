{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: '#fbf4e8' },
  name: { flex: 1, fontSize: 17, color: '#3a2a1c' },
  text: { fontSize: 16, color: '#5c4a38' },
  small: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#e2c79c' },
  smallText: { fontSize: 20, color: '#3a2a1c' },
  button: { padding: 15, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-lifecycle',
  title: 'App lifecycle and shared state',
  summary: 'What happens when somebody leaves your app: active, background, closed by the system. How to notice it with AppState, one basket for all screens with Zustand, and how to have the basket back when the app starts again.',
  sections: [
    { heading: 'The problem', html: fm`
Ada puts four breads into the basket. A friend calls. After the call, Ada looks up a recipe, takes two photos, and returns to the bakery app. The basket is empty, and the app begins with the start page.

You did not write "empty the basket" anywhere. The **phone** closed your app, because it needed the memory for the camera. This happens many times a day. Nobody tells people about it, so they think that your app forgets things.` },
    { heading: 'How it works', html: fm`
An app has three states:

<table><tr><th>State</th><th>When</th><th>Your code</th></tr><tr><td>**active**</td><td>The app is in front</td><td>runs</td></tr><tr><td>**inactive** (iPhone)</td><td>A short moment: a call comes in, the app switcher is open</td><td>runs</td></tr><tr><td>**background**</td><td>Another app is in front</td><td>runs a few seconds longer, then it is frozen</td></tr></table>

After that, the system may **end** a frozen app at any time, without telling it. What was only in the memory is gone.

**Notice it** with ‹AppState›:

~~~
useEffect(() => {
  const sub = AppState.addEventListener('change', state => {
    if (state === 'active') refresh();       // back again: is the menu still right?
    if (state === 'background') pause();     // stop timers, video, location
  });
  return () => sub.remove();
}, []);
~~~

**State for many screens.** The basket is needed in the menu, on the bread page and in the tab bar. As on the web, you put it into a store ([[#appstate|lesson about state in apps]]). **Zustand** is small and does not need a provider:

~~~
export const useBasket = create<Basket>(set => ({
  items: {},
  add: id => set(b => ({ items: { ...b.items, [id]: (b.items[id] ?? 0) + 1 } })),
}));

const count = useBasket(b => b.items[2] ?? 0);   // draws again only when this number changes
~~~

**And keep it:** the ‹persist› middleware writes the store to the phone after each change, and reads it at the start.` },
    { heading: 'Under the hood', html: fm`
**Why does the system close apps?** A phone has little memory, and the app in front should get it. So iOS and Android close the frozen app that needs most. The person still sees its picture in the app switcher. A tap on it looks like "going on", but in truth the app starts from the beginning.

**Save when it changes, not when it ends.** There is no reliable event "I am being closed". ‹background› is the last sign you get, and with a crash or an empty battery not even that. So write at each change. That is cheap: a basket has 200 letters.

**The first moment.** ‹AsyncStorage› answers a few milliseconds later. So the store is empty first, and full at the second drawing. If you draw "Your basket is empty" in between, it flashes. Zustand tells you with ‹useBasket.persist.hasHydrated()› and ‹onFinishHydration› when it has read everything. The usual trick: keep the **splash screen** open for as long as that: ‹SplashScreen.preventAutoHideAsync()› at the start, and ‹SplashScreen.hideAsync()› when you are ready. ‹react-native-mmkv› reads at once, so there is no gap at all.

**What belongs into the store?** Only what cannot be calculated and what is not on the server:

<table><tr><th>What</th><th>Where</th></tr><tr><td>Is this menu open?</td><td>‹useState› in the component</td></tr><tr><td>Basket, chosen shop, theme</td><td>Zustand, kept on the phone</td></tr><tr><td>Breads, orders</td><td>TanStack Query ([[#rn-data|next lesson]])</td></tr><tr><td>The total of the basket</td><td>nowhere: calculate it</td></tr><tr><td>The sign-in token</td><td>SecureStore ([[#rn-saving|lesson 26.16]])</td></tr></table>

**Old data in a new app.** In March the basket was a list, in April it is an object. A phone with the old one reads it after the update, and your code breaks at ‹items[2]›. ‹version› and ‹migrate› in ‹persist› solve this. The project below is about it.` },
    { heading: 'Worked example', html: fm`
The basket below survives everything. Try it in this order:

1. Add some breads. Press **⌂ Home**, then the bread on the home screen. The line "Away for … s" shows that the app noticed it.
2. Press **✕ Close and reopen**. This is what the system does. The basket is still there.
3. In the code, take ‹persist(…)› away, or change its ‹name›. Repeat step 2.

‹partialize› says what is written: only ‹items›, not the functions.` },
    { heading: 'In real tools', html: fm`
- **Test the hard case on Android:** ‹Developer options → Don't keep activities›, or ‹adb shell am kill com.littleoven.app› while the app is in the background.
- **On the iPhone:** in Xcode, press Stop while the app is in the background, then open it from the app switcher.
- **Jotai** (small atoms), **Redux Toolkit** (large teams, older apps) and **Legend-State** (saves and syncs by itself) are other stores. The ideas are the same.
- **‹useKeepAwake()›** from ‹expo-keep-awake› keeps the display on, for example while a recipe is being read.
- **iOS 27** wants every app to use the newer "scene" life cycle. In Expo 58 and newer, this is done for you.` },
    { heading: 'Common mistakes', html: fm`
- **Saving only in ‹background›.** After a crash, all is lost.
- **‹const basket = useBasket()›** without a choice. The component is drawn again at every change of anything. Write ‹useBasket(b => b.items)›.
- **A new object in the choice:** ‹useBasket(b => ({ a: b.a }))› is different each time and draws forever. Use ‹useShallow›, or two calls.
- **A timer that counts up:** ‹setSeconds(s => s + 1)›. While the app is frozen, it stands still. Remember the **start time**, and calculate the difference.
- **Loading everything again at each ‹active›.** The iPhone also reports it after a glance at the notifications.` },
    { heading: 'Best practices', html: fm`
- Assume that the app is closed each time it is left. Then nothing can surprise you.
- Bring people back to the place where they were, if they were away for minutes. After a day, better begin at the start.
- One small store for each subject: basket, settings. Not one for all.
- Give ‹persist› a ‹version› from the first day.` }
  ],
  apps: [
    { id: 'keepbasket', title: 'A basket that stays', after: 'Worked example', knobs: ['home', 'wipe'],
      brief: 'Add breads, press "⌂ Home" and come back. Then "✕ Close and reopen".',
      code: fl`
import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const breads = [{ id: 1, name: 'Croissant', price: 2.4 }, { id: 2, name: 'Rye loaf', price: 4.8 }, { id: 3, name: 'Pretzel', price: 1.7 }];

type Basket = { items: Record<number, number>; add: (id: number) => void; clear: () => void };

const useBasket = create<Basket>()(
  persist(
    set => ({
      items: {},
      add: id => set(b => ({ items: { ...b.items, [id]: (b.items[id] ?? 0) + 1 } })),
      clear: () => set({ items: {} }),
    }),
    {
      name: 'basket',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: b => ({ items: b.items }),
    },
  ),
);

function useTimeAway() {
  const left = useRef(0);
  const [away, setAway] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') left.current = Date.now();
      if (state === 'active' && left.current) setAway(Math.round((Date.now() - left.current) / 1000));
    });
    return () => sub.remove();
  }, []);
  return away;
}

export default function App() {
  const items = useBasket(b => b.items);
  const clear = useBasket(b => b.clear);
  const away = useTimeAway();
  const total = breads.reduce((sum, b) => sum + (items[b.id] ?? 0) * b.price, 0); // calculated, not saved

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Your basket</Text>
      {breads.map(b => <Line key={b.id} {...b} />)}
      <Text style={s.title}>£{total.toFixed(2)}</Text>
      {away > 0 && <Text style={s.text}>Away for {away} s</Text>}
      <Pressable accessibilityRole="button" style={s.button} onPress={clear}><Text style={s.buttonText}>Empty it</Text></Pressable>
    </SafeAreaView>
  );
}

function Line({ id, name }: { id: number; name: string }) {
  const count = useBasket(b => b.items[id] ?? 0); // only this line is drawn again
  const add = useBasket(b => b.add);
  return (
    <View style={s.row}>
      <Text style={s.name}>{name}</Text>
      <Text style={s.text}>{count}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={'Add ' + name} style={s.small} onPress={() => add(id)}>
        <Text style={s.smallText}>+</Text>
      </Pressable>
    </View>
  );
}

${S}`,
      tests: "test('survives a restart', async () => { fireEvent.press(screen.getByRole('button', { name: 'Add Rye loaf' })); await wait(60); expect(screen.getByText('£4.80')).toBeOnTheScreen(); await phone.restart(); await screen.findByText('£4.80'); });",
      tryit: ['Delete <code>partialize</code>. It still works, because JSON leaves functions out. But what if you later add <code>isOpen: true</code> to the store?', 'Show the number of breads in the title. Do you need another state for it?'] }
  ],
  recap: [
    'The system may end a frozen app at any time and tells nobody.',
    'Save at each change. "background" is the last sign you can hope for.',
    'Zustand: one small store, and each component takes only what it needs.',
    'persist writes and reads it. version and migrate help old phones.',
    'Remember times, not counted seconds.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-oventimer', title: 'The oven timer', knobs: ['home'],
      instructions: fm`
The bakers start a timer, and look at another app. When they come back, the timer is behind, because it counts by itself.

- ‹Start› begins at ‹0 s›. The text shows the seconds, whole numbers, and grows by itself.
- When the app was away for 2 seconds, these 2 seconds count too, and the right number is there **as soon as** the app is back.
- In the background, no timer may run (‹clearInterval›).`,
      starter: fl`
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') setSeconds(n => n + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{seconds} s</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setRunning(true)}><Text style={s.buttonText}>Start</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
      solution: fl`
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (start === null) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const go = () => {
      setNow(Date.now());
      clearInterval(timer);
      timer = setInterval(() => setNow(Date.now()), 250);
    };
    go();
    const sub = AppState.addEventListener('change', state => (state === 'active' ? go() : clearInterval(timer)));
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [start]);

  const seconds = start === null ? 0 : Math.max(0, Math.floor((now - start) / 1000));

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{seconds} s</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setStart(Date.now())}><Text style={s.buttonText}>Start</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
      tests: `
const start = () => fireEvent.press(screen.getByRole('button', { name: 'Start' }));
test('0 s, then 1 s', async () => { expect(screen.getByText('0 s')).toBeOnTheScreen(); start(); await waitFor(() => expect(screen.getByText('1 s')).toBeOnTheScreen(), { timeout: 2500 }); });
test('the time away counts', async () => { start(); await wait(100); await phone.home(); await wait(2150); await phone.open(); expect(screen.getByText('2 s')).toBeOnTheScreen(); });
test('no timer runs in the background', async () => { const real = window.setInterval, stop = window.clearInterval, open = new Set(); window.setInterval = (f, ms) => { const id = real(f, ms); open.add(id); return id; }; window.clearInterval = id => { open.delete(id); stop(id); }; try { start(); await wait(100); const n = open.size; await phone.home(); await wait(50); expect(n).toBeGreaterThan(0); expect(open.size).toBe(0); await phone.open(); } finally { window.setInterval = real; window.clearInterval = stop; } });
`,
      hint: 'Two states: when did it start, and what time is it now? The seconds are the difference. When the app is active again, set "now" at once.' },
    { kind: 'scenario', type: 'sort', id: 'rx-wheretokeep', title: 'Where does it live?', instructions: '<p>Choose the best place for each thing in the bakery app.</p>',
      buckets: ['useState', 'Zustand, kept on the phone', 'TanStack Query', 'Nowhere, calculate it'],
      items: [
        { text: 'The basket', bucket: 'Zustand, kept on the phone', why: 'Many screens need it, and it must survive a restart.' },
        { text: 'Is the filter menu open?', bucket: 'useState', why: 'Only this one component cares.' },
        { text: 'The list of breads with prices', bucket: 'TanStack Query', why: 'The server has the truth. You only have a copy for a while.' },
        { text: 'The total of the basket', bucket: 'Nowhere, calculate it', why: 'It follows from basket and prices. Saved, it would be wrong one day.' },
        { text: 'The chosen shop', bucket: 'Zustand, kept on the phone', why: 'People do not want to choose it again tomorrow.' },
        { text: 'What is just being typed into the search', bucket: 'useState', why: 'After leaving the page, nobody needs it.' }
      ], hint: 'Who needs it, does it have to survive a restart, and who has the truth?' },
    { id: 'rx-migrate', title: 'Old basket, new app',
      instructions: '<p>Write <code>migrate(saved, version)</code> for the basket. The newest form is version 2: <code>{ items: { \'3\': 2 }, shop: \'harbour\' }</code>.</p><ul><li>Version 0 was a list of ids: <code>[3, 3, 5]</code>.</li><li>Version 1 had the numbers, but no shop: <code>{ items: { \'3\': 2, \'5\': 1 } }</code>.</li><li>A missing shop becomes <code>\'harbour\'</code>.</li><li>If the saved value is broken (<code>null</code>), start with an empty basket.</li></ul>',
      starter: `function migrate(saved, version) {
  return saved;
}`,
      solution: `function migrate(saved, version) {
  let state = saved;
  if (version < 1) {
    const items = {};
    for (const id of state ?? []) items[id] = (items[id] ?? 0) + 1;
    state = { items };
  }
  if (version < 2) state = { ...state, shop: 'harbour' };
  return { items: state?.items ?? {}, shop: state?.shop ?? 'harbour' };
}`,
      tests: `
        test('from version 0', () => assertEqual(migrate([3, 3, 5], 0), { items: { 3: 2, 5: 1 }, shop: 'harbour' }));
        test('from version 1', () => assertEqual(migrate({ items: { 5: 1 } }, 1), { items: { 5: 1 }, shop: 'harbour' }));
        test('version 2 stays', () => assertEqual(migrate({ items: { 1: 1 }, shop: 'oldtown' }, 2), { items: { 1: 1 }, shop: 'oldtown' }));
        test('broken', () => assertEqual(migrate(null, 0), { items: {}, shop: 'harbour' }));
      `,
      hint: 'One step per version, one after the other: from 0 to 1, then from 1 to 2. So you never need a direct way from 0 to 2.' }
  ],
  quiz: [
    { q: 'When does an app learn that the system is closing it?', options: ['It is not told', 'In the event "closing"', 'In useEffect'], answer: 0, explain: 'So save at each change.' },
    { q: 'What does useBasket(b => b.items[2]) gain over useBasket()?', options: ['The component is drawn again only when this number changes', 'It saves the basket', 'It works without a store'], answer: 0, explain: 'Take the smallest piece that you need.' },
    { q: 'The basket flashes "empty" for a moment at the start. Why?', options: ['AsyncStorage answers a few milliseconds later', 'The basket was deleted', 'The phone is too slow'], answer: 0, explain: 'Keep the splash screen until it has been read, or use MMKV.' },
    { q: 'Why version in persist?', options: ['After an update, old data in an old form is still on the phone', 'The store requires it', 'For a quicker start'], answer: 0, explain: 'migrate turns it into the new form.' },
    { q: 'What do you do with a running video in "background"?', options: ['Pause it', 'Make it louder', 'Nothing, it is over anyway'], answer: 0, explain: 'Timers, video and location cost battery. Pause what nobody sees.' }
  ],
  project: { kind: 'native', id: 'rx-draftorder', title: 'Go on where you were', knobs: ['home', 'wipe'],
    instructions: fm`
Ordering a birthday cake takes three steps. Nobody should have to begin again.

- Step 1: a field with the placeholder ‹Words on the cake›. Step 2: the buttons ‹Small› and ‹Large›. Step 3: a text such as ‹Large cake: Happy birthday›.
- ‹Next› goes from step 1 to 2. Choosing a size goes to step 3. The title is ‹Step 1 of 3› and so on.
- After closing and reopening, step, words and size are the same as before.
- But if the last change was more than 24 hours ago, begin with an empty step 1. Save the time of the last change as ‹changedAt›, with ‹Date.now()›, in the store.
- ‹Done› in step 3 begins again.
- The store is kept under the name ‹cake›.`,
    starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export default function App() {
  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Step 1 of 3</Text>
    </SafeAreaView>
  );
}

${S}`,
    solution: fl`
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Draft = { step: number; words: string; size: string; changedAt: number };
const empty: Draft = { step: 1, words: '', size: '', changedAt: 0 };
const DAY = 24 * 60 * 60 * 1000;

const useCake = create<Draft & { change: (part: Partial<Draft>) => void }>()(
  persist(
    set => ({ ...empty, change: part => set({ ...part, changedAt: Date.now() }) }),
    {
      name: 'cake',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (saved, now) => {
        const old = saved as Draft | undefined;
        return old && Date.now() - old.changedAt < DAY ? { ...now, ...old } : now;
      },
    },
  ),
);

export default function App() {
  const { step, words, size, change } = useCake();
  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Step {step} of 3</Text>
      {step === 1 && (
        <>
          <TextInput style={[s.row, s.text]} placeholder="Words on the cake" value={words} onChangeText={words => change({ words })} />
          <Button label="Next" onPress={() => change({ step: 2 })} />
        </>
      )}
      {step === 2 && ['Small', 'Large'].map(size => <Button key={size} label={size} onPress={() => change({ size, step: 3 })} />)}
      {step === 3 && (
        <>
          <Text style={s.text}>{size} cake: {words}</Text>
          <Button label="Done" onPress={() => change(empty)} />
        </>
      )}
    </SafeAreaView>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={s.button} onPress={onPress}><Text style={s.buttonText}>{label}</Text></Pressable>;
}

${S}`,
    tests: `
const press = async n => { fireEvent.press(await screen.findByRole('button', { name: n })); await wait(40); };
const write = async t => { fireEvent.changeText(await screen.findByPlaceholderText('Words on the cake'), t); await wait(40); };
test('three steps', async () => { await write('Happy birthday'); await press('Next'); expect(screen.getByText('Step 2 of 3')).toBeOnTheScreen(); await press('Large'); expect(screen.getByText('Large cake: Happy birthday')).toBeOnTheScreen(); });
test('the words survive a restart', async () => { await write('For Ada'); await phone.restart(); expect(await screen.findByDisplayValue('For Ada')).toBeOnTheScreen(); });
test('the step too', async () => { await write('For Ada'); await press('Next'); await phone.restart(); expect(await screen.findByText('Step 2 of 3')).toBeOnTheScreen(); await press('Small'); expect(screen.getByText('Small cake: For Ada')).toBeOnTheScreen(); });
test('after two days, it begins again', async () => { await write('Old words'); await press('Next'); const real = Date.now, later = real() + 48 * 3600e3; Date.now = () => later; try { await phone.restart(); await wait(60); expect(screen.getByText('Step 1 of 3')).toBeOnTheScreen(); expect(screen.queryByDisplayValue('Old words')).toBeNull(); } finally { Date.now = real; } });
test('Done begins again', async () => { await write('Hello'); await press('Next'); await press('Small'); await press('Done'); expect(screen.getByText('Step 1 of 3')).toBeOnTheScreen(); expect(screen.getByPlaceholderText('Words on the cake').value).toBe(''); });
`,
    hint: 'persist has an option merge: (saved, current) => …. It decides what is taken over. If changedAt is too old, return current.' }
});
}
