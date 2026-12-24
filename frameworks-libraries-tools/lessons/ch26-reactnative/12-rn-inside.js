window.LESSONS.push({
  id: 'rn-inside',
  title: 'How React Native works inside',
  summary: 'What happens between a tap and the new picture: two threads, Hermes that runs your code, Fabric and Yoga that build the screen, JSI that connects both worlds, the React Compiler, and the old "bridge", so that you recognise it in older guides.',
  sections: [
    { heading: 'The problem', html: fm`
You type into the search field, and the letters come half a second late. A friend says: "That is the bridge. React Native is just slow." Another says: "Take ‹useMemo› everywhere." Both are guessing.

If you know the way from a finger to a new picture, you do not have to guess. You can say **which** station is busy. You need it for the lessons about [[#rn-motion|animation]] and [[#rn-performance|speed]], and in interviews it is the favourite question about React Native.` },
    { heading: 'How it works', html: fm`
Your app has two important **threads**. Think of two people in the bakery:

- The **UI thread** stands at the counter. It draws the screen and feels the touches. It must finish a picture every 16 milliseconds, on many phones every 8. If it is busy, everything stands still, even scrolling.
- The **JavaScript thread** stands in the kitchen. It runs your components, your event functions and your calculations. If it is busy, the counter still works: you can scroll, but taps get no answer.

And there are four parts with names that you will read everywhere:

<table><tr><th>Name</th><th>What it does</th></tr><tr><td>**Hermes**</td><td>Runs your JavaScript. Made for phones: quick start, little memory.</td></tr><tr><td>**Fabric**</td><td>Turns the elements of React into real views on the screen.</td></tr><tr><td>**Yoga**</td><td>Calculates where each box goes (flexbox).</td></tr><tr><td>**JSI**</td><td>The direct line between JavaScript and native code. Libraries for it are called **Turbo Modules** or **Expo Modules**.</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**From a tap to a new number,** step by step:

1. The UI thread feels the finger and finds out which view is under it.
2. It tells the JavaScript thread: "press, on this button".
3. Hermes runs your ‹onPress›. It calls ‹setCount(count + 1)›.
4. React calls your component again, and compares the new elements with the old ones.
5. Fabric keeps its own copy of the screen, the **shadow tree**, written in C++. It makes a new version of the part that changed.
6. Yoga calculates positions, but only for boxes that can have changed.
7. The UI thread gets a list of small orders ("text 7 is now '3'") and carries all of them out **at once**. You never see a half-finished screen.

**Hermes** does not get your TypeScript. While the app is being built for the store, the code is translated to **bytecode**, a compact form that needs no reading and checking on the phone. This is why the app starts quickly. While you develop, Hermes gets JavaScript from Metro, and is slower. So never measure speed in development.

**Direct answers.** Since the new architecture, JavaScript can ask native code and get the answer at once, such as "how tall is this text?". So ‹useLayoutEffect› can measure a view and put something next to it **before** anybody sees a picture. The second example shows it.

**React Compiler.** A component that is called again calls its children again too, although they did not change. The compiler adds the memory for that while building: it notices which values a piece depends on, and leaves the rest alone. New Expo projects have it switched on. So ‹useMemo›, ‹useCallback› and ‹memo› are now rare in new code. How they work, you know from [[#react-perf|the React chapter]].

**The old architecture.** Until 2024, both sides wrote each other letters: every call became a text in JSON, went over the **bridge**, and was read on the other side. That was the slow thing people talk about. In version 0.76 the new way became the standard, and since **0.82 the bridge is gone**. If a guide speaks of ‹NativeModules›, ‹RCTBridge›, ‹requireNativeComponent› or ‹newArchEnabled=false›, it is about the old time.` },
    { heading: 'Worked example', html: fm`
**Which thread is busy?** The first app has a rolling dot, a counter, and a button that keeps the JavaScript busy for a second. Press it, then tap the counter at once: the taps are not lost, but they are answered late, all together.

Then switch to "in small pieces". The same work, but with a pause after every 10 milliseconds, in which the taps get their turn.

**Please note:** on this page, everything runs in one thread. On a phone, a dot that Reanimated moves would keep rolling, because it runs on the UI thread.` },
    { heading: 'In real tools', html: fm`
- **The performance monitor** (menu: "Toggle Performance Monitor") shows two numbers: UI and JS, in pictures per second. If JS drops and UI does not, look into your own code.
- **The Profiler and Performance pages** in React Native DevTools ([[#rn-debugging|lesson 26.4]]) show which component took how long, and why it was called.
- **"✨" next to a component** in the Components page means that the React Compiler has worked on it. ‹npx react-compiler-healthcheck› tells how many it can handle.
- **[reactnative.directory](https://reactnative.directory)** shows for each library if it supports the new architecture. A library that has not been touched since 2024 may not work any more.` },
    { heading: 'Common mistakes', html: fm`
- **Measuring in development.** It is several times slower than the finished app. Use ‹npx expo run:ios --configuration Release›.
- **A large calculation in ‹onPress›.** 300 ms without an answer feels broken. Split it, or let the server do it.
- **Changing objects.** ‹basket.push(bread); setBasket(basket)› shows nothing, because it is the same array. With the React Compiler this matters even more: it trusts that you never change old values.
- **Blaming "the bridge"** in 2026.` },
    { heading: 'Best practices', html: fm`
- First ask: UI thread or JavaScript thread? Then search.
- Animations and gestures belong on the UI thread.
- Follow the rules of React, and leave the memory to the compiler.
- Update Expo regularly. Most of the gains in speed come by themselves.` }
  ],
  apps: [
    { id: 'busy', title: 'A busy kitchen', after: 'Worked example',
      brief: 'Press "Work for a second", then tap the counter five times at once. Then do the same with small pieces.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Pretend to be a large calculation
function work(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) Math.sqrt(Math.random());
}

const pause = () => new Promise(done => setTimeout(done, 0));

export default function App() {
  const [taps, setTaps] = useState(0);
  const [pieces, setPieces] = useState(false);
  const [state, setState] = useState('Ready');

  async function start() {
    setState('Working…');
    await pause(); // so that "Working…" can be drawn
    if (pieces) {
      for (let i = 0; i < 100; i++) {
        work(10);
        await pause(); // taps get their turn
      }
    } else {
      work(1000);
    }
    setState('Done');
  }

  return (
    <View style={s.screen}>
      <Text style={s.state}>{state}</Text>
      <Pressable accessibilityRole="button" style={s.counter} onPress={() => setTaps(taps => taps + 1)}>
        <Text style={s.counterText}>Taps: {taps}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={s.button} onPress={start}>
        <Text style={s.buttonText}>Work for a second</Text>
      </Pressable>
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: pieces }} style={s.button2} onPress={() => setPieces(!pieces)}>
        <Text style={s.button2Text}>{pieces ? '✓ In small pieces' : 'All at once'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  state: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#3a2a1c' },
  counter: { padding: 34, borderRadius: 18, alignItems: 'center', backgroundColor: '#3f5b4b' },
  counterText: { fontSize: 24, color: '#fbf4e6' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
  button2: { padding: 14, borderRadius: 14, alignItems: 'center', backgroundColor: '#e2c79c' },
  button2Text: { fontSize: 16, color: '#3a2a1c' },
});
`,
      tests: "test('small pieces let taps through', async () => { fireEvent.press(screen.getByRole('switch')); fireEvent.press(screen.getByRole('button', { name: 'Work for a second' })); await wait(200); fireEvent.press(screen.getByRole('button', { name: /Taps/ })); await wait(60); expect(screen.getByText('Taps: 1')).toBeOnTheScreen(); expect(screen.getByText('Working…')).toBeOnTheScreen(); await waitFor(() => expect(screen.getByText('Done')).toBeOnTheScreen(), { timeout: 4000 }); });",
      tryit: ['Change <code>work(10)</code> to <code>work(100)</code> and 100 to 10. What do you feel now?', 'Remove the first <code>await pause()</code>. Why does nobody see "Working…" any more?'] },
    { id: 'measure', title: 'Measure before anybody sees it', after: 'Under the hood',
      brief: 'Tap a bread. The bubble sits exactly in the middle above it, whatever the length of its text.',
      code: fl`
import { useLayoutEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type HostInstance } from 'react-native';

type Target = { text: string; x: number; y: number; width: number };

export default function App() {
  const [target, setTarget] = useState<Target | null>(null);
  return (
    <View style={s.screen}>
      <Bread name="🥐" text="Butter croissant" onShow={setTarget} />
      <Bread name="🥖" text="Baguette, best within four hours" onShow={setTarget} />
      <Bread name="🥨" text="Salt" onShow={setTarget} />
      {target && <Bubble key={target.text} target={target} />}
    </View>
  );
}

function Bread({ name, text, onShow }: { name: string; text: string; onShow: (t: Target) => void }) {
  const box = useRef<HostInstance>(null);
  function show() {
    const { x, y, width } = box.current!.getBoundingClientRect(); // the answer is there at once
    onShow({ text, x, y, width });
  }
  return (
    <Pressable ref={box} accessibilityRole="button" accessibilityLabel={text} style={s.bread} onPress={show}>
      <Text style={{ fontSize: 40 }}>{name}</Text>
    </Pressable>
  );
}

function Bubble({ target }: { target: Target }) {
  const bubble = useRef<HostInstance>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  // Runs after the layout, but before the picture is drawn. So nobody sees it jump.
  useLayoutEffect(() => {
    const { width, height } = bubble.current!.getBoundingClientRect();
    setSize({ width, height });
  }, []);

  const middle = target.x + target.width / 2 - size.width / 2;
  return (
    <View ref={bubble} style={[s.bubble, { left: Math.max(8, middle), top: target.y - size.height - 10 }]}>
      <Text style={s.bubbleText}>{target.text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: '#efe4d2' },
  bread: { padding: 14, borderRadius: 16, backgroundColor: '#fbf4e8' },
  bubble: { position: 'absolute', maxWidth: 220, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#3a2a1c' },
  bubbleText: { fontSize: 15, color: '#f3e8d8' },
});
`,
      tests: "test('bubble above the bread', async () => { fireEvent.press(screen.getByRole('button', { name: 'Salt' })); await wait(60); expect(screen.getByText('Salt')).toBeOnTheScreen(); });",
      tryit: ['Replace <code>useLayoutEffect</code> with <code>useEffect</code>. Do you see the bubble jump?'] }
  ],
  recap: [
    'UI thread: draws and feels. JavaScript thread: runs your code.',
    'Hermes runs JavaScript, Fabric builds the views, Yoga does the layout, JSI connects.',
    'All changes of one update appear on the screen at once.',
    'The React Compiler remembers for you. Never change old values.',
    'The bridge is gone since 0.82. Guides that speak of it are old.'
  ],
  exercises: [
    { kind: 'scenario', type: 'order', id: 'rx-taporder', title: 'From the finger to the number', instructions: '<p>Put the steps into the right order.</p>',
      items: ['The UI thread feels the finger', 'Hermes runs onPress, which calls setCount', 'React compares the new elements with the old ones', 'Yoga calculates the positions', 'The UI thread changes the text on the screen'],
      why: 'First the touch, then your code, then React, then the layout, then the picture.', hint: 'It begins and ends in the same thread.' },
    { kind: 'native', id: 'rx-chunks', title: 'Keep answering',
      instructions: fm`
"Sort 40 orders" blocks the app: ‹slowSort› needs 20 ms for each order, and during that time no tap gets through. Change ‹sortAll›:

- After each order, the taps get their turn.
- The text shows ‹Sorted 12 of 40› and grows while it works. At the end it says ‹Sorted 40 of 40›.
- ‹Stop› ends the work. The number then stays.`,
      starter: fl`
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function slowSort(order: number) {
  const end = performance.now() + 20;
  while (performance.now() < end) Math.sqrt(order);
}

export default function App() {
  const [done, setDone] = useState(0);

  function sortAll() {
    for (let i = 1; i <= 40; i++) {
      slowSort(i);
    }
    setDone(40);
  }

  function stop() {}

  return (
    <View style={s.screen}>
      <Text style={s.text}>Sorted {done} of 40</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={sortAll}><Text style={s.label}>Start</Text></Pressable>
      <Pressable accessibilityRole="button" style={s.button} onPress={stop}><Text style={s.label}>Stop</Text></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  text: { fontSize: 24, textAlign: 'center', color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      solution: fl`
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function slowSort(order: number) {
  const end = performance.now() + 20;
  while (performance.now() < end) Math.sqrt(order);
}

const pause = () => new Promise(done => setTimeout(done, 0));

export default function App() {
  const [done, setDone] = useState(0);
  const running = useRef(false);

  async function sortAll() {
    running.current = true;
    for (let i = 1; i <= 40 && running.current; i++) {
      slowSort(i);
      setDone(i);
      await pause();
    }
    running.current = false;
  }

  function stop() {
    running.current = false;
  }

  return (
    <View style={s.screen}>
      <Text style={s.text}>Sorted {done} of 40</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={sortAll}><Text style={s.label}>Start</Text></Pressable>
      <Pressable accessibilityRole="button" style={s.button} onPress={stop}><Text style={s.label}>Stop</Text></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  text: { fontSize: 24, textAlign: 'center', color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: `
const press = n => fireEvent.press(screen.getByRole('button', { name: n })), count = () => +/Sorted (\\d+) of 40/.exec(screen.getByText(/Sorted/).textContent)[1];
test('it grows while it works', async () => { press('Start'); await wait(150); const n = count(); expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(40); });
test('Stop ends it', async () => { press('Start'); await wait(150); press('Stop'); await wait(60); const n = count(); expect(n).toBeLessThan(40); await wait(250); expect(count()).toBe(n); });
test('all 40', async () => { press('Start'); await waitFor(() => expect(count()).toBe(40), { timeout: 5000 }); });
`,
      hint: 'await new Promise(done => setTimeout(done, 0)) lets everything waiting run. A useRef remembers whether to go on: state would be the old one inside of the loop.' },
    { kind: 'scenario', type: 'choice', id: 'rx-whichthread', title: 'What is busy?', instructions: '<p>On the order page, scrolling is smooth. But a tap on "Pay" gets an answer only after a second. The monitor shows UI 60, JS 4. What do you do?</p>',
      options: [
        { text: 'Look for a long calculation in my own JavaScript', why: 'The UI thread is fine. Something keeps the JavaScript thread busy, for example sorting all old orders while drawing.' },
        { text: 'Make the pictures smaller', why: 'Pictures are the work of the UI side, and that one is fine.' },
        { text: 'Go back to the old architecture', why: 'It no longer exists, and it was slower.' },
        { text: 'Remove rounded corners and shadows', why: 'They would cost the UI thread time, which has enough of it.' }
      ], answer: 0, hint: 'Which of the two numbers is low?' }
  ],
  quiz: [
    { q: 'The JavaScript thread is busy. What still works?', options: ['Scrolling a list', 'Answering a tap with onPress', 'Drawing a component again'], answer: 0, explain: 'Scrolling is done by the UI thread. The rest needs your code.' },
    { q: 'What is Hermes?', options: ['The engine that runs your JavaScript', 'A library for messages', 'The layout calculator'], answer: 0, explain: 'In the finished app it gets bytecode, so it starts quickly.' },
    { q: 'What does Yoga do?', options: ['It calculates where each box goes', 'It draws the text', 'It relaxes the threads'], answer: 0, explain: 'It is the flexbox of React Native, written in C++.' },
    { q: 'What does the React Compiler replace in most cases?', options: ['useMemo, useCallback and memo by hand', 'TypeScript', 'useState'], answer: 0, explain: 'It adds the same memory while the app is being built.' },
    { q: 'A guide explains "how to reduce traffic over the bridge". What do you know?', options: ['It is from before the new architecture', 'It is about Bluetooth', 'It is the newest advice'], answer: 0, explain: 'The bridge is gone since 0.82.' }
  ],
  project: { kind: 'native', id: 'rx-monitor', title: 'A small performance monitor',
    instructions: fm`
Build a monitor for the JavaScript thread, as the real one shows it.

- A hook ‹useBusy()› asks for a timer every 50 ms, and measures how much **later** it really came. If it was more than 100 ms late, the thread was busy.
- At the top: ‹Kitchen: free›. After a long block: ‹Kitchen: was busy for … ms›, with the delay in whole milliseconds.
- ‹Block 300 ms› keeps the thread busy with ‹work(300)›. ‹Block 20 ms› with ‹work(20)›: this one must not count.
- ‹Clear› shows ‹Kitchen: free› again.`,
    starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function work(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) Math.sqrt(Math.random());
}

function useBusy() {
  const [late, setLate] = useState(0);
  // every 50 ms: how much later did we come?
  return { late, clear: () => setLate(0) };
}

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.text}>Kitchen: free</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  text: { fontSize: 22, textAlign: 'center', color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
    solution: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function work(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) Math.sqrt(Math.random());
}

function useBusy() {
  const [late, setLate] = useState(0);

  useEffect(() => {
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delay = now - last - 50;
      last = now;
      if (delay > 100) setLate(Math.round(delay));
    }, 50);
    return () => clearInterval(timer);
  }, []);

  return { late, clear: () => setLate(0) };
}

export default function App() {
  const { late, clear } = useBusy();
  return (
    <View style={s.screen}>
      <Text style={s.text}>{late ? 'Kitchen: was busy for ' + late + ' ms' : 'Kitchen: free'}</Text>
      <Button label="Block 300 ms" onPress={() => work(300)} />
      <Button label="Block 20 ms" onPress={() => work(20)} />
      <Button label="Clear" onPress={clear} />
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  text: { fontSize: 22, textAlign: 'center', color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
    tests: `
const press = async n => { fireEvent.press(screen.getByRole('button', { name: n })); await wait(220); };
test('free at the start', async () => { await wait(150); await press('Clear'); expect(screen.getByText('Kitchen: free')).toBeOnTheScreen(); });
test('300 ms are noticed', async () => { await wait(120); await press('Block 300 ms'); const ms = +/busy for (\\d+) ms/.exec(screen.getByText(/Kitchen/).textContent)?.[1]; expect(ms).toBeGreaterThan(180); });
test('20 ms are fine', async () => { await wait(120); await press('Clear'); await press('Block 20 ms'); expect(screen.getByText('Kitchen: free')).toBeOnTheScreen(); });
test('Clear', async () => { await wait(120); await press('Block 300 ms'); await press('Clear'); expect(screen.getByText('Kitchen: free')).toBeOnTheScreen(); });
`,
    hint: 'In the interval: const delay = now - last - 50. Remember "last" in a normal variable inside the effect, and clean the interval up.' }
});
