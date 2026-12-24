{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  input: { padding: 14, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
const VOUCHER = fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { discount } from './discount';

export default function App() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  function use() {
    const percent = discount(code);
    setMessage(percent ? percent + ' % off your bread' : 'We do not know this code');
    if (percent) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  return (
    <View style={s.screen}>
      <Text style={s.title}>Do you have a voucher?</Text>
      <TextInput accessibilityLabel="Voucher code" autoCapitalize="characters" style={s.input} value={code} onChangeText={setCode} />
      <Pressable accessibilityRole="button" disabled={!code} accessibilityState={{ disabled: !code }} style={[s.button, !code && { opacity: 0.5 }]} onPress={use}>
        <Text style={s.label}>Use it</Text>
      </Pressable>
      {message !== '' && <Text style={s.text}>{message}</Text>}
    </View>
  );
}
${S}
// === discount.ts ===
export function discount(code: string) {
  const clean = code.trim().toUpperCase();
  if (clean === 'BREAD10') return 10;
  if (clean === 'FRIEND20') return 20;
  return 0;
}
`;
window.LESSONS.push({
  id: 'rn-testing',
  title: 'Testing',
  summary: 'Rules in milliseconds, a screen without a phone, a fake for everything outside, and a robot that taps through the real app. And how to read a red test calmly.',
  sections: [
    { heading: 'The problem', html: fm`
Before each release, somebody goes through the app by hand: sign in, choose a bread, use a voucher, pay. On an iPhone and on Android, in light and dark. It takes two hours. So nobody does it properly any more, and in March the voucher field has been broken for three weeks.

Tests do this work each time you save. The question is not "test or not", but **which test on which level**. A robot that taps through the whole app finds a lot, but is slow. A test of a function needs a millisecond, but knows nothing of the button.` },
    { heading: 'How it works', html: fm`
<table><tr><th>Level</th><th>Tests</th><th>Time</th><th>How many</th></tr><tr><td>**Rule**</td><td>A function: ‹discount('BREAD10')›</td><td>1 ms</td><td>many</td></tr><tr><td>**Component**</td><td>A screen: type, tap, read the text</td><td>50 ms</td><td>some for each screen</td></tr><tr><td>**Whole app**</td><td>The real app on a real or simulated phone</td><td>30 s and more</td><td>the 5 most important ways</td></tr></table>

The first two run with **Jest** on your computer, without a phone. ‹jest-expo› prepares it for Expo, and **React Native Testing Library** (RNTL) draws your component and finds things in it:

~~~
// App.test.tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import App from './App';

test('a good code gives 10 %', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.type(screen.getByLabelText('Voucher code'), 'bread10');
  await user.press(screen.getByRole('button', { name: 'Use it' }));

  expect(screen.getByText('10 % off your bread')).toBeOnTheScreen();
});
~~~

Read it aloud: this is exactly what a person does. It looks for a button **with the name "Use it"**, and not for a ‹Pressable› with a certain style. If you rewrite the screen from the inside, the test stays green.

It is the same idea as the Testing Library for the web, which you know from [[#componenttests|the lesson about component tests]].` },
    { heading: 'Under the hood', html: fm`
**There is no phone in a component test.** RNTL draws your components into a simple tree in memory. This has a good and a bad side:

- It is fast, and runs on each computer without Xcode and Android Studio.
- There is no layout. A button that lies under another one is "found" anyway. Colours, gestures and native parts are not really tested.

**Which question for which search?**

- ‹getBy…› finds exactly one, or fails with a good message.
- ‹queryBy…› returns ‹null› if there is nothing: for "must **not** be there".
- ‹findBy…› waits up to a second: for everything that comes later, such as data from a server.

Search by role and name first, then by label, then by text. ‹testID› is the last way, for things without words. If you find nothing by role, a screen reader finds nothing either. So the test tells you about accessibility for free.

**Fakes.** Native parts do not exist in Jest: no camera, no vibration, no network. You replace them:

~~~
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
~~~

For a server, do not fake ‹fetch› by hand in each test. The library **MSW** answers real requests with your answers, and your code does not notice.

**The whole app.** **Maestro** reads a simple file and operates the real app like a finger. It waits by itself until something appears:

~~~yaml
appId: com.littleoven.app
---
- launchApp
- tapOn: "Rye loaf"
- tapOn: "Add to basket"
- tapOn: "Basket"
- assertVisible: "£4.80"
- takeScreenshot: basket
~~~

The same file works for iPhone and Android. On the command line: ‹maestro test basket.yaml›. ‹maestro studio› writes the lines while you tap.` },
    { heading: 'Worked example', html: fm`
A screen for vouchers with two test files: one for the rule, one for the screen. Press **"Run the tests"** next to the phone. The tests really run, on this phone, and the console says what ‹npx jest› would say.

Then break something: change ‹'BREAD10'› to ‹'BREAD15'› in ‹discount.ts› and run them again. Two tests are red, from both levels. Which of the two messages tells you faster where the fault is?` },
    { heading: 'In real tools', html: fm`
- **Setting it up:** ‹npx expo install jest-expo jest @types/jest --dev›, then ‹npm i -D @testing-library/react-native test-renderer›. In ‹package.json›: ‹"jest": { "preset": "jest-expo" }›.
- ‹npx jest --watch› runs only the tests that have to do with your last change.
- Since RNTL 14, ‹render› and ‹fireEvent› must be awaited. Older guides leave ‹await› out.
- **Screens with Expo Router:** ‹renderRouter› from ‹expo-router/testing-library› draws several files together. ‹expect(screen).toHavePathname('/bread/3')› checks the address.
- **EAS Workflows** runs Maestro on a phone in the cloud, at each pull request.
- **For your own native module**, there is React Native Harness: Jest tests that run inside of the real app.` },
    { heading: 'Common mistakes', html: fm`
- **Testing the inside.** ‹expect(useState).toHaveBeenCalled()› breaks with each improvement, and finds no error.
- **Forgetting ‹await›.** The test is over before anything has happened, and it is green. Always.
- **Faking your own code.** If ‹discount› is replaced too, you only test your fake.
- **Snapshots of whole screens.** After each change, 400 lines are different, and everybody presses "update".
- **‹await wait(2000)›** in a test. Use ‹findBy…› or ‹waitFor›. They go on as soon as it is there.` },
    { heading: 'Best practices', html: fm`
- Take the rules out of the components ([[#rn-structure|lesson 26.15]]). Then most of your tests need a millisecond.
- For each error that a customer reports: first a red test, then the repair.
- A test has one reason to fail. Its name says what is broken: "an old code gives no discount".
- Never leave a test that is sometimes red. Repair it or delete it. Otherwise soon nobody looks any more.` }
  ],
  apps: [
    { id: 'tests', title: 'A screen and its tests', after: 'Worked example', knobs: ['test'],
      brief: 'Press "Run the tests" and read the console. Then break something in one of the files.',
      code: VOUCHER + fl`
// === discount.test.ts ===
import { discount } from './discount';

test('BREAD10 gives 10', () => {
  expect(discount('BREAD10')).toBe(10);
});

test('small letters and spaces do not matter', () => {
  expect(discount(' friend20 ')).toBe(20);
});

test('an unknown code gives nothing', () => {
  expect(discount('CAKE99')).toBe(0);
});

// === App.test.tsx ===
import { render, screen, userEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import App from './App';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  NotificationFeedbackType: { Success: 'success' },
}));

beforeEach(() => jest.clearAllMocks());

async function use(code: string) {
  const user = userEvent.setup();
  await render(<App />);
  await user.type(screen.getByLabelText('Voucher code'), code);
  await user.press(screen.getByRole('button', { name: 'Use it' }));
}

test('a good code gives a discount and a short vibration', async () => {
  await use('bread10');
  expect(screen.getByText('10 % off your bread')).toBeOnTheScreen();
  expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
});

test('a wrong code is answered kindly', async () => {
  await use('cake99');
  expect(screen.getByText('We do not know this code')).toBeOnTheScreen();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

test('without a code, the button does nothing', async () => {
  await render(<App />);
  expect(screen.getByRole('button', { name: 'Use it' })).toBeDisabled();
});
`,
      tests: "test('all tests pass', async () => { for (const f of ['discount.test.ts', 'App.test.tsx']) { const r = await suite(f); expect(r.filter(x => !x.pass)).toEqual([]); expect(r).toHaveLength(3); } });\ntest('they notice a fault', async () => { const r = await suite('App.test.tsx', { 'discount.ts': 'exports.discount = () => 0;' }); expect(r.map(x => x.pass)).toEqual([false, true, true]); });",
      tryit: ['Change <code>\'BREAD10\'</code> in <code>discount.ts</code>. Which test message helps you faster?', 'Remove <code>await</code> before <code>user.press</code>. What happens, and why is that dangerous?', 'Rewrite the screen: other colours, other order, other names of the functions. Do the tests stay green?'] }
  ],
  recap: [
    'Many tests for rules, some for screens, a few for the whole app.',
    'RNTL searches like a person: by role, name, label and text.',
    'getBy for "is there", queryBy for "is not there", findBy for "comes later".',
    'Native parts and servers are replaced by fakes. Never your own rules.',
    'Maestro operates the real app, on both systems, with the same file.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-writetests', title: 'Write the tests for the timer', knobs: ['test'],
      instructions: fm`
‹minutesLeft(readyAt, now)› is finished and correct. Your work is ‹minutes.test.ts›. We run your tests twice: with the correct function they must all pass, and with **four broken versions** at least one must fail each time.

The rules:
- Times are in milliseconds. The answer is in whole minutes, **rounded up**: 61 seconds are 2 minutes.
- Exactly 5 minutes are 5, and not 6.
- When the time is over, the answer is 0, never a negative number.`,
      starter: fl`
// === App.tsx ===
import { StyleSheet, Text, View } from 'react-native';
import { minutesLeft } from './minutes';

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.title}>{minutesLeft(600_000, 0)} minutes left</Text>
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#efe4d2' },
  title: { fontSize: 24, color: '#3a2a1c' },
});

// === minutes.ts ===
export function minutesLeft(readyAt: number, now: number) {
  return Math.max(0, Math.ceil((readyAt - now) / 60_000));
}

// === minutes.test.ts ===
import { minutesLeft } from './minutes';

test('ten minutes', () => {
  expect(minutesLeft(600_000, 0)).toBe(10);
});
`,
      solution: fl`
// === App.tsx ===
import { StyleSheet, Text, View } from 'react-native';
import { minutesLeft } from './minutes';

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.title}>{minutesLeft(600_000, 0)} minutes left</Text>
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#efe4d2' },
  title: { fontSize: 24, color: '#3a2a1c' },
});

// === minutes.ts ===
export function minutesLeft(readyAt: number, now: number) {
  return Math.max(0, Math.ceil((readyAt - now) / 60_000));
}

// === minutes.test.ts ===
import { minutesLeft } from './minutes';

test('exactly 5 minutes are 5', () => {
  expect(minutesLeft(300_000, 0)).toBe(5);
});

test('61 seconds are 2 minutes', () => {
  expect(minutesLeft(61_000, 0)).toBe(2);
});

test('when the time is over, it is 0', () => {
  expect(minutesLeft(0, 500_000)).toBe(0);
});

test('it counts from now', () => {
  expect(minutesLeft(1_300_000, 1_000_000)).toBe(5);
});
`,
      tests: `
const run = js => suite('minutes.test.ts', js ? { 'minutes.ts': 'exports.minutesLeft = ' + js } : undefined);
const caught = async js => { const r = await run(js); expect(r.some(x => !x.pass)).toBe(true); };
test('your tests pass with the correct function', async () => { const r = await run(); expect(r.filter(x => !x.pass)).toEqual([]); expect(r.length).toBeGreaterThan(1); });
test('they notice: rounded down', async () => { await caught('(r, n) => Math.max(0, Math.floor((r - n) / 60000))'); });
test('they notice: one minute too many', async () => { await caught('(r, n) => Math.max(0, Math.floor((r - n) / 60000) + 1)'); });
test('they notice: negative minutes', async () => { await caught('(r, n) => Math.ceil((r - n) / 60000)'); });
test('they notice: "now" is forgotten', async () => { await caught('(r, n) => n > r ? 0 : Math.max(0, Math.ceil(r / 60000))'); });
`,
      hint: 'One test for each rule. For the last one, "now" must not be 0: for example readyAt 1_300_000 and now 1_000_000 are 5 minutes.' },
    { kind: 'scenario', type: 'sort', id: 'rx-testlevel', title: 'On which level?', instructions: '<p>Choose the cheapest test that would find each error.</p>',
      buckets: ['Rule (Jest)', 'Screen (RNTL)', 'Whole app (Maestro)'],
      items: [
        { text: 'The discount for 10 breads is calculated wrongly', bucket: 'Rule (Jest)', why: 'A function with numbers. No screen is needed.' },
        { text: 'After a failed payment, no message appears', bucket: 'Screen (RNTL)', why: 'Fake a server that says no, and look for the text.' },
        { text: 'After signing in with the real keychain, the app starts signed in', bucket: 'Whole app (Maestro)', why: 'The keychain and a new start exist only in the real app.' },
        { text: 'The button "Pay" can be tapped with an empty basket', bucket: 'Screen (RNTL)', why: 'expect(button).toBeDisabled().' },
        { text: 'A tap on a push opens the right order', bucket: 'Whole app (Maestro)', why: 'Here the system and your app work together.' },
        { text: '"Closed on 25 December" is forgotten', bucket: 'Rule (Jest)', why: 'isOpen(date) is a pure function.' }
      ], hint: 'Does the fault need a screen? Does it need a real phone?' },
    { kind: 'scenario', type: 'choice', id: 'rx-alwaysgreen', title: 'Always green', instructions: '<p>You remove the whole discount from the app. This test is still green. Why?</p><pre>test(\'10 % off\', async () =&gt; {\n  await render(&lt;App /&gt;);\n  screen.findByText(\'10 % off your bread\');\n});</pre>',
      options: [
        { text: 'Before findByText, await is missing', why: 'findBy returns a Promise. Without await, the test is over before the search has failed.' },
        { text: 'The text is written wrongly', why: 'Then an awaited search would fail, and the test would be red.' },
        { text: 'render does not work', why: 'It would throw an error.' },
        { text: 'It needs a snapshot', why: 'A snapshot would only hide the real fault.' }
      ], answer: 0, hint: 'What does findBy return?' }
  ],
  quiz: [
    { q: 'How should a test find the button?', options: ["getByRole('button', { name: 'Use it' })", "getByTestId('btn-3')", 'By its colour'], answer: 0, explain: 'So a person and a screen reader find it too.' },
    { q: 'You check that a message is NOT there. Which search?', options: ['queryByText', 'getByText', 'findByText'], answer: 0, explain: 'queryBy returns null. getBy would fail already while searching.' },
    { q: 'What can a component test in Jest not tell you?', options: ['If the button lies under the keyboard', 'If the text appears', 'If the button is disabled'], answer: 0, explain: 'There is no layout and no real phone.' },
    { q: 'What do you replace with a fake?', options: ['The camera, the network, the vibration', 'Your own discount rule', 'The component under test'], answer: 0, explain: 'Only what lies outside of your code.' },
    { q: 'How many tests of the whole app make sense?', options: ['A few, for the most important ways', 'One for each function', 'Only those, and no others'], answer: 0, explain: 'They find a lot, but are slow and more easily disturbed.' }
  ],
  project: { kind: 'native', id: 'rx-testscreen', title: 'Tests for the login', knobs: ['test'],
    instructions: fm`
The login screen is finished. Write its tests in ‹App.test.tsx›. The screen calls ‹signIn(name, pin)› from ‹./api›, which asks a server. **Replace it with a fake:** a test must not need a network.

At least these four things must be checked, each in a test of its own:
- As long as a field is empty, the button is disabled.
- A tap calls ‹signIn› with exactly the name and the PIN that were typed.
- After success: ‹Welcome, Ada›.
- After an error: ‹Name or PIN is wrong›, and **no** welcome.

We run your tests with the correct screen, and with four broken ones.`,
    starter: fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { signIn } from './api';

export default function App() {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const ready = name !== '' && pin !== '';

  async function send() {
    try {
      const person = await signIn(name, pin);
      setMessage('Welcome, ' + person.name);
    } catch {
      setMessage('Name or PIN is wrong');
    }
  }

  return (
    <View style={s.screen}>
      <TextInput accessibilityLabel="Name" style={s.input} value={name} onChangeText={setName} />
      <TextInput accessibilityLabel="PIN" secureTextEntry keyboardType="number-pad" style={s.input} value={pin} onChangeText={setPin} />
      <Pressable accessibilityRole="button" disabled={!ready} accessibilityState={{ disabled: !ready }} style={[s.button, !ready && { opacity: 0.5 }]} onPress={send}>
        <Text style={s.label}>Sign in</Text>
      </Pressable>
      <Text style={s.text}>{message}</Text>
    </View>
  );
}
${S}
// === api.ts ===
export async function signIn(name: string, pin: string): Promise<{ name: string }> {
  const answer = await fetch('https://api.littleoven.example/sign-in', { method: 'POST', body: JSON.stringify({ name, pin }) });
  if (!answer.ok) throw new Error('Wrong');
  return answer.json();
}

// === App.test.tsx ===
import { render, screen, userEvent } from '@testing-library/react-native';
import App from './App';
import { signIn } from './api';

jest.mock('./api', () => ({ signIn: jest.fn() }));
const fakeSignIn = signIn as jest.Mock; // for TypeScript: this is our fake

beforeEach(() => jest.clearAllMocks());

test('the button is disabled at the start', async () => {
  await render(<App />);
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
});
`,
    solution: fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { signIn } from './api';

export default function App() {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const ready = name !== '' && pin !== '';

  async function send() {
    try {
      const person = await signIn(name, pin);
      setMessage('Welcome, ' + person.name);
    } catch {
      setMessage('Name or PIN is wrong');
    }
  }

  return (
    <View style={s.screen}>
      <TextInput accessibilityLabel="Name" style={s.input} value={name} onChangeText={setName} />
      <TextInput accessibilityLabel="PIN" secureTextEntry keyboardType="number-pad" style={s.input} value={pin} onChangeText={setPin} />
      <Pressable accessibilityRole="button" disabled={!ready} accessibilityState={{ disabled: !ready }} style={[s.button, !ready && { opacity: 0.5 }]} onPress={send}>
        <Text style={s.label}>Sign in</Text>
      </Pressable>
      <Text style={s.text}>{message}</Text>
    </View>
  );
}
${S}
// === api.ts ===
export async function signIn(name: string, pin: string): Promise<{ name: string }> {
  const answer = await fetch('https://api.littleoven.example/sign-in', { method: 'POST', body: JSON.stringify({ name, pin }) });
  if (!answer.ok) throw new Error('Wrong');
  return answer.json();
}

// === App.test.tsx ===
import { render, screen, userEvent } from '@testing-library/react-native';
import App from './App';
import { signIn } from './api';

jest.mock('./api', () => ({ signIn: jest.fn() }));
const fakeSignIn = signIn as jest.Mock; // for TypeScript: this is our fake

beforeEach(() => jest.clearAllMocks());

async function fill(name: string, pin: string) {
  const user = userEvent.setup();
  await render(<App />);
  if (name) await user.type(screen.getByLabelText('Name'), name);
  if (pin) await user.type(screen.getByLabelText('PIN'), pin);
  return { user, button: screen.getByRole('button', { name: 'Sign in' }) };
}

test('the button is disabled as long as a field is empty', async () => {
  expect((await fill('Ada', '')).button).toBeDisabled();
  expect((await fill('', '1234')).button).toBeDisabled();
  expect((await fill('Ada', '1234')).button).toBeEnabled();
});

test('it sends exactly what was typed', async () => {
  fakeSignIn.mockResolvedValue({ name: 'Ada' });
  const { user, button } = await fill('Ada', '1234');
  await user.press(button);
  expect(fakeSignIn).toHaveBeenCalledWith('Ada', '1234');
});

test('after success, it says welcome', async () => {
  fakeSignIn.mockResolvedValue({ name: 'Ada' });
  const { user, button } = await fill('Ada', '1234');
  await user.press(button);
  expect(await screen.findByText('Welcome, Ada')).toBeOnTheScreen();
});

test('after an error, it says so', async () => {
  fakeSignIn.mockRejectedValue(new Error('Wrong'));
  const { user, button } = await fill('Ada', '9999');
  await user.press(button);
  expect(await screen.findByText('Name or PIN is wrong')).toBeOnTheScreen();
  expect(screen.queryByText(/Welcome/)).toBeNull();
});
`,
    tests: `
const T = 'App.test.tsx';
const good = () => suite(T), bad = async (from, to) => { const r = await suite(T, compiled(from, to)); return r.some(x => !x.pass); };
const compiled = (from, to) => { const now = load.file('App.tsx'), next = now.replace(from, to); if (next === now) throw new Error('App.tsx was changed. Please change only the test file.'); return { 'App.tsx': next }; };
test('your tests pass with the correct screen', async () => { const r = await good(); expect(r.filter(x => !x.pass)).toEqual([]); expect(r.length).toBeGreaterThan(3); });
test('no test asks a server', async () => { await good(); expect(phone.server.calls).toHaveLength(0); });
test('they notice: the button is always enabled', async () => { expect(await bad(/const ready = [^;]+;/, 'const ready = true;')).toBe(true); });
test('they notice: a button after the name alone', async () => { expect(await bad(/const ready = [^;]+;/, "const ready = name !== '';")).toBe(true); });
test('they notice: the PIN is not sent', async () => { expect(await bad(/name, pin\\)/, 'name, "")')).toBe(true); });
test('they notice: no message after an error', async () => { expect(await bad("'Name or PIN is wrong'", "'Welcome'")).toBe(true); });
`,
    hint: 'fakeSignIn.mockResolvedValue({ name: \'Ada\' }) for success, fakeSignIn.mockRejectedValue(new Error(\'Wrong\')) for the error. Then type, press, and wait with findByText.' }
});
}
