{
const BREADS = fl`// === src/breads.ts ===
export const breads = [
  { id: 1, name: 'Croissant', price: 2.4, about: 'Butter, and 24 hours of patience.' },
  { id: 2, name: 'Rye loaf', price: 4.8, about: 'Dark, moist, good for a week.' },
  { id: 3, name: 'Baguette', price: 1.9, about: 'Best within four hours.' },
];
`;
const UI = fl`// === src/ui.ts ===
import { StyleSheet } from 'react-native';

export const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 14, backgroundColor: '#fbf4e8' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 17, color: '#3a2a1c' },
  soft: { fontSize: 16, color: '#5c4a38' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-navigation',
  title: 'Screens and navigation',
  summary: 'Expo Router: each file in src/app is a screen and a link. Stacks, tabs and sheets, handing data to the next screen, a part that only signed-in people can see, links that open the right page of your app, and React Navigation in older projects.',
  sections: [
    { heading: 'The problem', html: fm`
A website has pages with addresses. The browser remembers the way, shows a back button, and a link in an email opens the right page. In a phone app you get none of that for nothing. Somebody has to keep a pile of screens, animate them, listen to Android's back gesture and to the swipe from the left edge of an iPhone. And when a message says "Your rye loaf is ready", a tap on it should open that order, not the start page.

**Expo Router** does all this. And you will feel at home, because it works like [[#nextrouting|the files in Next.js]].` },
    { heading: 'How it works', html: fm`
**A file is a screen.** The folder ‹src/app› is the map of your app:

<table><tr><th>File</th><th>Address</th><th>What it is</th></tr><tr><td>‹index.tsx›</td><td>‹/›</td><td>The first screen</td></tr><tr><td>‹basket.tsx›</td><td>‹/basket›</td><td>A screen</td></tr><tr><td>‹bread/[id].tsx›</td><td>‹/bread/2›</td><td>One screen for all breads. ‹id› is whatever stands there.</td></tr><tr><td>‹_layout.tsx›</td><td>none</td><td>The frame around the screens of this folder: a stack or tabs</td></tr><tr><td>‹(tabs)/›</td><td>none</td><td>A group. The brackets keep the folder out of the address.</td></tr><tr><td>‹+not-found.tsx›</td><td>all others</td><td>For wrong links</td></tr></table>

**The three frames:**

- **Stack**: a new screen slides over the old one, and "back" takes it away. For going deeper: menu, bread, ingredients.
- **Tabs**: two to five main areas, always reachable at the bottom. Each keeps its own state.
- **Modal and sheet**: a short task on top of everything, such as the basket. ‹presentation: 'modal'›, or ‹'formSheet'› for one that comes up only half way.

**Going somewhere:**

~~~
<Link href="/bread/2">Rye loaf</Link>          // like <a> on the web

const router = useRouter();
router.push({ pathname: '/bread/[id]', params: { id: 2 } });
router.back();
router.replace('/thanks');    // no way back to the payment
~~~

**Handing something over:** put the **id** into the address, and let the screen load the rest itself: ‹const { id } = useLocalSearchParams<{ id: string }>()›. Everything in an address is text, so the 2 arrives as ‹'2'›.` },
    { heading: 'Under the hood', html: fm`
**Real screens of the phone.** The Stack does not imitate a stack. Every screen is a real screen of iOS or Android (from the library ‹react-native-screens›), with the real header, the real animation and the real swipe back. The screens below stay in memory. This is why your place in the list is still the same when you come back.

**Screens below keep living.** That surprises people from the web. When you open a bread, the menu is not removed. Its ‹useEffect› does not run again when you return. For "each time the screen comes into view", there is ‹useFocusEffect›.

**From a link to a screen.** ‹littleoven://bread/2› is a link of your own kind: the scheme stands in ‹app.json›. It opens the app only if it is installed. ‹https://littleoven.example/bread/2› is better: with a file on your server that proves "this site and this app belong together", the phone opens the app, and otherwise the website. Expo Router needs no extra code for that. Follow the way of a link step by step in the workflow below.

**The way back.** Somebody comes from a link straight to a bread. Where does "back" go? There is nothing below. ‹export const unstable_settings = { anchor: '(tabs)' }› in the layout puts the tabs under it first.

**Signed in or not:** ‹<Stack.Protected guard={signedIn}>› contains the screens that need an account. If ‹guard› is false, they do not exist, not even for a link. When it changes, the router moves people to the first screen that is allowed. This protects the **screen**, not the data: the server must check every request anyway.` },
    { heading: 'Worked example', html: fm`
A complete small app, running below. Four files to look at:

- ‹_layout.tsx›: a stack with two protected parts. Without a name, there is only the sign-in screen.
- ‹(tabs)/_layout.tsx›: menu and "Me".
- ‹bread/[id].tsx›: gets the id from the address, and handles an id that does not exist.
- ‹basket.tsx›: a modal.

The buttons under the phone open links, as a message would. Try them before and after signing in.` },
    { heading: 'In real tools', html: fm`
- **Typed links.** New projects have ‹typedRoutes› switched on: ‹href="/braed/2"› gets a red line in the editor.
- **Open a link in the simulator:** ‹npx uri-scheme open littleoven://bread/2 --ios›, or type it into Safari there.
- **The map of your app:** open ‹/_sitemap› while developing. It lists all screens.
- **The native tab bar** with the glass look of iOS comes from ‹expo-router/native-tabs› ([[#rn-platforms|lesson 26.11]]).
- **React Navigation.** Expo Router grew out of it, and older apps use it directly. There, navigators are written in code: ‹createNativeStackNavigator()›, ‹<Stack.Screen name="Bread" component={BreadScreen} />›, and ‹navigation.navigate('Bread', { id: 2 })›. The ideas are the same: stack, tabs, params. The options such as ‹headerShown› too. It is still maintained and a good choice when an app has no Expo Router.
- **Guides from before 2024** say ‹Redirect› in a layout for sign-in. That still works. ‹Stack.Protected› is shorter and safer.` },
    { heading: 'Common mistakes', html: fm`
- **Whole objects in params.** ‹params: { bread: JSON.stringify(bread) }› makes endless links, and the price in it is old. Hand over the id.
- **Forgetting that params are text.** ‹breads.find(b => b.id === id)› never finds anything, because ‹2 !== '2'›. Write ‹Number(id)›.
- **Components in ‹src/app›.** Each file there becomes a screen. Put components into ‹src/components›.
- **‹push› after signing in or paying.** Then "back" leads to the payment again. Use ‹replace›.
- **A tab bar with seven tabs.** Five are the limit. The rest goes into a list.` },
    { heading: 'Best practices', html: fm`
- Draw the map first: what are the tabs, what goes deeper, what is a short task on top?
- Each important screen has an address that still means something tomorrow.
- Test the back button on Android and the swipe on the iPhone from each screen.
- Treat what comes from a link like any input of a stranger: check it.` }
  ],
  apps: [
    { id: 'router', title: 'Tabs, stack, modal, sign-in', after: 'Worked example', knobs: ['os', 'back'], links: ['/bread/2', '/bread/99', '/basket', '/pizza'],
      brief: 'Press a link before you sign in, then after it. Then use the tabs and the back button.',
      code: fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';
import { useAccount } from '@/account';

export const unstable_settings = { anchor: '(tabs)' }; // what lies under a page opened by a link

export default function RootLayout() {
  const signedIn = useAccount(a => a.name !== null);

  return (
    <Stack screenOptions={{ headerTitleAlign: 'center', headerStyle: { backgroundColor: '#e2c79c' } }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="bread/[id]" options={{ title: 'Bread' }} />
        <Stack.Screen name="basket" options={{ title: 'Basket', presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

// === src/app/sign-in.tsx ===
import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAccount } from '@/account';
import { s } from '@/ui';

export default function SignIn() {
  const signIn = useAccount(a => a.signIn);
  return (
    <SafeAreaView style={[s.screen, { justifyContent: 'center' }]}>
      <Text style={s.title}>Little Oven</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => signIn('Ada')}>
        <Text style={s.buttonText}>Sign in as Ada</Text>
      </Pressable>
    </SafeAreaView>
  );
}

// === src/app/(tabs)/_layout.tsx ===
import { Text } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerTitleAlign: 'center', tabBarActiveTintColor: '#a8481c', headerStyle: { backgroundColor: '#e2c79c' } }}>
      <Tabs.Screen name="index" options={{ title: 'Menu', tabBarIcon: () => <Text>🥐</Text> }} />
      <Tabs.Screen name="me" options={{ title: 'Me', tabBarIcon: () => <Text>👤</Text> }} />
    </Tabs>
  );
}

// === src/app/(tabs)/index.tsx ===
import { Pressable, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { breads } from '@/breads';
import { s } from '@/ui';

export default function Menu() {
  const router = useRouter();
  return (
    <View style={s.screen}>
      {breads.map(b => (
        <Link key={b.id} href={{ pathname: '/bread/[id]', params: { id: b.id } }} asChild>
          <Pressable style={s.row}>
            <Text style={s.text}>{b.name}</Text>
            <Text style={s.soft}>£{b.price.toFixed(2)}</Text>
          </Pressable>
        </Link>
      ))}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => router.push('/basket')}>
        <Text style={s.buttonText}>Basket</Text>
      </Pressable>
    </View>
  );
}

// === src/app/(tabs)/me.tsx ===
import { Pressable, Text, View } from 'react-native';
import { useAccount } from '@/account';
import { s } from '@/ui';

export default function Me() {
  const { name, signOut } = useAccount();
  return (
    <View style={s.screen}>
      <Text style={s.title}>Hello {name}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={signOut}>
        <Text style={s.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

// === src/app/bread/[id].tsx ===
import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { breads } from '@/breads';
import { s } from '@/ui';

export default function BreadPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bread = breads.find(b => b.id === Number(id));

  if (!bread) return <View style={s.screen}><Text style={s.text}>We do not bake this any more.</Text></View>;
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: bread.name }} />
      <Text style={s.title}>{bread.name}</Text>
      <Text style={s.soft}>{bread.about}</Text>
      <Text style={s.text}>£{bread.price.toFixed(2)}</Text>
    </View>
  );
}

// === src/app/basket.tsx ===
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { s } from '@/ui';

export default function Basket() {
  const router = useRouter();
  return (
    <View style={s.screen}>
      <Text style={s.text}>Your basket is empty.</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => router.back()}>
        <Text style={s.buttonText}>Close</Text>
      </Pressable>
    </View>
  );
}

// === src/app/+not-found.tsx ===
import { Text, View } from 'react-native';
import { Link } from 'expo-router';
import { s } from '@/ui';

export default function NotFound() {
  return <View style={s.screen}><Text style={s.text}>This page does not exist.</Text><Link href="/" replace style={s.soft}>To the start</Link></View>;
}

// === src/account.ts ===
import { create } from 'zustand';

type Account = { name: string | null; signIn: (name: string) => void; signOut: () => void };

export const useAccount = create<Account>(set => ({
  name: null,
  signIn: name => set({ name }),
  signOut: () => set({ name: null }),
}));

${BREADS}
${UI}`,
      tests: "const inn = async () => { fireEvent.press(screen.getByText('Sign in as Ada')); await screen.findByText('Rye loaf'); }; test('a link before signing in', async () => { await phone.link('/bread/2'); await wait(80); expect(screen.queryByText(/Dark, moist/)).toBeNull(); }); test('to a bread and back', async () => { await inn(); fireEvent.press(screen.getByText('Rye loaf')); await screen.findByText(/Dark, moist/); await phone.back(); await waitFor(() => expect(screen.queryByText(/Dark, moist/)).toBeNull()); }); test('links', async () => { await inn(); await phone.link('/bread/99'); await screen.findByText(/not bake this/); await phone.link('/pizza'); await screen.findByText(/does not exist/); }); test('sign out', async () => { await inn(); fireEvent.press(screen.getAllByText('Me')[0]); fireEvent.press(await screen.findByText('Sign out')); await screen.findByText('Sign in as Ada'); });",
      tryit: ['Press "＋ file", add <code>src/app/(tabs)/hours.tsx</code>, and write a component there with <code>export default</code>. A third tab appears.', 'In <code>basket</code>, change <code>presentation</code> to <code>\'card\'</code>.', 'In <code>bread/[id].tsx</code>, remove <code>Number()</code>, and open the rye loaf.'] }
  ],
  recap: [
    'Files in src/app are screens and addresses. _layout.tsx is the frame around them.',
    'Stack to go deeper, tabs for the main areas, modal for a short task.',
    'Hand over the id, not the object. It arrives as text.',
    'Screens below stay alive. useFocusEffect runs each time a screen comes into view.',
    'Stack.Protected hides screens. The server still has to check.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-routes', title: 'A page for each baker', os: 'ios',
      instructions: fm`
The start page lists the bakers. Make it possible to open one:

- Fill in ‹src/app/baker/[id].tsx›: it shows the baker's name as a ‹header› and the text ‹Bakes: …›.
- If there is no baker with this id, it says ‹No such baker›.
- On the start page, a tap on a name opens the page.`,
      starter: fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';

export default function Layout() {
  return <Stack screenOptions={{ headerTitleAlign: 'center', headerStyle: { backgroundColor: '#e2c79c' } }}><Stack.Screen name="index" options={{ title: 'Our bakers' }} /></Stack>;
}

// === src/app/index.tsx ===
import { Text, View } from 'react-native';
import { bakers } from '@/bakers';

export default function Home() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' }}>
      {bakers.map(b => <Text key={b.id} style={{ fontSize: 18, padding: 14, color: '#3a2a1c' }}>{b.name}</Text>)}
    </View>
  );
}

// === src/app/baker/[id].tsx ===
import { Text, View } from 'react-native';

export default function BakerPage() {
  return <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' }}><Text>…</Text></View>;
}

// === src/bakers.ts ===
export const bakers = [
  { id: 1, name: 'Mia', bakes: 'croissants and buns' },
  { id: 2, name: 'Otto', bakes: 'rye bread' },
];
`,
      solution: fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';

export default function Layout() {
  return <Stack screenOptions={{ headerTitleAlign: 'center', headerStyle: { backgroundColor: '#e2c79c' } }}><Stack.Screen name="index" options={{ title: 'Our bakers' }} /></Stack>;
}

// === src/app/index.tsx ===
import { View } from 'react-native';
import { Link } from 'expo-router';
import { bakers } from '@/bakers';

export default function Home() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' }}>
      {bakers.map(b => (
        <Link key={b.id} href={{ pathname: '/baker/[id]', params: { id: b.id } }} style={{ fontSize: 18, padding: 14, color: '#3a2a1c' }}>{b.name}</Link>
      ))}
    </View>
  );
}

