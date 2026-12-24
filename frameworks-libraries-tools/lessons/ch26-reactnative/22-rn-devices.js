{
window.LESSONS.push({
  id: 'rn-devices',
  title: 'Web, tablets, foldables and desktop',
  summary: 'The same code on a website, on a tablet with two columns, on a phone that unfolds in the middle of an order, and even on a television or a headset. What works by itself, and what you have to do.',
  sections: [
    { heading: 'The problem', html: fm`
Your app looks good on your phone. Then somebody opens it on a tablet: one column of bread, stretched over 30 centimetres. Somebody else unfolds their phone in the middle of an order, and the app jumps to the start page. And the owner asks: "Can we not simply put it on our website?"

All three have the same cause. The app believes that there is **one** screen size, and that it never changes.` },
    { heading: 'How it works', html: fm`
**Ask for the space, not for the device.** "Is this a tablet?" is the wrong question: an app on a tablet may get only a third of the screen, and an unfolded phone is as wide as a small tablet. Ask: "How wide is my window right now?"

~~~
const { width } = useWindowDimensions();
const wide = width >= 600;
~~~

The component is called again when the width changes. So one line is enough for tablets, foldables, windows and the web.

<table><tr><th>Width</th><th>Typical</th><th>Layout</th></tr><tr><td>below 600</td><td>Phone, folded phone, a third of a tablet</td><td>One column, tabs at the bottom</td></tr><tr><td>600 to 840</td><td>Unfolded phone, tablet upright</td><td>List and details side by side</td></tr><tr><td>above 840</td><td>Tablet lying down, computer, website</td><td>Navigation at the side, list, details</td></tr></table>

**For the web,** Expo Router makes a real website from your screens. ‹npx expo export --platform web› writes it into the folder ‹dist›. Each screen has its own address, because each file already has one.` },
    { heading: 'Under the hood', html: fm`
**Unfolding.** When a phone is opened, your app is **not** restarted. It gets a new width, and React draws again. What is in the state stays, **if the component stays at the same place in the tree**. This is a trap:

~~~
return wide ? <TwoColumns><Menu /></TwoColumns> : <Menu />;
~~~

Here ‹Menu› moves to another place. React throws it away and makes a new one: scroll position and search text are gone. Better: always the same tree, and only the style changes. Or keep the state above, in the store or in the address.

**You cannot refuse any more.** Android 17 ignores a fixed orientation and a fixed size on all windows that are wider than 600. On iOS 27, ‹requireFullScreen› no longer helps. Your app **will** be shown in every width.

**The foldable iPhone** (iPhone Duo) can be tested in Device Hub of Xcode, with SDK 58. The most important points: use ‹Stack› and ‹NativeTabs›, so that the system places the bars. Take the distances at the edge from ‹useSafeAreaInsets›, on **all** sides: a bar can also stand at the left or right. For the angle of the hinge there is ‹expo-hinge›.

**On the web,** ‹react-native-web› turns ‹View› into ‹<div>› and ‹Text› into ‹<span>›. It is what this page uses for the phone beside your code. There are three ways to deliver the pages (‹web.output› in the app config):

- ‹"single"›: one empty page, everything is drawn in the browser. Good for tools behind a login.
- ‹"static"›: a finished HTML file for each screen. Search engines like it, and any web server can host it.
- ‹"server"›: the page is made for each visit, with fresh data. Needs a server, stable since SDK 58.

**What a phone does not have.** A computer has a mouse and a keyboard. ‹Pressable› reports ‹onHoverIn› and ‹onFocus›. Use ‹<Link>› instead of ‹router.push› for everything that leads somewhere: then it can be opened in a new tab, and search engines find it.` },
    { heading: 'Worked example', html: fm`
**Menu and details, for all widths.** On the closed phone, a tap shows the bread instead of the list. Press "Fold / unfold" next to the phone while you are looking at a bread: list and bread now stand side by side, and what you wrote into the search field is still there.

The chosen bread is in the state of ‹App›, above both columns. The list is always there, it is only hidden with ‹display: 'none'›.` },
    { heading: 'In real tools', html: fm`
<table><tr><th>Where</th><th>With what</th><th>State</th></tr><tr><td>Web</td><td>Expo, built in</td><td>Ready for real websites</td></tr><tr><td>Apple TV, Android TV</td><td>‹react-native-tvos› with Expo</td><td>Kept up to date with each version</td></tr><tr><td>Meta Quest</td><td>Android build with ‹expo-horizon-core›</td><td>Officially supported since 2026</td></tr><tr><td>Windows</td><td>‹react-native-windows› by Microsoft</td><td>Some versions behind, without Expo</td></tr><tr><td>Mac</td><td>The iPad app runs on Macs with an Apple chip. Or ‹react-native-macos›</td><td>The first way needs no work</td></tr><tr><td>Apple Vision Pro</td><td>The iPad app as a window</td><td>The special version is far behind</td></tr></table>

- **A computer program without the stores?** Many teams put the web version into Electron or Tauri. You know both from [[#desktopapps|the lesson about desktop apps]].
- **Android Studio** has emulators for tablets and foldables, with a button to fold them.
- **Chrome:** Ctrl + Shift + M shows your web version in any width.
- ‹npx eas-cli@latest deploy› puts the website on the hosting of Expo. The folder ‹dist› also works with every other host.` },
    { heading: 'Common mistakes', html: fm`
- **‹Dimensions.get('window')› at the top of a file.** It is read once and stays wrong after unfolding.
- **‹if (Platform.isPad)›** for the layout. An iPad with three apps side by side gives you 320 points.
- **Lines of text over the whole width.** Nobody likes to read 150 letters in a line. Give text a ‹maxWidth› of about 640.
- **A package without a web version.** The camera or maps may only show "not supported". Use a file with the ending ‹.web.tsx› and offer something else, such as a link to a map.
- **Only a mouse on the web.** Go through your page once with the Tab key alone.
- **On TV: no visible focus.** With a remote control, people have no finger. They see only what is marked.` },
    { heading: 'Best practices', html: fm`
- Decide by width, in one place (‹useLayout()›), and not with numbers all over the app.
- Keep the state above the layout.
- Test the four cases at each new screen: folded, open, a third of a tablet, and wide.
- Do not promise all devices at once. Phone and web first. The others when somebody really asks for them.` }
  ],
  apps: [
    { id: 'panes', title: 'One column or two', after: 'Worked example', knobs: ['fold', 'os'],
      brief: 'Search for "loaf", tap on the bread, then press "Fold / unfold". Fold it again.',
      code: fl`
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MENU = [
  { id: 1, icon: '🥐', name: 'Croissant', price: 2.4, about: 'Butter and patience, folded 27 times.' },
  { id: 2, icon: '🍞', name: 'Rye loaf', price: 4.8, about: 'Dark, with our 20-year-old sourdough.' },
  { id: 3, icon: '🥖', name: 'Baguette', price: 1.9, about: 'Crisp outside. Best within four hours.' },
  { id: 4, icon: '🍞', name: 'Walnut loaf', price: 5.2, about: 'With walnuts from the garden next door.' },
  { id: 5, icon: '🥨', name: 'Pretzel', price: 1.7, about: 'With coarse salt.' },
];

export default function App() {
  const wide = useWindowDimensions().width >= 600;
  const inset = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [id, setId] = useState<number | null>(null);

  const found = MENU.filter(b => b.name.toLowerCase().includes(search.toLowerCase()));
  const bread = MENU.find(b => b.id === id) ?? (wide ? found[0] : undefined);

  // Always the same tree. Only the styles depend on the width.
  return (
    <View style={[s.screen, { paddingTop: inset.top, paddingLeft: inset.left, paddingRight: inset.right }]}>
      <View style={[s.list, wide && s.listWide, !wide && bread && { display: 'none' }]}>
        <TextInput accessibilityLabel="Search" placeholder="Search" placeholderTextColor="#7a6a58" style={s.input} value={search} onChangeText={setSearch} />
        <FlatList
          data={found}
          keyExtractor={b => String(b.id)}
          contentContainerStyle={{ gap: 8, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: item.id === bread?.id }} style={[s.row, wide && item.id === bread?.id && s.rowOn]} onPress={() => setId(item.id)}>
              <Text style={{ fontSize: 24 }}>{item.icon}</Text>
              <Text style={s.name}>{item.name}</Text>
            </Pressable>
          )}
        />
      </View>
      <View style={[s.details, !bread && { display: 'none' }]}>
        {!wide && (
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setId(null)}>
            <Text style={s.back}>‹ Menu</Text>
          </Pressable>
        )}
        <Text style={{ fontSize: 90 }}>{bread?.icon}</Text>
        <Text style={s.title}>{bread?.name}</Text>
        <Text style={s.about}>{bread?.about}</Text>
        <Text style={s.title}>£{bread?.price.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', backgroundColor: '#efe4d2' },
  list: { flex: 1, gap: 12, padding: 16 },
  listWide: { flexGrow: 0, flexShrink: 0, flexBasis: 260, borderRightWidth: 1, borderColor: '#d3c1a2' },
  input: { padding: 13, borderRadius: 12, fontSize: 16, color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 12, backgroundColor: '#fbf4e8' },
  rowOn: { backgroundColor: '#e2c79c' },
  name: { fontSize: 17, color: '#3a2a1c' },
  details: { flex: 1, gap: 12, padding: 24 },
  back: { fontSize: 17, color: '#a8481c' },
  title: { fontSize: 26, fontWeight: '700', color: '#3a2a1c' },
  about: { maxWidth: 640, fontSize: 17, lineHeight: 25, color: '#5c4a38' },
});
`,
      tests: "test('fold in the middle', async () => { fireEvent.changeText(screen.getByLabelText('Search'), 'loaf'); await wait(30); fireEvent.press(screen.getByRole('button', { name: /Walnut loaf/ })); await wait(30); expect(screen.getByText('£5.20')).toBeVisible(); expect(screen.queryByRole('button', { name: /Rye loaf/ })).toBeNull(); await phone.size(660, 700); expect(screen.getByRole('button', { name: /Rye loaf/ })).toBeVisible(); expect(screen.getByLabelText('Search')).toHaveDisplayValue('loaf'); expect(screen.getByText('£5.20')).toBeVisible(); await phone.size(360, 700); });",
      tryit: ['Write it the bad way: <code>return wide ? &lt;View&gt;…&lt;/View&gt; : …</code> with the search text in its own component. What is lost?', 'Change 600 to 900. What does the open phone show now?'] },
    { id: 'mouse', title: 'Mouse, keyboard and remote', after: 'Under the hood', knobs: ['size'],
      brief: 'Move the mouse over the cards. Then click into the phone and use only the Tab and Enter keys.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const BREADS = ['🥐 Croissant', '🍞 Rye loaf', '🥖 Baguette', '🥨 Pretzel', '🍰 Carrot cake', '🧁 Muffin'];

export default function App() {
  const [last, setLast] = useState('');
  const { width } = useWindowDimensions();
  const columns = Math.max(2, Math.floor(width / 200));
  return (
    <View style={s.screen}>
      <Text style={s.title}>{last ? 'In the basket: ' + last : 'Choose a bread'}</Text>
      <View style={s.grid}>
        {BREADS.map(name => <Card key={name} name={name} width={(width - 32 - (columns - 1) * 12) / columns} onPress={() => setLast(name)} />)}
      </View>
    </View>
  );
}

function Card({ name, width, onPress }: { name: string; width: number; onPress: () => void }) {
  const [hover, setHover] = useState(false); // mouse or trackpad
  const [focus, setFocus] = useState(false); // keyboard or remote control
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={[s.card, { width }, hover && s.hover, focus && s.focus]}>
      <Text style={s.name}>{name}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, gap: 16, padding: 16, paddingTop: 70, backgroundColor: '#efe4d2' },
  title: { fontSize: 20, fontWeight: '700', color: '#3a2a1c' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { height: 100, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 3, borderColor: 'transparent', backgroundColor: '#fbf4e8' },
  hover: { backgroundColor: '#f0d9b0' },
  focus: { borderColor: '#3f5b4b' },
  name: { fontSize: 16, color: '#3a2a1c' },
});
`,
      tests: "test('focus is visible', async () => { const c = screen.getByRole('button', { name: /Rye loaf/ }); fireEvent(c, 'focus'); await wait(30); expect(c).toHaveStyle({ borderTopColor: '#3f5b4b' }); fireEvent.press(c); await wait(20); expect(screen.getByText(/In the basket: .*Rye/)).toBeOnTheScreen(); });",
      tryit: ['Take the green border away and go through the cards with Tab. Do you know where you are?'] }
  ],
  recap: [
    'Ask for the width of the window, never for the kind of device.',
    'Unfolding does not restart the app. Keep the state above the layout, and the tree the same.',
    'Android 17 and iOS 27 show your app in every size, whether you want it or not.',
    'The web version comes from the same files: single, static or server.',
    'Mouse, keyboard and remote control need hover, focus and real links.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-columns', title: 'How many columns?',
      instructions: fm`
Write the hook ‹useLayout()› in the file ‹layout.ts›, so that all screens decide in the same way.

- ‹layoutFor(width)› returns ‹{ columns, sidebar }›: below 600: 1 column, no sidebar. From 600: 2 columns, no sidebar. From 840: 3 columns, with a sidebar.
- ‹useLayout()› uses it with the width of the window.
- The screen shows as many breads side by side, and the text ‹Sidebar› only with a sidebar. It must also be right after unfolding.`,
      starter: fl`
// === App.tsx ===
import { StyleSheet, Text, View } from 'react-native';
import { useLayout } from './layout';

const BREADS = ['Croissant', 'Rye loaf', 'Baguette', 'Pretzel', 'Bagel', 'Bun'];

export default function App() {
  const { columns, sidebar } = useLayout();
  return (
    <View style={s.screen}>
      {sidebar && <Text style={s.side}>Sidebar</Text>}
      <View style={s.grid}>
        {BREADS.map(name => (
          <View key={name} testID="cell" style={{ width: (100 / columns + '%') as '50%', padding: 6 }}>
            <Text style={s.card}>{name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', paddingTop: 60, backgroundColor: '#efe4d2' },
  side: { width: 160, padding: 20, fontSize: 17, color: '#fbf4e6', backgroundColor: '#3f5b4b' },
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', padding: 10 },
  card: { padding: 24, borderRadius: 14, overflow: 'hidden', fontSize: 16, textAlign: 'center', color: '#3a2a1c', backgroundColor: '#fbf4e8' },
});

// === layout.ts ===
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export function layoutFor(width: number) {
  return { columns: 1, sidebar: false };
}

export function useLayout() {
  return layoutFor(width);
}
`,
      solution: fl`
// === App.tsx ===
import { StyleSheet, Text, View } from 'react-native';
import { useLayout } from './layout';

const BREADS = ['Croissant', 'Rye loaf', 'Baguette', 'Pretzel', 'Bagel', 'Bun'];

export default function App() {
  const { columns, sidebar } = useLayout();
  return (
    <View style={s.screen}>
      {sidebar && <Text style={s.side}>Sidebar</Text>}
      <View style={s.grid}>
        {BREADS.map(name => (
          <View key={name} testID="cell" style={{ width: (100 / columns + '%') as '50%', padding: 6 }}>
            <Text style={s.card}>{name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', paddingTop: 60, backgroundColor: '#efe4d2' },
  side: { width: 160, padding: 20, fontSize: 17, color: '#fbf4e6', backgroundColor: '#3f5b4b' },
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', padding: 10 },
  card: { padding: 24, borderRadius: 14, overflow: 'hidden', fontSize: 16, textAlign: 'center', color: '#3a2a1c', backgroundColor: '#fbf4e8' },
});

// === layout.ts ===
import { useWindowDimensions } from 'react-native';

export function layoutFor(width: number) {
  if (width >= 840) return { columns: 3, sidebar: true };
  if (width >= 600) return { columns: 2, sidebar: false };
  return { columns: 1, sidebar: false };
}

export function useLayout() {
  return layoutFor(useWindowDimensions().width);
}
`,
      knobs: ['fold', 'size'],
      tests: `
const inRow = () => { const c = screen.getAllByTestId('cell').map(e => phone.layout(e).y); return c.filter(y => y === c[0]).length; };
test('layoutFor', async () => { const { layoutFor } = load('layout'); expect(layoutFor(599)).toEqual({ columns: 1, sidebar: false }); expect(layoutFor(600)).toEqual({ columns: 2, sidebar: false }); expect(layoutFor(839)).toEqual({ columns: 2, sidebar: false }); expect(layoutFor(840)).toEqual({ columns: 3, sidebar: true }); });
test('it follows when the phone is opened', async () => { await phone.size(360, 700); expect(inRow()).toBe(1); await phone.size(660, 700); expect(inRow()).toBe(2); expect(screen.queryByText('Sidebar')).toBeNull(); await phone.size(900, 700); expect(inRow()).toBe(3); expect(screen.getByText('Sidebar')).toBeOnTheScreen(); await phone.size(360, 700); expect(inRow()).toBe(1); });
`,
      hint: 'The starter reads the width only once, when the file is loaded. useWindowDimensions() inside of the hook is told about each change.' },
    { kind: 'scenario', type: 'choice', id: 'rx-lost', title: 'Where is my text?', instructions: '<p>A customer writes a long message to the bakery, unfolds the phone, and the text is gone. The code says: <code>return wide ? &lt;Split&gt;&lt;Message /&gt;&lt;/Split&gt; : &lt;Message /&gt;</code>. The text is in the state of <code>Message</code>. What is the best repair?</p>',
      options: [
        { text: 'Move the text into the state of the parent', why: 'The parent stays. Message may then be drawn anywhere.' },
        { text: 'Forbid unfolding', why: 'Not possible, and not kind.' },
        { text: 'Restart the app after unfolding', why: 'Then even more is lost.' },
        { text: 'Wrap Message into memo()', why: 'memo saves calls, but a component at another place is still a new one.' }
      ], answer: 0, hint: 'What does React do when a component appears at another place in the tree?' },
    { kind: 'scenario', type: 'sort', id: 'rx-weboutput', title: 'Which kind of website?', instructions: '<p>Choose <code>web.output</code> for each case.</p>',
      buckets: ['single', 'static', 'server'],
      items: [
        { text: 'The menu and opening hours, on cheap hosting', bucket: 'static', why: 'Finished files that any web server can deliver, and that search engines read.' },
        { text: 'A tool for the bakers, behind a login', bucket: 'single', why: 'Nobody has to find it with a search engine.' },
        { text: 'Product pages with the price of this minute, also for search engines', bucket: 'server', why: 'The page is made fresh for each visit.' },
        { text: 'A page with 200 recipes that change once a month', bucket: 'static', why: 'Export it again once a month.' }
      ], hint: 'Must a search engine see it? How often does the content change?' }
  ],
  quiz: [
    { q: 'What do you ask to choose the layout?', options: ['How wide is the window now?', 'Is it an iPad?', 'Which year is the phone from?'], answer: 0, explain: 'A tablet may give your app only a third of its screen.' },
    { q: 'Somebody unfolds the phone. What happens to your app?', options: ['It goes on running and gets a new width', 'It starts again', 'It gets a black border'], answer: 0, explain: 'React draws again with the new numbers.' },
    { q: 'Your app config says "portrait". What does Android 17 do on a tablet?', options: ['It ignores this', 'It follows it', 'It does not install the app'], answer: 0, explain: 'On wide windows, fixed orientation and size no longer count.' },
    { q: 'Why <Link> and not only router.push() on the web?', options: ['It is a real link: new tab, copy, search engines', 'It is faster', 'router.push does not exist there'], answer: 0, explain: 'On the page it becomes an <a> with an address.' },
    { q: 'What must always be visible on a television?', options: ['Which element has the focus', 'A mouse pointer', 'The keyboard'], answer: 0, explain: 'The remote control moves from element to element.' }
  ],
  project: { kind: 'native', id: 'rx-foldorder', title: 'An order that survives unfolding', knobs: ['fold', 'text'],
    instructions: fm`
Build the order page for closed and open phones.

- Four breads, each with a plus button (‹Add Croissant› and so on). The basket shows ‹2 × Croissant›, and at the end ‹Total: £4.80›.
- **Closed** (below 600): only the menu, and below it the button ‹Basket (2)› with the number of all pieces. It opens the basket **instead** of the menu, with ‹Back to the menu›.
- **Open**: menu and basket side by side. The two buttons are gone.
- Whatever was chosen before folding is still there afterwards. If the basket was open on the closed phone, it is open again after opening and closing.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const MENU = [{ name: 'Croissant', price: 2.4 }, { name: 'Rye loaf', price: 4.8 }, { name: 'Baguette', price: 1.9 }, { name: 'Pretzel', price: 1.7 }];

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.title}>Menu</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', paddingTop: 60, backgroundColor: '#efe4d2' },
  part: { flex: 1, gap: 10, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 17, color: '#3a2a1c' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
    solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const MENU = [{ name: 'Croissant', price: 2.4 }, { name: 'Rye loaf', price: 4.8 }, { name: 'Baguette', price: 1.9 }, { name: 'Pretzel', price: 1.7 }];

export default function App() {
  const wide = useWindowDimensions().width >= 600;
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [basketOpen, setBasketOpen] = useState(false);

  const items = MENU.filter(b => counts[b.name]);
  const pieces = items.reduce((n, b) => n + counts[b.name], 0);
  const total = items.reduce((n, b) => n + counts[b.name] * b.price, 0);

  return (
    <View style={s.screen}>
      <View style={[s.part, !wide && basketOpen && { display: 'none' }]}>
        <Text style={s.title}>Menu</Text>
        {MENU.map(b => (
          <View key={b.name} style={s.row}>
            <Text style={s.text}>{b.name}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={'Add ' + b.name} hitSlop={10} onPress={() => setCounts(c => ({ ...c, [b.name]: (c[b.name] ?? 0) + 1 }))}>
              <Text style={[s.text, { fontSize: 24, color: '#a8481c' }]}>＋</Text>
            </Pressable>
          </View>
        ))}
        {!wide && (
          <Pressable accessibilityRole="button" style={s.button} onPress={() => setBasketOpen(true)}>
            <Text style={s.label}>Basket ({pieces})</Text>
          </Pressable>
        )}
      </View>
      <View style={[s.part, !wide && !basketOpen && { display: 'none' }]}>
        <Text style={s.title}>Basket</Text>
        {items.map(b => <Text key={b.name} style={s.text}>{counts[b.name]} × {b.name}</Text>)}
        <Text style={s.text}>Total: £{total.toFixed(2)}</Text>
        {!wide && (
          <Pressable accessibilityRole="button" style={s.button} onPress={() => setBasketOpen(false)}>
            <Text style={s.label}>Back to the menu</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row', paddingTop: 60, backgroundColor: '#efe4d2' },
  part: { flex: 1, gap: 10, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 17, color: '#3a2a1c' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
    tests: `
const press = async n => { fireEvent.press(screen.getByRole('button', { name: n })); await wait(25); };
const visible = t => { const e = screen.queryByText(t); return !!e && e.checkVisibility(); };
test('closed: one at a time', async () => { await phone.size(360, 700); await press('Add Croissant'); await press('Add Croissant'); expect(visible('2 × Croissant')).toBe(false); await press('Basket (2)'); expect(visible('2 × Croissant')).toBe(true); expect(visible('Total: £4.80')).toBe(true); expect(visible('Menu')).toBe(false); await press('Back to the menu'); expect(visible('Menu')).toBe(true); });
test('open: side by side', async () => { await phone.size(660, 700); expect(visible('Menu')).toBe(true); expect(visible('Basket')).toBe(true); expect(screen.queryByText('Back to the menu')).toBeNull(); expect(screen.queryByText(/^Basket \\(/)).toBeNull(); await phone.size(360, 700); });
test('nothing is lost', async () => { await phone.size(360, 700); await press('Add Rye loaf'); await press('Basket (1)'); await phone.size(660, 700); expect(visible('1 × Rye loaf')).toBe(true); await press('Add Rye loaf'); await phone.size(360, 700); expect(visible('2 × Rye loaf')).toBe(true); expect(visible('Menu')).toBe(false); });
`,
    hint: 'Counts and "basket open" belong to App. Hide a part with display: \'none\' instead of taking it out.' }
});
}
