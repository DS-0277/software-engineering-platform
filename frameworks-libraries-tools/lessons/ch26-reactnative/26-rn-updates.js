{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, gap: 14, padding: 20, paddingTop: 70, backgroundColor: '#efe4d2' },
  title: { fontSize: 28, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  card: { padding: 16, borderRadius: 14, backgroundColor: '#fbf4e8' },
  name: { fontSize: 18, fontWeight: '600', color: '#3a2a1c' },
  button: { minHeight: 48, padding: 14, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { flexShrink: 1, fontSize: 16, color: '#fbf4e6' },
});
`;
/* the parts of the last project that are finished and the same in both versions */
const GIVEN = fl`
// === src/app/_layout.tsx ===
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

export default function RootLayout() {
  return (
    <QueryClientProvider client={client}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="thanks" />
      </Stack>
    </QueryClientProvider>
  );
}

// === src/api.ts ===
const API = 'https://api.littleoven.example';

export type Bread = { id: number; name: string; price: number; left: number };
export type Line = { id: number; name: string; price: number; count: number };

export async function getMenu(): Promise<Bread[]> {
  const answer = await fetch(API + '/menu');
  if (!answer.ok) throw new Error('No menu');
  return answer.json();
}

export async function sendOrder(order: { name: string; lines: Line[]; key: string }): Promise<{ number: number }> {
  const { key, ...body } = order;
  const answer = await fetch(API + '/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body),
  });
  if (!answer.ok) throw new Error('The order did not work');
  return answer.json();
}

// === src/theme.ts ===
import { useColorScheme } from 'react-native';

const light = { bg: '#efe4d2', card: '#fbf4e8', ink: '#3a2a1c', soft: '#5c4a38', accent: '#a8481c', onAccent: '#fff6e8' };
const dark = { bg: '#2b2019', card: '#3d2f25', ink: '#f3e7d3', soft: '#d6c3a8', accent: '#e59a6b', onAccent: '#2b2019' };

export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
export const pounds = (value: number) => '£' + value.toFixed(2);
`;
window.LESSONS.push({
  id: 'rn-updates',
  title: 'After the release: updates and care',
  summary: 'Repair a mistake over the air in minutes, know what is not possible that way, release step by step, read crash reports, keep Expo fresh. Then you build the complete bakery app.',
  sections: [
    { heading: 'The problem', html: fm`
Friday, 17:40. The new version shows all prices with a comma in the wrong place: £24.0 instead of £2.40. On the web you would push the repair, and one minute later everybody would have it. In a store, there is a review, and then thousands of people who only update "at some time".

React Native has a way in between that Swift and Kotlin do not have: **your JavaScript can be replaced without the store**. It is powerful, and it has clear limits.` },
    { heading: 'How it works', html: fm`
An app has two layers:

<table><tr><th>Layer</th><th>What is in it</th><th>How it is changed</th></tr><tr><td>The native part</td><td>Hermes, camera, maps, permissions, icon, name</td><td>Only a new version in the store</td></tr><tr><td>The JavaScript part</td><td>Your components, styles, texts, small pictures</td><td>Store, <b>or an update over the air</b></td></tr></table>

‹expo-updates› looks for a new JavaScript part when the app starts:

1. The app starts with what it has. Nobody waits.
2. In the background it asks: is there something newer for my channel and my **runtime version**?
3. If yes, it downloads it.
4. At the **next** start, the new part runs.

So the first start after your repair still shows the mistake. If this is too slow for you, show a small bar: "A new version is ready. Restart."

**What the stores allow:** repairs and small improvements. An update must not turn the app into something else that the review has never seen.` },
    { heading: 'Under the hood', html: fm`
**The runtime version** protects you from the worst accident: new JavaScript that calls ‹expo-camera› in an old app where no camera is built in. An app only takes updates with **exactly** its runtime version. The simple rule:

~~~
{ "expo": { "version": "2.1.0", "runtimeVersion": { "policy": "appVersion" } } }
~~~

Now all apps with version 2.1.0 belong together. **As soon as you add a native package or change ‹app.json›, raise ‹version› and build for the store.**