// === src/app/baker/[id].tsx ===
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { bakers } from '@/bakers';

export default function BakerPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const baker = bakers.find(b => b.id === Number(id));

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' }}>
      {baker ? (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700' }}>{baker.name}</Text>
          <Text>Bakes: {baker.bakes}</Text>
        </>
      ) : (
        <Text>No such baker</Text>
      )}
    </View>
  );
}

// === src/bakers.ts ===
export const bakers = [
  { id: 1, name: 'Mia', bakes: 'croissants and buns' },
  { id: 2, name: 'Otto', bakes: 'rye bread' },
];
`,
      tests: `
test('a tap on Otto opens his page', async () => { fireEvent.press(screen.getByText('Otto')); expect(await screen.findByText('Bakes: rye bread')).toBeOnTheScreen(); });
test('his name is a heading', async () => { await phone.link('/baker/2'); await screen.findByText(/rye bread/); expect(screen.getByRole('header', { name: 'Otto' })).toBeOnTheScreen(); });
test('a link opens Mia', async () => { await phone.link('/baker/1'); expect(await screen.findByText('Bakes: croissants and buns')).toBeOnTheScreen(); });
test('a wrong link', async () => { await phone.link('/baker/77'); expect(await screen.findByText('No such baker')).toBeOnTheScreen(); });
`,
      hint: 'useLocalSearchParams gives the id as text. Compare it as a number.' },
    { kind: 'scenario', type: 'sort', id: 'rx-framesort', title: 'Stack, tab or sheet?', instructions: '<p>Where does each part of the bakery app belong?</p>',
      buckets: ['A tab', 'A new screen in the stack', 'A modal or sheet'],
      items: [
        { text: 'The menu, which everybody needs all the time', bucket: 'A tab', why: 'A main area: always one tap away.' },
        { text: 'My orders', bucket: 'A tab', why: 'Also a main area, with its own list and its own state.' },
        { text: 'The ingredients of a rye loaf', bucket: 'A new screen in the stack', why: 'One step deeper, and "back" returns to the loaf.' },
        { text: 'One order from last week', bucket: 'A new screen in the stack', why: 'Deeper in "My orders".' },
        { text: 'Choose a pick-up time, then go on', bucket: 'A modal or sheet', why: 'A short task on top of what you are doing.' },
        { text: 'Write a review', bucket: 'A modal or sheet', why: 'It ends with "Send" or "Cancel".' }
      ], hint: 'Is it a main area, one step deeper, or a short task in between?' },
    { kind: 'scenario', type: 'choice', id: 'rx-backpay', title: 'Paid twice', instructions: '<p>After paying, the app shows "Thank you" with <code>router.push(\'/thanks\')</code>. Some people swipe back, land on the payment page and pay again. What do you change?</p>',
      options: [
        { text: 'router.replace(\'/thanks\')', why: 'The thank-you page takes the place of the payment page. Back leads to the menu. (And the server should refuse the second payment too.)' },
        { text: 'router.push(\'/thanks\') twice', why: 'Then people have to swipe twice, and still land on the payment.' },
        { text: 'A text: "Please do not go back"', why: 'People go back out of habit, before they read.' },
        { text: 'Switch the back gesture off in the whole app', why: 'The gesture is right everywhere else.' }
      ], answer: 0, hint: 'Which page should lie under "Thank you"?' }
  ],
  quiz: [
    { q: 'What is src/app/bread/[id].tsx?', options: ['One screen for all breads, with the id from the address', 'A list of all breads', 'A file that has to be renamed for each bread'], answer: 0, explain: '/bread/2 and /bread/7 open the same screen with another id.' },
    { q: 'What does the group (tabs) do to the address?', options: ['Nothing. Brackets keep it out', 'It adds /tabs', 'It hides the screens'], answer: 0, explain: '(tabs)/me.tsx has the address /me.' },
    { q: 'You return from a bread to the menu. Does useEffect in the menu run again?', options: ['No, the menu was alive all the time', 'Yes, always', 'Only on Android'], answer: 0, explain: 'useFocusEffect is for "each time it comes into view".' },
    { q: 'What do you hand to the next screen?', options: ['The id', 'The whole bread as JSON', 'A component'], answer: 0, explain: 'The screen loads the rest and always has fresh data.' },
    { q: 'What does Stack.Protected not do?', options: ['Protect the data on the server', 'Hide screens from people without an account', 'Stop links to these screens'], answer: 0, explain: 'Whoever calls your server directly does not use your screens at all.' }
  ],
  project: { kind: 'native', id: 'rx-routerapp', title: 'Order, step by step',
    instructions: fm`
