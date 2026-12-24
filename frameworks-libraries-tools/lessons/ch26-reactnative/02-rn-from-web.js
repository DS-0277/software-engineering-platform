window.LESSONS.push({
  id: 'rn-from-web',
  title: 'From React on the web to React Native',
  summary: 'What stays the same (components, props, state, hooks) and what changes: no HTML, no CSS files, text always in a Text, touch in place of clicks, columns in place of rows. You write and run your first real React Native app here in the page.',
  sections: [
    { heading: 'The problem', html: fm`
A web developer writes a first screen for a phone, the way it has always worked: a ‹<div>›, an ‹<h1>›, a ‹<button onClick>› and a file ‹styles.css›. The phone answers with a red screen: ‹View config getter callback for component 'div' must be a function›.

React is the same, but there is no browser. No HTML, no CSS, no ‹document›. This lesson shows what you can keep, and which ten habits you have to change.` },
    { heading: 'How it works', html: fm`
**What stays.** Components, props, JSX, ‹useState›, ‹useEffect›, context, keys: all of it. If one of these is new to you, read [[#react-jsx|JSX]], [[#react-props|props]] and [[#react-state|state]] in the React chapter first. This chapter does not explain them again.

**What changes:**

<table><tr><th>On the web</th><th>In React Native</th></tr><tr><td>‹<div>›, ‹<section>›</td><td>‹<View>›</td></tr><tr><td>‹<p>›, ‹<h1>›, ‹<span>›</td><td>‹<Text>›, and **every** text needs one</td></tr><tr><td>‹<button onClick>›</td><td>‹<Pressable onPress>›</td></tr><tr><td>‹<input onChange>›</td><td>‹<TextInput onChangeText>›: you get the text, not an event</td></tr><tr><td>‹<img src>›</td><td>‹<Image source={{ uri }}>›, with a size</td></tr><tr><td>‹className› and CSS files</td><td>‹style› with an object: ‹{ padding: 12 }›</td></tr><tr><td>Pages scroll by themselves</td><td>Nothing scrolls without ‹<ScrollView>› or a list</td></tr><tr><td>‹display: flex› puts things in a row</td><td>Everything is flex, and it starts as a **column**</td></tr></table>

**Units.** ‹12› means 12 points, not 12 pixels. A sharp phone screen draws one point with 2 or 3 pixels in each direction, so things have the same size on all phones. You write numbers, without "px".

**Styles are not passed on.** In CSS, a colour on the ‹body› reaches all text. Here each ‹<Text>› needs its own. The one exception: a ‹<Text>› inside another ‹<Text>›.` },
    { heading: 'Under the hood', html: fm`
React works in two steps. First it runs your components and finds out **what** should be there. Then a second library makes it appear. On the web, ‹react-dom› creates elements of the page. In React Native, the renderer creates **views of the phone**: a ‹<Text>› becomes the same kind of text view that a Swift or Kotlin app uses, and a ‹<ScrollView>› scrolls with the scrolling of the system.

So a React Native app is not a website in an app. There is no browser in it. Your JavaScript runs in a small engine called **Hermes** that is part of the app. [[#rn-inside|Lesson 26.12]] opens the lid.

**And here in the lesson?** You write real React Native code, and it really runs. But this page is in a browser, so we use **React Native for Web**, a renderer that draws the same components with HTML. The behaviour is the same in nearly all cases. The look can differ a little from a real iPhone or Android phone: fonts, shadows, switches and page headers. The lessons say so where it matters.` },
    { heading: 'Worked example', html: fm`
Your first app: a bakery card with a counter. It runs below, on the phone on the right. Read it from top to bottom once, then change something and press **Run**.

Notice how little is new. ‹useState› is the same as on the web. The things to look at are ‹<Text>› around each text, ‹onPress›, and the object ‹s› with the styles.` },
    { heading: 'In real tools', html: fm`
- **[reactnative.dev](https://reactnative.dev/docs/components-and-apis)** lists the core components. There are only about twenty.
- **React DevTools** work here too. They are part of React Native DevTools ([[#rn-debugging|lesson 26.4]]).
- **TypeScript** is the default in new projects. ‹ViewStyle› and ‹TextStyle› know which styles are allowed, and the editor marks ‹fontSize› on a ‹<View>› as wrong.
- **Expo runs on the web too.** The same project can become a website ([[#rn-devices|lesson 26.22]]), again with React Native for Web.` },
    { heading: 'Common mistakes', html: fm`
- **Text without ‹<Text>›.** Even a single space or a ‹0› from ‹{basket.length && …}› counts. The app stops with "Text strings must be rendered within a <Text> component". Write ‹{basket.length > 0 && …}›.
- **‹onClick›** does nothing. It is ‹onPress›.
- **‹"12px"›** in a style. Write the number ‹12›.
- **‹background: 'red'›.** Short forms of CSS do not exist. Write ‹backgroundColor›.
- **A picture that does not show.** An image from the internet has no size until you give it one.
- **Hover.** Fingers do not hover. Everything that a person needs has to be visible or reachable with a tap.` },
    { heading: 'Best practices', html: fm`
- Think in parts of a screen, not in translated HTML tags.
- Put styles in ‹StyleSheet.create› below the component. TypeScript then checks the names.
- Make things that you press at least 44 points high (48 on Android). A finger is not a mouse pointer.
- Say what a pressable thing is: ‹accessibilityRole="button"›. Screen readers need it, and so do the tests in this chapter.` },
    { heading: 'Build it with Expo', html: fm`
You do not have to install anything to follow this chapter. If you want to see the app on your own phone anyway, the next lesson shows how. Then replace the content of ‹src/app/index.tsx› with the code from this lesson.` }
  ],
  apps: [
    { id: 'first', title: 'Your first React Native app', after: 'Worked example', knobs: ['os'],
      brief: 'A real app on a drawn phone. It starts by itself. Tap the button, then change the code and press <b>Run</b>.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <View style={s.screen}>
      <View style={s.card}>
        <Text style={s.title}>🥖 Little Oven</Text>
        <Text style={s.text}>Fresh bread, every morning from 7.</Text>
        <Pressable accessibilityRole="button" style={s.button} onPress={() => setCount(count + 1)}>
          <Text style={s.buttonText}>Add a baguette</Text>
        </Pressable>
        <Text style={s.text}>In your basket: {count}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#efe4d2' },
  card: { gap: 12, padding: 20, borderRadius: 20, backgroundColor: '#fbf4e8' },
  title: { fontSize: 26, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, color: '#5c4a38' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: "test('counts', async () => { fireEvent.press(screen.getByRole('button')); expect(screen.getByText('In your basket: 1')).toBeOnTheScreen(); });",
      tryit: ['Change <code>gap</code> from 12 to 30.', 'Delete the <code>&lt;Text&gt;</code> around "Add a baguette", but keep the words. This is the red screen that you will meet most often.', 'Remove <code>justifyContent</code> from <code>screen</code>. The card moves up, under the clock. Lesson 26.6 shows how to keep it away from there.', 'Add a second button that sets the basket back to 0.'] },
    { id: 'webhabit', title: 'A web habit, and what the phone says', after: 'Common mistakes', expect: 'View config getter callback',
      brief: 'This is React for the web. The phone refuses it. Read the message, then repair it: <code>View</code>, <code>Text</code>, <code>Pressable</code> with <code>onPress</code>.',
      code: fl`
import { useState } from 'react';

export default function App() {
  const [likes, setLikes] = useState(0);
  return (
    <div>
      <p>Cinnamon bun</p>
      <button onClick={() => setLikes(likes + 1)}>❤️ {likes}</button>
    </div>
  );
}
`, notype: true }
  ],
  recap: [
    'Components, props, state and hooks are the same as on the web.',
    'There is no HTML and no CSS: View, Text, Pressable and style objects.',
    'Every text belongs in a Text.',
    'Everything is a flex column until you say otherwise, and nothing scrolls by itself.',
    'The phone draws real views. There is no browser in the app.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-translate', title: 'Translate a product card',
      instructions: fm`
Here is a card from the bakery's website:

~~~
<div class="card">
  <h2>Rye loaf</h2>
  <p>£4.80</p>
  <button onclick="setLiked(!liked)">Like</button>
</div>
~~~

Write it in React Native. The name and the price are texts. The button has the role ‹button› and shows ‹Like›. After a tap it shows ‹Liked›, and after another tap ‹Like› again.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={s.screen}>
      <View style={s.card}>
        <Text style={s.name}>Name of the bread</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#efe4d2' },
  card: { gap: 10, padding: 20, borderRadius: 20, backgroundColor: '#fbf4e8' },
  name: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [liked, setLiked] = useState(false);

  return (
    <View style={s.screen}>
      <View style={s.card}>
        <Text style={s.name}>Rye loaf</Text>
        <Text>£4.80</Text>
        <Pressable accessibilityRole="button" style={s.button} onPress={() => setLiked(!liked)}>
          <Text>{liked ? 'Liked' : 'Like'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#efe4d2' },
  card: { gap: 10, padding: 20, borderRadius: 20, backgroundColor: '#fbf4e8' },
  name: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#ecc9a0' },
});
`,
      tests: `
test('shows the name and the price', async () => {
  expect(screen.getByText('Rye loaf')).toBeOnTheScreen();
  expect(screen.getByText('£4.80')).toBeOnTheScreen();
});
test('the button says Like at the start', async () => {
  expect(screen.getByRole('button', { name: 'Like' })).toBeOnTheScreen();
});
test('a tap changes it to Liked, and back', async () => {
  fireEvent.press(screen.getByRole('button'));
  expect(screen.getByRole('button', { name: 'Liked' })).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button'));
  expect(screen.getByRole('button', { name: 'Like' })).toBeOnTheScreen();
});
`,
      hint: 'useState(false) remembers whether it is liked. The text inside the button depends on it: {liked ? \'Liked\' : \'Like\'}.' },
    { kind: 'native', id: 'rx-zero', title: 'The zero that crashes the app',
      instructions: fm`
With an empty basket, this app shows a red screen. The reason is one line that is harmless on the web. Repair it, so that:

- with an empty basket, there is only the button,
- after the first tap, ‹1 in the basket› is shown.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <View style={s.screen}>
      {count && <Text style={s.badge}>{count} in the basket</Text>}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setCount(count + 1)}>
        <Text>Add a pretzel</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' },
  badge: { fontSize: 20, textAlign: 'center' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#ecc9a0' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <View style={s.screen}>
      {count > 0 && <Text style={s.badge}>{count} in the basket</Text>}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setCount(count + 1)}>
        <Text>Add a pretzel</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' },
  badge: { fontSize: 20, textAlign: 'center' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#ecc9a0' },
});
`,
      tests: `
test('starts without an error, and without a basket text', async () => {
  expect(screen.getByRole('button')).toBeOnTheScreen();
  expect(screen.queryByText(/basket/)).toBeNull();
});
test('shows the number after a tap', async () => {
  fireEvent.press(screen.getByRole('button'));
  expect(screen.getByText('1 in the basket')).toBeOnTheScreen();
});
`,
      hint: 'count && … gives 0 when count is 0, and React draws a 0. false is not drawn. How do you turn the number into true or false?' },
    { kind: 'scenario', type: 'sort', id: 'rx-keep', title: 'Keep it, change it, or leave it out?',
      instructions: '<p>You move code from the web shop into the app. What happens to each part?</p>',
      buckets: ['Keep it', 'Change it', 'Does not work'],
      items: [
        { text: 'const [open, setOpen] = useState(false)', bucket: 'Keep it', why: 'React is React.' },
        { text: '<input value={name} onChange={e => setName(e.target.value)} />', bucket: 'Change it', why: 'TextInput with onChangeText={setName}.' },
        { text: 'document.querySelector(\'.menu\')', bucket: 'Does not work', why: 'There is no document. Use refs and state.' },
        { text: 'A function that adds up the basket', bucket: 'Keep it', why: 'Pure JavaScript. Share it between both.' },
        { text: 'display: grid', bucket: 'Change it', why: 'Build it with rows and columns, or with a list with numColumns.' },
        { text: 'fetch(\'https://…/menu\')', bucket: 'Keep it', why: 'fetch exists on the phone too.' },
        { text: '<Link to="/bread/7">', bucket: 'Change it', why: 'Expo Router has a Link with href.' },
        { text: 'localStorage.setItem(…)', bucket: 'Does not work', why: 'It belongs to the browser. Lesson 26.16 shows the storage of a phone.' }
      ],
      hint: 'Does it need the browser? Does it draw something? Or is it only logic?' }
  ],
  quiz: [
    { q: 'What do you use for a text in React Native?', options: ['<Text>', '<p>', 'Nothing, just write it into a View'], answer: 0, explain: 'A text directly in a View stops the app with a red screen.' },
    { q: 'In which direction do children of a View go, if you say nothing?', options: ['From top to bottom', 'From left to right', 'On top of each other'], answer: 0, explain: 'flexDirection starts as "column".' },
    { q: 'What does onChangeText give you?', options: ['The new text', 'An event with target.value', 'Nothing'], answer: 0, explain: 'So you can write onChangeText={setName}.' },
    { q: 'What does padding: 12 mean on a phone?', options: ['12 points, the same size on all screens', '12 pixels', '12 percent'], answer: 0, explain: 'A sharp screen uses 2 or 3 pixels for each point.' },
    { q: 'What is in a finished React Native app?', options: ['Real views of the phone, and an engine for your JavaScript', 'A browser that shows your website', 'Swift and Kotlin code translated from your JavaScript'], answer: 0, explain: 'The engine is Hermes. The JavaScript stays JavaScript.' }
  ],
  project: { kind: 'native', id: 'rx-opening', title: 'Is the bakery open?',
    instructions: fm`
Build a small screen for the shop. It shows:

- the name ‹Little Oven› as a title with ‹accessibilityRole="header"›,
- the hour, which starts at ‹It is 6:00›,
- two buttons, ‹Earlier› and ‹Later›, that change the hour by one,
- ‹Open› from 7 to 17 (including 17:00), and ‹Closed› at all other times.

After 23 comes 0, and before 0 comes 23.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [hour, setHour] = useState(6);

  return (
    <View style={s.screen}>
      <Text style={s.time}>It is {hour}:00</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 24, backgroundColor: '#efe4d2' },
  title: { fontSize: 28, fontWeight: '700', color: '#3a2a1c' },
  time: { fontSize: 20, color: '#5c4a38' },
});
`,
    solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [hour, setHour] = useState(6);
  const open = hour >= 7 && hour <= 17;

  return (
    <View style={s.screen}>
      <Text accessibilityRole="header" style={s.title}>Little Oven</Text>
      <Text style={s.time}>It is {hour}:00</Text>
      <Text style={[s.state, open ? s.open : s.closed]}>{open ? 'Open' : 'Closed'}</Text>
      <View style={s.row}>
        <Button label="Earlier" onPress={() => setHour((hour + 23) % 24)} />
        <Button label="Later" onPress={() => setHour((hour + 1) % 24)} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 24, backgroundColor: '#efe4d2' },
  title: { fontSize: 28, fontWeight: '700', color: '#3a2a1c' },
  time: { fontSize: 20, color: '#5c4a38' },
  state: { fontSize: 34, fontWeight: '700' },
  open: { color: '#3f6b3a' },
  closed: { color: '#a03a26' },
  row: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
    tests: `
const later = async (n) => { for (let i = 0; i < n; i++) fireEvent.press(screen.getByRole('button', { name: 'Later' })); };
test('a title for screen readers', async () => { expect(screen.getByRole('header', { name: 'Little Oven' })).toBeOnTheScreen(); });
test('6:00 is closed', async () => { expect(screen.getByText('It is 6:00')).toBeOnTheScreen(); expect(screen.getByText('Closed')).toBeOnTheScreen(); });
test('7:00 is open', async () => { await later(1); expect(screen.getByText('It is 7:00')).toBeOnTheScreen(); expect(screen.getByText('Open')).toBeOnTheScreen(); });
test('17:00 is open, 18:00 is closed', async () => { await later(11); expect(screen.getByText('Open')).toBeOnTheScreen(); await later(1); expect(screen.getByText('Closed')).toBeOnTheScreen(); });
test('after 23 comes 0', async () => { await later(18); expect(screen.getByText('It is 0:00')).toBeOnTheScreen(); });
test('before 0 comes 23', async () => { for (let i = 0; i < 7; i++) fireEvent.press(screen.getByRole('button', { name: 'Earlier' })); expect(screen.getByText('It is 23:00')).toBeOnTheScreen(); });
`,
    hint: '(hour + 1) % 24 goes from 23 to 0. For the way back, add 23 and not minus 1: (hour + 23) % 24. "Open" is not a state of its own. Calculate it from the hour.' }
});
