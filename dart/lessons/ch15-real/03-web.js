window.LESSONS.push({
  id: 'web-dart',
  title: 'Dart in the Browser',
  summary: 'How Dart becomes a web page, and how it talks to JavaScript.',
  sections: [
    {
      heading: 'Two ways into the browser',
      html: `
        <p>A browser understands JavaScript and WebAssembly. Dart can be translated into both.</p>
        <p>JavaScript runs everywhere. WebAssembly often calculates faster, and numbers behave as they do outside of the browser. By the way: in this course, your programs are translated to JavaScript by the real Dart compiler, right here in the page.</p>`,
      examples: [
        { noRun: true, lang: 'bash', code: dt`
dart create -t web my_page          # a small web project
dart install webdev                 # once
webdev serve                        # try it out, with quick reload
dart compile js web/main.dart -O2 -o web/main.js
dart compile wasm web/main.dart` }
      ]
    },
    {
      heading: 'The page',
      html: `
        <p>With the package <code>web</code>, you reach the page: elements, clicks, the address. The names are those of the browser, so the documentation for JavaScript helps you too.</p>
        <p>A click is a stream of events, so everything from chapter 11 works here.</p>
        <p>In old tutorials you will find <code>dart:html</code> and <code>package:js</code>. They are outdated and do not work with WebAssembly.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'package:web/web.dart' as web;

void main() {
  final list = web.document.querySelector('#trains')!;
  for (final city in ['Oslo', 'Bergen']) {
    final item = web.document.createElement('li')..textContent = city;
    list.append(item);
  }
  final button = web.document.querySelector('#more') as web.HTMLButtonElement;
  button.onClick.listen((_) => list.append(
      web.document.createElement('li')..textContent = 'Malmö'));
}` }
      ]
    },
    {
      heading: 'Talking to JavaScript',
      html: `
        <p><code>dart:js_interop</code> connects both worlds. <code>external</code> says: this exists, but on the other side. This program really calls the JavaScript of your browser.</p>`,
      examples: [
        { code: dt`
import 'dart:js_interop';

@JS('Math.max')
external int jsMax(int a, int b);

@JS()
external String encodeURIComponent(String text);

void main() {
  print(jsMax(3, 9));
  print(encodeURIComponent('Malmö & Oslo'));
}` }
      ]
    },
    {
      heading: 'Types from the other side',
      html: `
        <p>JavaScript objects get a Dart face through an <b>extension type</b> (lesson 5.6). It costs nothing at run time. Then your editor knows the methods, and the compiler checks the calls.</p>
        <p>But be careful: Dart believes you. If you declare a method that does not exist, you will only notice when it is called.</p>`,
      examples: [
        { code: dt`
import 'dart:js_interop';

@JS('Date')
extension type JsDate._(JSObject _) implements JSObject {
  external JsDate(int year, int month, int day);
  external int getMonth();
  external String toISOString();
}

void main() {
  final d = JsDate(2026, 0, 31);
  print('JavaScript counts months from 0: \${d.getMonth()}');
}` }
      ]
    },
    {
      heading: 'Values cross the border',
      html: `
        <p>Numbers, texts and <code>bool</code> go across by themselves. For everything else, you convert: <code>.toJS</code> goes there, <code>.toDart</code> comes back.</p>
        <p>A <code>JSPromise</code> becomes a Future with <code>.toDart</code>, so you can simply <code>await</code> it.</p>`,
      examples: [
        { code: dt`
import 'dart:js_interop';

@JS('JSON.stringify')
external String stringify(JSAny? value);

void main() {
  final list = [3, 1, 2].map((n) => n.toJS).toList().toJS;
  print(stringify(list));
  print(list.toDart.length);

  final JSFunction twice = ((int n) => n * 2).toJS;
  print(twice.isA<JSFunction>());
}` }
      ]
    },
    {
      heading: 'What is different on the web',
      html: `
        <ul><li>With JavaScript, <code>int</code> and <code>double</code> are the same kind of number: <code>1.0</code> prints as <code>1</code>, and whole numbers are exact only up to 2⁵³.</li><li><code>dart:io</code> and isolates do not exist. For the network, take the package <code>http</code>.</li><li>Code for both worlds: <code>import 'store_io.dart' if (dart.library.js_interop) 'store_web.dart';</code> chooses the right file when compiling.</li></ul>`,
      tip: 'Want to build whole apps with buttons, lists and pages? That is the job of Flutter. It has <a href="../frameworks-libraries-tools/index.html#/lesson/flutterdart">its own lesson</a> in the course on frameworks.'
    }
  ],
  exercises: [
    {
      id: 'wd-call',
      title: 'Call JavaScript',
      instructions: `<p>Declare <code>parseFloat</code> from JavaScript as <code>double jsParse(String text)</code>. Unlike <code>double.parse</code>, it reads a number at the beginning and ignores the rest. Then write <code>double price(String label)</code>: it returns the number at the start, or 0 if there is none (JavaScript gives you <code>NaN</code> then).</p>`,
      starter: dt`
import 'dart:js_interop';

double price(String label) => 0;

void main() {
  print(price('49.50 EUR'));
}`,
      hint: '@JS(\'parseFloat\') external double jsParse(String text);   and then:   final n = jsParse(label); return n.isNaN ? 0 : n;',
      solution: dt`
import 'dart:js_interop';

@JS('parseFloat')
external double jsParse(String text);

double price(String label) {
  final n = jsParse(label);
  return n.isNaN ? 0 : n;
}

void main() {
  print(price('49.50 EUR'));
}`,
      tests: dt`
test('reads the beginning', () { expect(price('49.50 EUR'), 49.5); expect(price('7 seats'), 7); expect(price('free'), 0); });
test('through JavaScript', () { uses(r"@JS\(", 'Declare it with @JS.'); uses(r'external', 'The function is external.'); });`
    },
    {
      id: 'wd-html',
      title: 'Build safe HTML',
      instructions: `<p>Whoever puts text from users straight into a page opens the door to foreign scripts. Write <code>escape(String)</code>, which replaces <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> and <code>"</code> with <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> and <code>&quot;</code>. Then <code>list(List&lt;String&gt; items)</code> returns <code>&lt;ul&gt;&lt;li&gt;…&lt;/li&gt;&lt;/ul&gt;</code> with safe texts.</p>`,
      starter: dt`
String escape(String text) => text;

String list(List<String> items) => '';

void main() {
  print(list(['Oslo', '<b>Voss</b>']));
}`,
      hint: 'Replace & first, otherwise you replace your own &amp;amp; again. items.map((i) => \'<li>${escape(i)}</li>\').join()',
      solution: dt`
String escape(String text) => text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

String list(List<String> items) =>
    '<ul>\${items.map((i) => '<li>\${escape(i)}</li>').join()}</ul>';

void main() {
  print(list(['Oslo', '<b>Voss</b>']));
}`,
      tests: dt`
test('escape', () { expect(escape('a < b & "c" > d'), 'a &lt; b &amp; &quot;c&quot; &gt; d'); expect(escape('&lt;'), '&amp;lt;'); });
test('list', () { expect(list(['Oslo', '<b>']), '<ul><li>Oslo</li><li>&lt;b&gt;</li></ul>'); expect(list([]), '<ul></ul>'); });`
    }
  ],
  quiz: [
    { q: 'What does <code>external</code> mean?', options: ['The function is public', 'The function exists on the other side, for example in JavaScript', 'The function is slow', 'The function comes from pub.dev'], answer: 1, explain: 'Dart knows only its type, not its body.' },
    { q: 'Which package do you use for elements of a page today?', options: ['<code>dart:html</code>', '<code>package:web</code>', '<code>package:js</code>', '<code>dart:ui</code>'], answer: 1, explain: '<code>dart:html</code> is outdated and does not work with WebAssembly.' },
    { q: 'How does a Dart list get to JavaScript?', options: ['By itself', 'With a conversion such as <code>.toJS</code>', 'As JSON only', 'Not at all'], answer: 1, explain: '<code>.toJS</code> there, <code>.toDart</code> back.' },
    { q: 'What is different when Dart runs as JavaScript?', options: ['There are no classes', '<code>int</code> and <code>double</code> are the same kind of number, and <code>dart:io</code> is missing', '<code>async</code> does not work', 'Strings are different'], answer: 1, explain: 'With WebAssembly, numbers are as usual again.' }
  ]
});