Connect the screens of an order. All of them exist, but nothing leads anywhere.

- Tabs ‹Menu› and ‹Orders› (‹(tabs)/index.tsx›, ‹(tabs)/orders.tsx›).
- A tap on a bread opens ‹/bread/[id]›. ‹Order› there opens ‹/pay/[id]› as a modal.
- ‹Pay› adds the order to the store and goes to ‹/thanks›, without a way back to the payment.
- ‹Done› on the thank-you page goes to the tab ‹Orders›, which lists the names of the ordered breads.`,
    starter: fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerTitleAlign: 'center' }} />;
}

// === src/app/(tabs)/_layout.tsx ===
import { Tabs } from 'expo-router/js-tabs';

export default function TabLayout() {
  return <Tabs />;
}

// === src/app/(tabs)/index.tsx ===
import { Text, View } from 'react-native';
import { breads } from '@/breads';
import { s } from '@/ui';

export default function Menu() {
  return <View style={s.screen}>{breads.map(b => <Text key={b.id} style={s.text}>{b.name}</Text>)}</View>;
}

// === src/app/(tabs)/orders.tsx ===
import { Text, View } from 'react-native';
import { s } from '@/ui';

export default function Orders() {
  return <View style={s.screen}><Text style={s.text}>No orders yet</Text></View>;
}

// === src/app/bread/[id].tsx ===
import { Text, View } from 'react-native';
import { s } from '@/ui';

export default function BreadPage() {
  return <View style={s.screen}><Text style={s.text}>Which bread?</Text></View>;
}

// === src/app/pay/[id].tsx ===
import { Text, View } from 'react-native';
import { s } from '@/ui';

export default function Pay() {
  return <View style={s.screen}><Text style={s.text}>How much?</Text></View>;
}

// === src/app/thanks.tsx ===
import { Text, View } from 'react-native';
import { s } from '@/ui';

export default function Thanks() {
  return <View style={s.screen}><Text style={s.title}>Thank you!</Text></View>;
}

// === src/orders.ts ===
import { create } from 'zustand';

type Orders = { names: string[]; add: (name: string) => void };

export const useOrders = create<Orders>(set => ({
  names: [],
  add: name => set(o => ({ names: [...o.names, name] })),
}));

${BREADS}
${UI}`,
    solution: fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerTitleAlign: 'center' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="bread/[id]" options={{ title: 'Bread' }} />
      <Stack.Screen name="pay/[id]" options={{ title: 'Pay', presentation: 'modal' }} />
      <Stack.Screen name="thanks" options={{ headerShown: false }} />
    </Stack>
  );
}

