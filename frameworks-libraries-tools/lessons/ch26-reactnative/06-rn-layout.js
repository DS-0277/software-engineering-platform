{
const oldFlex = {
  id: 'rn-flex', title: 'Write the layout yourself',
  instructions: '<p>Nothing explains Flexbox better than writing its arithmetic, in plain JavaScript. Write <code>layout(style, children)</code> for one container of fixed size <code>style.width × style.height</code> with children <code>{ w, h, flex? }</code>. Rules:</p><ul><li><code>flexDirection</code> defaults to <code>\'column\'</code> (not row like the web).</li><li>Children are placed one after another along the main axis starting at 0 (ignore justifyContent), with <code>style.gap</code> (default 0) between them.</li><li>Children with <code>flex &gt; 0</code> share the remaining main-axis space (container size minus fixed children and gaps) in proportion to <code>flex</code>; their own main size is ignored. Remaining space never goes below 0.</li><li>Cross axis: if <code>alignItems</code> is <code>\'stretch\'</code> (the default) a child fills the container\'s cross size, otherwise it keeps its own.</li></ul><p>Return <code>[{ x, y, w, h }]</code>, one box per child.</p>'
};
window.LESSONS.push({
  id: 'rn-layout',
  title: 'Layout and screen sizes',
  summary: 'Flexbox on a phone: columns and rows, who takes the rest of the space, gaps, alignment and things on top of each other; safe areas around the camera and the home bar; and one page that fits on a small phone, a tablet and with very large text.',
  sections: [
    { heading: 'The problem', html: fm`
On your phone, the order page is perfect. On the small phone of your aunt, the button is outside of the screen. On a tablet, the text runs in lines of forty centimetres. On an iPhone, the title hides behind the camera, and with large text, the price falls out of its row.

Nobody can design for each phone. But you can say which parts are fixed, which part takes the rest, and what happens when there is too little.` },
    { heading: 'How it works', html: fm`
Every ‹View› is a Flexbox container. Four questions decide each layout:

**1. In which direction?** ‹flexDirection: 'column'› is the start, ‹'row'› puts things next to each other. The chosen direction is the **main axis**, the other one is the **cross axis**.

**2. Who takes the rest?** ‹flex: 1› means: take the space that is left. With ‹flex: 1› and ‹flex: 2›, the second gets twice as much. Without ‹flex›, a child is as large as its content.

**3. How are they spread?**

<table><tr><th>Style</th><th>What it does</th></tr><tr><td>‹justifyContent›</td><td>Along the main axis: ‹'center'›, ‹'flex-end'›, ‹'space-between'›</td></tr><tr><td>‹alignItems›</td><td>Across it: ‹'stretch'› is the start, also ‹'center'›, ‹'flex-start'›</td></tr><tr><td>‹alignSelf›</td><td>The same for one child</td></tr><tr><td>‹gap: 12›</td><td>Space between the children, and none at the edges</td></tr><tr><td>‹flexWrap: 'wrap'›</td><td>Start a new line when a row is full</td></tr></table>

**4. What lies on top?** ‹position: 'absolute'› with ‹top›, ‹right›, ‹bottom› or ‹left› takes a child out of the row and places it relative to its parent. That is how the badge gets into the corner of a photo.

**Safe areas.** Modern apps draw on the whole glass. The camera, the clock and the bar at the bottom lie on top. ‹react-native-safe-area-context› tells you how much room they need:

- ‹<SafeAreaView style={{ flex: 1 }}>› adds it as padding. ‹edges={['top']}› limits it to one side.
- ‹const insets = useSafeAreaInsets()› gives you the numbers, for example for a bar whose **colour** reaches to the edge while its **buttons** do not.

**Different sizes.** ‹const { width } = useWindowDimensions()› gives you the size of the window, and draws again when it changes. Ask for the width, not for "is it a tablet?": a tablet can show two apps next to each other.` },
    { heading: 'Under the hood', html: fm`
React Native has its own layout engine, **Yoga**, written in C++. It calculates the same thing on iOS, Android and in this browser (here, the browser does it itself). Your components become a tree of boxes. Yoga goes through it and gives each box its place in points. Only then are the views moved.

**The question "how large may you be?" goes down, and the answer comes up.** A parent offers its space. Children without ‹flex› say what they need. What is left goes to those with ‹flex›.

From this follow the two most common surprises:

- **‹flex: 1› does nothing.** The space that is left is only known if the parent has a height. The parent needs ‹flex: 1› too, and its parent as well, up to the screen. One box without it breaks the **chain**.
- **A long text pushes the price out of the row.** By default, in React Native children do not shrink (‹flexShrink: 0›; on the web it is 1). Give the text ‹flex: 1› or ‹flexShrink: 1›, and it wraps.

**Points and pixels.** The result is rounded to whole pixels of the screen. The thinnest line that a phone can draw is ‹StyleSheet.hairlineWidth›.` },
    { heading: 'Worked example', html: fm`
The order page: a header as high as its text, a middle part with the rest, and a bar at the bottom. On a wide window, photo and text stand next to each other.

Look at three places in the code: ‹flex: 1› from the screen down to the scrolling part, ‹paddingBottom: insets.bottom + 12› in the bar, and ‹wide› as one line that decides the direction. Change the phone to a tablet, and the text to "Largest".` },
    { heading: 'In real tools', html: fm`
- **The element inspector** in the developer menu shows the box, the margin and the padding of what you tap.
- **Try it with a border.** ‹borderWidth: 1, borderColor: 'red'› on a doubtful box shows in a second where it ends.
- **‹aspectRatio: 3 / 2›**, ‹minWidth›, ‹maxWidth› and ‹'50%'› work as on the web. Grid does not exist.
- **[yogalayout.dev](https://www.yogalayout.dev/playground)** has a playground for the engine.
- **Android 16 and newer** always draw edge to edge. You cannot switch it off any more, so safe areas matter there too.` },
    { heading: 'Common mistakes', html: fm`
- **‹height: 667›**, the height of one phone from ten years ago.
- **‹paddingTop: 44›** for the clock. The number differs from phone to phone. Ask for the insets.
- **‹SafeAreaView› from ‹react-native›.** It is old, and only works on iOS. Take the one from ‹react-native-safe-area-context›.
- **A fixed height for a row with text.** With large text, the letters are cut off. Use ‹minHeight› and padding.
- **‹Dimensions.get('window')› outside of a component.** The number is from the start of the app and does not follow a rotation or a window that is resized.
- **A row of five buttons.** On a small phone, there is no room. Wrap or scroll.` },
    { heading: 'Best practices', html: fm`
- Before you write a style, draw three boxes on paper: fixed, rest, fixed.
- Use ‹gap› and not margins on every child.
- Limit long lines: ‹maxWidth: 640› and ‹alignSelf: 'center'›.
- Look at every page three times: smallest phone, tablet, largest text.` }
  ],
  apps: [
    { id: 'orderpage', title: 'One page, all sizes', after: 'Worked example', knobs: ['size', 'text', 'os'],
      brief: 'The bar at the bottom keeps its height, the middle takes the rest. Switch to a tablet and to large text.',
      code: fl`
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function App() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 600;

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Text style={s.title}>Your order</Text>
      </View>

      <ScrollView style={s.middle} contentContainerStyle={[s.content, wide && s.sideBySide]}>
        <View style={[s.photo, wide && s.photoWide]}>
          <Text style={s.emoji}>🎂</Text>
          <View style={s.badge}><Text style={s.badgeText}>2</Text></View>
        </View>
        <View style={s.lines}>
          <Line name="Birthday cake with candles, cherries and a long name" price="£48.00" />
          <Line name="Delivery" price="£3.50" />
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: insets.bottom + 12 }]}>
        <Text style={s.total}>£51.50</Text>
        <Pressable accessibilityRole="button" style={s.pay}><Text style={s.payText}>Pay</Text></Pressable>
      </View>
    </View>
  );
}

function Line({ name, price }: { name: string; price: string }) {
  return (
    <View style={s.line}>
      <Text style={s.name}>{name}</Text>
      <Text style={s.price}>{price}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  header: { padding: 16, backgroundColor: '#e3c79e' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  middle: { flex: 1 },
  content: { padding: 16, gap: 16 },
  sideBySide: { flexDirection: 'row', maxWidth: 760, alignSelf: 'center' },
  photo: { height: 170, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e7b9a3' },
  photoWide: { width: 260 },
  emoji: { fontSize: 80 },
  badge: { position: 'absolute', top: 10, right: 10, minWidth: 30, padding: 5, borderRadius: 15, alignItems: 'center', backgroundColor: '#a8481c' },
  badgeText: { color: '#fff6e8', fontWeight: '700' },
  lines: { flexShrink: 1, gap: 10 },
  line: { flexDirection: 'row', gap: 12 },
  name: { flex: 1, fontSize: 16, color: '#3a2a1c' },
  price: { fontSize: 16, color: '#3a2a1c' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, paddingHorizontal: 16, backgroundColor: '#3f5b4b' },
  total: { fontSize: 20, fontWeight: '700', color: '#fbf4e6' },
  pay: { paddingVertical: 12, paddingHorizontal: 32, borderRadius: 12, backgroundColor: '#e3c79e' },
  payText: { fontSize: 16, fontWeight: '700', color: '#3a2a1c' },
});
`,
      tryit: ['Remove <code>flex: 1</code> from <code>name</code>. The price leaves the screen.', 'Remove <code>flex: 1</code> from <code>middle</code>, then from <code>screen</code>. Where does the bar go?', 'Write <code>padding: 12</code> only, without the inset, in the bar. The line of the phone now lies on the button.', 'Put <code>borderWidth: 1</code> on <code>lines</code> and on <code>line</code>, to see the boxes.'] }
  ],
  recap: [
    'Everything is Flexbox, and the main axis starts as a column.',
    'flex: 1 takes the rest, but only if the chain up to the screen has it too.',
    'Children do not shrink by themselves: long texts in a row need flex: 1.',
    'Safe areas come from react-native-safe-area-context, never from a fixed number.',
    'Decide by the width of the window, not by the kind of device.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-delivery', title: 'Repair the delivery card',
      instructions: fm`
On this page, the address runs out of the screen, and the button is under the text and not at the bottom. Change only styles, so that:

- the address wraps, and stays inside the card,
- there is a gap of 12 between the house and the address,
- the button sits at the bottom, 16 above the edge of the safe area, across the full width (minus the padding of 16).`,
      starter: fl`
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaView style={s.safe}>
      <View testID="page" style={s.page}>
        <View style={s.card}>
          <Text style={s.icon}>🏡</Text>
          <Text style={s.address}>Riverside Street 128, second floor, next to the old pharmacy</Text>
        </View>
        <Pressable accessibilityRole="button" style={s.button}>
          <Text style={s.buttonText}>Deliver here</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#efe4d2' },
  page: { padding: 16 },
  card: { flexDirection: 'row', padding: 16, borderRadius: 16, backgroundColor: '#fbf4e8' },
  icon: { fontSize: 30 },
  address: { fontSize: 16, color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      solution: fl`
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaView style={s.safe}>
      <View testID="page" style={s.page}>
        <View style={s.card}>
          <Text style={s.icon}>🏡</Text>
          <Text style={s.address}>Riverside Street 128, second floor, next to the old pharmacy</Text>
        </View>
        <Pressable accessibilityRole="button" style={s.button}>
          <Text style={s.buttonText}>Deliver here</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#efe4d2' },
  page: { flex: 1, padding: 16, justifyContent: 'space-between' },
  card: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 16, backgroundColor: '#fbf4e8' },
  icon: { fontSize: 30 },
  address: { flex: 1, fontSize: 16, color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: `
const box = t => phone.layout(typeof t === 'string' ? screen.getByText(t) : t), near = (a, b) => Math.abs(a - b) <= 1;
test('the address wraps inside the card', async () => { const a = box(screen.getByText(/Riverside/)); expect(a.height).toBeGreaterThan(30); expect(a.x + a.width <= 360 - 32 + 1).toBe(true); });
test('a gap of 12 after the house', async () => { const a = box(screen.getByText(/Riverside/)), i = box('🏡'); expect(near(a.x - i.x - i.width, 12)).toBe(true); });
test('the button is at the bottom', async () => { const b = box(screen.getByRole('button')); expect(near(b.y + b.height, 700 - 28 - 16)).toBe(true); });
test('the button is as wide as the page allows', async () => { expect(near(box(screen.getByRole('button')).width, 328)).toBe(true); });
`,
      hint: 'The chain: safe has flex: 1, page does not. Then justifyContent: \'space-between\' pushes the two apart. The address needs flex: 1 so that it takes only what is left.' },
    Object.assign(oldFlex, {
      starter: `function layout(style, children) {
  return children.map(c => ({ x: 0, y: 0, w: c.w, h: c.h }));
}`,
      solution: `function layout(style, children) {
  const row = (style.flexDirection || 'column') === 'row';
  const main = row ? style.width : style.height, cross = row ? style.height : style.width;
  const gap = style.gap || 0, stretch = (style.alignItems || 'stretch') === 'stretch';
  const fixed = children.filter(c => !(c.flex > 0)).reduce((a, c) => a + (row ? c.w : c.h), 0);
  const flexSum = children.reduce((a, c) => a + (c.flex > 0 ? c.flex : 0), 0);
  const free = Math.max(0, main - fixed - gap * Math.max(0, children.length - 1));
  let pos = 0;
  return children.map(c => {
    const m = c.flex > 0 ? free * c.flex / flexSum : (row ? c.w : c.h);
    const cr = stretch ? cross : (row ? c.h : c.w);
    const box = row ? { x: pos, y: 0, w: m, h: cr } : { x: 0, y: pos, w: cr, h: m };
    pos += m + gap;
    return box;
  });
}`,
      tests: `
        test('column by default, stretch', () => assertEqual(layout({ width: 300, height: 600 }, [{ w: 50, h: 40 }, { w: 80, h: 60 }]), [{ x: 0, y: 0, w: 300, h: 40 }, { x: 0, y: 40, w: 300, h: 60 }]));
        test('row with flex spacer', () => assertEqual(layout({ width: 300, height: 56, flexDirection: 'row', alignItems: 'center' }, [{ w: 56, h: 56 }, { w: 0, h: 0, flex: 1 }, { w: 32, h: 32 }]), [{ x: 0, y: 0, w: 56, h: 56 }, { x: 56, y: 0, w: 212, h: 0 }, { x: 268, y: 0, w: 32, h: 32 }]));
        test('gap', () => assertEqual(layout({ width: 100, height: 100, gap: 10 }, [{ w: 10, h: 20 }, { w: 10, h: 20 }]).map(b => b.y), [0, 30]));
        test('flex shares', () => assertEqual(layout({ width: 100, height: 300 }, [{ w: 0, h: 0, flex: 1 }, { w: 0, h: 0, flex: 2 }]).map(b => b.h), [100, 200]));
        test('no negative space', () => assertEqual(layout({ width: 50, height: 50, flexDirection: 'row' }, [{ w: 60, h: 10 }, { w: 0, h: 0, flex: 1 }])[1].w, 0));
      `,
      hint: 'Swap width and height depending on the direction and do the maths on "main" and "cross".' }),
    { kind: 'scenario', type: 'choice', id: 'rx-flexchain', title: 'The list has no height',
      instructions: '<p>A page consists of <code>SafeAreaView</code> (flex: 1) → <code>View</code> (padding: 16) → <code>FlatList</code> (flex: 1). The list is not visible. Why?</p>',
      options: [
        { text: 'The View in the middle has no flex: 1, so there is no space that the list could take', why: 'The chain is broken there.' },
        { text: 'A FlatList must not have flex', why: 'It may, and mostly it should.' },
        { text: 'SafeAreaView hides its content', why: 'It only adds padding.' },
        { text: 'The padding is too large', why: '16 points are little.' }
      ], answer: 0, hint: 'Go from the screen down and ask at each box: how high are you, and who says so?' }
  ],
  quiz: [
    { q: 'Three children have flex 1, 1 and 2, and there are 400 points. How much does the last one get?', options: ['200', '133', '400'], answer: 0, explain: 'Four parts of 100, two of them for the last one.' },
    { q: 'You want something in the middle of a column, from left to right. Which style?', options: ['alignItems: \'center\'', 'justifyContent: \'center\'', 'textAlign: \'center\' on the View'], answer: 0, explain: 'In a column, left to right is the cross axis.' },
    { q: 'A long name pushes the price out of the row. What helps?', options: ['flex: 1 on the name', 'A smaller font', 'flex: 1 on the price'], answer: 0, explain: 'Then the name gets what the price leaves, and wraps.' },
    { q: 'How do you keep a title away from the camera?', options: ['With the insets of the safe area', 'With paddingTop: 44', 'With StatusBar.hide()'], answer: 0, explain: 'The number is different on each phone.' },
    { q: 'What decides whether you show two columns?', options: ['The width of the window', 'The name of the device', 'Whether it is an iPad'], answer: 0, explain: 'A tablet can show your app in a third of its screen.' }
  ],
  project: { kind: 'native', id: 'rx-seats', title: 'A plan of the café', knobs: ['size', 'text'],
    instructions: fm`
Build the page where people choose a seat in the bakery's café.

- At the top, below the safe area, the title ‹Choose a seat›.
- In the middle, 12 seats as buttons, named ‹1› to ‹12›. They stand in rows and wrap by themselves (‹flexWrap›). Each one is at least 60 by 60, and there are at least 3 in a row on a phone.
- At the bottom, a bar across the full width, down to the edge of the screen. It has the testID ‹bar› and shows ‹No seat yet› or, after a tap, for example ‹Seat 7›.
- The text in the bar is above the bottom inset.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const seats = Array.from({ length: 12 }, (_, i) => i + 1);

export default function App() {
  const insets = useSafeAreaInsets();
  return (
    <View style={s.screen}>
      <Text style={s.title}>Choose a seat</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', padding: 16, color: '#3a2a1c' },
});
`,
    solution: fl`
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const seats = Array.from({ length: 12 }, (_, i) => i + 1);

export default function App() {
  const insets = useSafeAreaInsets();
  const [seat, setSeat] = useState<number | null>(null);

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <Text style={s.title}>Choose a seat</Text>
      <ScrollView style={s.middle} contentContainerStyle={s.room}>
        {seats.map(n => (
          <Pressable key={n} accessibilityRole="button" onPress={() => setSeat(n)} style={[s.seat, n === seat && s.chosen]}>
            <Text style={[s.number, n === seat && s.chosenText]}>{n}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View testID="bar" style={[s.bar, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={s.barText}>{seat === null ? 'No seat yet' : 'Seat ' + seat}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', padding: 16, color: '#3a2a1c' },
  middle: { flex: 1 },
  room: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, padding: 16 },
  seat: { width: 76, minHeight: 76, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fbf4e8' },
  chosen: { backgroundColor: '#a8481c' },
  number: { fontSize: 20, fontWeight: '600', color: '#3a2a1c' },
  chosenText: { color: '#fff6e8' },
  bar: { padding: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 18, fontWeight: '600', color: '#fbf4e6' },
});
`,
    tests: `
const seat = n => screen.getByRole('button', { name: String(n) }), at = e => phone.layout(e);
test('the title is below the camera', async () => { expect(at(screen.getByText('Choose a seat')).y >= 50).toBe(true); });
test('12 large seats', async () => { for (let n = 1; n <= 12; n++) { const b = at(seat(n)); expect(b.width >= 60 && b.height >= 60).toBe(true); } });
test('at least 3 in a row, and several rows', async () => { expect(at(seat(3)).y).toBe(at(seat(1)).y); expect(at(seat(12)).y).toBeGreaterThan(at(seat(1)).y); });
test('nothing stands out of the screen', async () => { for (let n = 1; n <= 12; n++) { const b = at(seat(n)); expect(b.x >= 0 && b.x + b.width <= 360).toBe(true); } });
test('the bar reaches the edges, its text does not', async () => {
  const b = at(screen.getByTestId('bar')); expect(b.width).toBe(360); expect(Math.round(b.y + b.height)).toBe(700);
  const t = at(screen.getByText('No seat yet')); expect(t.y + t.height <= 672).toBe(true);
});
test('it shows the seat', async () => { fireEvent.press(seat(7)); expect(screen.getByText('Seat 7')).toBeOnTheScreen(); expect(screen.queryByText('No seat yet')).toBeNull(); });
`,
    hint: 'Three parts in a column: title, a ScrollView with flex: 1, bar. The row and the wrapping belong into contentContainerStyle of the ScrollView. In the bar: paddingBottom: insets.bottom + 14.' }
});
}
