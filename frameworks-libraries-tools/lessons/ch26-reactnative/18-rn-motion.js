{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, color: '#5c4a38' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-motion',
  title: 'Animation, drawing and charts',
  summary: 'Movement that explains what happened: shared values, springs and timing, things that come and go, a chart drawn with SVG, and when you need a full canvas with Skia. All of it on the thread that never waits for your code.',
  sections: [
    { heading: 'The problem', html: fm`
You remove a loaf from the basket. The row is suddenly gone and everything below jumps up. Which one was it? People tap again, and remove the next one too.

A short movement answers the question without a word: the row slides away, the others close the gap. Good animation is not decoration. It shows **what changed and where it went**.

The first try is often a timer that calls ‹setState› 60 times in a second. This works on your desk, and stutters as soon as the app has something else to do. You know the reason from [[#rn-inside|lesson 26.12]]: the JavaScript thread is busy.` },
    { heading: 'How it works', html: fm`
**Reanimated** is the usual library for movement. It has three ideas:

1. A **shared value** is a number that lives on the UI thread. Your component is not called again when it changes.
2. An **animated style** calculates a style from it, for each picture.
3. An **animation function** decides how the number gets from here to there.

~~~
const x = useSharedValue(0);
const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

x.value = withTiming(200, { duration: 250 });   // in 250 milliseconds
x.value = withSpring(200);                      // like a real spring

<Animated.View style={style} />
~~~

Only an ‹Animated.View› (also ‹Animated.Text›, ‹Animated.Image›) takes such a style.

<table><tr><th>Function</th><th>Good for</th></tr><tr><td>‹withTiming›</td><td>Appearing and fading. You decide how long.</td></tr><tr><td>‹withSpring›</td><td>Everything that a finger has moved. It keeps the speed of the finger.</td></tr><tr><td>‹withDelay›, ‹withSequence›, ‹withRepeat›</td><td>Putting several of them together.</td></tr></table>

**Coming and going** needs even less. Give the view a ready-made animation, and it plays when React adds or removes it:

~~~
<Animated.View entering={FadeInDown} exiting={FadeOutLeft} layout={LinearTransition}>
~~~

‹layout› lets the rows that stay slide to their new place.` },
    { heading: 'Under the hood', html: fm`
The small functions inside of ‹useAnimatedStyle› are **worklets**. When the app is built, a plugin cuts them out and gives a copy to the UI thread, where a second, tiny JavaScript engine runs them. So they still work while your own code is busy.

This has consequences:

- In a worklet you can read shared values and simple outside values. You **cannot** call a normal function there. To go back, there is ‹scheduleOnRN(remove, id)› from ‹react-native-worklets›.
- Read ‹x.value› in worklets and event functions, **not** while drawing. Your component would not be told when it changes.
- New Expo projects have the plugin. You write nothing for it.

**What is cheap?** ‹transform› and ‹opacity› only move or fade a picture that is already there. ‹width›, ‹height›, ‹margin› and ‹padding› make Yoga calculate the layout again for each picture. Prefer ‹scaleX› to ‹width› where you can.

React Native also has its own **Animated** (‹new Animated.Value(0)›, ‹Animated.timing(…).start()›). You find it in many older apps. It is fine for a simple fade, with ‹useNativeDriver: true›. For gestures and layout, take Reanimated.

**Drawing.** For shapes there are two ways:

- **react-native-svg**: lines, circles and text as components, like SVG in a web page. Right for icons, rings and charts with up to some hundred points.
- **Skia** (‹@shopify/react-native-skia›): the drawing engine of Chrome and Flutter. One canvas, thousands of points, blur, shaders. It reads shared values directly. Right for a live chart, a drawing app or a picture editor.

~~~
import { Blur, Canvas, Circle } from '@shopify/react-native-skia';
import { useSharedValue } from 'react-native-reanimated';

const r = useSharedValue(20);
<Canvas style={{ width: 200, height: 200 }}>
  <Circle cx={100} cy={100} r={r} color="#c0522e">
    <Blur blur={6} />
  </Circle>
</Canvas>
~~~

This page has no Skia, because it brings its own engine of several megabytes. The examples below use SVG.` },
    { heading: 'Worked example', html: fm`
**A basket that explains itself.** Rows come in from below, leave to the left, and the others move up. The total gives a small jump when it changes. Remove the middle bread and watch the lower one: without ‹layout› it would jump.

The second example is a **chart**: how many breads were sold each day. The bars grow from the bottom, one after the other. Each bar is a normal view, so a screen reader can read it, and it can be tapped.` },
    { heading: 'In real tools', html: fm`
- **[docs.swmansion.com/react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/)** shows each animation as a small film.
- **CSS style:** Reanimated 4 also knows ‹transitionProperty: 'opacity'› and ‹transitionDuration: 200› as styles. Change the style, and it moves. For simple cases, this is the shortest way.
- **Lottie** (‹lottie-react-native›) and **Rive** play animations that a designer made in another program.
- **Charts:** Victory Native draws with Skia, react-native-gifted-charts with SVG. For two or three simple bars, write them yourself.
- **"Reduce motion"** is a setting of the phone for people who feel sick from movement. ‹withTiming› and ‹withSpring› respect it by themselves: they jump to the end. For your own decisions there is ‹useReducedMotion()›.` },
    { heading: 'Common mistakes', html: fm`
- **Animating with ‹setState›.** Each step calls the component again.
- **‹x.value› in the JSX.** The text stays at the first number.
- **Calling ‹setItems› inside of ‹onDeactivate› or a finish function.** This crashes on a real phone. Use ‹scheduleOnRN›.
- **Animations of a second.** The first time they are pretty. The tenth time, people wait. 150 to 300 milliseconds is enough.
- **Animating the height of a long list.** Every row is laid out again for each picture.` },
    { heading: 'Best practices', html: fm`
- Ask of each movement: what does it explain? If the answer is "nothing", leave it out.
- Springs for what a finger moves, timing for what appears.
- Animate ‹transform› and ‹opacity› first.
- Test in a release build on an old Android phone. The simulator on your Mac is always smooth.` }
  ],
  apps: [
    { id: 'basket-move', title: 'Rows that come and go', after: 'Worked example',
      brief: 'Add three breads, then remove the middle one.',
      code: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

const BREADS = ['🥐 Croissant', '🍞 Rye loaf', '🥖 Baguette', '🥨 Pretzel'];
type Row = { id: number; name: string };

export default function App() {
  const [rows, setRows] = useState<Row[]>([]);
  const [next, setNext] = useState(0);

  function add() {
    setRows([...rows, { id: next, name: BREADS[next % BREADS.length] }]);
    setNext(next + 1);
  }

  return (
    <View style={s.screen}>
      <Total count={rows.length} />
      <View style={s.list}>
        {rows.map(row => (
          <Animated.View key={row.id} entering={FadeInDown.duration(220)} exiting={FadeOutLeft.duration(180)} layout={LinearTransition.duration(220)} style={s.row}>
            <Text style={s.name}>{row.name}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={'Remove ' + row.name} onPress={() => setRows(rows.filter(r => r.id !== row.id))}>
              <Text style={s.x}>✕</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
      <Pressable accessibilityRole="button" style={s.button} onPress={add}>
        <Text style={s.label}>Add a bread</Text>
      </Pressable>
    </View>
  );
}

function Total({ count }: { count: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withSequence(withTiming(1.18, { duration: 90 }), withTiming(1, { duration: 160 }));
  }, [count, scale]);
  const jump = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={jump}>
      <Text style={s.title}>{count} in the basket</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, paddingTop: 80, paddingHorizontal: 20, gap: 16, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#3a2a1c' },
  list: { flex: 1, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 14, backgroundColor: '#fbf4e8' },
  name: { fontSize: 17, color: '#3a2a1c' },
  x: { fontSize: 17, color: '#9c2f20' },
  button: { padding: 16, marginBottom: 40, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: "test('add and remove', async () => { const add = screen.getByRole('button', { name: 'Add a bread' }); fireEvent.press(add); await wait(60); fireEvent.press(add); await wait(60); expect(screen.getByText('2 in the basket')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button', { name: /Remove .*Croissant/ })); await wait(60); expect(screen.getByText('1 in the basket')).toBeOnTheScreen(); });",
      tryit: ['Take <code>layout</code> away. What does the lower row do now?', 'Use <code>SlideInRight</code> instead of <code>FadeInDown</code>.', 'Make all durations 1200. Add five breads. How long do you enjoy it?'] },
    { id: 'chart', title: 'A chart that grows', after: 'Worked example',
      brief: 'Tap on a bar to read its number. Then switch to the other week.',
      code: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Line, Text as SvgText } from 'react-native-svg';

const WEEKS = { 'This week': [42, 55, 38, 61, 88, 120, 74], 'Last week': [35, 48, 52, 40, 79, 98, 90] };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEIGHT = 220, MAX = 120;

export default function App() {
  const [week, setWeek] = useState<keyof typeof WEEKS>('This week');
  const [day, setDay] = useState(5);
  const sold = WEEKS[week];

  return (
    <View style={s.screen}>
      <Text style={s.title}>{DAYS[day]}: {sold[day]} breads</Text>

      <View style={s.chart}>
        <Svg width="100%" height={HEIGHT} style={StyleSheet.absoluteFill}>
          {[0, 40, 80, 120].map(n => {
            const y = HEIGHT - (n / MAX) * (HEIGHT - 20) - 1;
            return [
              <Line key={'l' + n} x1="26" x2="100%" y1={y} y2={y} stroke="#d3c1a2" strokeWidth="1" />,
              <SvgText key={'t' + n} x="0" y={Math.min(y + 4, HEIGHT - 2)} fontSize="11" fill="#6b5844">{n}</SvgText>,
            ];
          })}
        </Svg>
        {sold.map((n, i) => (
          <Bar key={DAYS[i]} index={i} part={n / MAX} label={DAYS[i] + ', ' + n + ' breads'} on={i === day} onPress={() => setDay(i)} />
        ))}
      </View>
      <View style={s.days}>{DAYS.map(d => <Text key={d} style={s.day}>{d}</Text>)}</View>

      <View style={s.weeks}>
        {(Object.keys(WEEKS) as (keyof typeof WEEKS)[]).map(w => (
          <Pressable key={w} accessibilityRole="button" accessibilityState={{ selected: w === week }} style={[s.week, w === week && s.weekOn]} onPress={() => setWeek(w)}>
            <Text style={[s.weekText, w === week && { color: '#fff6e8' }]}>{w}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Bar({ index, part, label, on, onPress }: { index: number; part: number; label: string; on: boolean; onPress: () => void }) {
  const grown = useSharedValue(0);
  useEffect(() => {
    grown.value = withDelay(index * 40, withTiming(part, { duration: 300 }));
  }, [part, index, grown]);
  // scaleY from the bottom: no new layout for each picture
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: grown.value }] }));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={s.slot} onPress={onPress}>
      <Animated.View style={[s.bar, { backgroundColor: on ? '#a8481c' : '#c9975c' }, style]} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#3a2a1c' },
  chart: { height: HEIGHT, flexDirection: 'row', gap: 8, paddingLeft: 32 },
  slot: { flex: 1, justifyContent: 'flex-end' },
  bar: { height: HEIGHT - 20, borderRadius: 5, transformOrigin: 'bottom' },
  days: { flexDirection: 'row', gap: 8, paddingLeft: 32 },
  day: { flex: 1, fontSize: 12, textAlign: 'center', color: '#5c4a38' },
  weeks: { flexDirection: 'row', gap: 10, marginTop: 10 },
  week: { flex: 1, padding: 13, borderRadius: 12, alignItems: 'center', backgroundColor: '#e2c79c' },
  weekOn: { backgroundColor: '#3f5b4b' },
  weekText: { fontSize: 15, color: '#3a2a1c' },
});
`,
      tests: "test('bars', async () => { expect(screen.getByText('Sat: 120 breads')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button', { name: /Last week/ })); fireEvent.press(screen.getByRole('button', { name: /^Mon, 35/ })); await wait(40); expect(screen.getByText('Mon: 35 breads')).toBeOnTheScreen(); });",
      tryit: ['Replace <code>withTiming</code> by <code>withSpring(part)</code>. Which one fits a chart better?', 'Mark the best day of the week with a star above the bar.'] }
  ],
  recap: [
    'Animation shows what changed and where it went.',
    'A shared value lives on the UI thread. Changing it does not call your component.',
    'withTiming for appearing, withSpring for what a finger moved.',
    'entering, exiting and layout animate rows that come, go and make room.',
    'SVG for icons and simple charts, Skia for thousands of points and effects.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-beat', title: 'A heart that beats',
      instructions: fm`
Below the bread is a heart. When it is tapped:

- It becomes full (‹♥›) or empty (‹♡›), as before.
- It grows to about 1.4 times its size and comes back, both together in less than half a second. Use a shared value, ‹withSequence›, and an ‹Animated.View› with ‹testID="heart"›.
- At the end it has its normal size again.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

export default function App() {
  const [liked, setLiked] = useState(false);

  function tap() {
    setLiked(!liked);
  }

  return (
    <View style={s.screen}>
      <Text style={{ fontSize: 90 }}>🥐</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={liked ? 'Remove from favourites' : 'Add to favourites'} onPress={tap}>
        <Animated.View testID="heart">
          <Text style={s.heart}>{liked ? '♥' : '♡'}</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: '#efe4d2' },
  heart: { fontSize: 60, color: '#a8481c' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

export default function App() {
  const [liked, setLiked] = useState(false);
  const scale = useSharedValue(1);
  const beat = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function tap() {
    setLiked(!liked);
    scale.value = withSequence(withTiming(1.4, { duration: 120 }), withTiming(1, { duration: 160 }));
  }

  return (
    <View style={s.screen}>
      <Text style={{ fontSize: 90 }}>🥐</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={liked ? 'Remove from favourites' : 'Add to favourites'} onPress={tap}>
        <Animated.View testID="heart" style={beat}>
          <Text style={s.heart}>{liked ? '♥' : '♡'}</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: '#efe4d2' },
  heart: { fontSize: 60, color: '#a8481c' },
});
`,
      tests: `
const size = () => phone.layout(screen.getByTestId('heart')).width;
test('it becomes full', async () => { fireEvent.press(screen.getByRole('button')); await wait(30); expect(screen.getByText('♥')).toBeOnTheScreen(); });
test('it grows and comes back', async () => { const start = size(); let most = 0; fireEvent.press(screen.getByRole('button')); for (let i = 0; i < 40; i++) { await wait(14); most = Math.max(most, size()); } expect(most / start).toBeGreaterThan(1.2); expect(Math.abs(size() - start)).toBeLessThan(1.5); });
`,
      hint: 'scale.value = withSequence(withTiming(1.4, …), withTiming(1, …)). The style with transform goes on the Animated.View.' },
    { kind: 'scenario', type: 'sort', id: 'rx-whichmotion', title: 'Which tool for which movement?', instructions: '<p>Sort each wish to the tool that fits best.</p>',
      buckets: ['entering / exiting / layout', 'Shared value + gesture', 'Skia', 'No animation'],
      items: [
        { text: 'A new order appears in the list', bucket: 'entering / exiting / layout', why: 'React adds a row: exactly the case for the ready-made ones.' },
        { text: 'The remaining rows close a gap', bucket: 'entering / exiting / layout', why: 'That is what layout={LinearTransition} is for.' },
        { text: 'A sheet follows the finger and snaps', bucket: 'Shared value + gesture', why: 'The finger sets the value, a spring brings it to its place.' },
        { text: 'A live temperature curve of the oven with 5,000 points', bucket: 'Skia', why: 'So many points are too much for SVG.' },
        { text: 'Blur and light over a photo', bucket: 'Skia', why: 'Effects on pixels are the work of a canvas.' },
        { text: 'The price while somebody is typing the amount', bucket: 'No animation', why: 'The number must be right at once. Movement would only delay it.' }
      ], hint: 'Does React add something, does a finger move something, or are there many pixels?' },
    { kind: 'scenario', type: 'choice', id: 'rx-stutter', title: 'The ring stutters', instructions: '<p>A ring shows the progress of baking. Every 16 ms, a timer calls <code>setProgress(p + 0.01)</code>. While the menu is loading, the ring stands still for half a second. What helps?</p>',
      options: [
        { text: 'Keep the progress in a shared value and start one withTiming', why: 'Then the UI thread moves the ring alone, and the busy JavaScript does not matter.' },
        { text: 'Call the timer every 8 ms', why: 'The timer does not get its turn at all while the thread is busy.' },
        { text: 'Put useMemo around the ring', why: 'The ring really changes each time, so there is nothing to remember.' },
        { text: 'Load the menu more slowly', why: 'It would stutter for longer.' }
      ], answer: 0, hint: 'Which thread does the work now?' }
  ],
  quiz: [
    { q: 'What happens to your component when a shared value changes?', options: ['Nothing, it is not called again', 'It is called again', 'It is created anew'], answer: 0, explain: 'Only the animated style is calculated, on the UI thread.' },
    { q: 'A finger lets go of a card. Which animation feels right?', options: ['withSpring', 'withTiming, linear', 'withRepeat'], answer: 0, explain: 'A spring continues with the speed of the finger.' },
    { q: 'Which style is cheap to animate?', options: ['transform', 'height', 'padding'], answer: 0, explain: 'The others make the layout be calculated again for each picture.' },
    { q: 'How do you call setItems from a worklet?', options: ['scheduleOnRN(setItems, next)', 'setItems(next)', 'await setItems(next)'], answer: 0, explain: 'State belongs to the JavaScript thread, so the call must be sent there.' },
    { q: 'Somebody has switched on "Reduce motion". What does withTiming do?', options: ['It goes to the end at once', 'It runs at half speed', 'It throws an error'], answer: 0, explain: 'Reanimated respects the setting by itself.' }
  ],
  project: { kind: 'native', id: 'rx-ring', title: 'The oven ring',
    instructions: fm`
Build the ring that shows how far the bread is.

- Draw two circles with ‹react-native-svg›: a pale one, and on top of it a coloured one, which is only partly visible. The trick: ‹strokeDasharray› is the whole length of the circle, ‹strokeDashoffset› the part that is missing.
- ‹makeRing(part)› returns that missing part: for 0 the whole length ‹2 * π * R›, for 1 it is 0. Export it, so that it can be checked. Below 0 and above 1 it stays at the border.
- Below the ring: ‹0 %›. The button ‹Bake a minute› adds a quarter, up to ‹100 %›. Then the text is ‹Ready!›.
- The coloured circle has ‹testID="ring"›, and moves with ‹useAnimatedProps› and ‹withTiming›.`,
    starter: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const R = 80;

export function makeRing(part: number) {
  return 0;
}

export default function App() {
  const [quarters, setQuarters] = useState(0);
  return (
    <View style={s.screen}>
      <Svg width={200} height={200}>
        <Circle cx={100} cy={100} r={R} stroke="#e0cfae" strokeWidth={16} fill="none" />
      </Svg>
      <Text style={s.title}>0 %</Text>
      <Pressable accessibilityRole="button" style={s.button}>
        <Text style={s.label}>Bake a minute</Text>
      </Pressable>
    </View>
  );
}
${S.replace("gap: 16, padding", "alignItems: 'center', gap: 16, padding")}`,
    solution: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const R = 80;
const LENGTH = 2 * Math.PI * R;

export function makeRing(part: number) {
  'worklet';
  return LENGTH * (1 - Math.min(1, Math.max(0, part)));
}

export default function App() {
  const [quarters, setQuarters] = useState(0);
  const part = useSharedValue(0);

  useEffect(() => {
    part.value = withTiming(quarters / 4, { duration: 300 });
  }, [quarters, part]);

  const ring = useAnimatedProps(() => ({ strokeDashoffset: makeRing(part.value) }));

  return (
    <View style={s.screen}>
      <Svg width={200} height={200}>
        <Circle cx={100} cy={100} r={R} stroke="#e0cfae" strokeWidth={16} fill="none" />
        <AnimatedCircle testID="ring" cx={100} cy={100} r={R} stroke="#a8481c" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={LENGTH} transform="rotate(-90 100 100)" animatedProps={ring} />
      </Svg>
      <Text style={s.title}>{quarters === 4 ? 'Ready!' : quarters * 25 + ' %'}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={() => setQuarters(q => Math.min(4, q + 1))}>
        <Text style={s.label}>Bake a minute</Text>
      </Pressable>
    </View>
  );
}
${S.replace("gap: 16, padding", "alignItems: 'center', gap: 16, padding")}`,
    tests: `
const bake = async () => { fireEvent.press(screen.getByRole('button')); await wait(30); };
const offset = () => parseFloat(getComputedStyle(screen.getByTestId('ring')).strokeDashoffset);
test('makeRing', async () => { const { makeRing } = load('App'); const all = 2 * Math.PI * 80; expect(Math.round(makeRing(0))).toBe(Math.round(all)); expect(Math.round(makeRing(0.5))).toBe(Math.round(all / 2)); expect(Math.round(makeRing(1))).toBe(0); expect(Math.round(makeRing(3))).toBe(0); expect(Math.round(makeRing(-1))).toBe(Math.round(all)); });
test('the text', async () => { expect(screen.getByText('0 %')).toBeOnTheScreen(); await bake(); expect(screen.getByText('25 %')).toBeOnTheScreen(); await bake(); await bake(); await bake(); await bake(); expect(screen.getByText('Ready!')).toBeOnTheScreen(); });
test('the ring moves', async () => { const all = 2 * Math.PI * 80; await bake(); await bake(); await waitFor(() => expect(Math.abs(offset() - all / 2)).toBeLessThan(8), { timeout: 2500 }); });
`,
    hint: 'LENGTH * (1 - part), with part kept between 0 and 1. Because a worklet calls makeRing, its first line is \'worklet\'.' }
});
}