**Channel and branch.** A build listens to a *channel* (for example ‹production›). You publish on a *branch*. Normally both have the same name.

~~~
eas update --channel preview --message "Fix price format"
# try it on your own phone, then give the same update to everybody:
eas update:republish --destination-channel production

eas update --channel production --rollout-percentage=10
eas update:edit                      # raise to 50, then to 100
eas update:revert-update-rollout     # oh no: back again
eas update:rollback                  # back to an earlier update
~~~

**If an update crashes at the start**, ‹expo-updates› notices it and goes back to the last one that worked. This helps against the crash at the start, not against a wrong price.

**You do not need the service for it.** The protocol is open, and you can run your own server for updates. But EAS has the rollout, the way back and the numbers already.` },
    { heading: 'Worked example', html: fm`
**Repair the price, over the air.** The phone shows ‹£24.0›. Do it like this:

1. In the code, change the price to ‹£2.40›. Do **not** press Run: the app in the store stays as it is.
2. Press **☁ Publish this code as an update** next to the phone.
3. In the app, press **Look for an update**, then **Restart**.

Then change something else, switch the phone to **airplane mode**, and try again.` },
    { heading: 'In real tools', html: fm`
**Crash reports.** You do not sit next to the people who use your app. ‹@sentry/react-native› (or a similar service) tells you what happened, on which phone, in which version:

~~~
// src/app/_layout.tsx
import * as Sentry from '@sentry/react-native';
import { Stack } from 'expo-router';

Sentry.init({
  dsn: 'https://key@o0.ingest.sentry.io/0',
  enabled: !__DEV__,
  sendDefaultPii: false,       // no names, no addresses
  tracesSampleRate: 0.1,       // time measurements from every tenth start
});

function RootLayout() {
  return <Stack />;
}

export default Sentry.wrap(RootLayout);
~~~

**Source maps** make it readable. Without them, a report says ‹index.hbc:1:48213›. With them, ‹price.ts:12›. Store builds upload them through the plugin ‹@sentry/react-native/expo›. For an update over the air, you must do it yourself, each time:

~~~
eas update --channel production
npx sentry-expo-upload-sourcemaps dist
~~~

**Keep Expo fresh.** A new SDK comes about three times a year. One step at a time, never two versions at once:

~~~
npx expo install expo@latest --fix   # Expo, and all packages that belong to it
npx expo-doctor@latest               # what does not fit together?
rm -rf ios android                   # only if you do not keep them in git
npx expo run:ios
~~~

Then read "Deprecations" in the changelog, run the tests, and look at your five most important screens. An afternoon each time is much cheaper than three weeks once in two years.

**Also after the release:** answer reviews in the stores, watch "crash-free users" (aim for more than 99.5%), and look at which versions are still in use before you switch off something on the server.` },
    { heading: 'Common mistakes', html: fm`
- **Adding a native package and sending only an update.** With the right runtime version, nothing arrives. Without it, the app crashes.
- **‹reloadAsync()› without asking.** Somebody is typing their address, and everything is gone.
- **Publishing to 100% at once**, on a Friday evening, and going home.
- **Changing the server so that old apps break.** People have versions from last year. Keep old fields, or show a kind page "Please update".
- **Forgetting ‹eas update› when the store version comes out.** The code in the store build must contain all repairs, too.` },
    { heading: 'Best practices', html: fm`
- Try each update on ‹preview› first, with the real build from the store.
- A small part first. Watch the crashes for an hour. Then the rest.
- Write down how to go back, before you need it: two lines in the README.
- Small versions, often. A version with 3 changes is easy to repair. One with 90 is not.` }
  ],
  apps: [
    { id: 'air', title: 'A repair over the air', after: 'Worked example', knobs: ['publish', 'net'],
      brief: 'Correct the price in the code, publish it, and let the running app fetch it.',
      code: fl`
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';

const price = '£24.0'; // oh no. It should be £2.40