// === src/app/(tabs)/_layout.tsx ===
import { Tabs } from 'expo-router/js-tabs';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Menu' }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders' }} />
    </Tabs>
  );
}

// === src/app/(tabs)/index.tsx ===
import { Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { breads } from '@/breads';
import { s } from '@/ui';

export default function Menu() {
  return (
    <View style={s.screen}>
      {breads.map(b => (
        <Link key={b.id} href={{ pathname: '/bread/[id]', params: { id: b.id } }} asChild>
          <Pressable style={s.row}><Text style={s.text}>{b.name}</Text></Pressable>
        </Link>
      ))}
    </View>
  );
}

// === src/app/(tabs)/orders.tsx ===
import { Text, View } from 'react-native';
import { useOrders } from '@/orders';
import { s } from '@/ui';

export default function Orders() {
  const names = useOrders(o => o.names);
  return (
    <View style={s.screen}>
      {names.length === 0 && <Text style={s.text}>No orders yet</Text>}
      {names.map((name, i) => <View key={i} style={s.row}><Text style={s.text}>{name}</Text></View>)}
    </View>
  );
}

// === src/app/bread/[id].tsx ===
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { breads } from '@/breads';
import { s } from '@/ui';

export default function BreadPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const bread = breads.find(b => b.id === Number(id));

  if (!bread) return <View style={s.screen}><Text style={s.text}>We do not bake this any more.</Text></View>;
  return (
    <View style={s.screen}>
      <Text style={s.title}>{bread.name}</Text>
      <Text style={s.soft}>{bread.about}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => router.push({ pathname: '/pay/[id]', params: { id } })}>
        <Text style={s.buttonText}>Order</Text>
      </Pressable>
    </View>
  );
}

