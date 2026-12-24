{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-widgets',
  title: 'Widgets, live updates and background work',
  summary: 'Your app outside of your app: a widget with the bread of the day, the state of an order on the lock screen, an action for Siri, and a little work while nobody is looking.',
  sections: [
    { heading: 'The problem', html: fm`
Ada has ordered a cake for a birthday. It will be ready in 40 minutes. She opens the app, looks, closes it, opens it again. Eleven times.

She only wants one number. It could stand on the lock screen, without any app. Phones have four places for this:

- A **widget** on the home screen shows something that changes seldom: the bread of the day.
- A **Live Activity** (iPhone) shows something that is happening now, with a beginning and an end: "in the oven, 12 minutes".
- A **shortcut** does something by voice: "Order my usual bread".
- A **background task** prepares something, so that the app is fresh when it is opened.` },
    { heading: 'How it works', html: fm`
With **expo-widgets**, you write the first two in TypeScript. The components come from ‹@expo/ui/swift-ui›, which you know from [[#rn-platforms|lesson 26.11]], because a widget is drawn by SwiftUI and not by React Native.

~~~
import { createWidget } from 'expo-widgets';
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font } from '@expo/ui/swift-ui/modifiers';

const BreadOfTheDay = createWidget('BreadOfTheDay', (props: { name: string }) => {
  'widget';
  return (
    <VStack modifiers={[containerBackground('#f6eee2', 'widget')]}>
      <Text modifiers={[font({ size: 17, weight: 'bold' })]}>{props.name}</Text>
    </VStack>
  );
}, { name: 'Rye loaf' });

BreadOfTheDay.updateSnapshot({ name: 'Walnut bread' }); // from your app, at any time
~~~

**The widget is a picture with data, and not a small app.** It cannot scroll, has no state and no hooks, and it does not call your server. Your app gives it new data. A tap opens the app.

A **Live Activity** is started, updated and ended by the app:

~~~
const order = OrderStatus.start({ step: 'In the oven', part: 0.3 }, 'littleoven://orders/1042');
await order.update({ step: 'Cooling down', part: 0.8 });
await order.end('immediate');
~~~

Its function returns several small views: ‹banner› for the lock screen, ‹compactLeading› and ‹compactTrailing› for the sides of the Dynamic Island, and ‹minimal›.` },
    { heading: 'Under the hood', html: fm`
**Why ‹'widget'›?** A widget runs in a process of its own, without your app. While the app is being built, the marked function is cut out and given to the widget as text. When it has to be drawn, a tiny JavaScript engine runs it. This explains the rules: it may use its props and the imported components, but **no** variables and functions of your file.

**New data for a widget** can come in three ways:

1. ‹updateSnapshot(props)› shows it now.
2. ‹updateTimeline([{ date, props }, …])› plans several states: "open until 18:00", "closed" from 18:00 on. The phone changes them without your app. On Android, this does not exist yet.
3. A background task fetches it, and then calls ‹updateSnapshot›.

**Live Activities while the app sleeps.** Your app cannot update anything from the background. So each activity has its own push token (‹getPushToken()›). Your server sends the new state directly to Apple, and the lock screen changes, although your app does not run at all. An activity ends after eight hours at the latest.

**On Android**, widgets work since SDK 58, switched on with ‹enableAndroid›, and written with ‹@expo/ui/jetpack-compose›. There are no Live Activities. Instead, ‹createCustomNotification› shows a notification with your own content that you update.

**Background tasks.** ‹expo-background-task› asks the system: "wake me now and then". The system decides **when**: if the phone is charging, has Wi-Fi, and if this person uses the app often. At least 15 minutes lie between two runs, on iPhones often many hours. Nobody can promise "every day at 7". For exact moments you need a push from your server or a local notification.

**Siri and Shortcuts** need a little Swift, because Apple reads the actions while the app is being built. ‹expo-app-intents› connects it with your TypeScript:

~~~swift
import AppIntents
internal import ExpoAppIntents

struct OrderUsualIntent: AppIntent {
  static let title: LocalizedStringResource = "Order my usual bread"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult & ProvidesDialog {
    await AppIntentDispatcher.shared.dispatch(name: "orderUsual")
    return .result(dialog: "Opening Little Oven.")
  }
}
~~~

~~~
useAppIntents(async pending => {
  for (const call of pending) {
    if (call.name === 'orderUsual') router.push('/usual');
    await removePendingInvocationAsync(call.id); // otherwise it comes again
  }
});
~~~

This package is still **alpha**: its names may change. For Android it does nothing, and there you use deep links and app shortcuts.` },
    { heading: 'Worked example', html: fm`
**The order on the lock screen.** Start the order, then press "Lock". Unlock, press "Next step", and lock again. With "Home", you see the small version at the top, beside the camera.

**The bread of the day** is a widget on the home screen with a button. The button works without opening the app: what its function returns becomes the new data.

**Fresh in the morning.** The third app has a background task. Close it with "Home", press "A background moment", and open it again: the menu is there, without a loading ring.` },
    { heading: 'In real tools', html: fm`
- **The app config** names the widgets, so that the phone can offer them:

~~~
["expo-widgets", { "widgets": [{
  "name": "BreadOfTheDay",
  "displayName": "Bread of the day",
  "description": "What we bake today",
  "ios": { "supportedFamilies": ["systemSmall"] }
}] }]
~~~

- They need a development build. Expo Go has no widgets.
- ‹npx expo-app-intents init› adds a Swift file with an example.
- ‹BackgroundTask.triggerTaskWorkerForTestingAsync()› runs your task at once, but only in development.
- In the iPhone simulator, Cmd + L locks the screen.` },
    { heading: 'Common mistakes', html: fm`
- **Using a function of your file in a widget.** "money is not defined". Calculate the text in the app and hand it over.
- **Believing in the clock.** "The task runs every 15 minutes" is a wish. Write it so that it does not matter when it comes, or if it comes at all.
- **‹defineTask› inside of a component.** When the phone wakes the app in the background, no component is drawn. The definition must stand at the top of a file that is always loaded.
- **Forgetting to end an activity.** "In the oven" still stands there in the evening.
- **Too much in one widget.** People look at it for one second.` },
    { heading: 'Best practices', html: fm`
- One question, one answer: "When is my cake ready?"
- Say how old something is, if it can be old: "as of 9:10".
- A tap leads to exactly this order, not to the start page.
- The app must also be right without any background work. Then the task is a gift, and not a crutch.` }
  ],
  apps: [
    { id: 'live', title: 'The cake on the lock screen', after: 'Worked example', knobs: ['lock', 'home'],
      brief: 'Order, then press "Lock". Unlock, go one step further, and lock again.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createLiveActivity, type LiveActivity } from 'expo-widgets';
import { HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, padding, tint } from '@expo/ui/swift-ui/modifiers';

type Order = { step: string; left: string; part: number };

const OrderStatus = createLiveActivity('OrderStatus', (order: Order) => {
  'widget';
  return {
    banner: (
      <VStack alignment="leading" spacing={10} modifiers={[padding({ all: 16 })]}>
        <HStack spacing={8}>
          <Image systemName="birthday.cake" size={24} />
          <Text modifiers={[font({ size: 17, weight: 'bold' })]}>{order.step}</Text>
          <Spacer />
          <Text modifiers={[foregroundStyle('#6b4a2a')]}>{order.left}</Text>
        </HStack>
        <ProgressView value={order.part} modifiers={[tint('#a8481c')]} />
      </VStack>
    ),
    compactLeading: <Image systemName="birthday.cake" />,
    compactTrailing: <Text>{order.left}</Text>,
    minimal: <Image systemName="birthday.cake" />,
  };
});

const STEPS: Order[] = [
  { step: 'Mixing the dough', left: '40 min', part: 0.1 },
  { step: 'In the oven', left: '25 min', part: 0.45 },
  { step: 'Cooling down', left: '5 min', part: 0.85 },
  { step: 'Ready for you', left: 'now', part: 1 },
];

export default function App() {
  const [at, setAt] = useState(-1);
  const [live, setLive] = useState<LiveActivity<Order> | null>(null);

  function start() {
    setAt(0);
    setLive(OrderStatus.start(STEPS[0], 'littleoven://orders/1042'));
  }
  async function next() {
    setAt(at + 1);
    await live?.update(STEPS[at + 1]);
  }
  async function collected() {
    await live?.end('immediate');
    setLive(null);
    setAt(-1);
  }

  return (
    <View style={s.screen}>
      <RNText style={s.title}>{at < 0 ? 'Carrot cake' : STEPS[at].step}</RNText>
      {at < 0 && <Button label="Order the cake" onPress={start} />}
      {at >= 0 && at < 3 && <Button label="Next step" onPress={next} />}
      {at === 3 && <Button label="I have collected it" onPress={collected} />}
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <RNText style={s.label}>{label}</RNText>
    </Pressable>
  );
}
${S}`,
      tests: "test('lock screen', async () => { const card = () => document.querySelector('.live'); fireEvent.press(screen.getByRole('button', { name: 'Order the cake' })); await phone.lock(); expect(card().textContent).toContain('Mixing the dough'); await phone.lock(); fireEvent.press(screen.getByRole('button', { name: 'Next step' })); await phone.lock(); expect(card().textContent).toContain('25 min'); await phone.lock(); for (const n of ['Next step', 'Next step', 'I have collected it']) { fireEvent.press(screen.getByRole('button', { name: n })); await wait(30); } await phone.lock(); expect(card()).toBeNull(); });",
      tryit: ['Show the number of the order in the banner. What do you have to add to the type <code>Order</code>?', 'Forget <code>live?.end(…)</code>. What stands on the lock screen in the evening?'] },
    { id: 'widget', title: 'The bread of the day', after: 'Worked example', knobs: ['home'],
      brief: 'Choose a bread, then press "Home". Try the button on the widget.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createWidget } from 'expo-widgets';
import { Button, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, padding } from '@expo/ui/swift-ui/modifiers';

type Day = { name: string; price: string; kept: number };

const BreadOfTheDay = createWidget('BreadOfTheDay', (day: Day) => {
  'widget';
  return (
    <VStack spacing={6} modifiers={[padding({ all: 12 }), containerBackground('#f6eee2', 'widget')]}>
      <Text modifiers={[font({ size: 13 }), foregroundStyle('#6b4a2a')]}>Bread of the day</Text>
      <Text modifiers={[font({ size: 18, weight: 'bold' })]}>{day.name}</Text>
      <Text>{day.price}</Text>
      <Button label={day.kept ? 'Kept: ' + day.kept : 'Keep one for me'} onPress={() => ({ kept: day.kept + 1 })} />
    </VStack>
  );
}, { name: 'Rye loaf', price: '£4.80', kept: 0 });

const BREADS: Day[] = [
  { name: 'Rye loaf', price: '£4.80', kept: 0 },
  { name: 'Walnut bread', price: '£5.20', kept: 0 },
  { name: 'Olive bread', price: '£4.90', kept: 0 },
];

export default function App() {
  const [today, setToday] = useState('Rye loaf');
  return (
    <View style={s.screen}>
      <RNText style={s.title}>What do we bake today?</RNText>
      {BREADS.map(bread => (
        <Pressable
          key={bread.name}
          accessibilityRole="radio"
          accessibilityState={{ checked: bread.name === today }}
          style={[s.button, bread.name !== today && { backgroundColor: '#8a6a45' }]}
          onPress={() => { setToday(bread.name); BreadOfTheDay.updateSnapshot(bread); }}>
          <RNText style={s.label}>{bread.name}</RNText>
        </Pressable>
      ))}
    </View>
  );
}
${S}`,
      tests: "test('widget', async () => { fireEvent.press(screen.getByRole('radio', { name: 'Olive bread' })); await phone.home(); await wait(40); const w = () => document.querySelector('.wid'); expect(w().textContent).toContain('Olive bread'); w().querySelector('button').click(); await wait(60); expect(w().textContent).toContain('Kept: 1'); });",
      tryit: ['Write a function <code>money(n)</code> below the widget and use it inside. On a real phone, this would fail. Why?'] },
    { id: 'morning', title: 'Fresh in the morning', after: 'Worked example', knobs: ['task', 'home', 'net', 'wipe'],
      brief: 'The app starts empty. Press "Home", then "A background moment", then open the app again.',
      code: fl`
import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';

const FETCH_MENU = 'fetch-menu';

// At the top of the file: it must exist even if nothing is drawn
TaskManager.defineTask(FETCH_MENU, async () => {
  try {
    const answer = await fetch('https://api.littleoven.example/menu');
    if (!answer.ok) return BackgroundTask.BackgroundTaskResult.Failed;
    await AsyncStorage.setItem('menu', JSON.stringify({ breads: await answer.json(), at: Date.now() }));
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed; // the system tries again later
  }
});

type Saved = { breads: { id: number; name: string }[]; at: number };

export default function App() {
  const [saved, setSaved] = useState<Saved | null>(null);

  const read = useCallback(async () => {
    const text = await AsyncStorage.getItem('menu');
    if (text) setSaved(JSON.parse(text));
  }, []);

  useEffect(() => {
    BackgroundTask.registerTaskAsync(FETCH_MENU, { minimumInterval: 60 * 6 }); // minutes, and only a wish
    read();
    const watch = AppState.addEventListener('change', state => { if (state === 'active') read(); });
    return () => watch.remove();
  }, [read]);

  return (
    <View style={s.screen}>
      <Text style={s.title}>Menu</Text>
      {!saved && <Text style={s.text}>Nothing saved yet.</Text>}
      {saved?.breads.map(bread => <Text key={bread.id} style={s.text}>{bread.name}</Text>)}
      {saved && <Text style={s.text}>As of {new Date(saved.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>}
    </View>
  );
}
${S}`,
      tests: "test('background', async () => { expect(screen.getByText('Nothing saved yet.')).toBeOnTheScreen(); await phone.home(); const r = await phone.task(); expect(r).toEqual([1]); await phone.open(); await waitFor(() => expect(screen.getByText('Rye loaf')).toBeOnTheScreen()); });",
      tryit: ['Set the network to "None" before the background moment. What does the log say, and what does the app show?', 'Move <code>defineTask</code> into the component. When does this go wrong?'] }
  ],
  recap: [
    'Widget: a picture with data on the home screen. Live Activity: something that is happening now.',
    'A function marked with \'widget\' runs alone. It knows only its props and the imported components.',
    'While the app sleeps, your server updates a Live Activity with its own push token.',
    'The system decides when a background task runs. Never promise a time.',
    'Siri actions need a little Swift, and a new build.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'rx-wheretoshow', title: 'Which place fits?', instructions: '<p>Sort each wish to the right place.</p>',
      buckets: ['Widget', 'Live Activity', 'Local notification', 'Background task'],
      items: [
        { text: 'The delivery van is three stops away', bucket: 'Live Activity', why: 'It happens now, changes often and has an end.' },
        { text: 'The bread of the day', bucket: 'Widget', why: 'It changes once a day, and one look is enough.' },
        { text: 'Exactly in 40 minutes: "Take the bread out!"', bucket: 'Local notification', why: 'Only a notification comes at an exact time.' },
        { text: 'Having the new menu ready before somebody opens the app', bucket: 'Background task', why: 'It does not matter if it happens at 5 or at 6.' },
        { text: 'My stamps: 7 of 10', bucket: 'Widget', why: 'A small state that you like to see.' },
        { text: 'The outbox, when the van has a signal again', bucket: 'Background task', why: 'The system runs the task when there is a network.' }
      ], hint: 'Does it happen now? Is there an exact time? Does anybody look at it?' },
    { kind: 'native', id: 'rx-stamps', title: 'Stamps on the home screen',
      instructions: fm`
The widget ‹Stamps› shows how many stamps are missing for a free bread.

- ‹stampText(n)› returns ‹'3 more for a free bread'› for 7 stamps, ‹'1 more for a free bread'› for 9, and ‹'A free bread for you!'› for 10. Export it.
- ‹Stamp it› adds a stamp, up to 10. The screen shows ‹7 of 10›, and the widget is updated.
- The widget gets the finished text as a prop, because it cannot call ‹stampText› itself.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createWidget } from 'expo-widgets';
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, padding } from '@expo/ui/swift-ui/modifiers';

export function stampText(n: number) {
  return '';
}

const Stamps = createWidget('Stamps', (props: { count: number }) => {
  'widget';
  return (
    <VStack spacing={8} modifiers={[padding({ all: 12 }), containerBackground('#f6eee2', 'widget')]}>
      <Text modifiers={[font({ size: 28, weight: 'bold' })]}>{props.count}</Text>
    </VStack>
  );
}, { count: 6 });

export default function App() {
  const [count, setCount] = useState(6);
  return (
    <View style={s.screen}>
      <RNText style={s.title}>{count} of 10</RNText>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setCount(count + 1)}>
        <RNText style={s.label}>Stamp it</RNText>
      </Pressable>
    </View>
  );
}
${S}`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createWidget } from 'expo-widgets';
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, padding } from '@expo/ui/swift-ui/modifiers';