export default function App() {
  const { currentlyRunning, isChecking, isDownloading, isUpdatePending } = Updates.useUpdates();

  async function look() {
    try {
      const found = await Updates.checkForUpdateAsync();
      if (found.isAvailable) await Updates.fetchUpdateAsync();
    } catch {
      // No connection? Then we try again another time. Nobody has to know.
    }
  }

  return (
    <View style={s.screen}>
      <Text style={s.title}>Little Oven</Text>
      <View style={s.card}>
        <Text style={s.name}>Croissant · {price}</Text>
      </View>
      <Text style={s.text}>
        Running: {currentlyRunning.isEmbeddedLaunch ? 'the version from the store' : currentlyRunning.updateId}
      </Text>

      {isUpdatePending ? (
        <Pressable accessibilityRole="button" style={s.button} onPress={() => Updates.reloadAsync()}>
          <Text style={s.label}>Restart</Text>
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" style={s.button} onPress={look}>
          <Text style={s.label}>{isChecking ? 'Asking…' : isDownloading ? 'Loading…' : 'Look for an update'}</Text>
        </Pressable>
      )}
    </View>
  );
}
${S}`,
      tests: "test('air', async () => { fireEvent.press(screen.getByRole('button', { name: 'Look for an update' })); await wait(120); expect(screen.getByRole('button', { name: 'Look for an update' })).toBeOnTheScreen(); expect(screen.getByText(/version from the store/)).toBeOnTheScreen(); phone.publish(); fireEvent.press(screen.getByRole('button', { name: 'Look for an update' })); fireEvent.press(await screen.findByRole('button', { name: 'Restart' })); await waitFor(() => expect(screen.getByText(/update-/)).toBeOnTheScreen()); });",
      tryit: ['Publish code with a mistake in it. What does the phone next to the editor say?', 'Look for an update by itself when the app comes to the front (<code>AppState</code>, lesson 26.13).'] }
  ],
  recap: [
    'JavaScript and pictures: over the air. Native code: only through the store.',
    'The runtime version decides who gets an update. New native package: new version.',
    'Preview first, then 10 percent, then everybody. Know the way back.',
    'Crash reports with source maps, without private data.',
    'A new Expo version three times a year, one step at a time.'
  ],
  exercises: [
    { kind: 'scenario', type: 'choice', id: 'rn-ota', title: 'Can we fix it over the air?',
      instructions: '<p>A React Native (Expo) app in the stores has two bugs: (1) a wrong price format in a JavaScript component; (2) it needs a new native SDK for Apple Pay. What can EAS Update fix without a new store build?</p>',
      options: [
        { text: 'Only the price format: JavaScript and pictures can be updated over the air. New native code needs a new version in the store', why: 'An update brings JavaScript to apps that already have the right native part.' },
        { text: 'Both', why: 'The Apple Pay SDK must be built into the app.' },
        { text: 'Neither: every change needs a review', why: 'The stores allow repairs in JavaScript.' },
        { text: 'Only the Apple Pay SDK', why: 'It is the other way round.' }
      ],
      answer: 0,
      hint: 'Which layer is each of them in: native or JavaScript?' },
    { kind: 'native', id: 'rx-updatebar', title: '"A new version is ready"', knobs: ['publish', 'net'],
      instructions: fm`
Build the bar for the start page. The app has to look for updates **by itself** when it starts.

- Look once at the start. If there is something new, download it.
- When it is ready, a bar shows ‹A new version is ready› and a button ‹Restart›. The app never restarts without being asked.
- ‹Later› hides the bar.
- Without a connection: no message, no red error in the console.`,
      starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';

export default function App() {
  useEffect(() => {
    Updates.fetchUpdateAsync().then(() => Updates.reloadAsync());
  }, []);

  return (
    <View style={s.screen}>
      <Text style={s.title}>Little Oven</Text>
      <Text style={s.text}>Good morning! The first bread comes out at 7.</Text>
    </View>
  );
}
${S}`,
      solution: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';

async function look() {
  try {
    const found = await Updates.checkForUpdateAsync();
    if (found.isAvailable) await Updates.fetchUpdateAsync();
  } catch {
    // no connection: the next start will try again
  }
}

