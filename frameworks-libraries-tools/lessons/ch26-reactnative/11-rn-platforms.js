window.LESSONS.push({
  id: 'rn-platforms',
  title: 'At home on iPhone and Android',
  summary: 'What people expect on each system, small differences with Platform.select, whole files for one platform, the real tab bar with native tabs, and Expo UI: switches, menus, sheets and pickers of the system itself, written in React.',
  sections: [
    { heading: 'The problem', html: fm`
You drew a lovely switch. On the iPhone it is fine. On Android people ask what this green pill is. You put a back arrow into every page. On Android it is there twice, because the phone has its own. You built the date picker from three lists, and everybody asks why they cannot simply pick a date.

An app may look like **your brand** and still behave like **their phone**. The question of this lesson is: what do you share, what do you leave to the system, and how do you write that without doing everything twice?` },
    { heading: 'How it works', html: fm`
There are four steps, from small to large. Take the smallest that is enough.

**1. One value is different:**

~~~
const s = StyleSheet.create({
  card: {
    borderRadius: Platform.OS === 'ios' ? 18 : 12,
    ...Platform.select({ ios: { padding: 16 }, android: { padding: 14 } }),
  },
});
~~~

**2. A whole component is different:** two files with the same name. Metro takes the right one, and the other one does not even get into the app.

~~~
src/components/share-button.ios.tsx     // iPhone
src/components/share-button.tsx         // Android and web
~~~

You write ‹import { ShareButton } from '@/components/share-button'›, without the ending.

**3. Parts of the system:** the real tab bar and the real header come from Expo Router. For the tabs:

~~~
// src/app/_layout.tsx
import { NativeTabs } from 'expo-router/native-tabs';

export default function Layout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Menu</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house" md="home" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
~~~

‹sf› is an icon of Apple's collection (SF Symbols), ‹md› one of Google's (Material Symbols).

**4. Expo UI:** the real switches, pickers, lists and sheets. ‹@expo/ui› has the same names for both systems. Under them lies **SwiftUI** on the iPhone and **Jetpack Compose** on Android. You know both from [[#sw-frameworks|Chapter 22]] and [[#an-libraries|Chapter 23]].

~~~
<Host matchContents>
  <Switch label="Tell me when it is ready" value={on} onValueChange={setOn} />
</Host>
~~~

A ‹Host› is the frame in which the parts of the system live. ‹matchContents› means: as large as its content.` },
    { heading: 'Under the hood', html: fm`
**Two ways to draw.** ‹View› and ‹Text› are drawn by React Native, and look the same on both phones. A part from Expo UI is handed over: React Native says "a switch, on", and SwiftUI or Compose draws it, with its own animation, its own sound, and its own words for the screen reader. When Apple changes its look, as with the glass of iOS 26, your switch changes too, without a line from you.

**Why the Host?** Inside of it, the layout is not made by Yoga, but by SwiftUI or Compose. So ‹flex: 1› does nothing there. You use ‹Column›, ‹Row› and ‹Spacer›. And if you want one of your own React Native views in the middle, wrap it into ‹RNHostView›.

**Deeper into one system.** ‹@expo/ui/swift-ui› and ‹@expo/ui/jetpack-compose› contain everything that the one system has and the other has not, such as Apple's ‹Gauge› or Google's ‹HorizontalFloatingToolbar›. Such code belongs into a ‹.ios.tsx› or ‹.android.tsx› file.

**What is really different?** Less than you would think, but people feel each of it. The infographic below shows eight points.` },
    { heading: 'Worked example', html: fm`
Settings for the bakery: with native tabs and Expo UI. Change the phone below, and compare the switches, the menu and the groups.

- One file ‹settings.tsx› for both. No ‹Platform.OS› in it.
- ‹FieldGroup› becomes the round groups of iOS or the flat ones of Material.
- ‹Picker› opens the menu of the system.
- ‹hello.ios.ts› and ‹hello.ts›: the greeting comes from the file for this phone.

**Please note:** a web page cannot show the real parts of SwiftUI and Compose. The phone here draws look-alikes with the same names and props. On a real phone they look better still.` },
    { heading: 'In real tools', html: fm`
- **‹npx expo install @expo/ui›**: works in Expo Go and in a development build.
- **Date and time:** ‹@expo/ui/community/datetime-picker› has the same props as the well-known ‹@react-native-community/datetimepicker›. There are such twins for the bottom sheet, the menu, the slider and the pager too. So older apps can change over with one line.
- **Glass:** ‹<GlassView>› from ‹expo-glass-effect› for iOS 26 and newer. Everywhere else it is a plain View.
- **Icons:** ‹<SymbolView>› from ‹expo-symbols› draws SF Symbols and Material Symbols.
- **Look at both every day.** Start the iPhone simulator with ‹i› and the Android emulator with ‹a›. The same Metro serves both.` },
    { heading: 'Common mistakes', html: fm`
- **iPhone habits on Android:** a back arrow in the content, sheets that ignore the back gesture, "Cancel" at the top left.
- **‹flex: 1› inside a ‹Host›,** and wondering why nothing happens.
- **Everything twice.** After a month, the two versions do different things. Split only the small part that is different.
- **An ‹if (Platform.OS === 'ios')› in thirty places.** Put it into one component with a good name.
- **Copying the system by hand.** Your own date picker has no leap year, no Arabic, and no VoiceOver.` },
    { heading: 'Best practices', html: fm`
- Your brand: colours, pictures, words, the bread card. The system: switches, dates, menus, sharing, back.
- Take the smallest step that is enough: value, file, native part.
- Give the same feature the same name on both, even if it looks different.
- Let somebody with the other phone test it. You no longer see what is strange.` }
  ],
  apps: [
    { id: 'expoui', title: 'One settings page, two phones', after: 'Worked example', knobs: ['os', 'dark'],
      brief: 'Change between iPhone and Android. The code stays the same.',
      code: fl`
// === src/app/_layout.tsx ===
import { NativeTabs } from 'expo-router/native-tabs';

export default function Layout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Menu</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

// === src/app/index.tsx ===
import { Text, View } from 'react-native';
import { Link } from 'expo-router';
import { hello } from '@/hello';

export default function Home() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      <Text style={{ fontSize: 22, color: '#3a2a1c' }}>{hello}</Text>
      <Link href="/settings" style={{ fontSize: 17, color: '#8a3c17' }}>Open the settings</Link>
    </View>
  );
}

// === src/app/settings.tsx ===
import { useState } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet, Button, FieldGroup, Host, Picker, Switch, Text } from '@expo/ui';

export default function Settings() {
  const [ready, setReady] = useState(true);
  const [offers, setOffers] = useState(false);
  const [shop, setShop] = useState('harbour');
  const [open, setOpen] = useState(false);
  const dark = useColorScheme() === 'dark';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: dark ? '#241b14' : '#efe4d2' }}>
      <Host style={{ flex: 1 }}>
        <FieldGroup>
          <FieldGroup.Section title="Messages">
            <Switch label="My bread is ready" value={ready} onValueChange={setReady} />
            <Switch label="Offers" value={offers} onValueChange={setOffers} disabled={!ready} />
          </FieldGroup.Section>
          <FieldGroup.Section title="My shop">
            <Picker accessibilityLabel="Shop" selectedValue={shop} onValueChange={setShop}>
              <Picker.Item label="Harbour" value="harbour" />
              <Picker.Item label="Old town" value="oldtown" />
            </Picker>
            <Button label="Opening hours" variant="text" onPress={() => setOpen(true)} />
          </FieldGroup.Section>
        </FieldGroup>
        <BottomSheet isPresented={open} onDismiss={() => setOpen(false)} snapPoints={['half']}>
          <Text textStyle={{ fontSize: 20, fontWeight: 'bold' }}>{shop === 'harbour' ? 'Harbour' : 'Old town'}</Text>
          <Text>Monday to Saturday, 6 to 18</Text>
          <Button label="Close" onPress={() => setOpen(false)} />
        </BottomSheet>
      </Host>
    </SafeAreaView>
  );
}

// === src/hello.ios.ts ===
export const hello = 'Hello, iPhone! Swipe from the left edge to go back.';

// === src/hello.ts ===
export const hello = 'Hello, Android! The back gesture works from both sides.';
`,
      tests: "test('home and settings', async () => { expect(screen.getByText(phone.os === 'android' ? /Hello, Android/ : /Hello, iPhone/)).toBeOnTheScreen(); fireEvent.press(screen.getByText('Open the settings')); const sw = await screen.findByRole('switch', { name: 'My bread is ready' }); expect(sw).toBeChecked(); fireEvent.press(sw); await wait(30); expect(screen.getByRole('switch', { name: 'My bread is ready' })).not.toBeChecked(); fireEvent.press(screen.getByText('Opening hours')); await screen.findByText(/6 to 18/); });",
      tryit: ['Give the <code>Picker</code> <code>appearance="wheel"</code>.', 'Press "＋ file", add <code>src/hello.android.ts</code> with <code>export const hello = \'Only for Android\';</code>, and look at both phones.', 'Change a <code>Button</code> to <code>variant="outlined"</code>.'] }
  ],
  recap: [
    'Your brand is yours. Switches, dates, menus and "back" belong to the system.',
    'Platform.select for a value, .ios.tsx and .android.tsx for a component.',
    'NativeTabs is the real tab bar of the phone.',
    'Expo UI hands over to SwiftUI and Jetpack Compose, with one set of names.',
    'Inside a Host, SwiftUI or Compose does the layout, not Yoga.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-confirm', title: 'Asking the right way', knobs: ['os'],
      instructions: fm`
Before an order is cancelled, the app asks. The words and their order are different on the two systems. Write ‹askToCancel(onYes)› with ‹Alert.alert› and ‹Platform.select›:

- The title is ‹Cancel this order?› on both.
- iPhone: first ‹Keep it› with the style ‹cancel›, then ‹Cancel order› with the style ‹destructive›.
- Android: first ‹No›, then ‹Yes›.
- Only the second button calls ‹onYes›.`,
      starter: fl`
import { useState } from 'react';
import { Alert, Platform, Pressable, Text, View, type AlertButton } from 'react-native';

function askToCancel(onYes: () => void) {
  onYes();
}

export default function App() {
  const [state, setState] = useState('Baking');
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      <Text style={{ fontSize: 22, color: '#3a2a1c' }}>Order 214: {state}</Text>
      <Pressable accessibilityRole="button" onPress={() => askToCancel(() => setState('Cancelled'))} style={{ padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' }}>
        <Text style={{ fontSize: 16, color: '#fff6e8' }}>Cancel…</Text>
      </Pressable>
    </View>
  );
}
`,
      solution: fl`
import { useState } from 'react';
import { Alert, Platform, Pressable, Text, View, type AlertButton } from 'react-native';

function askToCancel(onYes: () => void) {
  const buttons = Platform.select<AlertButton[]>({
    ios: [{ text: 'Keep it', style: 'cancel' }, { text: 'Cancel order', style: 'destructive', onPress: onYes }],
    default: [{ text: 'No' }, { text: 'Yes', onPress: onYes }],
  });
  Alert.alert('Cancel this order?', undefined, buttons);
}

export default function App() {
  const [state, setState] = useState('Baking');
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      <Text style={{ fontSize: 22, color: '#3a2a1c' }}>Order 214: {state}</Text>
      <Pressable accessibilityRole="button" onPress={() => askToCancel(() => setState('Cancelled'))} style={{ padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' }}>
        <Text style={{ fontSize: 16, color: '#fff6e8' }}>Cancel…</Text>
      </Pressable>
    </View>
  );
}
`,
      tests: `
const ios = phone.os === 'ios', choices = () => Array.from(phone.dialog().querySelectorAll('button')), ask = async () => { fireEvent.press(screen.getByRole('button', { name: 'Cancel…' })); await wait(60); };
test('it asks first', async () => { await ask(); expect(phone.dialog().textContent).toMatch('Cancel this order?'); expect(screen.getByText('Order 214: Baking')).toBeOnTheScreen(); });
test('the words of this phone', async () => { await ask(); expect(choices().map(b => b.textContent)).toEqual(ios ? ['Keep it', 'Cancel order'] : ['No', 'Yes']); });
test('the first button keeps the order', async () => { await ask(); choices().find(b => b.textContent === (ios ? 'Keep it' : 'No')).click(); await wait(40); expect(screen.getByText('Order 214: Baking')).toBeOnTheScreen(); });
test('the second one cancels it', async () => { await ask(); choices().find(b => b.textContent === (ios ? 'Cancel order' : 'Yes')).click(); await wait(40); expect(screen.getByText('Order 214: Cancelled')).toBeOnTheScreen(); });
`,
      hint: 'Platform.select({ ios: […], default: […] }) gives the right list of buttons. Try both phones.' },
    { id: 'rx-resolve', title: 'Which file does Metro take?',
      instructions: '<p>Write <code>resolve(name, files, os)</code>. It returns the file that Metro uses for <code>import … from \'./share\'</code>, or <code>null</code>. For iPhone and Android it looks in this order:</p><ol><li><code>share.ios.tsx</code> (or <code>share.android.tsx</code>)</li><li><code>share.native.tsx</code></li><li><code>share.tsx</code></li></ol><p>For <code>\'web\'</code> it looks for <code>share.web.tsx</code>, then <code>share.tsx</code>. Not for <code>.native</code>.</p>',
      starter: `function resolve(name, files, os) {
  return name + '.tsx';
}`,
      solution: `function resolve(name, files, os) {
  const ends = os === 'web' ? ['.web', ''] : ['.' + os, '.native', ''];
  return ends.map(end => name + end + '.tsx').find(file => files.includes(file)) ?? null;
}`,
      tests: `
        const all = ['share.ios.tsx', 'share.native.tsx', 'share.tsx'];
        test('iPhone', () => assertEqual(resolve('share', all, 'ios'), 'share.ios.tsx'));
        test('Android has no file of its own', () => assertEqual(resolve('share', all, 'android'), 'share.native.tsx'));
        test('the web leaves .native out', () => assertEqual(resolve('share', all, 'web'), 'share.tsx'));
        test('nothing fits', () => assertEqual(resolve('share', ['share.ios.tsx'], 'android'), null));
      `,
      hint: 'Make the list of possible names in the right order, then find the first that exists.' },
    { kind: 'scenario', type: 'sort', id: 'rx-ownorsystem', title: 'Yours, or the system\'s?', instructions: '<p>What would you draw yourself, and what would you leave to the phone?</p>',
      buckets: ['Draw it yourself', 'Take the part of the system'],
      items: [
        { text: 'The card with the bread of the day', bucket: 'Draw it yourself', why: 'This is your brand. It may look the same on both.' },
        { text: 'The choice of a pick-up date', bucket: 'Take the part of the system', why: 'Calendars, languages and screen readers are solved there.' },
        { text: 'The tab bar', bucket: 'Take the part of the system', why: 'People touch it all the time, and it has the look of the system.' },
        { text: 'The picture for an empty basket', bucket: 'Draw it yourself', why: 'A place for your own humour.' },
        { text: 'The menu for "Share this bread"', bucket: 'Take the part of the system', why: 'Only the system knows which apps are installed.' },
        { text: 'Ten stamps on a loyalty card', bucket: 'Draw it yourself', why: 'No system has a part for this.' }
      ], hint: 'Does it show what makes the bakery special? Or is it a tool that people know from every app?' }
  ],
  quiz: [
    { q: 'Where does a file share-button.ios.tsx end up?', options: ['Only in the iPhone app', 'In both, one is hidden', 'In neither, it is a test'], answer: 0, explain: 'Metro chooses while the app is put together.' },
    { q: 'What draws a Switch from Expo UI on Android?', options: ['Jetpack Compose', 'A browser', 'React Native with Views'], answer: 0, explain: 'And SwiftUI on the iPhone.' },
    { q: 'Inside a Host, flex: 1 has no effect. Why?', options: ['SwiftUI or Compose does the layout there', 'The Host is too small', 'You have to write flex: "1"'], answer: 0, explain: 'Use Column, Row and Spacer.' },
    { q: 'You need a radius of 18 on iPhones and 12 on Android. What do you take?', options: ['Platform.select or Platform.OS in the style', 'Two files for the whole screen', 'Two apps'], answer: 0, explain: 'The smallest step that is enough.' },
    { q: 'What is the gain of native tabs?', options: ['The look and behaviour of the system, also after its next update', 'More than ten tabs', 'They need no icons'], answer: 0, explain: 'The glass of iOS 26 came to such apps by itself.' }
  ],
  project: { kind: 'native', id: 'rx-pickuppage', title: 'A pick-up page that fits both phones', knobs: ['os'],
    instructions: fm`
Build "When will you come?" with ‹@expo/ui›.

- A ‹Picker› with the accessibility label ‹Time›: ‹8:00›, ‹12:00› and ‹17:00›. At the start 8:00.
- A ‹Switch› with the label ‹Slice the bread›. At the start off.
- A button ‹Confirm› opens a ‹BottomSheet› with the text ‹12:00, sliced› or ‹12:00, whole›.
- ‹Done› in the sheet closes it.
- Above all, the screen says ‹Swipe down to close› on the iPhone and ‹Go back to close› on Android. Use ‹Platform.select›.`,
    starter: fl`
import { useState } from 'react';
import { Platform, StyleSheet, Text as Words } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet, Button, Column, Host, Picker, Switch, Text } from '@expo/ui';

export default function App() {
  return (
    <SafeAreaView style={s.screen}>
      <Words style={s.title}>When will you come?</Words>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 14, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  soft: { fontSize: 15, color: '#5c4a38' },
});
`,
    solution: fl`
import { useState } from 'react';
import { Platform, StyleSheet, Text as Words } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet, Button, Column, Host, Picker, Switch, Text } from '@expo/ui';

const times = ['8:00', '12:00', '17:00'];

export default function App() {
  const [time, setTime] = useState('8:00');
  const [sliced, setSliced] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <SafeAreaView style={s.screen}>
      <Words style={s.title}>When will you come?</Words>
      <Words style={s.soft}>{Platform.select({ ios: 'Swipe down to close', default: 'Go back to close' })}</Words>
      <Host style={{ flex: 1 }}>
        <Column spacing={16}>
          <Picker accessibilityLabel="Time" selectedValue={time} onValueChange={setTime}>
            {times.map(t => <Picker.Item key={t} label={t} value={t} />)}
          </Picker>
          <Switch label="Slice the bread" value={sliced} onValueChange={setSliced} />
          <Button label="Confirm" onPress={() => setOpen(true)} />
        </Column>
        <BottomSheet isPresented={open} onDismiss={() => setOpen(false)}>
          <Text>{time + (sliced ? ', sliced' : ', whole')}</Text>
          <Button label="Done" onPress={() => setOpen(false)} />
        </BottomSheet>
      </Host>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 14, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  soft: { fontSize: 15, color: '#5c4a38' },
});
`,
    tests: `
const press = async n => { fireEvent.press(await screen.findByRole('button', { name: n })); await wait(60); };
test('the hint of this phone', async () => { expect(screen.getByText(phone.os === 'ios' ? 'Swipe down to close' : 'Go back to close')).toBeOnTheScreen(); });
test('8:00, whole', async () => { expect(screen.queryByText('8:00, whole')).toBeNull(); await press('Confirm'); expect(await screen.findByText('8:00, whole')).toBeOnTheScreen(); });
test('12:00, sliced', async () => { fireEvent(screen.getByLabelText('Time'), 'valueChange', '12:00'); fireEvent.press(screen.getByRole('switch', { name: 'Slice the bread' })); await wait(40); await press('Confirm'); expect(await screen.findByText('12:00, sliced')).toBeOnTheScreen(); });
test('Done closes the sheet', async () => { await press('Confirm'); await screen.findByText('8:00, whole'); await press('Done'); await waitFor(() => expect(screen.queryByText('8:00, whole')).toBeNull()); });
`,
    hint: 'Three states: time, sliced, open. In the sheet, one Text gets one string: put it together with +.' }
});
