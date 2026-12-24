window.LESSONS.push({
  id: 'rn-native',
  title: 'Using Swift and Kotlin code',
  summary: 'When you need code of your own for iOS and Android, how to write an Expo module in Swift and Kotlin, how config plugins change the native project, what to do when the native half is missing, and how React Native gets into an app that already exists.',
  sections: [
    { heading: 'The problem', html: fm`
The bakery buys small label printers. The maker offers a library: ‹LabelKit› in Swift for iPhones and in Kotlin for Android. For React Native there is nothing.

First, the good news: for camera, maps, payment, Bluetooth and a thousand other things, somebody has written the connection already. Look at [reactnative.directory](https://reactnative.directory) first. But one day you need the label printer. And then it is good to know that a connection of your own is not witchcraft: about thirty lines for each system.` },
    { heading: 'How it works', html: fm`
An **Expo module** has three parts: Swift, Kotlin, and a small file in TypeScript that makes them look the same. You create one inside of your project:

~~~
npx create-expo-module@latest --local label-printer
~~~

That gives you ‹modules/label-printer/› with ‹ios/›, ‹android/› and ‹src/›. In Swift:

~~~
import ExpoModulesCore
import LabelKit

public class LabelPrinterModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LabelPrinter")

    Function("isConnected") { LabelKit.shared.isConnected }

    AsyncFunction("print") { (text: String, copies: Int) in
      try await LabelKit.shared.print(text, copies: copies)
    }

    Events("onPaperLow")
  }
}
~~~

And in Kotlin, with the same names:

~~~
class LabelPrinterModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LabelPrinter")

    Function("isConnected") { LabelKit.isConnected }

    AsyncFunction("print") Coroutine { text: String, copies: Int ->
      LabelKit.print(text, copies)
    }

    Events("onPaperLow")
  }
}
~~~

You can read it without knowing either language: a name, a quick function, a slow function, an event. More about the languages in the <a href="../kotlin/index.html">Kotlin course</a> and in the chapters about [[#sw-frameworks|SwiftUI]] and [[#an-libraries|Android]].` },
    { heading: 'Under the hood', html: fm`
**The file in TypeScript** finds the native half by its name:

~~~
// modules/label-printer/src/index.ts
import { NativeModule, requireNativeModule } from 'expo';

type Events = { onPaperLow: (event: { labelsLeft: number }) => void };

declare class LabelPrinterModule extends NativeModule<Events> {
  isConnected(): boolean;
  print(text: string, copies: number): Promise<void>;
}

export default requireNativeModule<LabelPrinterModule>('LabelPrinter');
~~~

**‹Function› or ‹AsyncFunction›?** ‹Function› answers at once, and your JavaScript waits for it. Good for a quick look. ‹AsyncFunction› gives a Promise and works elsewhere. For everything that takes longer than a blink: printing, files, network.

**What crosses the border?** Numbers, texts, lists and objects are translated by themselves. For objects with fixed fields, there are ‹Records›. A native error becomes a rejected Promise with ‹code› and ‹message›.

**Views** work in the same way: ‹View(LabelPreview.self) { Prop("text") { … } }› makes a component that you use like any other. SwiftUI and Compose are allowed inside.

**After changing Swift or Kotlin, build again.** Fast Refresh is only for JavaScript. That is why Expo Go does not help here: it contains only the modules of Expo. You need a **development build** ([[#rn-tour|lesson 26.3]]).

**Config plugins.** The folders ‹ios/› and ‹android/› are made anew by ‹npx expo prebuild› (Continuous Native Generation). Whatever you change by hand there is lost next time. So the change itself becomes code:

~~~
// plugins/with-printer.ts
import { type ConfigPlugin, withInfoPlist } from 'expo/config-plugins';

const withPrinter: ConfigPlugin<{ reason: string }> = (config, { reason }) =>
  withInfoPlist(config, c => {
    c.modResults.NSBluetoothAlwaysUsageDescription = reason;
    return c;
  });

export default withPrinter;
~~~

‹app.json› then lists it: ‹"plugins": [["./plugins/with-printer.ts", { "reason": "To find the label printer" }]]›.

**The other way round: React Native in an app that exists.** A large Swift or Kotlin app does not have to be written again. With ‹expo-brownfield›, you build your React Native part as a finished library (an XCFramework for iOS, an AAR for Android). The other team adds it as any other library, and shows your screen where it wants. Many large apps began like that: one page first.` },
    { heading: 'Worked example', html: fm`
The label printer in the app. In this page, there is no Swift and no Kotlin, so the native half is missing, **exactly as in Expo Go**. This is worth practising, because your colleagues will see it every week.

- ‹requireOptionalNativeModule› gives ‹null› if the half is missing. ‹requireNativeModule› would stop the app.
- ‹printer.ts› is the only file that knows about it. If there is no printer, it takes a pretend one that writes into the console.
- The screen does not notice. It calls ‹printLabel()›, and handles an error.` },
    { heading: 'In real tools', html: fm`
- **‹npx expo run:ios›** and **‹npx expo run:android›** build with your module. In Xcode you find it under *Development Pods*, and breakpoints work.
- **Nitro Modules** and **Turbo Modules** are two other ways. Turbo Modules are the one of React Native itself, Nitro is very quick for many small calls. You will meet both in libraries.
- **Expo Modules API 2.0** (being tested in Expo 58 and 59) writes the same with marks at a normal class: ‹@ExpoModule› and ‹@JS›. The way shown here goes on working.
- **‹patch-package›** or ‹pnpm patch› keep a small repair of someone else's library.
- **Swift Package Manager** replaces CocoaPods step by step. New projects from Expo 59 use it from the start.` },
    { heading: 'Common mistakes', html: fm`
- **Writing a module before looking for one.** Most exist already.
- **Working on the wrong thread.** Screens of UIKit may only be touched on the main thread. Add ‹.runOnQueue(.main)› to the ‹AsyncFunction›.
- **Changing ‹ios/› by hand,** then running ‹prebuild›, and wondering where the change went.
- **Only one system.** On Android the function is missing, and the app crashes there. Write at least one that says "not available".
- **A call for every little thing.** Better one call with a list of 500 labels than 500 calls.` },
    { heading: 'Best practices', html: fm`
- Keep the native part thin: only what cannot be done in JavaScript.
- One file in your app knows the module. All others know only your function.
- Think of the missing half: Expo Go, the web, an old build with new JavaScript after an [[#rn-updates|update over the air]].
- Test on a real phone. Printers, Bluetooth and NFC do not exist in a simulator.` }
  ],
  apps: [
    { id: 'printer', title: 'When the native half is missing', after: 'Worked example', knobs: ['os'],
      brief: 'Print a label, and look at the console. Then use <code>requireNativeModule</code> in <code>printer.ts</code>.',
      code: fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hasRealPrinter, printLabel } from './printer';

export default function App() {
  const [state, setState] = useState('Ready');

  async function print() {
    setState('Printing…');
    try {
      await printLabel('Rye loaf\nbaked 24 Dec, 5:40', 2);
      setState('Two labels printed');
    } catch (error) {
      setState(error instanceof Error ? error.message : 'It did not work');
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      {!hasRealPrinter && <Text style={s.note}>This version of the app cannot print yet. Labels go to the console.</Text>}
      <Text style={s.title}>{state}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={print}>
        <Text style={s.buttonText}>Print label</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#3a2a1c' },
  note: { padding: 14, borderRadius: 14, fontSize: 15, color: '#3a2a1c', backgroundColor: '#e8d3a8' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});

// === printer.ts ===
import { requireOptionalNativeModule } from 'expo';

type Printer = { isConnected(): boolean; print(text: string, copies: number): Promise<void> };

const real = requireOptionalNativeModule<Printer>('LabelPrinter'); // null, if this build has none
export const hasRealPrinter = real !== null;

const pretend: Printer = {
  isConnected: () => true,
  async print(text, copies) {
    await new Promise(done => setTimeout(done, 600));
    console.log(copies + ' × [' + text.replace('\n', ' | ') + ']');
  },
};

const printer = real ?? pretend;

export async function printLabel(text: string, copies = 1) {
  if (!text.trim()) throw new Error('The label is empty');
  if (!printer.isConnected()) throw new Error('No printer found. Is it switched on?');
  await printer.print(text, copies);
}
`,
      tests: "test('prints with the pretend printer', async () => { expect(screen.getByText(/cannot print yet/)).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button')); await waitFor(() => expect(screen.getByText('Two labels printed')).toBeOnTheScreen(), { timeout: 2500 }); });",
      tryit: ['Let <code>isConnected</code> return <code>false</code>. What do people read?', 'Take <code>requireNativeModule</code> in place of the optional one. This is the red screen that you will meet most often.'] }
  ],
  recap: [
    'First look for a finished library. Then write a module.',
    'An Expo module: Swift, Kotlin, and one file in TypeScript with the same names.',
    'Function answers at once, AsyncFunction gives a Promise.',
    'Config plugins change the native project, so that prebuild cannot lose it.',
    'Always think of builds in which the native half is missing.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'rx-nativeneeds', title: 'What does it need?', instructions: '<p>Sort by what is enough. Take the smallest step.</p>',
      buckets: ['Only JavaScript', 'A finished library and a new build', 'A module of your own'],
      items: [
        { text: 'A new discount rule', bucket: 'Only JavaScript', why: 'Fast Refresh, and later an update over the air.' },
        { text: 'Scanning a barcode', bucket: 'A finished library and a new build', why: 'expo-camera can do it.' },
        { text: 'The label printer with its LabelKit for Swift and Kotlin', bucket: 'A module of your own', why: 'Nobody has connected it yet.' },
        { text: 'A swipe on a row', bucket: 'Only JavaScript', why: 'Gesture Handler is already built in.' },
        { text: 'Signing in with the face', bucket: 'A finished library and a new build', why: 'expo-local-authentication, and a text for the permission.' },
        { text: 'A scale that speaks only the protocol of its maker', bucket: 'A module of your own', why: 'If it uses normal Bluetooth, look for a Bluetooth library first.' }
      ], hint: 'Is there native code in it that is not yet in your build? Has somebody else written it?' },
    { kind: 'native', id: 'rx-paperlow', title: 'Paper is running low',
      instructions: fm`
The module sends the event ‹onPaperLow› with ‹{ labelsLeft }›. Write the hook ‹usePaperLow()› in ‹printer.ts›:

- It returns the last number, or ‹null› as long as nothing came.
- It listens with ‹printer.addListener('onPaperLow', …)›, and stops with ‹.remove()› when the component goes away.
- The screen shows ‹Only 5 labels left›. With ‹Hide› the message component disappears. After that, nobody may listen any more.

The pretend module sends an event with each print.`,
      starter: fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { printer, usePaperLow } from './printer';

function PaperMessage() {
  const left = usePaperLow();
  return <Text style={{ fontSize: 20, color: '#3a2a1c' }}>{left === null ? 'Enough paper' : 'Only ' + left + ' labels left'}</Text>;
}

export default function App() {
  const [shown, setShown] = useState(true);
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      {shown && <PaperMessage />}
      <Pressable accessibilityRole="button" onPress={() => printer.print()}><Text style={{ fontSize: 18, padding: 14 }}>Print</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setShown(false)}><Text style={{ fontSize: 18, padding: 14 }}>Hide</Text></Pressable>
    </SafeAreaView>
  );
}

// === printer.ts ===
import { useEffect, useState } from 'react';
import { printer } from './pretend-module';

export { printer };

export function usePaperLow(): number | null {
  return null;
}

// === pretend-module.ts ===
// Stands for the native half
type Listener = (event: { labelsLeft: number }) => void;
const listeners = new Set<Listener>();
let left = 6;

export const printer = {
  print() {
    left--;
    listeners.forEach(tell => tell({ labelsLeft: left }));
  },
  addListener(name: 'onPaperLow', listener: Listener) {
    listeners.add(listener);
    return { remove: () => { listeners.delete(listener); } };
  },
  listenerCount: () => listeners.size,
};
`,
      solution: fl`
// === App.tsx ===
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { printer, usePaperLow } from './printer';

function PaperMessage() {
  const left = usePaperLow();
  return <Text style={{ fontSize: 20, color: '#3a2a1c' }}>{left === null ? 'Enough paper' : 'Only ' + left + ' labels left'}</Text>;
}

export default function App() {
  const [shown, setShown] = useState(true);
  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 20, backgroundColor: '#efe4d2' }}>
      {shown && <PaperMessage />}
      <Pressable accessibilityRole="button" onPress={() => printer.print()}><Text style={{ fontSize: 18, padding: 14 }}>Print</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setShown(false)}><Text style={{ fontSize: 18, padding: 14 }}>Hide</Text></Pressable>
    </SafeAreaView>
  );
}

// === printer.ts ===
import { useEffect, useState } from 'react';
import { printer } from './pretend-module';

export { printer };

export function usePaperLow(): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const sub = printer.addListener('onPaperLow', event => setLeft(event.labelsLeft));
    return () => sub.remove();
  }, []);
  return left;
}

// === pretend-module.ts ===
// Stands for the native half
type Listener = (event: { labelsLeft: number }) => void;
const listeners = new Set<Listener>();
let left = 6;

export const printer = {
  print() {
    left--;
    listeners.forEach(tell => tell({ labelsLeft: left }));
  },
  addListener(name: 'onPaperLow', listener: Listener) {
    listeners.add(listener);
    return { remove: () => { listeners.delete(listener); } };
  },
  listenerCount: () => listeners.size,
};
`,
      tests: `
const press = async n => { fireEvent.press(screen.getByRole('button', { name: n })); await wait(40); }, half = () => load('pretend-module.ts').printer;
test('at first there is enough paper', async () => { expect(screen.getByText('Enough paper')).toBeOnTheScreen(); expect(half().listenerCount()).toBe(1); });
test('each print tells the number', async () => { await press('Print'); expect(screen.getByText('Only 5 labels left')).toBeOnTheScreen(); await press('Print'); expect(screen.getByText('Only 4 labels left')).toBeOnTheScreen(); expect(half().listenerCount()).toBe(1); });
test('after Hide, nobody listens', async () => { await press('Hide'); expect(half().listenerCount()).toBe(0); await press('Print'); });
`,
      hint: 'useEffect with an empty list: addListener gives a subscription, and the cleanup calls remove().' },
    { kind: 'scenario', type: 'choice', id: 'rx-lostchange', title: 'The change is gone', instructions: '<p>You added a text for Bluetooth to <code>ios/LittleOven/Info.plist</code> by hand. After the update of Expo, you run <code>npx expo prebuild --clean</code>, and the text is gone. What is the lasting solution?</p>',
      options: [
        { text: 'Put the change into app.json or a config plugin', why: 'Then every new native project gets it by itself, on EAS too.' },
        { text: 'Never run prebuild again', why: 'Then each update of Expo is work by hand in two native projects.' },
        { text: 'Add the text again each time', why: 'One day it is forgotten, and Apple refuses the app.' },
        { text: 'Make the file read-only', why: 'prebuild --clean deletes the whole folder first.' }
      ], answer: 0, hint: 'The folder ios/ is a result, not the source.' }
  ],
  quiz: [
    { q: 'Which three parts does an Expo module have?', options: ['Swift, Kotlin and a TypeScript file', 'HTML, CSS and JavaScript', 'Only Swift'], answer: 0, explain: 'The TypeScript file makes both look the same to your app.' },
    { q: 'Printing takes two seconds. What do you use?', options: ['AsyncFunction', 'Function', 'Constant'], answer: 0, explain: 'With Function, your whole JavaScript would wait.' },
    { q: 'You see "Cannot find native module \'LabelPrinter\'". What does it mean?', options: ['The build on this phone does not contain the native half', 'There is no printer near you', 'A typing error in the text of the label'], answer: 0, explain: 'Build the app again, or use the optional variant.' },
    { q: 'What is a config plugin?', options: ['Code that changes the native project each time it is made', 'A setting of the editor', 'A module without Kotlin'], answer: 0, explain: 'So changes survive prebuild.' },
    { q: 'What is "brownfield"?', options: ['Adding React Native to an app that exists', 'A dark theme', 'Deleting native code'], answer: 0, explain: 'expo-brownfield packs your part as a normal library.' }
  ],
  project: { kind: 'decision', id: 'rx-module', title: 'Design a module',
    instructions: '<p>The bakery gets a scale with Bluetooth. The maker has a library, <code>ScaleKit</code>, in Swift and Kotlin: connect, read the weight now, tell about every change, set to zero. Design the module, before anybody writes native code.</p>',
    prompts: [
      { label: 'What do you look for first, and where, to be sure that you really need a module of your own?', rows: 3 },
      { label: 'Write the TypeScript side: a type with the functions and events of the module.', rows: 8 },
      { label: 'Which are Function, which AsyncFunction, which are events? Why?', rows: 4 },
      { label: 'Which texts or permissions do iOS and Android need? How do they get into the project?', rows: 3 },
      { label: 'What does the app do in Expo Go, in the simulator, and when the scale is switched off?', rows: 4 }
    ],
    hint: 'What is fast and what is slow? What do you ask for, and what tells you about itself?',
      checklist: ['The names are the same for both systems', 'Nothing slow is a Function', 'Listeners can be removed', 'No permission is asked for without a reason that people understand', 'The app starts without the module'],
    model: '<p><b>First:</b> reactnative.directory, the pages of the maker, and whether the scale speaks normal Bluetooth (then react-native-ble-plx is enough).</p><pre>type ScaleEvents = {\n  onWeight: (e: { grams: number; steady: boolean }) => void;\n  onDisconnect: () => void;\n};\ndeclare class ScaleModule extends NativeModule&lt;ScaleEvents&gt; {\n  isConnected(): boolean;\n  connect(): Promise&lt;{ name: string }&gt;;\n  setToZero(): Promise&lt;void&gt;;\n}</pre><p><b>Function:</b> only isConnected, because it looks at a value in memory. <b>AsyncFunction:</b> connect and setToZero, because Bluetooth takes time and can fail. <b>Event:</b> the weight, because it changes by itself. "steady" saves a second question.</p><p><b>Permissions:</b> NSBluetoothAlwaysUsageDescription on iOS, BLUETOOTH_CONNECT and BLUETOOTH_SCAN on Android, both through a config plugin of the module.</p><p><b>Without the scale:</b> requireOptionalNativeModule, and a field for typing in the weight by hand. This helps too when the battery of the scale is empty.</p>' }
});