export default function App() {
  const { isUpdatePending } = Updates.useUpdates();
  const [later, setLater] = useState(false);

  useEffect(() => { look(); }, []);

  return (
    <View style={s.screen}>
      {isUpdatePending && !later && (
        <View accessibilityRole="alert" style={s.bar}>
          <Text style={s.barText}>A new version is ready</Text>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setLater(true)}><Text style={s.barText}>Later</Text></Pressable>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => Updates.reloadAsync()}><Text style={s.barText}>Restart</Text></Pressable>
        </View>
      )}
      <Text style={s.title}>Little Oven</Text>
      <Text style={s.text}>Good morning! The first bread comes out at 7.</Text>
    </View>
  );
}
${S}`,
      tests: `
const U = () => phone.module('expo-updates');
test('nothing new, no bar', async () => { await wait(150); expect(screen.queryByText('A new version is ready')).toBeNull(); });
test('it looks and downloads by itself', async () => { phone.publish(); await phone.restart(); expect(await screen.findByText('A new version is ready')).toBeOnTheScreen(); expect(U().updateId == null).toBe(true); });
test('Restart runs the new version', async () => { phone.publish(); await phone.restart(); fireEvent.press(await screen.findByRole('button', { name: 'Restart' })); await waitFor(() => expect(U().updateId).toMatch(/update-/)); });
test('Later hides the bar', async () => { phone.publish(); await phone.restart(); fireEvent.press(await screen.findByRole('button', { name: 'Later' })); await wait(50); expect(screen.queryByText('A new version is ready')).toBeNull(); expect(U().updateId == null).toBe(true); });
test('quiet without a connection', async () => { phone.publish(); await phone.set('net', 'off'); await phone.restart(); await wait(150); expect(screen.queryByText('A new version is ready')).toBeNull(); expect(screen.queryByText(/fail|error/i)).toBeNull(); await phone.set('net', 'on'); });
`,
      hint: 'useUpdates() gives isUpdatePending: the update is downloaded and waits. checkForUpdateAsync first, then fetchUpdateAsync, both inside try/catch.' },
    { kind: 'scenario', type: 'sort', id: 'rx-airorstore', title: 'Over the air or through the store?', instructions: '<p>How does each change reach the phones?</p>',
      buckets: ['Update over the air', 'New version in the store'],
      items: [
        { text: 'A wrong word on the payment page', bucket: 'Update over the air', why: 'A text in JavaScript.' },
        { text: 'expo-camera for scanning cards', bucket: 'New version in the store', why: 'A new native package.' },
        { text: 'A new icon on the home screen', bucket: 'New version in the store', why: 'It is part of the native app.' },
        { text: 'The total is calculated wrongly', bucket: 'Update over the air', why: 'A rule in JavaScript.' },
        { text: 'From Expo SDK 58 to SDK 59', bucket: 'New version in the store', why: 'React Native itself is new.' },
        { text: 'A larger picture on the start page', bucket: 'Update over the air', why: 'Pictures belong to the update.' },
        { text: 'A new sentence for the location permission', bucket: 'New version in the store', why: 'It stands in the native settings, from app.json.' }
      ], hint: 'Would you have to run prebuild again?' },
    { kind: 'scenario', type: 'order', id: 'rx-friday', title: 'Friday, 17:40', instructions: '<p>You gave the update to 10% of the people. Ten minutes later, the crashes go up. What now?</p>',
      items: ['Stop: eas update:revert-update-rollout', 'Look at the crash numbers: do they go down again?', 'Read the report with source maps, and make the crash happen on your own phone', 'Write a test that fails because of it, then repair it', 'Try the repair on the preview channel', 'Give it to 10% again, and watch'],
      why: 'First help the people, then look for the reason.', hint: 'What helps the people most quickly?' }
  ],
  quiz: [
    { q: 'You published an update. When do people see it?', options: ['Usually at the second start: load first, then use', 'At once, in the middle of what they do', 'After the review of the store'], answer: 0, explain: 'Unless your app offers a restart itself.' },
    { q: 'What does the runtime version do?', options: ['It lets only apps with the same native part take the update', 'It says which React version runs', 'It counts the builds in the store'], answer: 0, explain: 'So JavaScript never meets a native part that is missing.' },
    { q: 'You add react-native-maps. What next?', options: ['Raise the version and build for the store', 'eas update to production', 'Nothing, it comes by itself'], answer: 0, explain: 'New native code is never sent over the air.' },
    { q: 'A crash report says "index.hbc:1:48213". What is missing?', options: ['The source maps of exactly this version', 'A faster phone', 'The Android key'], answer: 0, explain: 'Each build and each update has its own.' },
    { q: 'What is the safest way to give a repair to everybody?', options: ['Preview, 10%, look at the crashes, then 100%', '100% at once, repairs are urgent', 'By mail to all users'], answer: 0, explain: 'Repairs can be wrong, too.' }
  ],
  project: { kind: 'native', id: 'rx-bakeryapp', title: 'The complete bakery app', knobs: ['os', 'dark', 'text', 'net', 'back', 'wipe'],
    instructions: fm`