export function stampText(n: number) {
  return n >= 10 ? 'A free bread for you!' : 10 - n + ' more for a free bread';
}

const Stamps = createWidget('Stamps', (props: { count: number; text: string }) => {
  'widget';
  return (
    <VStack spacing={8} modifiers={[padding({ all: 12 }), containerBackground('#f6eee2', 'widget')]}>
      <Text modifiers={[font({ size: 28, weight: 'bold' })]}>{props.count}</Text>
      <Text>{props.text}</Text>
    </VStack>
  );
}, { count: 6, text: stampText(6) });

export default function App() {
  const [count, setCount] = useState(6);

  function stamp() {
    const next = Math.min(10, count + 1);
    setCount(next);
    Stamps.updateSnapshot({ count: next, text: stampText(next) });
  }

  return (
    <View style={s.screen}>
      <RNText style={s.title}>{count} of 10</RNText>
      <Pressable accessibilityRole="button" style={s.button} onPress={stamp}>
        <RNText style={s.label}>Stamp it</RNText>
      </Pressable>
    </View>
  );
}
${S}`,
      knobs: ['home'],
      tests: `
const stamp = async n => { for (let i = 0; i < n; i++) { fireEvent.press(screen.getByRole('button', { name: 'Stamp it' })); await wait(20); } };
test('stampText', async () => { const { stampText } = load('App'); expect(stampText(7)).toBe('3 more for a free bread'); expect(stampText(9)).toBe('1 more for a free bread'); expect(stampText(10)).toBe('A free bread for you!'); });
test('the widget follows', async () => { await stamp(1); expect(screen.getByText('7 of 10')).toBeOnTheScreen(); await phone.home(); await wait(40); expect(document.querySelector('.wid').textContent).toContain('3 more for a free bread'); });
test('not more than 10', async () => { await stamp(6); expect(screen.getByText('10 of 10')).toBeOnTheScreen(); await phone.home(); await wait(40); expect(document.querySelector('.wid').textContent).toContain('A free bread for you!'); });
`,
      hint: 'Calculate next first, then use it twice: for setCount and for updateSnapshot({ count: next, text: stampText(next) }).' },
    { kind: 'scenario', type: 'choice', id: 'rx-seven', title: 'Every day at seven', instructions: '<p>The bakery wants: "Every morning at 7:00 exactly, the app shows the menu of the day as a message." What do you build?</p>',
      options: [
        { text: 'Our server sends a push at 7:00', why: 'The server has a reliable clock and knows the new menu.' },
        { text: 'A background task with an interval of 24 hours', why: 'The system chooses the moment. It may be 5:12, or not at all today.' },
        { text: 'A setInterval in the app', why: 'In the background, no JavaScript runs.' },
        { text: 'A widget that reminds people', why: 'Widgets show something, but do not call.' }
      ], answer: 0, hint: 'Two things are needed: an exact time and new content.' }
  ],
  quiz: [
    { q: 'What may a function with \'widget\' use?', options: ['Its props and the imported components', 'All functions of the file', 'useState and useEffect'], answer: 0, explain: 'It is cut out and runs in a process of its own.' },
    { q: 'The app is closed. How does the Live Activity get a new state?', options: ['The server sends a push with the token of this activity', 'The app updates it with a timer', 'It cannot change'], answer: 0, explain: 'Each activity has its own push token for this.' },
    { q: 'minimumInterval: 15. When does the task run?', options: ['At some time later, the system decides', 'Exactly every 15 minutes', 'After 15 seconds'], answer: 0, explain: 'It is only the shortest pause, and often it takes many hours.' },
    { q: 'Where does defineTask belong?', options: ['At the top of a file that is always loaded', 'In the component with the button', 'In the app config'], answer: 0, explain: 'In the background, no component is drawn.' },
    { q: 'What do people on Android get instead of a Live Activity?', options: ['A notification with your own content that is updated', 'The same Live Activity', 'Nothing is possible'], answer: 0, explain: 'expo-widgets has createCustomNotification for it.' }
  ],
  project: { kind: 'native', id: 'rx-orderlive', title: 'From order to counter',
    instructions: fm`
