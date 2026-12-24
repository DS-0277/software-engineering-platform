{
const THEME = fl`
const light = { bg: '#efe4d2', card: '#fbf4e8', ink: '#3a2a1c', soft: '#5c4a38', accent: '#a8481c', onAccent: '#fff6e8' };
const dark = { bg: '#241b14', card: '#35291f', ink: '#f3e8d8', soft: '#cbb99f', accent: '#e39a6b', onAccent: '#2a1a0e' };
`;
window.LESSONS.push({
  id: 'rn-look',
  title: 'Look, feel and accessibility',
  summary: 'One place for colours and sizes, light and dark, your own fonts, Tailwind-style classes with NativeWind or Uniwind, texts that people may enlarge, screens that VoiceOver and TalkBack can read, and an app in more than one language.',
  sections: [
    { heading: 'The problem', html: fm`
The bakery wants a warmer brown. You search for ‹#a8481c› and find it in 31 files, sometimes as ‹#A8481C›, twice as ‹#a7481c›. Then someone opens the app at night: black letters on a dark brown card. Then an older customer has set the text size to "large", and "Add to basket" has become "Add to b…".

None of this is hard to do right **at the start**. Afterwards it costs a week.` },
    { heading: 'How it works', html: fm`
**A theme is a list of names.** Give colours a name for their **job**, not for how they look: ‹card›, ‹ink›, ‹accent›, never ‹lightBrown›. Then dark mode is only a second list with the same names.

~~~
const light = { bg: '#efe4d2', card: '#fbf4e8', ink: '#3a2a1c' };
const dark  = { bg: '#241b14', card: '#35291f', ink: '#f3e8d8' };

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
~~~

‹useColorScheme› says what is set on the phone, and tells your app at once when it changes. In ‹app.json›, ‹"userInterfaceStyle": "automatic"› allows both.

**Where do the styles go?** ‹StyleSheet.create› for what never changes, and a small list next to it for colours: ‹style={[s.card, { backgroundColor: t.card }]}›. Later entries win.

**Classes instead.** If you like [[#tailwind|Tailwind]], use **NativeWind** or **Uniwind**. They turn the classes into the same styles while the app is being built:

~~~
<View className="rounded-2xl bg-card p-4 dark:bg-card-dark">
~~~

**Fonts:** put the file into ‹assets/fonts› and name it in ‹app.json› under the plugin ‹expo-font›. It is then built in, and there from the first moment.

**Accessibility** is the part that people forget. Most of it is free, if you do four things: give everything that can be tapped a **role**, give pictures and icons a **label**, let texts **grow**, and keep enough **contrast**.` },
    { heading: 'Under the hood', html: fm`
**Text size.** iPhones and Android phones have a setting for larger text, and about every fourth person uses it. React Native multiplies ‹fontSize› and ‹lineHeight› by it. It does not multiply your ‹height: 44›. So a button with a fixed height cuts off its words, and one with ‹minHeight› or padding grows. ‹maxFontSizeMultiplier› sets a limit. Use it for a tab bar, never for the text that people want to read.

**What does a screen reader see?** VoiceOver (iPhone) and TalkBack (Android) read a second tree, next to the visible one. Each ‹Pressable› becomes **one** stop, and its texts are joined: "Rye loaf, £4.80, button". You can correct it:

<table><tr><th>Prop</th><th>What it says</th></tr><tr><td>‹accessibilityRole›</td><td>What it is: ‹button›, ‹header›, ‹switch›, ‹image›</td></tr><tr><td>‹accessibilityLabel›</td><td>What to read in place of the content. A must for "＋" and "❤️".</td></tr><tr><td>‹accessibilityState›</td><td>‹{ checked: true }›, ‹{ disabled: true }›, ‹{ selected: true }›</td></tr><tr><td>‹accessibilityLiveRegion›</td><td>Read it when it changes (Android). For the iPhone, there is ‹AccessibilityInfo.announceForAccessibility(…)›.</td></tr><tr><td>‹aria-hidden›</td><td>Only decoration: leave it out</td></tr></table>

You may also write the names that you know from the web: ‹role="button"›, ‹aria-label›, ‹aria-checked›. They mean the same.

**Contrast** compares how bright two colours are. Normal text needs at least **4.5 to 1**, large text and icons 3 to 1. In the lab below you see the number for each pair of colours.

**Languages.** ‹expo-localization› tells you what is set on the phone. Your texts live in one file per language, and a function ‹t('add')› picks the right one. For a real app take **i18next** or **Lingui**: they also know that Polish has three plural forms. Money, dates and numbers are done by ‹Intl›, which is built into the engine: ‹£2.40› here, ‹2,40 €› there. Arabic and Hebrew also turn the **layout** around. That works by itself, if you write ‹marginStart› in place of ‹marginLeft›.` },
    { heading: 'Worked example', html: fm`
A bread card with everything in it: light and dark, any text size, three languages, and names for the screen reader. Change the switches below the phone.

- ‹minHeight: 48› in place of ‹height›: the button grows with the text.
- ‹flexWrap: 'wrap'› lets the price go to a new line when it no longer fits.
- The heart is only a picture, so it has a label, and a state that says if it is on.
- ‹Intl.NumberFormat› knows where the £ and the € go.` },
    { heading: 'In real tools', html: fm`
- **iPhone simulator:** ⇧⌘A switches light and dark. **Android emulator:** ‹adb shell "cmd uimode night yes"›.
- **Accessibility Inspector** (in Xcode) and **Accessibility Scanner** (Android) find small buttons, missing labels and weak contrast.
- **Listen yourself.** Switch on VoiceOver or TalkBack, close your eyes, and order a bread. Ten minutes teach more than any list.
- **Unistyles** and **Tamagui** are further libraries for themes. **gluestack-ui**, **HeroUI Native** and **React Native Reusables** bring finished parts.
- **‹expo-haptics›**: a small tap in the hand when something was added. Good for "done", bad for everything.` },
    { heading: 'Common mistakes', html: fm`
- **‹Appearance.getColorScheme()› at the top of a file.** It is read once, and does not change with the phone. Use the hook.
- **Fixed heights around text.** The most common reason for cut-off words.
- **‹allowFontScaling={false}›** "because the design breaks". The people who need it cannot use the app.
- **Colour as the only sign.** Red and green look the same to one in twelve men. Add a word or an icon.
- **Texts put together:** ‹'You have ' + n + ' items'›. In other languages the order is another one. Use one sentence with a gap for the number.` },
    { heading: 'Best practices', html: fm`
- One file with the theme. No colour code anywhere else.
- Touch areas of at least 44 points (iPhone) or 48 (Android). ‹hitSlop› makes them larger without changing the look.
- Look at each new screen once in dark, and once with the largest text.
- Take the size of texts from a short list, for example 14, 16, 20, 28.` }
  ],
  apps: [
    { id: 'themed', title: 'One card for everybody', after: 'Worked example', knobs: ['os', 'dark', 'text', 'lang'],
      brief: 'Switch to dark, then to the largest text, then to German and Arabic. Nothing may be cut off.',
      code: fl`
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocales } from 'expo-localization';

${THEME}
const texts = {
  en: { name: 'Rye loaf', about: 'Dark, moist, good for a week.', add: 'Add to basket', like: 'Favourite', count: (n: number) => (n === 1 ? '1 loaf in the basket' : n + ' loaves in the basket') },
  de: { name: 'Roggenbrot', about: 'Dunkel, saftig, hält eine Woche.', add: 'In den Warenkorb legen', like: 'Lieblingsbrot', count: (n: number) => (n === 1 ? '1 Brot im Warenkorb' : n + ' Brote im Warenkorb') },
  ar: { name: 'خبز الجاودار', about: 'داكن وطري ويبقى أسبوعًا.', add: 'أضف إلى السلة', like: 'المفضلة', count: (n: number) => 'في السلة: ' + n },
};

export default function App() {
  const c = useColorScheme() === 'dark' ? dark : light;
  const locale = useLocales()[0];
  const t = texts[locale.languageCode as keyof typeof texts] ?? texts.en;
  const price = new Intl.NumberFormat(locale.languageTag, { style: 'currency', currency: locale.currencyCode ?? 'GBP' }).format(4.8);
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);

  return (
    <SafeAreaView style={[s.screen, { backgroundColor: c.bg, direction: locale.textDirection ?? 'ltr' }]}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <View style={s.top}>
            <Text accessibilityRole="header" style={[s.name, { color: c.ink }]}>{t.name}</Text>
            <Pressable accessibilityRole="switch" accessibilityLabel={t.like} accessibilityState={{ checked: liked }} hitSlop={10} onPress={() => setLiked(!liked)}>
              <Text style={{ fontSize: 24, color: c.accent }}>{liked ? '♥' : '♡'}</Text>
            </Pressable>
          </View>
          <Text style={[s.text, { color: c.soft }]}>{t.about}</Text>
          <Text style={[s.price, { color: c.ink }]}>{price}</Text>
          <Pressable accessibilityRole="button" style={[s.button, { backgroundColor: c.accent }]} onPress={() => setCount(count + 1)}>
            <Text style={[s.buttonText, { color: c.onAccent }]}>{t.add}</Text>
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={[s.text, { color: c.soft }]}>{t.count(count)}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16 },
  card: { padding: 18, gap: 12, borderRadius: 18 },
  top: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 24, fontWeight: '700' },
  text: { fontSize: 16 },
  price: { fontSize: 20 },
  button: { minHeight: 48, padding: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
`,
      tests: "test('dark', async () => { await phone.set('scheme', 'dark'); expect(screen.getByRole('header')).toHaveStyle({ color: '#f3e8d8' }); }); test('German', async () => { await phone.set('lang', 'de-DE'); expect(screen.getByText('Roggenbrot')).toBeOnTheScreen(); expect(screen.getByText(/4,80/)).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button')); expect(screen.getByText('1 Brot im Warenkorb')).toBeOnTheScreen(); }); test('heart', async () => { fireEvent.press(screen.getByRole('switch', { name: 'Favourite' })); expect(screen.getByRole('switch')).toBeChecked(); });",
      tryit: ['In <code>button</code>, change <code>minHeight: 48</code> to <code>height: 48</code>, take the padding away, and choose the largest text.', 'Give the dark theme the accent <code>#6b3f1f</code>. Can you still read the button and see the heart?', 'Add <code>marginLeft: 40</code> to the name, choose Arabic, then try <code>marginStart: 40</code>.'] }
  ],
  recap: [
    'Name colours by their job. Dark mode is a second list with the same names.',
    'useColorScheme and useLocales tell the app what is set on the phone, also while it runs.',
    'Text grows. Use minHeight and padding around it, never a fixed height.',
    'Role, label, state: this is what a screen reader reads.',
    'Intl writes money and dates. Texts live in one file per language.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-darktheme', title: 'The night shift', knobs: ['dark'],
      instructions: fm`
The bakers start at 2 in the morning, and the light page hurts their eyes.

- With dark mode on, the screen (testID ‹screen›) gets ‹dark.bg›, and the title gets ‹dark.ink›.
- With light mode, the colours come from ‹light›.
- It changes at once when the phone changes.
- The button gets the colours ‹accent› and ‹onAccent› of the theme.`,
      starter: fl`
import { Pressable, Text, View } from 'react-native';

${THEME}
export default function App() {
  return (
    <View testID="screen" style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      <Text style={{ fontSize: 26, fontWeight: '700', color: '#3a2a1c' }}>Oven 2: 230 °C</Text>
      <Pressable accessibilityRole="button" style={{ padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff6e8' }}>Bread is out</Text>
      </Pressable>
    </View>
  );
}
`,
      solution: fl`
import { Pressable, Text, View, useColorScheme } from 'react-native';

${THEME}
const useTheme = () => (useColorScheme() === 'dark' ? dark : light);

export default function App() {
  const t = useTheme();
  return (
    <View testID="screen" style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: t.bg }}>
      <Text style={{ fontSize: 26, fontWeight: '700', color: t.ink }}>Oven 2: 230 °C</Text>
      <Pressable accessibilityRole="button" style={{ padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: t.accent }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: t.onAccent }}>Bread is out</Text>
      </Pressable>
    </View>
  );
}
`,
      tests: `
const look = (bg, ink, accent, on) => { expect(screen.getByTestId('screen')).toHaveStyle({ backgroundColor: bg }); expect(screen.getByText(/Oven 2/)).toHaveStyle({ color: ink }); expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: accent }); expect(screen.getByText('Bread is out')).toHaveStyle({ color: on }); };
test('light', async () => { look('#efe4d2', '#3a2a1c', '#a8481c', '#fff6e8'); });
test('dark', async () => { await phone.set('scheme', 'dark'); look('#241b14', '#f3e8d8', '#e39a6b', '#2a1a0e'); });
test('and back to light', async () => { await phone.set('scheme', 'dark'); await phone.set('scheme', 'light'); look('#efe4d2', '#3a2a1c', '#a8481c', '#fff6e8'); });
`,
      hint: 'const t = useColorScheme() === \'dark\' ? dark : light; inside the component.' },
    { id: 'rx-contrast', title: 'Is it readable?',
      instructions: '<p>Write <code>contrast(a, b)</code> for two colours such as <code>\'#3a2a1c\'</code>. This is the official calculation:</p><ol><li>Take red, green and blue as a number from 0 to 1.</li><li>Each: <code>v &lt;= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4</code></li><li>Brightness = <code>0.2126 * r + 0.7152 * g + 0.0722 * b</code></li><li>Contrast = <code>(brighter + 0.05) / (darker + 0.05)</code>, rounded to one decimal.</li></ol>',
      starter: `function contrast(a, b) {
  return 1;
}`,
      solution: `function brightness(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [dark, light] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return Math.round((light + 0.05) / (dark + 0.05) * 10) / 10;
}`,
      tests: `
        test('black on white is the maximum', () => assertEqual(contrast('#000000', '#ffffff'), 21));
        test('the order does not matter', () => assertEqual(contrast('#ffffff', '#000000'), 21));
        test('the same colour', () => assertEqual(contrast('#a8481c', '#a8481c'), 1));
        test('our ink on our card is fine', () => assertEqual(contrast('#3a2a1c', '#fbf4e8') > 4.5, true));
        test('light brown on the card is not', () => assertEqual(contrast('#c9a87c', '#fbf4e8') < 3, true));
      `,
      hint: 'parseInt(\'a8\', 16) gives 168. Divide it by 255.' },
    { kind: 'scenario', type: 'choice', id: 'rx-plusbutton', title: 'What does VoiceOver say?', instructions: '<p>Next to each bread there is a round button with the text "＋". VoiceOver reads "plus, button", twelve times on one page. What is the best repair?</p>',
      options: [
        { text: 'accessibilityLabel={\'Add \' + bread.name}', why: 'Now each button says what it does, and the look stays as it is.' },
        { text: 'A larger ＋', why: 'It helps people who see, and changes nothing for VoiceOver.' },
        { text: 'aria-hidden on all of them', why: 'Then nobody who uses VoiceOver can order.' },
        { text: 'accessibilityLabel="Button"', why: 'It would say "Button, button".' }
      ], answer: 0, hint: 'What would you need to hear if you did not see the row?' }
  ],
  quiz: [
    { q: 'Which name is a good one for a colour in a theme?', options: ['card', 'lightBrown', 'color2'], answer: 0, explain: 'In dark mode, the card is dark. "lightBrown" would be a lie then.' },
    { q: 'With large text, a button shows only "Add to b…". Why?', options: ['It has a fixed height or width', 'The font is missing', 'The phone is too old'], answer: 0, explain: 'The font grows, the box does not. minHeight and padding solve it.' },
    { q: 'What do NativeWind and Uniwind do?', options: ['Turn Tailwind classes into React Native styles', 'Bring a web browser into the app', 'Translate texts'], answer: 0, explain: 'You write className, and the phone gets normal styles.' },
    { q: 'What is the least contrast for normal text?', options: ['4.5 to 1', '2 to 1', '21 to 1'], answer: 0, explain: 'Large text and icons need 3 to 1.' },
    { q: 'Why marginStart and not marginLeft?', options: ['It changes sides in Arabic and Hebrew', 'It is faster', 'marginLeft does not exist'], answer: 0, explain: 'The start is on the right when people read from right to left.' }
  ],
  project: { kind: 'native', id: 'rx-settings', title: 'The settings page', knobs: ['dark'],
    instructions: fm`
People may choose the look themselves.

- Three choices with the role ‹radio› and the names ‹Like the phone›, ‹Light›, ‹Dark›. The active one is ‹checked›. At the start it is the first.
- ‹Like the phone› follows the phone. The other two do not care about it.
- The screen (testID ‹screen›) has the ‹bg› of the theme in use, and the texts are readable on it (‹ink›).
- The choice comes from a context, ‹useTheme()›, that any other screen could use too.`,
    starter: fl`
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

${THEME}
type Choice = 'phone' | 'light' | 'dark';
const names: Record<Choice, string> = { phone: 'Like the phone', light: 'Light', dark: 'Dark' };

export default function App() {
  return (
    <SafeAreaView testID="screen" style={s.screen}>
      <Text style={s.title}>Look</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 10 },
  title: { fontSize: 26, fontWeight: '700' },
  row: { minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, borderRadius: 14 },
  text: { fontSize: 17 },
});
`,
    solution: fl`
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

${THEME}
type Choice = 'phone' | 'light' | 'dark';
const names: Record<Choice, string> = { phone: 'Like the phone', light: 'Light', dark: 'Dark' };

const ThemeContext = createContext<{ colors: typeof light; choice: Choice; choose: (c: Choice) => void } | null>(null);

function ThemeProvider({ children }: { children: ReactNode }) {
  const phone = useColorScheme();
  const [choice, choose] = useState<Choice>('phone');
  const colors = (choice === 'phone' ? phone : choice) === 'dark' ? dark : light;
  return <ThemeContext value={{ colors, choice, choose }}>{children}</ThemeContext>;
}

function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme needs a ThemeProvider above it');
  return theme;
}

export default function App() {
  return <ThemeProvider><Settings /></ThemeProvider>;
}

function Settings() {
  const { colors, choice, choose } = useTheme();
  return (
    <SafeAreaView testID="screen" style={[s.screen, { backgroundColor: colors.bg }]}>
      <Text accessibilityRole="header" style={[s.title, { color: colors.ink }]}>Look</Text>
      {(Object.keys(names) as Choice[]).map(c => (
        <Pressable key={c} accessibilityRole="radio" accessibilityState={{ checked: c === choice }} style={[s.row, { backgroundColor: colors.card }]} onPress={() => choose(c)}>
          <Text style={[s.text, { color: colors.ink }]}>{names[c]}</Text>
          {c === choice && <Text aria-hidden style={[s.text, { color: colors.accent }]}>✓</Text>}
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 10 },
  title: { fontSize: 26, fontWeight: '700' },
  row: { minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, borderRadius: 14 },
  text: { fontSize: 17 },
});
`,
    tests: `
const radio = n => screen.getByRole('radio', { name: n }), bg = c => expect(screen.getByTestId('screen')).toHaveStyle({ backgroundColor: c });
test('three choices, the first is active', async () => { expect(screen.getAllByRole('radio')).toHaveLength(3); expect(radio('Like the phone')).toBeChecked(); expect(radio('Dark')).not.toBeChecked(); bg('#efe4d2'); });
test('follows the phone', async () => { await phone.set('scheme', 'dark'); bg('#241b14'); expect(screen.getByText('Dark')).toHaveStyle({ color: '#f3e8d8' }); });
test('Dark on a light phone', async () => { fireEvent.press(radio('Dark')); await wait(30); bg('#241b14'); expect(radio('Dark')).toBeChecked(); expect(radio('Like the phone')).not.toBeChecked(); });
test('Light on a dark phone', async () => { await phone.set('scheme', 'dark'); fireEvent.press(radio('Light')); await wait(30); bg('#efe4d2'); });
test('and back to the phone', async () => { fireEvent.press(radio('Dark')); await wait(30); fireEvent.press(radio('Like the phone')); await wait(30); bg('#efe4d2'); });
`,
    hint: 'Calculate the theme: const active = choice === \'phone\' ? phoneScheme : choice. Hide the ✓ from the screen reader with aria-hidden, so that the name stays "Dark".' }
});
}