**The chapter project.** Three screens, a server, a memory. Frame, server calls and colours are finished. You write the rest. Take your time, and do one part after the other.

1. **Basket** (‹src/basket.ts›): ‹add(bread)›, ‹remove(id)› (one less; at 0 the line disappears), ‹clear()›. It is still there after closing the app.
2. **Menu** (‹(tabs)/index.tsx›): ‹Loading…›, then name, price and a button ‹Add Croissant›. Sold-out breads (‹left: 0›) show ‹Sold out› and no button. If the menu does not come: ‹The menu did not load.› and a button ‹Try again›.
3. **Tabs**: ‹Menu› and ‹Basket›. The basket shows the number of pieces as a badge.
4. **Basket page**: each line as ‹2 × Croissant› with a button ‹One less Croissant›, and ‹Total £4.80›. If it is empty: ‹Your basket is empty.›
5. **Order**: a field ‹Your name›. Without a name: ‹Please tell us your name.› The button ‹Order› is off while sending. If it fails: ‹Your order did not go out. Please try again.›, and the basket stays. The second try uses **the same key**.
6. **Thanks**: when it worked, the basket is empty, and ‹Thank you! Your order is number 1042.› appears. Back does not lead to the old order.
7. All colours from ‹useTheme()›, so that dark mode works.`,
    starter: fl`
// === src/basket.ts ===
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Bread, Line } from './api';

type Basket = { lines: Line[]; add: (bread: Bread) => void; remove: (id: number) => void; clear: () => void };

export const useBasket = create<Basket>()(set => ({
  lines: [],
  add: bread => {},
  remove: id => {},
  clear: () => set({ lines: [] }),
}));

// === src/app/(tabs)/_layout.tsx ===
import { Tabs } from 'expo-router/js-tabs';

export default function TabLayout() {
  return <Tabs screenOptions={{ headerShown: false }} />;
}

// === src/app/(tabs)/index.tsx ===
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { getMenu } from '@/api';

export default function Menu() {
  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }}>
      <Text>Menu</Text>
    </SafeAreaView>
  );
}

// === src/app/(tabs)/basket.tsx ===
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BasketPage() {
  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }}>
      <Text>Your basket is empty.</Text>
    </SafeAreaView>
  );
}

// === src/app/thanks.tsx ===
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Thanks() {
  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }}>
      <Text>Thank you!</Text>
    </SafeAreaView>
  );
}
${GIVEN}`,
    solution: fl`
// === src/basket.ts ===
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Bread, Line } from './api';

type Basket = { lines: Line[]; add: (bread: Bread) => void; remove: (id: number) => void; clear: () => void };

