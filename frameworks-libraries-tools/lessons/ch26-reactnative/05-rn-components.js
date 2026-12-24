{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  content: { padding: 16, gap: 14 },
  card: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#fbf4e8' },
  photo: { width: '100%', height: 150 },
  body: { padding: 14, gap: 4 },
  name: { fontSize: 20, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 15, color: '#5c4a38' },
  button: { minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: '#a8481c' },
  pressed: { opacity: 0.7 },
  off: { backgroundColor: '#b8a896' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-components',
  title: 'Core components: the building blocks',
  summary: 'View, Text, Image, Pressable, ScrollView, Switch, Modal and a few more: what each one does, how a Pressable shows that it is pressed, and how to make your own components from them. You take a real screen apart and build one.',
  sections: [
    { heading: 'The problem', html: fm`
You look at a screen of a good app: a photo with a badge, a name, a price, a button. On the web you would reach for one of a hundred HTML tags. In React Native, there are about twenty components, and you need only eight of them every day.

But the few have their own rules. Why does the photo not show? Why does the button not react visibly? Why can I not scroll to the end?` },
    { heading: 'How it works', html: fm`
<table><tr><th>Component</th><th>What it does</th><th>Good to know</th></tr><tr><td>‹View›</td><td>A box: arranges, colours, rounds corners</td><td>No text inside it</td></tr><tr><td>‹Text›</td><td>All text</td><td>‹numberOfLines={2}› cuts it off with "…"</td></tr><tr><td>‹Image›</td><td>A picture</td><td>From the internet: needs a size</td></tr><tr><td>‹Pressable›</td><td>Everything that can be tapped</td><td>Has no look of its own</td></tr><tr><td>‹TextInput›</td><td>Typing</td><td>[[#rn-forms|Lesson 26.8]]</td></tr><tr><td>‹ScrollView›</td><td>Content higher than the screen</td><td>Draws everything at once: only for short pages</td></tr><tr><td>‹FlatList›</td><td>Long lists</td><td>[[#rn-lists|Lesson 26.7]]</td></tr><tr><td>‹Switch›</td><td>On and off</td><td>Looks like the system's own</td></tr><tr><td>‹ActivityIndicator›</td><td>The turning circle</td><td>For short waiting</td></tr><tr><td>‹Modal›</td><td>Something over the whole screen</td><td>For pages, better use the router</td></tr></table>

**Pressable** knows more than ‹onPress›:

- ‹style› can be a function: ‹style={({ pressed }) => [s.button, pressed && s.pressed]}›. So the button answers while the finger is on it.
- ‹disabled› switches it off. Give it another look too. It does not get one by itself.
- ‹hitSlop={12}› makes the area that reacts larger than what you see. Good for small icons.
- ‹onLongPress› for a long press.
- ‹android_ripple={{ color: '#0002' }}› adds the round wave that people know from Android.

**Styles in a list.** ‹style={[s.button, off && s.off]}› puts several together. The later one wins, and ‹false› is ignored.

**Not components, but functions:** ‹Alert.alert('Remove?', …)› shows the dialog of the system, ‹Share.share({ message })› opens the share sheet, ‹Linking.openURL('tel:…')› opens another app.` },
    { heading: 'Under the hood', html: fm`
Each of these names stands for a view of the system. ‹View› is a ‹UIView› on the iPhone and a ‹ViewGroup› on Android. ‹Switch› is the real switch of the phone. That is why it changes its look when a new version of iOS comes out, without any work for you.

**A Text inside a Text** is something else than a ‹View› in a ‹View›. The inner one does not become a view, but a stretch of the same text with another style. So this wraps like one sentence:

~~~
<Text>Ready at <Text style={{ fontWeight: '700' }}>10:00</Text> in our shop.</Text>
~~~

**Why must a picture from the internet have a size?** The layout is calculated before the picture arrives. A browser makes room later, and the page jumps. React Native does not guess: without a size it is 0 by 0. A picture from your own project, ‹require('@/assets/bread.png')›, is known when the app is built, so it brings its size with it. With ‹aspectRatio: 3 / 2› and a width, you are independent of the screen.

**Your own components** are not worse than the built-in ones. A ‹BreadCard› costs nothing extra on the screen: only the core components in it become views.` },
    { heading: 'Worked example', html: fm`
A product page made of two components of our own: ‹Button› and ‹BreadCard›. It runs below.

- ‹Button› takes a ‹label›, ‹onPress› and ‹disabled›. How it looks is decided in **one** place for the whole app.
- ‹BreadCard› gets a bread and a function. It does not know what a basket is.
- With ‹accessibilityState={{ disabled }}›, a screen reader says that the button is switched off.` },
    { heading: 'In real tools', html: fm`
- **Expo Image** replaces ‹Image› in most apps: it keeps pictures on the phone and shows a preview while loading ([[#rn-lists|next lessons]]).
- **Expo UI** has the native controls of both systems, for example menus and date pickers ([[#rn-platforms|lesson 26.11]]).
- **‹expo-symbols›** and **‹@expo/vector-icons›** bring icons.
- In older code you find ‹TouchableOpacity› and ‹Button›. They still work. ‹Pressable› can do more than both.` },
    { heading: 'Common mistakes', html: fm`
- **A ‹Pressable› inside a ‹Pressable›.** Which one is meant? Make the card pressable, or the button in it, or place them next to each other.
- **‹onPress={add()}›** calls the function while drawing. Write ‹onPress={add}› or ‹onPress={() => add(bread)}›.
- **A ‹ScrollView› that does not scroll**, because its parent has no fixed height. The parent needs ‹flex: 1›.
- **Padding on the ‹ScrollView› itself.** Then the content is cut off at the edge while scrolling. Use ‹contentContainerStyle›.
- **An icon without words.** A screen reader says only "button". Add ‹accessibilityLabel="Close"›.` },
    { heading: 'Best practices', html: fm`
- Build ‹Button›, ‹Card› and ‹Title› in the first week, and use only them.
- Give data down, and functions for events. A card that changes the basket itself cannot be used a second time.
- At least 44 by 44 points for everything that can be tapped.
- Show within a tenth of a second that a tap has arrived.` }
  ],
  apps: [
    { id: 'components', title: 'Two components of your own', after: 'Worked example', knobs: ['os', 'text'],
      brief: 'Hold the button down: it gets lighter. Tap it until the bread is sold out.',
      code: fl`
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ButtonProps = { label: string; onPress: () => void; disabled?: boolean };

function Button({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, pressed && s.pressed, disabled && s.off]}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

type Bread = { name: string; about: string; photo: string; left: number };

function BreadCard({ bread, onAdd }: { bread: Bread; onAdd: () => void }) {
  return (
    <View style={s.card}>
      <Image source={{ uri: bread.photo }} style={s.photo} accessibilityLabel={bread.name} />
      <View style={s.body}>
        <Text style={s.name}>{bread.name}</Text>
        <Text style={s.text} numberOfLines={2}>{bread.about}</Text>
        <Text style={s.text}>
          <Text style={{ fontWeight: '700' }}>{bread.left}</Text> left today
        </Text>
        <Button label={bread.left > 0 ? 'Add to basket' : 'Sold out'} disabled={bread.left === 0} onPress={onAdd} />
      </View>
    </View>
  );
}

export default function App() {
  const [left, setLeft] = useState(3);
  const bread = {
    name: 'Croissant',
    about: 'Butter, flour, 24 hours of patience. Best eaten on the way home, still warm.',
    photo: 'https://img.littleoven.example/croissant.jpg',
    left,
  };

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.content}>
        <BreadCard bread={bread} onAdd={() => setLeft(left - 1)} />
      </ScrollView>
    </SafeAreaView>
  );
}

${S}`,
      tests: "test('sold out', async () => { for (let i = 0; i < 3; i++) fireEvent.press(screen.getByRole('button')); expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled(); });",
      tryit: ['Set the text size to <b>Largest</b>. What still fits, and why?', 'Take <code>height: 150</code> away from <code>photo</code>. The picture disappears.', 'Use <code>BreadCard</code> a second time, with a pretzel. (The address <code>…/pretzel.jpg</code> works.)', 'Write <code>numberOfLines={1}</code>.'] }
  ],
  recap: [
    'About twenty core components; View, Text, Image and Pressable are the ones you need all day.',
    'Pressable has no look: style it, also for pressed and disabled.',
    'Pictures from the internet need a size.',
    'ScrollView is for short pages, FlatList for long lists.',
    'Make your own components early. They get data and give events back.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-stepper', title: 'A stepper for the quantity',
      instructions: fm`
Complete the component ‹Stepper›. It shows two buttons with the number between them.

- It gets ‹value›, ‹min›, ‹max› and ‹onChange›, and has **no state of its own**.
- The buttons show ‹−› and ‹+›. A screen reader needs words, so give them ‹accessibilityLabel› ‹Less› and ‹More›.
- At ‹min›, the left button is ‹disabled›, at ‹max› the right one.
- The app below starts with 1, and allows 1 to 5.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type StepperProps = { value: number; min: number; max: number; onChange: (value: number) => void };

function Stepper({ value, min, max, onChange }: StepperProps) {
  return (
    <View style={s.row}>
      <Text style={s.number}>{value}</Text>
    </View>
  );
}

export default function App() {
  const [count, setCount] = useState(1);
  return (
    <View style={s.screen}>
      <Text style={s.title}>Baguettes</Text>
      <Stepper value={count} min={1} max={5} onChange={setCount} />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  number: { fontSize: 24, minWidth: 40, textAlign: 'center', color: '#3a2a1c' },
  step: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#a8481c' },
  off: { backgroundColor: '#c9b8a2' },
  sign: { fontSize: 24, color: '#fff6e8' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type StepperProps = { value: number; min: number; max: number; onChange: (value: number) => void };

function Step({ sign, label, disabled, onPress }: { sign: string; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.step, disabled && s.off]}>
      <Text style={s.sign}>{sign}</Text>
    </Pressable>
  );
}

function Stepper({ value, min, max, onChange }: StepperProps) {
  return (
    <View style={s.row}>
      <Step sign="−" label="Less" disabled={value <= min} onPress={() => onChange(value - 1)} />
      <Text style={s.number}>{value}</Text>
      <Step sign="+" label="More" disabled={value >= max} onPress={() => onChange(value + 1)} />
    </View>
  );
}

export default function App() {
  const [count, setCount] = useState(1);
  return (
    <View style={s.screen}>
      <Text style={s.title}>Baguettes</Text>
      <Stepper value={count} min={1} max={5} onChange={setCount} />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  number: { fontSize: 24, minWidth: 40, textAlign: 'center', color: '#3a2a1c' },
  step: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#a8481c' },
  off: { backgroundColor: '#c9b8a2' },
  sign: { fontSize: 24, color: '#fff6e8' },
});
`,
      tests: `
const more = () => screen.getByRole('button', { name: 'More' }), less = () => screen.getByRole('button', { name: 'Less' });
test('starts at 1, and Less is off', async () => { expect(screen.getByText('1')).toBeOnTheScreen(); expect(less()).toBeDisabled(); expect(more()).toBeEnabled(); });
test('More and Less work', async () => { fireEvent.press(more()); fireEvent.press(more()); expect(screen.getByText('3')).toBeOnTheScreen(); fireEvent.press(less()); expect(screen.getByText('2')).toBeOnTheScreen(); });
test('stops at 5', async () => { for (let i = 0; i < 6; i++) fireEvent.press(more()); expect(screen.getByText('5')).toBeOnTheScreen(); expect(more()).toBeDisabled(); });
test('large enough for a thumb', async () => { const b = phone.layout(more()); expect(b.width >= 44 && b.height >= 44).toBe(true); });
`,
      hint: 'onPress={() => onChange(value + 1)} asks the parent for the next number. disabled={value >= max} switches the button off.' },
    { kind: 'native', id: 'rx-pressnow', title: 'Pressed too early',
      instructions: fm`
This app shows a red screen: "Too many re-renders". And if you repair that, two smaller mistakes are left. Repair all three:

1. The app starts, and the button adds 1.
2. The page can be scrolled to the end: all 12 opening hours can be reached. (Now the text is simply cut off.)
3. The button with the cross has a name for screen readers: ‹Close›.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => {}}>
        <Text style={s.buttonText}>✕</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={s.button} onPress={setCount(count + 1)}>
        <Text style={s.buttonText}>Interested: {count}</Text>
      </Pressable>
      <View>
        {months.map(m => (
          <Text key={m} style={s.month}>{m}: open from 7 to 17, Saturday from 7 to 13, closed on Sunday</Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 60, gap: 12, backgroundColor: '#efe4d2' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
  month: { fontSize: 18, lineHeight: 26, paddingVertical: 10, color: '#3a2a1c' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={s.button} onPress={() => {}}>
        <Text style={s.buttonText}>✕</Text>
      </Pressable>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setCount(count + 1)}>
        <Text style={s.buttonText}>Interested: {count}</Text>
      </Pressable>
      <ScrollView>
        {months.map(m => (
          <Text key={m} style={s.month}>{m}: open from 7 to 17, Saturday from 7 to 13, closed on Sunday</Text>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 60, gap: 12, backgroundColor: '#efe4d2' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
  month: { fontSize: 18, lineHeight: 26, paddingVertical: 10, color: '#3a2a1c' },
});
`,
      tests: `
test('the app starts and counts', async () => { fireEvent.press(screen.getByText('Interested: 0')); expect(screen.getByText('Interested: 1')).toBeOnTheScreen(); });
test('the page scrolls', async () => {
  let e = screen.getByText(/^December/), box = null;
  while (e && !box) { e = e.parentElement; if (e && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 20) box = e; }
  expect(box).toBeTruthy();
});
test('the cross has a name', async () => { expect(screen.getByRole('button', { name: 'Close' })).toBeOnTheScreen(); });
`,
      hint: 'setCount(count + 1) without () => runs at every drawing. The second View should be a ScrollView.' },
    { kind: 'scenario', type: 'sort', id: 'rx-which-component', title: 'Which component?',
      instructions: '<p>Sort each wish by the component that you take.</p>',
      buckets: ['Pressable', 'ScrollView', 'FlatList', 'Alert'],
      items: [
        { text: '300 orders of the last year', bucket: 'FlatList', why: 'Only the visible ones are built.' },
        { text: 'The page "Our story" with four paragraphs', bucket: 'ScrollView', why: 'Short, and everything may exist at once.' },
        { text: 'A card that opens the product', bucket: 'Pressable', why: 'The whole card is one thing to tap.' },
        { text: '"Really delete this address?"', bucket: 'Alert', why: 'The dialog of the system, with two buttons.' },
        { text: 'A round icon with a heart', bucket: 'Pressable', why: 'With hitSlop and an accessibilityLabel.' },
        { text: 'A settings page with nine rows', bucket: 'ScrollView', why: 'Nine is few. It must scroll with large text.' }
      ],
      hint: 'How many rows are there, and what should happen on a tap?' }
  ],
  quiz: [
    { q: 'A picture from the internet does not show, and there is no error. Most likely:', options: ['It has no width and height', 'The format is wrong', 'Image cannot load addresses'], answer: 0, explain: 'Without a size it is 0 by 0.' },
    { q: 'How does a Pressable show that a finger is on it?', options: ['style as a function that gets pressed', 'It gets darker by itself', 'With onPress'], answer: 0, explain: 'style={({ pressed }) => …}' },
    { q: 'What does style={[s.button, off && s.off]} do when off is false?', options: ['It uses only s.button', 'It shows an error', 'It removes all styles'], answer: 0, explain: 'false is ignored in a list of styles.' },
    { q: 'What is hitSlop for?', options: ['A larger area that reacts to the finger', 'More distance between buttons', 'A second tap'], answer: 0, explain: 'What you see stays small.' },
    { q: 'What happens to a Text inside a Text?', options: ['It becomes part of the same text, with its own style', 'It starts a new line', 'It is an error'], answer: 0, explain: 'And it takes over the style of the outer one.' }
  ],
  project: { kind: 'native', id: 'rx-notice', title: 'A notice that can be closed',
    instructions: fm`
Write a component ‹Notice› that the whole app can use, and show two of them.

- Props: ‹title›, ‹children› (anything), and ‹onClose›, which is **optional**.
- The title is a ‹header› for screen readers.
- Only if ‹onClose› is given, there is a button with the label ‹Close›.
- The app shows the notice ‹Holiday› with the text ‹We are closed on Monday.›. It can be closed, and is gone then.
- And the notice ‹Allergies› with the text ‹Ask us about nuts and milk.›. It cannot be closed.`,
    starter: fl`
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type NoticeProps = { title: string; children: ReactNode; onClose?: () => void };

export default function App() {
  return (
    <View style={s.screen}>
      <Text>Two notices should be here.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 70, gap: 12, backgroundColor: '#efe4d2' },
  notice: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 14, borderLeftWidth: 6, borderLeftColor: '#a8481c', backgroundColor: '#fbf4e8' },
  title: { fontSize: 17, fontWeight: '700', color: '#3a2a1c' },
});
`,
    solution: fl`
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type NoticeProps = { title: string; children: ReactNode; onClose?: () => void };

function Notice({ title, children, onClose }: NoticeProps) {
  return (
    <View style={s.notice}>
      <View style={s.body}>
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
        {children}
      </View>
      {onClose && (
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={onClose}>
          <Text style={s.title}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

export default function App() {
  const [holiday, setHoliday] = useState(true);
  return (
    <View style={s.screen}>
      {holiday && (
        <Notice title="Holiday" onClose={() => setHoliday(false)}>
          <Text>We are closed on Monday.</Text>
        </Notice>
      )}
      <Notice title="Allergies">
        <Text>Ask us about nuts and milk.</Text>
      </Notice>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 70, gap: 12, backgroundColor: '#efe4d2' },
  notice: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 14, borderLeftWidth: 6, borderLeftColor: '#a8481c', backgroundColor: '#fbf4e8' },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 17, fontWeight: '700', color: '#3a2a1c' },
});
`,
    tests: `
test('both notices with their texts', async () => {
  expect(screen.getByRole('header', { name: 'Holiday' })).toBeOnTheScreen(); expect(screen.getByRole('header', { name: 'Allergies' })).toBeOnTheScreen();
  expect(screen.getByText('We are closed on Monday.')).toBeOnTheScreen(); expect(screen.getByText('Ask us about nuts and milk.')).toBeOnTheScreen();
});
test('only one can be closed', async () => { expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(1); });
test('closing removes the right one', async () => {
  fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByText('Holiday')).toBeNull(); expect(screen.getByText('Allergies')).toBeOnTheScreen();
});
`,
    hint: '{onClose && <Pressable …>} draws the button only if there is a function. The app remembers with useState whether the holiday notice is still open.' }
});
}
