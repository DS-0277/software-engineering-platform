window.LESSONS.push({
  id: 'rn-debugging',
  title: 'Finding and fixing problems',
  summary: 'Read a red screen from the right end, use logs, breakpoints, the element inspector and the network list of React Native DevTools, let Expo Doctor look at the project, and check what an AI assistant wrote before you believe it.',
  sections: [
    { heading: 'The problem', html: fm`
The app shows a red screen with twenty lines of text. Or worse: it shows nothing, and in the terminal a yellow line passes by. Or the worst: it works for you, and closes at once on the phone of a customer.

People who look for mistakes in a calm, fixed order find them in minutes. This lesson gives you that order, and the tools for each step.` },
    { heading: 'How it works', html: fm`
**First ask: which half is it?** As you know from [[#rn-tour|the last lesson]], an app has two halves.

<table><tr><th>What you see</th><th>Which half</th><th>Where to look</th></tr><tr><td>**Red screen** with text</td><td>Your JavaScript</td><td>The message and the first line with your own file</td></tr><tr><td>**Yellow box** at the bottom, or a warning in the terminal</td><td>Your JavaScript, still running</td><td>Read it. It is often tomorrow's red screen</td></tr><tr><td>**The app closes at once**, back to the home screen</td><td>Native code</td><td>The log of the phone: Xcode's console, or ‹adb logcat›</td></tr><tr><td>**The build fails**</td><td>Native code or settings</td><td>The first error in the output, not the last</td></tr></table>

**How to read a red screen:**

1. The first line says **what** happened: ‹TypeError: Cannot read property 'name' of undefined›.
2. The call stack says **where**. Go down to the first line with one of **your** files. The lines of React and React Native above it are rarely the cause.
3. Then ask **why was it undefined?** The line of the crash is where the mistake was noticed. It is made somewhere else, often where the data came in.

**React Native DevTools.** Press ‹j› in the terminal, or choose "Open DevTools" in the developer menu. It looks like the tools of Chrome and has:

- **Console**: your ‹console.log› lines, with objects that you can open.
- **Sources**: breakpoints. The app stops at a line, and you see all values.
- **Network**: each request to the server, with its answer.
- **Performance** and **Memory**: see [[#rn-performance|lesson 26.24]].
- **Components** and **Profiler**: React's own view of the app, with props and state.` },
    { heading: 'Under the hood', html: fm`
The JavaScript runs on the phone, in Hermes, and not on your computer. DevTools connect to it over the network, with the same protocol that Chrome uses for web pages. So a breakpoint stops the real app on the real phone.

**Why does the stack show your file names?** What runs on the phone is one large file. Metro also makes a **source map**, a table that says "line 48,211 of the large file is line 12 of ‹basket.tsx›". Without it, a crash report from a customer reads like ‹index.android.bundle:1:284921›. [[#rn-updates|Lesson 26.26]] shows how to keep the maps for released versions.

**A mistake while drawing and a mistake in a tap are not the same.** If a component throws while it draws, React removes the screen, because half a screen would lie. In development you get the red screen. In a released app, there is only an empty page, unless you catch it with an **error boundary**. Expo Router makes that easy: export a component with the name ‹ErrorBoundary› from a screen file, and it is shown in place of the broken screen.

If a function throws after a tap, the screen stays. But what the tap should do has not happened. And a mistake in an ‹async› function without ‹await› or ‹catch› only leaves a warning: "Possible unhandled promise rejection".` },
    { heading: 'Worked example', html: fm`
A menu page crashes for one single bread. The red screen says:

~~~
TypeError: Cannot read property 'toFixed' of undefined

src/components/price.tsx:4:31
src/components/bread-row.tsx:12:7
src/app/index.tsx:20:9
~~~

- **What:** ‹toFixed› is called on something that is not there.
- **Where:** in ‹price.tsx›. But ‹price.tsx› only draws what it is given.
- **Why:** go down the list. ‹bread-row.tsx› gives it ‹bread.price›. Now a look at the data: put a ‹console.log(bread)› into the row, or a breakpoint, or open the answer in the Network list.

~~~
{ "id": 7, "name": "Surprise bun", "price": null }
~~~

The server sends breads without a price. The repair is therefore not a ‹?.› in ‹price.tsx› that hides the mistake. It is a decision: a bread without a price shows "Ask in the shop". Below you do this yourself.` },
    { heading: 'In real tools', html: fm`
- **‹npx expo-doctor›** checks versions, settings and known problems. Run it when something strange began after an update.
- **‹npx tsc --noEmit›** and **‹npx expo lint›** find many mistakes without starting the app.
- **The element inspector** in the developer menu shows the size, the margins and the styles of what you tap.
- **VS Code** with Expo Tools: ‹F9› sets a breakpoint, and the debugger runs in the editor.
- **‹adb logcat *:E›** shows only errors of an Android phone. For an iPhone, open Xcode → Window → Devices and Simulators → Open Console.
- **An error in released apps** comes to you through Sentry or EAS Observe, not through the customer.` },
    { heading: 'Common mistakes', html: fm`
- **Starting everything again** and hoping. If it helps, you do not know why, and it comes back.
- **Reading the last line of a failed build.** "Build failed" is the end of the story. Search upwards for the first "error:".
- **‹?.› everywhere.** The app no longer crashes, and shows an order without a total. Quiet mistakes are more expensive.
- **An empty ‹catch {}›.** Now nobody will ever hear of it.
- **‹console.log› with a password or an address.** Logs land in reports. And they make a released app slower.` },
    { heading: 'Best practices', html: fm`
- Make it happen again first. If you cannot repeat a mistake, you cannot know that it is gone.
- Change **one** thing at a time.
- Halve the search: does it already happen with an empty screen? With fixed data?
- Turn each repaired mistake into a test ([[#rn-testing|lesson 26.23]]).

**Working with an AI assistant.** An assistant such as Claude Code can read the project, change files and run commands. It is quick, and sometimes confident and wrong. Four checks for React Native:

1. Does every library exist, is it in ‹package.json›, and does it fit the SDK? ‹npx expo install --check›
2. Did it write from memory of an old version? ‹SafeAreaView› from ‹react-native›, ‹expo-av› and ‹NavigationContainer› in a project with Expo Router are typical signs.
3. Let it prove its work: ‹npx tsc --noEmit›, the tests, and a screenshot of the running app. For tools like that, ‹npx expo command:events› gives out what happened in the Expo terminal in a form that programs can read.
4. Read the difference yourself, line by line. You sign it.` }
  ],
  apps: [
    { id: 'threekinds', title: 'Three mistakes, three faces', after: 'Under the hood',
      brief: 'Tap the buttons and watch the phone and the console. One mistake in a tap, one in the background, one while drawing.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Bread = { name: string; price?: number };

function Price({ bread }: { bread: Bread }) {
  return <Text style={s.price}>£{bread.price!.toFixed(2)}</Text>;
}

export default function App() {
  const [bread, setBread] = useState<Bread>({ name: 'Rye loaf', price: 4.8 });

  function inATap() {
    console.log('before');
    JSON.parse('this is not JSON');
    console.log('you never see this line');
  }
  async function inTheBackground() {
    await fetch('https://no-such-server.example/menu');
  }

  return (
    <View style={s.screen}>
      <Text style={s.name}>{bread.name}</Text>
      <Price bread={bread} />
      <Button label="1. A mistake in a tap" onPress={inATap} />
      <Button label="2. A mistake in the background" onPress={() => { inTheBackground(); }} />
      <Button label="3. A mistake while drawing" onPress={() => setBread({ name: 'Surprise bun' })} />
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.button}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 12, padding: 20, backgroundColor: '#efe4d2' },
  name: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  price: { fontSize: 18, color: '#5c4a38', marginBottom: 12 },
  button: { padding: 14, borderRadius: 12, backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 15 },
});
`,
      tryit: ['After 1, press <b>Dismiss</b>: the screen is still there. After 3, there is nothing left to go back to.', 'Put <code>.catch(e =&gt; console.log(\'No network:\', e.message))</code> behind <code>inTheBackground()</code> in the second button.', 'The <code>!</code> in <code>bread.price!</code> tells TypeScript "trust me". That is how this mistake got in. Take it away: a real editor would now mark the line.'] }
  ],
  recap: [
    'Red screen: your JavaScript. App closes at once: native code.',
    'Read what, then where in your own files, then ask why.',
    'The line of the crash is where the mistake was noticed, not where it was made.',
    'DevTools (press j) have the console, breakpoints, network and components.',
    'Check the work of an AI assistant with the type checker, the tests and your own eyes.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-surprise', title: 'The bread without a price',
      instructions: fm`
Run the app and tap ‹Next›. The third bread crashes the page. Find the cause and repair it like this:

- A bread without a price shows ‹Ask in the shop› in place of the price.
- A bread that costs nothing (price 0) shows ‹£0.00›. It is a gift, not a mistake.
- After the last bread comes the first one again.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Bread = { name: string; price: number | null };

const menu: Bread[] = [
  { name: 'Rye loaf', price: 4.8 },
  { name: 'Yesterday\'s roll', price: 0 },
  { name: 'Surprise bun', price: null },
];

function Price({ value }: { value: number | null }) {
  return <Text style={s.price}>£{value!.toFixed(2)}</Text>;
}

export default function App() {
  const [index, setIndex] = useState(0);
  const bread = menu[index];

  return (
    <View style={s.screen}>
      <Text style={s.name}>{bread.name}</Text>
      <Price value={bread.price} />
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setIndex(index + 1)}>
        <Text style={s.buttonText}>Next</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 24, backgroundColor: '#efe4d2' },
  name: { fontSize: 26, fontWeight: '700', color: '#3a2a1c' },
  price: { fontSize: 20, color: '#5c4a38' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Bread = { name: string; price: number | null };

const menu: Bread[] = [
  { name: 'Rye loaf', price: 4.8 },
  { name: 'Yesterday\'s roll', price: 0 },
  { name: 'Surprise bun', price: null },
];

function Price({ value }: { value: number | null }) {
  return <Text style={s.price}>{value === null ? 'Ask in the shop' : '£' + value.toFixed(2)}</Text>;
}

export default function App() {
  const [index, setIndex] = useState(0);
  const bread = menu[index];

  return (
    <View style={s.screen}>
      <Text style={s.name}>{bread.name}</Text>
      <Price value={bread.price} />
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setIndex((index + 1) % menu.length)}>
        <Text style={s.buttonText}>Next</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 24, backgroundColor: '#efe4d2' },
  name: { fontSize: 26, fontWeight: '700', color: '#3a2a1c' },
  price: { fontSize: 20, color: '#5c4a38' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      tests: `
const next = () => fireEvent.press(screen.getByRole('button', { name: 'Next' }));
test('the first bread as before', async () => { expect(screen.getByText('£4.80')).toBeOnTheScreen(); });
test('a price of 0 is shown as £0.00', async () => { next(); expect(screen.getByText('£0.00')).toBeOnTheScreen(); });
test('without a price: Ask in the shop', async () => { next(); next(); expect(screen.getByText('Surprise bun')).toBeOnTheScreen(); expect(screen.getByText('Ask in the shop')).toBeOnTheScreen(); });
test('after the last comes the first', async () => { next(); next(); next(); expect(screen.getByText('Rye loaf')).toBeOnTheScreen(); });
`,
      hint: 'value ? … : … treats 0 like "nothing". Compare with null. For the way back to the first bread, % menu.length helps.' },
    { kind: 'scenario', type: 'sort', id: 'rx-which-tool', title: 'Which tool first?',
      instructions: '<p>Sort each report by the tool that you open first.</p>',
      buckets: ['Red screen and call stack', 'Network list', 'expo-doctor', 'Log of the phone'],
      items: [
        { text: '"Cannot read property \'map\' of undefined"', bucket: 'Red screen and call stack', why: 'JavaScript, with a file and a line.' },
        { text: 'The app closes without a word when you open the camera', bucket: 'Log of the phone', why: 'Native code. On an iPhone, often a missing sentence for the permission.' },
        { text: 'The menu is empty, but there is no error', bucket: 'Network list', why: 'What did the server really send?' },
        { text: 'Since the update, the build ends with strange version errors', bucket: 'expo-doctor', why: 'Probably two libraries do not fit the SDK.' },
        { text: '"Too many re-renders"', bucket: 'Red screen and call stack', why: 'The stack leads to the component that sets state while it draws.' },
        { text: 'Orders arrive twice', bucket: 'Network list', why: 'Are there two requests, or does the server count twice?' }
      ],
      hint: 'JavaScript, conversation with the server, versions, or native code?' },
    { id: 'rx-stack', title: 'Find your own line',
      instructions: '<p>Write <code>firstOwn(stack)</code>. It gets the text of a call stack, one place per line, and returns the first line that belongs to the app: it starts with <code>src/</code>. If there is none, return <code>null</code>.</p><p>Return an object: <code>{ file: \'src/price.tsx\', line: 4 }</code>.</p>',
      starter: `function firstOwn(stack) {
  return stack.split('\\n')[0];
}`,
      solution: `function firstOwn(stack) {
  for (const row of stack.split('\\n')) {
    const m = /^\\s*(src\\/[^:]+):(\\d+)/.exec(row);
    if (m) return { file: m[1], line: Number(m[2]) };
  }
  return null;
}`,
      tests: `
        test('skips React', () => assertEqual(firstOwn('node_modules/react/index.js:10:2\\nsrc/price.tsx:4:31\\nsrc/app/index.tsx:20:9'), { file: 'src/price.tsx', line: 4 }));
        test('first line', () => assertEqual(firstOwn('src/app/index.tsx:20:9'), { file: 'src/app/index.tsx', line: 20 }));
        test('spaces in front', () => assertEqual(firstOwn('  node_modules/a.js:1:1\\n  src/basket.ts:7:3'), { file: 'src/basket.ts', line: 7 }));
        test('a library may have a src folder too', () => assertEqual(firstOwn('node_modules/x/src/y.js:1:1\\nsrc/z.ts:2:2'), { file: 'src/z.ts', line: 2 }));
        test('none', () => assertEqual(firstOwn('node_modules/react/index.js:10:2'), null));
      `,
      hint: 'Go through the lines, and take the first that starts with src/, apart from spaces. Then cut at the colons.' }
  ],
  quiz: [
    { q: 'The app closes at once, without a red screen. Where do you look?', options: ['In the log of the phone', 'In React\'s component tree', 'In the styles'], answer: 0, explain: 'The native half has crashed. JavaScript could not even report it.' },
    { q: 'Which line of a call stack is the most interesting?', options: ['The first one with a file of yours', 'The very last one', 'The first one of React'], answer: 0, explain: 'From there, follow the value backwards.' },
    { q: 'What makes readable file names out of index.android.bundle:1:284921?', options: ['The source map', 'Fast Refresh', 'TypeScript'], answer: 0, explain: 'Metro makes it together with the bundle.' },
    { q: 'A build fails. Which line counts?', options: ['The first error', 'The last line', 'Any line with "warning"'], answer: 0, explain: 'The later ones are often only the result of it.' },
    { q: 'What does an error boundary do?', options: ['It shows something else in place of a part that crashed while drawing', 'It prevents all errors', 'It repairs the state'], answer: 0, explain: 'Without it, a released app shows an empty page.' }
  ],
  project: { id: 'rx-bug-report', title: 'Answer a bug report', kind: 'decision',
    instructions: '<p>A tester writes: "Your app is broken. I wanted to order, and then it was gone. Yesterday it worked." Nothing else. You are in charge of repairing it. Plan how you get from this sentence to a repair that lasts.</p>',
    prompts: [{ label: 'Five questions for the tester', rows: 5 }, { label: 'What you try yourself, in which order', rows: 5 }, { label: 'How you know that it is repaired', rows: 3 }],
    checklist: ['Asks for the phone, the version of the app and the system.', '"Gone": red screen, empty page or closed app? That tells which half it is.', 'Uses "yesterday it worked": what has changed since then?', 'Repeats the mistake before repairing it.', 'Ends with a test and a check on the same kind of phone.'],
    model: '<p><b>Questions:</b> Which phone and which version of Android or iOS? Which version of the app (Settings → About)? What did you tap last? Did the app close, or was the page empty? Were you in a Wi-Fi network or on the road?</p><p><b>Order:</b> 1. Look in the crash reports for this version and this hour. 2. Install exactly this version on the same kind of phone and order the same thing. 3. If it closes: the log of the phone, since it is native. If the page is empty: DevTools, since it is JavaScript. 4. What was changed since yesterday? <code>git log --since=yesterday</code>, and also: did somebody change something on the server? 5. Halve it: does it crash with fixed data?</p><p><b>Repaired:</b> I can make it happen before the change and not after it. A new test fails without the repair. The tester confirms it with a new version, and the crash does not appear in the reports for a week.</p>',
    hint: 'What does "gone" mean? Everything else depends on that.' }
});