export const useBasket = create<Basket>()(
  persist(
    set => ({
      lines: [],
      add: bread => set(b => ({
        lines: b.lines.some(l => l.id === bread.id)
          ? b.lines.map(l => (l.id === bread.id ? { ...l, count: l.count + 1 } : l))
          : [...b.lines, { id: bread.id, name: bread.name, price: bread.price, count: 1 }],
      })),
      remove: id => set(b => ({
        lines: b.lines.map(l => (l.id === id ? { ...l, count: l.count - 1 } : l)).filter(l => l.count > 0),
      })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'basket', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const pieces = (lines: Line[]) => lines.reduce((sum, l) => sum + l.count, 0);
export const total = (lines: Line[]) => lines.reduce((sum, l) => sum + l.count * l.price, 0);

// === src/app/(tabs)/_layout.tsx ===
import { Text } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { pieces, useBasket } from '@/basket';
import { useTheme } from '@/theme';

export default function TabLayout() {
  const t = useTheme();
  const count = useBasket(b => pieces(b.lines));
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.soft, tabBarStyle: { backgroundColor: t.card } }}>
      <Tabs.Screen name="index" options={{ title: 'Menu', tabBarIcon: () => <Text>🥐</Text> }} />
      <Tabs.Screen name="basket" options={{ title: 'Basket', tabBarIcon: () => <Text>🧺</Text>, tabBarBadge: count || undefined }} />
    </Tabs>
  );
}

// === src/app/(tabs)/index.tsx ===
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { getMenu } from '@/api';
import { useBasket } from '@/basket';
import { Button } from '@/button';
import { pounds, useTheme } from '@/theme';

export default function Menu() {
  const t = useTheme();
  const add = useBasket(b => b.add);
  const menu = useQuery({ queryKey: ['menu'], queryFn: getMenu });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, padding: 16, gap: 12, backgroundColor: t.bg }}>
      <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: t.ink }}>Fresh today</Text>
      {menu.isPending && <Text style={{ fontSize: 16, color: t.soft }}>Loading…</Text>}
      {menu.isError && !menu.data && (
        <View style={{ gap: 12 }}>
          <Text accessibilityRole="alert" style={{ fontSize: 16, color: t.ink }}>The menu did not load.</Text>
          <Button title="Try again" onPress={() => menu.refetch()} />
        </View>
      )}
      <FlatList
        data={menu.data}
        keyExtractor={b => String(b.id)}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: t.card }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '600', color: t.ink }}>{item.name}</Text>
              <Text style={{ fontSize: 16, color: t.soft }}>{pounds(item.price)}</Text>
            </View>
            {item.left > 0
              ? <Button title="Add" label={'Add ' + item.name} onPress={() => add(item)} />
              : <Text style={{ fontSize: 16, color: t.soft }}>Sold out</Text>}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

// === src/app/(tabs)/basket.tsx ===
import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useMutation } from '@tanstack/react-query';
import { sendOrder } from '@/api';
import { total, useBasket } from '@/basket';
import { Button } from '@/button';
import { pounds, useTheme } from '@/theme';

export default function BasketPage() {
  const t = useTheme();
  const router = useRouter();
  const { lines, remove, clear } = useBasket();
  const [name, setName] = useState('');
  const [missing, setMissing] = useState(false);
  const key = useRef(randomUUID()); // one key for one order, also for the second try

  const send = useMutation({
    mutationFn: sendOrder,
    networkMode: 'always',
    onSuccess: order => {
      key.current = randomUUID();
      clear();
      router.replace({ pathname: '/thanks', params: { number: order.number } });
    },
  });

  function order() {
    setMissing(!name.trim());
    if (name.trim()) send.mutate({ name: name.trim(), lines, key: key.current });
  }

  const text = { fontSize: 16, color: t.ink };
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12, padding: 16 }}>
        <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: t.ink }}>Basket</Text>
        {lines.length === 0 ? <Text style={text}>Your basket is empty.</Text> : (
          <>
            {lines.map(line => (
              <View key={line.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 14, backgroundColor: t.card }}>
                <Text style={text}>{line.count} × {line.name}</Text>
                <Button title="−" label={'One less ' + line.name} onPress={() => remove(line.id)} />
              </View>
            ))}
            <Text style={{ fontSize: 20, fontWeight: '700', color: t.ink }}>Total {pounds(total(lines))}</Text>
            <TextInput
              accessibilityLabel="Your name" placeholder="Your name" placeholderTextColor={t.soft} autoComplete="name"
              style={{ minHeight: 48, padding: 14, borderRadius: 14, fontSize: 16, color: t.ink, backgroundColor: t.card }}
              value={name} onChangeText={setName}
            />
            {missing && <Text accessibilityRole="alert" style={text}>Please tell us your name.</Text>}
            {send.isError && <Text accessibilityRole="alert" style={text}>Your order did not go out. Please try again.</Text>}
            <Button title="Order" disabled={send.isPending} onPress={order} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// === src/app/thanks.tsx ===
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/button';
import { useTheme } from '@/theme';

export default function Thanks() {
  const t = useTheme();
  const router = useRouter();
  const { number } = useLocalSearchParams<{ number: string }>();
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 24, backgroundColor: t.bg }}>
      <Text style={{ fontSize: 22, fontWeight: '600', color: t.ink }}>Thank you! Your order is number {number}.</Text>
      <Button title="Back to the menu" onPress={() => router.replace('/')} />
    </SafeAreaView>
  );
}

