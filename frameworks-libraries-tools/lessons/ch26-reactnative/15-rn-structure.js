{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, color: '#3a2a1c' },
  soft: { fontSize: 15, color: '#5c4a38' },
  button: { padding: 15, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
const UI = fl`// === src/ui/styles.ts ===
import { StyleSheet } from 'react-native';

${S.replace('const s =', 'export const s =')}`;
window.LESSONS.push({
  id: 'rn-structure',
  title: 'Structuring a real app',
  summary: 'Where everything goes when the app has forty screens: folders by feature, thin screens, rules without React, a test version and a real version side by side, settings with app.config.ts, and sharing code with the website.',
  sections: [
    { heading: 'The problem', html: fm`
After three months, ‹src/components› has 84 files. ‹Card.tsx›, ‹Card2.tsx›, ‹BreadCardNew.tsx›. The file ‹index.tsx› is 700 lines long: it loads the menu, calculates discounts, draws, and sends orders. Somebody changes the discount on the menu page, and the basket still calculates the old way.

And yesterday, a tester ordered 200 croissants. In the real shop. Because the test app and the real app use the same server address.` },
    { heading: 'How it works', html: fm`
**Folders by feature, not by kind.** What changes together lives together:

~~~
src/
  app/                    only screens: which address shows what
    (tabs)/index.tsx
    bread/[id].tsx
  features/
    menu/                 menu-list.tsx · bread-card.tsx · use-menu.ts
    basket/               basket-bar.tsx · basket-store.ts · totals.ts · totals.test.ts
    orders/
  ui/                     button.tsx · card.tsx · theme.ts     knows no bakery
  lib/                    api.ts · money.ts                    knows no React
~~~

**Four layers, and one direction.** Each may use what is below it, never what is above:

1. **Screens** (‹app/›): read the address, put parts together. 20 to 40 lines.
2. **Features**: components and hooks for one subject.
3. **Rules** (‹totals.ts›): plain functions, without React and without a phone. Easy to test.
4. **Base** (‹ui/›, ‹lib/›): buttons, colours, the way to the server.

A feature does not reach into the inside of another one. If the menu needs something of the basket, it takes it from ‹features/basket/index.ts›, which says what is meant for others.` },
    { heading: 'Under the hood', html: fm`
**Two apps from one code.** The test version should stand next to the real one on the same phone, with another name, icon and server. In place of ‹app.json›, you write ‹app.config.ts›, which may calculate:

~~~
// app.config.ts
import type { ConfigContext, ExpoConfig } from 'expo/config';

const test = process.env.APP_VARIANT === 'test';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: test ? 'Oven (Test)' : 'Little Oven',
  slug: 'little-oven',
  scheme: test ? 'littleoven-test' : 'littleoven',
  ios: { ...config.ios, bundleIdentifier: test ? 'com.littleoven.app.test' : 'com.littleoven.app' },
  android: { ...config.android, package: test ? 'com.littleoven.app.test' : 'com.littleoven.app' },
});
~~~

The phone tells apps apart by this id. Two ids, two apps.

**Settings that the app reads** begin with ‹EXPO_PUBLIC_›: ‹process.env.EXPO_PUBLIC_API_URL›. They come from ‹.env› files, or from the "environment" of [[#rn-ship|EAS]] (‹development›, ‹preview›, ‹production›). Metro writes the value into the code while building. So it cannot be changed afterwards, and it is no secret.

Read them in **one** file, and check them there. Then a missing address is noticed at the start, and not at the first order.

**Sharing with the website.** The bakery has a website in React. What can both use? Rules, types, the talk with the server: yes, all of it. The look: mostly not. The usual way is a **monorepo** ([[#monorepos|lesson about monorepos]]): ‹apps/mobile›, ‹apps/web›, ‹packages/core›. Metro understands such workspaces without further settings.

**How large may a file be?** There is no law. A good sign that something should be split: you need the word "and" to say what it does.` },
    { heading: 'Worked example', html: fm`
The same small app twice. First everything in one screen, then split into layers. **Read the second one from the top down:**

- ‹src/app/index.tsx›: only the screen. You see at once what is on it.
- ‹features/basket/totals.ts›: the discount rule. No React, so a test needs no phone.
- ‹features/basket/index.ts›: what others may use.
- ‹lib/config.ts›: reads the settings and complains if one is missing.

Try it: change the discount in **one** place, and both the bar and the text at the top follow.` },
    { heading: 'In real tools', html: fm`
- **‹npx expo lint›** sets up ESLint. The rule ‹no-restricted-imports› can forbid the wrong direction, such as ‹ui/› importing from ‹features/›.
- **‹@/›** stands for ‹src/›. It is set in ‹tsconfig.json›.
- **‹npx expo-doctor›** checks whether the versions of the libraries fit together.
- **knip** finds files that nobody uses any more.
- **Prettier** or **Biome** end all talks about commas.` },
    { heading: 'Common mistakes', html: fm`
- **Folders ‹hooks/›, ‹components/›, ‹utils/› for the whole app.** For one change you open four folders. Fine for five screens, not for forty.
- **Forty layers for a small app.** Two screens need no "repository pattern". Split when it hurts.
- **‹if (test)› all over the code.** Put it into ‹config.ts›, once.
- **An index file in each folder that exports everything.** The start gets slower, and imports begin to run in circles. One per feature is enough.
- **Copying a rule** "for now". Discounts, taxes and opening hours belong in exactly one place.` },
    { heading: 'Best practices', html: fm`
- A new person should find a feature by its folder name in ten seconds.
- Screens thin, rules without React.
- Test and real app: other id, other name, other colour of the icon.
- Decide on one way of writing file names (Expo's template: ‹bread-card.tsx›), and keep it.` }
  ],
  apps: [
    { id: 'layers', title: 'One app, in layers', after: 'Worked example',
      brief: 'Tap breads. From £10, there are 10 % off. Then change the rule in <code>totals.ts</code>.',
      code: fl`
// === src/app/index.tsx ===
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BasketBar } from '@/features/basket';
import { MenuList } from '@/features/menu/menu-list';
import { config } from '@/lib/config';
import { s } from '@/ui/styles';

export default function HomeScreen() {
  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{config.shopName}</Text>
      <MenuList />
      <BasketBar />
    </SafeAreaView>
  );
}

// === src/features/menu/menu-list.tsx ===
import { Text, View } from 'react-native';
import { FREE_FROM, useBasket } from '@/features/basket';
import { money } from '@/lib/money';
import { Button } from '@/ui/button';
import { s } from '@/ui/styles';

const menu = [{ id: 1, name: 'Croissant', price: 2.4 }, { id: 2, name: 'Rye loaf', price: 4.8 }];

export function MenuList() {
  const add = useBasket(b => b.add);
  return (
    <View style={{ gap: 10, flex: 1 }}>
      <Text style={s.soft}>10 % off from {money(FREE_FROM)}</Text>
      {menu.map(b => <Button key={b.id} label={b.name + ' · ' + money(b.price)} onPress={() => add(b.price)} />)}
    </View>
  );
}

// === src/features/basket/index.ts ===
// What other features may use
export { BasketBar } from './basket-bar';
export { useBasket } from './basket-store';
export { FREE_FROM } from './totals';

// === src/features/basket/basket-bar.tsx ===
import { Text } from 'react-native';
import { money } from '@/lib/money';
import { s } from '@/ui/styles';
import { useBasket } from './basket-store';
import { total } from './totals';

export function BasketBar() {
  const prices = useBasket(b => b.prices);
  return <Text style={s.title}>To pay: {money(total(prices))}</Text>;
}

// === src/features/basket/basket-store.ts ===
import { create } from 'zustand';

type Basket = { prices: number[]; add: (price: number) => void };

export const useBasket = create<Basket>(set => ({
  prices: [],
  add: price => set(b => ({ prices: [...b.prices, price] })),
}));

// === src/features/basket/totals.ts ===
// The rules of the bakery. No React here.
export const FREE_FROM = 10;

export function total(prices: number[]) {
  const sum = prices.reduce((a, p) => a + p, 0);
  return sum >= FREE_FROM ? sum * 0.9 : sum;
}

// === src/lib/money.ts ===
export const money = (n: number) => '£' + n.toFixed(2);

// === src/lib/config.ts ===
const values = {
  shopName: 'Little Oven',
  apiUrl: 'https://api.littleoven.example', // in your project: process.env.EXPO_PUBLIC_API_URL
};

if (!values.apiUrl.startsWith('https://')) throw new Error('EXPO_PUBLIC_API_URL is missing or is not https');

export const config = values;

// === src/ui/button.tsx ===
import { Pressable, Text } from 'react-native';
import { s } from './styles';

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={s.button} onPress={onPress}><Text style={s.buttonText}>{label}</Text></Pressable>;
}

${UI}`,
      tests: "test('discount', async () => { const b = screen.getByRole('button', { name: /Rye/ }); for (let i = 0; i < 3; i++) { fireEvent.press(b); await wait(20); } expect(screen.getByText('To pay: £12.96')).toBeOnTheScreen(); });",
      tryit: ['Set <code>FREE_FROM</code> to 5. Which files did you have to touch?', 'Change <code>apiUrl</code> to an empty text, and press Run.'] }
  ],
  recap: [
    'Folders by feature: what changes together lives together.',
    'Screens, features, rules, base. Imports go only downwards.',
    'Rules without React are easy to test and to share.',
    'app.config.ts makes a test app and a real app with their own ids.',
    'Settings are read and checked in one file.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-extract', title: 'Take the rule out',
      instructions: fm`
The opening hours are calculated in the middle of the screen, so nobody can test them. Take them out.

- ‹src/features/shop/hours.ts› exports ‹isOpen(day, hour)›, without React. ‹day› is 0 for Sunday to 6 for Saturday.
- The bakery is open from 6 to 18. On Saturday only to 14. On Sunday it is closed.
- The screen uses this function and shows ‹Open› or ‹Closed›. The buttons change the time, as now.`,
      starter: fl`
// === src/app/index.tsx ===
import { useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/ui/button';
import { s } from '@/ui/styles';

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Shop() {
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(10);

  let open = false;
  if (day !== 0) {
    if (hour >= 6 && hour <= 18) open = true; // one hour too long, and what about Saturday?
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{open ? 'Open' : 'Closed'}</Text>
      <Text style={s.text}>{days[day]}, {hour}:00</Text>
      <Button label="Next day" onPress={() => setDay((day + 1) % 7)} />
      <Button label="An hour later" onPress={() => setHour((hour + 1) % 24)} />
    </SafeAreaView>
  );
}

// === src/features/shop/hours.ts ===
export {};

// === src/ui/button.tsx ===
import { Pressable, Text } from 'react-native';
import { s } from './styles';

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={s.button} onPress={onPress}><Text style={s.buttonText}>{label}</Text></Pressable>;
}

${UI}`,
      solution: fl`
// === src/app/index.tsx ===
import { useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isOpen } from '@/features/shop/hours';
import { Button } from '@/ui/button';
import { s } from '@/ui/styles';

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Shop() {
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(10);

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{isOpen(day, hour) ? 'Open' : 'Closed'}</Text>
      <Text style={s.text}>{days[day]}, {hour}:00</Text>
      <Button label="Next day" onPress={() => setDay((day + 1) % 7)} />
      <Button label="An hour later" onPress={() => setHour((hour + 1) % 24)} />
    </SafeAreaView>
  );
}

// === src/features/shop/hours.ts ===
const SUNDAY = 0;
const SATURDAY = 6;

export function isOpen(day: number, hour: number) {
  if (day === SUNDAY) return false;
  const closes = day === SATURDAY ? 14 : 18;
  return hour >= 6 && hour < closes;
}

// === src/ui/button.tsx ===
import { Pressable, Text } from 'react-native';
import { s } from './styles';

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" style={s.button} onPress={onPress}><Text style={s.buttonText}>{label}</Text></Pressable>;
}

${UI}`,
      tests: `
const rule = () => load('src/features/shop/hours.ts').isOpen;
const press = async (n, times) => { for (let i = 0; i < times; i++) { fireEvent.press(screen.getByRole('button', { name: n })); await wait(10); } };
test('weekdays, 6 to 18', () => { const f = rule(); expect([f(1, 5), f(1, 6), f(1, 17), f(1, 18)]).toEqual([false, true, true, false]); });
test('Saturday to 14, Sunday closed', () => { const f = rule(); expect([f(6, 13), f(6, 14), f(0, 10)]).toEqual([true, false, false]); });
test('the rule knows no React', () => { const file = source.split('// === ').find(p => p.startsWith('src/features/shop/hours.ts')); expect(/react/i.test(file)).toBe(false); });
test('the screen uses it', async () => { expect(screen.getByText('Open')).toBeOnTheScreen(); await press('Next day', 5); expect(screen.getByText('Saturday, 10:00')).toBeOnTheScreen(); await press('An hour later', 4); expect(screen.getByText('Closed')).toBeOnTheScreen(); });
`,
      hint: 'A function with two arguments that returns true or false. "To 18" means: at 18:00 it is closed.' },
    { id: 'rx-direction', title: 'Who imports whom?',
      instructions: '<p>A small check for the build: write <code>wrongImports(files)</code>. <code>files</code> is an object from path to a list of imports, all beginning with <code>src/</code>. Layers from top to bottom: <code>app</code>, <code>features</code>, <code>ui</code>, <code>lib</code>. An import may go to the same layer or to one below, never upwards.</p><p>Return a list of texts such as <code>\'src/ui/card.tsx -> src/features/menu/use-menu.ts\'</code>, in the order of the files.</p>',
      starter: `function wrongImports(files) {
  return [];
}`,
      solution: `const LAYERS = ['app', 'features', 'ui', 'lib'];
const layer = path => LAYERS.indexOf(path.split('/')[1]);
function wrongImports(files) {
  const wrong = [];
  for (const [file, imports] of Object.entries(files))
    for (const target of imports)
      if (layer(target) < layer(file)) wrong.push(file + ' -> ' + target);
  return wrong;
}`,
      tests: `
        test('downwards is fine', () => assertEqual(wrongImports({ 'src/app/index.tsx': ['src/features/menu/list.tsx', 'src/lib/money.ts'] }), []));
        test('upwards is wrong', () => assertEqual(wrongImports({ 'src/ui/card.tsx': ['src/features/menu/use-menu.ts'] }), ['src/ui/card.tsx -> src/features/menu/use-menu.ts']));
        test('the same layer is fine', () => assertEqual(wrongImports({ 'src/ui/card.tsx': ['src/ui/theme.ts'] }), []));
        test('several', () => assertEqual(wrongImports({ 'src/lib/api.ts': ['src/ui/theme.ts', 'src/lib/money.ts'], 'src/features/a.ts': ['src/app/index.tsx'] }).length, 2));
      `,
      hint: 'Give each layer a number. If the number of the target is smaller than that of the file, it goes upwards.' },
    { kind: 'scenario', type: 'choice', id: 'rx-testorder', title: '200 croissants', instructions: '<p>Testers keep placing real orders by accident. What is the best solution?</p>',
      options: [
        { text: 'A test version with its own id, name, icon and server', why: 'Both apps can be on one phone, and nobody can mix them up.' },
        { text: 'A switch "Test" in the settings of the real app', why: 'One day it is set wrongly, in one direction or the other. And customers can find it.' },
        { text: 'Tell the testers to be careful', why: 'It will happen again on a Friday evening.' },
        { text: 'Test only in the simulator', why: 'It would use the same server.' }
      ], answer: 0, hint: 'What makes the mistake impossible, and not only less likely?' }
  ],
  quiz: [
    { q: 'What does "folders by feature" mean?', options: ['Everything for the basket lives in one folder', 'All hooks live in one folder', 'One folder per person'], answer: 0, explain: 'What changes together lives together.' },
    { q: 'Where does the discount rule belong?', options: ['In a plain function without React', 'In the button', 'In each screen that needs it'], answer: 0, explain: 'One place, easy to test, and also usable on the website.' },
    { q: 'How can the test app and the real app be on the same phone?', options: ['They have different ids (bundleIdentifier, package)', 'They have different icons', 'It is not possible'], answer: 0, explain: 'The phone tells apps apart by the id.' },
    { q: 'When is the value of EXPO_PUBLIC_API_URL fixed?', options: ['While the app is being built', 'At each start', 'When the server answers'], answer: 0, explain: 'Metro writes it into the code.' },
    { q: 'May ui/card.tsx import from features/menu?', options: ['No, imports go downwards', 'Yes, always', 'Only on Android'], answer: 0, explain: 'The card should know nothing about bread. Then it fits everywhere.' }
  ],
  project: { kind: 'decision', id: 'rx-plan', title: 'Plan the bakery app',
    instructions: '<p>Before the bakery app grows, write down its structure. One or two pages are enough.</p>',
    prompts: [
      { label: 'Which features are there? For each: two or three files that belong into its folder.', rows: 4 },
      { label: 'Which screens are there, with their addresses (files in src/app)?', rows: 4 },
      { label: 'Which three rules of the bakery should be plain functions without React? Write down the name and the arguments of each.', rows: 4 },
      { label: 'Test and real app: what is different (id, name, icon, server, payment)?', rows: 4 },
      { label: 'The bakery also has a website in React. What do you share, what not, and why?', rows: 4 }
    ],
    hint: 'Start with what people do in the app: look at the menu, fill a basket, order. Each of these is a feature.',
      checklist: ['Each file has exactly one place where people would look for it', 'No feature reaches into the inside of another', 'No secret is in the app', 'The structure fits the size: nothing is there "because one does it that way"'],
    model: '<p><b>Features:</b> menu (menu-list.tsx, bread-card.tsx, use-menu.ts), basket (basket-bar.tsx, basket-store.ts, totals.ts), orders (order-list.tsx, use-orders.ts, status.ts), account (sign-in-form.tsx, session.ts), shop (hours.ts, shop-picker.tsx).</p><p><b>Screens:</b> <code>(tabs)/index.tsx</code>, <code>(tabs)/orders.tsx</code>, <code>(tabs)/me.tsx</code>, <code>bread/[id].tsx</code>, <code>order/[id].tsx</code>, <code>basket.tsx</code> as a sheet, <code>sign-in.tsx</code>.</p><p><b>Rules:</b> <code>total(lines, today)</code> with discounts, <code>isOpen(day, hour)</code>, <code>pickupTimes(now, bakingMinutes)</code>.</p><p><b>Test app:</b> id with .test, name "Oven (Test)", a grey icon, a test server, the test mode of the payment service.</p><p><b>Shared with the website:</b> a package <code>core</code> with types, rules and the calls to the server. Not shared: screens and components, because a website and an app are used in different ways. The colours as plain values are a good middle way.</p>' }
});
}