// === src/app/pay/[id].tsx ===
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { breads } from '@/breads';
import { useOrders } from '@/orders';
import { s } from '@/ui';

export default function Pay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const add = useOrders(o => o.add);
  const bread = breads.find(b => b.id === Number(id));

  if (!bread) return <View style={s.screen}><Text style={s.text}>We do not bake this any more.</Text></View>;
  return (
    <View style={s.screen}>
      <Text style={s.title}>£{bread.price.toFixed(2)}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => { add(bread.name); router.replace('/thanks'); }}>
        <Text style={s.buttonText}>Pay</Text>
      </Pressable>
    </View>
  );
}

// === src/app/thanks.tsx ===
import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { s } from '@/ui';

export default function Thanks() {
  const router = useRouter();
  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Thank you!</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => { router.dismissAll(); router.navigate('/orders'); }}>
        <Text style={s.buttonText}>Done</Text>
      </Pressable>
    </SafeAreaView>
  );
}

// === src/orders.ts ===
import { create } from 'zustand';

type Orders = { names: string[]; add: (name: string) => void };

export const useOrders = create<Orders>(set => ({
  names: [],
  add: name => set(o => ({ names: [...o.names, name] })),
}));

${BREADS}
${UI}`,
    tests: `
const button = n => screen.findByRole('button', { name: n });
async function pay() { fireEvent.press(await screen.findByText('Rye loaf')); fireEvent.press(await button('Order')); fireEvent.press(await button('Pay')); await screen.findByText('Thank you!'); }
test('two tabs', async () => { await wait(50); expect(screen.getAllByText('Menu').length).toBeGreaterThan(0); expect(screen.getAllByText('Orders').length).toBeGreaterThan(0); });
test('the price is on the payment page', async () => { fireEvent.press(await screen.findByText('Rye loaf')); fireEvent.press(await button('Order')); expect(await screen.findByText('£4.80')).toBeOnTheScreen(); });
test('from the bread to "Thank you"', async () => { await pay(); });
test('back does not lead to the payment', async () => { await pay(); await phone.back(); await wait(80); expect(screen.queryByRole('button', { name: 'Pay' })).toBeNull(); });
test('Done shows the order', async () => { await pay(); fireEvent.press(await button('Done')); await wait(120); expect(screen.queryByText('No orders yet')).toBeNull(); expect((await screen.findAllByText('Rye loaf')).length).toBeGreaterThan(0); });
`,
    hint: 'router.replace(\'/thanks\') after paying. For "Done": router.dismissAll() takes all screens off the pile, then navigate to /orders.' }
});
}