// === src/button.tsx ===
import { Pressable, Text } from 'react-native';
import { useTheme } from './theme';

export function Button({ title, label, disabled, onPress }: { title: string; label?: string; disabled?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label ?? title} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({ minWidth: 48, minHeight: 48, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', opacity: disabled || pressed ? 0.6 : 1, backgroundColor: t.accent })}
    >
      <Text style={{ fontSize: 16, fontWeight: '600', color: t.onAccent }}>{title}</Text>
    </Pressable>
  );
}
${GIVEN}`,
    tests: `
const btn = n => screen.findByRole('button', { name: n });
const tap = async n => { fireEvent.press(await btn(n)); await wait(40); };
const tab = async n => { const all = screen.getAllByText(n); fireEvent.press(all[all.length - 1]); await wait(80); };
const fill = async () => { await tap('Add Croissant'); await tap('Add Croissant'); await tap('Add Pretzel'); await tab('Basket'); };
const send = async () => { fireEvent.changeText(await screen.findByLabelText('Your name'), 'Ada'); await wait(30); await tap('Order'); };
test('1. the menu with sold-out breads', async () => { expect(await btn('Add Croissant')).toBeOnTheScreen(); expect(screen.getByText('£4.80')).toBeOnTheScreen(); expect(screen.getByText('Sold out')).toBeOnTheScreen(); expect(screen.queryByRole('button', { name: 'Add Cinnamon bun' })).toBeNull(); });
test('2. no menu, then again', async () => { await btn('Add Croissant'); phone.server.fail = 1; await phone.restart(); expect(await screen.findByText('The menu did not load.')).toBeOnTheScreen(); await tap('Try again'); expect(await btn('Add Croissant')).toBeOnTheScreen(); });
test('3. the basket counts', async () => { await tap('Add Croissant'); await tap('Add Croissant'); await tap('Add Pretzel'); expect(screen.getByText('3')).toBeOnTheScreen(); await tab('Basket'); expect(await screen.findByText('2 × Croissant')).toBeOnTheScreen(); expect(screen.getByText('Total £6.50')).toBeOnTheScreen(); await tap('One less Croissant'); expect(screen.getByText('Total £4.10')).toBeOnTheScreen(); await tap('One less Croissant'); expect(screen.queryByText(/× Croissant/)).toBeNull(); await tap('One less Pretzel'); expect(screen.getByText('Your basket is empty.')).toBeOnTheScreen(); });
test('4. it is still there after closing the app', async () => { await fill(); await phone.restart(); await btn('Add Croissant'); await tab('Basket'); expect(await screen.findByText('2 × Croissant')).toBeOnTheScreen(); });
test('5. a name is needed', async () => { await fill(); await tap('Order'); expect(screen.getByText('Please tell us your name.')).toBeOnTheScreen(); expect(phone.server.orders).toHaveLength(0); });
test('6. the order arrives, the basket is empty', async () => { await fill(); await send(); expect(await screen.findByText('Thank you! Your order is number 1042.')).toBeOnTheScreen(); expect(phone.server.orders).toHaveLength(1); expect(phone.server.orders[0].name).toBe('Ada'); expect(phone.server.orders[0].lines[0].count).toBe(2); await phone.restart(); await btn('Add Croissant'); await tab('Basket'); expect(await screen.findByText('Your basket is empty.')).toBeOnTheScreen(); });
test('7. a failure loses nothing, and the key stays', async () => { await fill(); phone.server.fail = 1; await send(); expect(await screen.findByText('Your order did not go out. Please try again.')).toBeOnTheScreen(); expect(screen.getByText('2 × Croissant')).toBeOnTheScreen(); await tap('Order'); expect(await screen.findByText(/Thank you!/)).toBeOnTheScreen(); const keys = phone.server.calls.filter(c => c.method === 'POST').map(c => c.headers['Idempotency-Key']); expect(keys).toHaveLength(2); expect(!!keys[0]).toBe(true); expect(keys[1]).toBe(keys[0]); });
test('8. dark mode', async () => { const el = await screen.findByText('Croissant'), before = getComputedStyle(el).color; await phone.set('scheme', 'dark'); await wait(60); expect(getComputedStyle(screen.getByText('Croissant')).color === before).toBe(false); await phone.set('scheme', 'light'); });
`,
    hint: 'Start with the store: persist from zustand/middleware, as in lesson 26.13. For the key: useRef(randomUUID()), and a new one only in onSuccess. For the badge: useBasket(b => …) with reduce, and tabBarBadge: count || undefined.' }
});
}
(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'React Native: a View with two children, and no other styles, shows them:', options: ['One below the other', 'Side by side', 'On top of each other'], answer: 0, explain: 'flexDirection is column by default, other than on the web.' },
  { q: 'React Native: 500 rows should scroll without jerks. Use:', options: ['FlatList or FlashList', 'ScrollView with map', 'A View with overflow: scroll'], answer: 0, explain: 'They only build the rows near the screen.' },
  { q: 'React Native: the keyboard covers the name field. The best way out:', options: ['A keyboard-aware view that moves or shrinks the content', 'A smaller font', 'Close the keyboard after each letter'], answer: 0, explain: 'The keyboard lies over your app, so the content must make room.' },
  { q: 'React Native: the file src/app/bread/[id].tsx is:', options: ['One screen for every bread, with id as a parameter', 'A list of all breads', 'A component that cannot have an address'], answer: 0, explain: 'Expo Router turns files into screens, and each one is also a link.' },
  { q: 'React Native: why does an animation with Reanimated stay smooth while JavaScript is busy?', options: ['It runs on the UI thread', 'It pauses JavaScript', 'It draws fewer pictures'], answer: 0, explain: 'The worklet does not need the JavaScript thread for each picture.' },
  { q: 'React Native: where does the session token belong?', options: ['In expo-secure-store', 'In AsyncStorage', 'In EXPO_PUBLIC_TOKEN'], answer: 0, explain: 'Secure Store uses the keychain or keystore. The other two are readable.' },
  { q: 'React Native: you add a package with native code. Expo Go shows an error. You need:', options: ['A development build', 'A faster phone', 'A new Expo account'], answer: 0, explain: 'Expo Go contains only a fixed set of native modules.' },
  { q: 'React Native: a lock screen should follow an order while the app is closed. Who sends the new states?', options: ['Your server, by push', 'A timer in the app', 'The widget asks each second'], answer: 0, explain: 'In the background, no JavaScript of yours runs.' },
  { q: 'React Native: which change can go over the air with EAS Update?', options: ['A wrong price format in a component', 'A new camera package', 'A new app icon'], answer: 0, explain: 'Only JavaScript and pictures. Native parts need a version in the store.' },
  { q: 'React Native: how must an app sell a digital recipe collection on the iPhone?', options: ['With the purchase system of the store', 'Only with Stripe', 'With cash in the shop'], answer: 0, explain: 'Card and Apple Pay are for real things and services.' }
);