Build the live status of an order as **one** object that other screens can use.

- ‹makeOrder(minutes)› returns ‹{ step, left }›: more than 30 minutes: ‹'Mixing the dough'›, from 30 down to 6: ‹'In the oven'›, from 5 down to 1: ‹'Cooling down'›, at 0: ‹'Ready for you'›. ‹left› is ‹'12 min'›, or ‹'now'› at 0. Export it.
- ‹Order› starts the activity ‹OrderStatus› with 40 minutes, and shows step and time on the screen too.
- ‹10 minutes later› takes ten minutes off, down to 0, and updates the activity.
- At 0 there is the button ‹Collected›. It ends the activity, and the screen shows ‹Order› again.
- The banner shows ‹step› and ‹left›. A tap on it leads to ‹littleoven://orders/1042›.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createLiveActivity, type LiveActivity } from 'expo-widgets';
import { HStack, Spacer, Text } from '@expo/ui/swift-ui';
import { font, padding } from '@expo/ui/swift-ui/modifiers';

type Order = { step: string; left: string };

export function makeOrder(minutes: number): Order {
  return { step: '', left: '' };
}

export default function App() {
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" style={s.button}>
        <RNText style={s.label}>Order</RNText>
      </Pressable>
    </View>
  );
}
${S}`,
    solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text as RNText, View } from 'react-native';
import { createLiveActivity, type LiveActivity } from 'expo-widgets';
import { HStack, Spacer, Text } from '@expo/ui/swift-ui';
import { font, padding } from '@expo/ui/swift-ui/modifiers';

type Order = { step: string; left: string };

export function makeOrder(minutes: number): Order {
  const step = minutes > 30 ? 'Mixing the dough' : minutes > 5 ? 'In the oven' : minutes > 0 ? 'Cooling down' : 'Ready for you';
  return { step, left: minutes > 0 ? minutes + ' min' : 'now' };
}

const OrderStatus = createLiveActivity('OrderStatus', (order: Order) => {
  'widget';
  return {
    banner: (
      <HStack modifiers={[padding({ all: 16 })]}>
        <Text modifiers={[font({ size: 17, weight: 'bold' })]}>{order.step}</Text>
        <Spacer />
        <Text>{order.left}</Text>
      </HStack>
    ),
    compactTrailing: <Text>{order.left}</Text>,
  };
});

export default function App() {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [live, setLive] = useState<LiveActivity<Order> | null>(null);

  function order() {
    setMinutes(40);
    setLive(OrderStatus.start(makeOrder(40), 'littleoven://orders/1042'));
  }
  async function later() {
    const next = Math.max(0, minutes! - 10);
    setMinutes(next);
    await live?.update(makeOrder(next));
  }
  async function collected() {
    await live?.end('immediate');
    setLive(null);
    setMinutes(null);
  }

  const now = minutes === null ? null : makeOrder(minutes);
  return (
    <View style={s.screen}>
      {now && <RNText style={s.title}>{now.step}</RNText>}
      {now && <RNText style={s.text}>{now.left}</RNText>}
      <Pressable accessibilityRole="button" style={s.button} onPress={minutes === null ? order : minutes === 0 ? collected : later}>
        <RNText style={s.label}>{minutes === null ? 'Order' : minutes === 0 ? 'Collected' : '10 minutes later'}</RNText>
      </Pressable>
    </View>
  );
}
${S}`,
    knobs: ['lock', 'home'],
    tests: `
const press = async n => { fireEvent.press(screen.getByRole('button', { name: n })); await wait(30); };
const card = () => document.querySelector('.live');
test('makeOrder', async () => { const { makeOrder } = load('App'); expect(makeOrder(31).step).toBe('Mixing the dough'); expect(makeOrder(30).step).toBe('In the oven'); expect(makeOrder(6).step).toBe('In the oven'); expect(makeOrder(5).step).toBe('Cooling down'); expect(makeOrder(12).left).toBe('12 min'); expect(makeOrder(0)).toEqual({ step: 'Ready for you', left: 'now' }); });
test('start and update', async () => { await press('Order'); await phone.lock(); expect(card().textContent).toContain('40 min'); await phone.lock(); await press('10 minutes later'); await phone.lock(); expect(card().textContent).toContain('In the oven'); expect(card().textContent).toContain('30 min'); });
test('collected', async () => { await press('Order'); for (let i = 0; i < 4; i++) await press('10 minutes later'); expect(screen.getByText('Ready for you')).toBeOnTheScreen(); await press('Collected'); expect(screen.getByRole('button', { name: 'Order' })).toBeOnTheScreen(); await phone.lock(); expect(card()).toBeNull(); });
`,
    hint: 'start returns an object. Keep it in the state, and call update and end on it. Both screen and banner get their texts from makeOrder.' }
});
}
