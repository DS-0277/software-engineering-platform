// Swift final exam: 60 questions, four from each of the Chapters 1 to 15.
// prints(...) questions carry their program in `run`; tests/verify-swift.js runs it and compares the output.
(function () {
  var all = [], ch = 0;
  function chapter(n) { ch = n; }
  function ask(q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: ch }); }
  function prints(code, options, answer, explain) {
    code = code.replace(/^\n/, '');
    var html = window.highlightCode ? window.highlightCode(code, 'swift') : code.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    all.push({ q: 'What does this print?<pre class="kl-code">' + html + '</pre>', options: options.map(function (o) { return o.replace(/\n/g, '<br>'); }), answer: answer, explain: explain, chapter: ch, run: code });
  }

  chapter(1);
  prints(sw`
let name = "Ada"
print("\(name) has \(name.count) letters")
print(7 / 2, 7 % 2, 7.0 / 2)`, ['name has 3 letters\n3 1 3.5', 'Ada has 3 letters\n3 1 3.5', 'Ada has 3 letters\n3.5 1 3.5', 'Ada has 3 letters\n3 1 3'], 1, 'With two whole numbers, <code>/</code> gives a whole number.');
  ask('What is the difference between <code>let</code> and <code>var</code>?', ['<code>let</code> is for numbers only', 'A <code>let</code> gets its value once, a <code>var</code> can be changed', '<code>let</code> is faster but unsafe', 'None'], 1, 'Begin with <code>let</code>. The compiler says when you need <code>var</code>.');
  ask('What happens when <code>Int8(127) + 1</code> is calculated in a running program?', ['The result is -128', 'The program stops, because the result does not fit', 'The result is 128', 'The result becomes a <code>Double</code>'], 1, 'If you want wrapping around, write <code>&amp;+</code>.');
  prints(sw`
let word = "Smørbrød"
print(word.count, word.uppercased().prefix(3))`, ['10 SMØ', '8 SMØ', '8 Smø', 'It does not compile'], 1, '<code>count</code> counts what a human sees as letters, not bytes.');

  chapter(2);
  prints(sw`
for i in stride(from: 10, to: 4, by: -3) { print(i, terminator: " ") }
print("end")`, ['10 7 end', '10 7 4 end', '10 7 4 1 end', 'end'], 0, '<code>to</code> leaves the end out. With <code>through</code>, 4 would be there too.');
  prints(sw`
func price(_ kr: Int, for seats: Int = 1) -> Int { kr * seats }
print(price(60), price(60, for: 3))`, ['60 60', '60 180', '0 180', 'It does not compile'], 1, 'The default value is used when the argument is missing.');
  ask('What does <code>guard</code> demand that <code>if</code> does not?', ['A number', 'Its <code>else</code> must leave the block, for example with <code>return</code>', 'A <code>break</code>', 'A variable'], 1, 'And the unwrapped names stay usable below it.');
  prints(sw`
func work() {
    defer { print("A") }
    defer { print("B") }
    print("C")
}
work()`, ['A\nB\nC', 'C\nA\nB', 'C\nB\nA', 'B\nA\nC'], 2, '<code>defer</code> blocks run at the end, the last one first.');

  chapter(3);
  prints(sw`
let texts = ["4", "x", "9"]
let sum = texts.compactMap { Int($0) }.reduce(0, +)
print(sum, Int("x") ?? -1)`, ['0 -1', '13 -1', '13 nil', 'The program stops'], 1, '<code>compactMap</code> throws away what is <code>nil</code>.');
  ask('What does <code>boat?.captain?.name</code> give when <code>boat</code> is <code>nil</code>?', ['An error', '<code>nil</code>', 'An empty text', 'The program stops'], 1, 'Everything behind the first <code>nil</code> is skipped.');
  ask('When is <code>!</code> for unwrapping all right?', ['When the compiler complains', 'When a <code>nil</code> could only be a mistake in the program itself', 'For everything from the network', 'Always'], 1, 'In all other cases, use <code>if let</code>, <code>guard let</code> or <code>??</code>.');
  prints(sw`
let things: [Any] = [1, "two", 3.0]
print(things.compactMap { $0 as? Int }.count, things[1] is String)`, ['2 true', '1 true', '3 true', '1 false'], 1, '<code>as?</code> gives <code>nil</code> if the type does not fit. 3.0 is a <code>Double</code>.');

  chapter(4);
  prints(sw`
struct Chart { var depth = 3 }
var a = Chart()
var b = a
b.depth = 9
print(a.depth, b.depth)`, ['9 9', '3 9', '3 3', 'It does not compile'], 1, 'Structs are copied.');
  ask('Why does a method of a struct need the word <code>mutating</code>?', ['To be fast', 'Because it changes the value itself', 'Because it is private', 'Because it returns something'], 1, 'It cannot be called on a <code>let</code>.');
  prints(sw`
class Boat { var name = "Heron" }
let a = Boat()
let b = a
b.name = "Tern"
print(a.name, a === b)`, ['Heron false', 'Heron true', 'Tern true', 'It does not compile'], 2, 'Both names point to the same object. <code>let</code> protects the name, not the inside.');
  ask('When does <code>didSet</code> run?', ['When a value is read', 'After a new value was stored, but not in the type\'s own initializer', 'Before every change', 'Only in classes'], 1, '<code>oldValue</code> contains what was there before.');

  chapter(5);
  prints(sw`
enum Signal: Int, CaseIterable { case red = 1, green, blue }
print(Signal.allCases.count, Signal.blue.rawValue, Signal(rawValue: 7) == nil)`, ['3 2 true', '3 3 true', '3 7 false', '2 3 true'], 1, 'Whole numbers go on counting by themselves.');
  ask('What are associated values?', ['Values that all cases share', 'Data that a single case carries along', 'Raw values', 'Constants of the type'], 1, 'For example <code>case ready(shelf: Int)</code>.');
  ask('You add a case to an enum. Why does a <code>switch</code> without <code>default</code> help you?', ['It is faster', 'The compiler shows every place where the new case is missing', 'It adds the case itself', 'It does not help'], 1, '<code>default</code> would silently swallow the new case.');
  ask('What does <code>indirect</code> make possible?', ['Private cases', 'A case that contains a value of the same enum', 'Cases without names', 'Enums with methods'], 1, 'For trees and expressions.');

  chapter(6);
  prints(sw`
var price = 60
let later = { price }
let now = { [price] in price }
price = 80
print(later(), now())`, ['60 60', '80 60', '80 80', '60 80'], 1, 'A closure captures the variable, a capture list the value of that moment.');
  ask('What does <code>@escaping</code> say?', ['The closure may throw', 'The closure may be kept and called after the function has returned', 'The closure is deleted', 'The closure runs in the background'], 1, 'That is when you should think of <code>[weak self]</code>.');
  prints(sw`
print([1, 2, 3, 4].filter { $0 % 2 == 0 }.map { $0 * 10 }.reduce(1) { $0 + $1 })`, ['60', '61', '101', '100'], 1, '20 + 40, and it starts with 1.');
  ask('What is <code>\\.name</code> in <code>boats.map(\\.name)</code>?', ['A text', 'A key path: the way to a property, as a value', 'A comment', 'An escape character'], 1, 'Here it stands for <code>{ $0.name }</code>.');

  chapter(7);
  prints(sw`
var stock = ["rope": 3]
stock["lamp", default: 0] += 2
stock["rope"] = nil
print(stock)`, ['["rope": 3, "lamp": 2]', '["lamp": 2]', '["rope": nil, "lamp": 2]', 'It does not compile'], 1, 'Assigning <code>nil</code> removes the entry.');
  ask('When is a large array really copied?', ['At every <code>let b = a</code>', 'When one of several owners changes it', 'Never', 'When it is printed'], 1, 'This is called copy-on-write.');
  prints(sw`
let list = [10, 20, 30, 40]
let part = list[1...2]
print(part.first!, part.startIndex)`, ['10 0', '20 0', '20 1', '30 1'], 2, 'A slice keeps the indices of the array it comes from.');
  ask('What must an element be able to do to go into a <code>Set</code>?', ['<code>Comparable</code>', '<code>Hashable</code>', '<code>Codable</code>', 'Nothing'], 1, 'The hash value says where to look for it.');

  chapter(8);
  prints(sw`
protocol Bird { func name() -> String }
extension Bird {
    func name() -> String { "bird" }
    func song() -> String { "..." }
}
struct Gull: Bird {
    func name() -> String { "gull" }
    func song() -> String { "kree" }
}
let b: any Bird = Gull()
print(b.name(), b.song())`, ['gull kree', 'gull ...', 'bird ...', 'bird kree'], 1, 'Only what stands in the protocol itself is looked up at run time.');
  ask('What is the difference between <code>some P</code> and <code>any P</code>?', ['None', '<code>some</code>: one certain type that is not named. <code>any</code>: a box for changing types', '<code>some</code> is optional', '<code>any</code> is faster'], 1, 'Prefer <code>some</code>, and take <code>any</code> for mixed lists.');
  ask('What does an extension **not** allow?', ['New methods', 'New protocols', 'New stored properties', 'New computed properties'], 2, 'The size of the type is already fixed.');
  ask('What does an <code>associatedtype</code> do?', ['It names the parent class', 'It leaves a type open, which each conforming type fills in', 'It converts types', 'It stores a type at run time'], 1, '<code>Collection</code> does this with <code>Element</code>.');

  chapter(9);
  prints(sw`
func largest<T: Comparable>(_ a: T, _ b: T) -> T { a > b ? a : b }
print(largest(3, 8), largest("tea", "rope"))`, ['8 rope', '8 tea', '3 tea', 'It does not compile'], 1, 'Texts are compared by the alphabet, and t comes after r.');
  ask('What does <code>where Element: Equatable</code> mean in an extension?', ['The elements become equal', 'The extension only exists if the elements can be compared with <code>==</code>', 'Equal elements are removed', 'It is a comment'], 1, 'That is called conditional.');
  ask('What is <code>some Collection&lt;Int&gt;</code>?', ['An array of collections', 'Any one collection type whose elements are <code>Int</code>', 'A collection with one element', 'A mistake'], 1, '<code>Element</code> is the primary associated type.');
  ask('How does the compiler make generic code fast?', ['It does not', 'It makes a special version for the types that are used', 'It leaves out checks', 'It uses threads'], 1, 'Specialising works best inside a module.');

  chapter(10);
  prints(sw`
enum Trouble: Error { case storm, fog }
func sail(_ wind: Int) throws(Trouble) -> String {
    if wind > 20 { throw .storm }
    return "sailing"
}
do {
    print(try sail(5))
    print(try sail(30))
    print("home")
} catch { print(error) }`, ['sailing\nstorm\nhome', 'sailing\nstorm', 'storm', 'sailing\nhome'], 1, 'After the error, the rest of the <code>do</code> block is skipped.');
  ask('What does <code>try?</code> do?', ['It tries again', 'It makes an optional: the value, or <code>nil</code> in case of an error', 'It ignores the function', 'It stops the program'], 1, 'The reason for the error is lost.');
  ask('A file from a user cannot be read. What fits?', ['<code>fatalError</code>', 'A thrown error', '<code>assert</code>', '<code>!</code>'], 1, 'It can happen in a correct program, so the caller must be able to react.');
  ask('What is special about <code>throws(TicketError)</code>?', ['It throws only once', 'The type of the error is fixed, so <code>catch</code> can be exhaustive', 'It cannot be caught', 'It is slower'], 1, 'It is called typed throws.');

  chapter(11);
  ask('What does ARC do?', ['It cleans up once per second', 'It counts the strong references to each object, and frees it at 0', 'It checks indices', 'It copies structs'], 1, 'There is no separate collector that runs from time to time.');
  prints(sw`
class Boat { deinit { print("gone") } }
var a: Boat? = Boat()
var b = a
a = nil
print("still here")
b = nil`, ['gone\nstill here', 'still here\ngone', 'still here', 'gone'], 1, 'It is freed when the last strong reference is gone.');
  ask('<code>parent</code> owns <code>child</code>, and <code>child</code> knows its <code>parent</code>. What must the way back be?', ['Strong', '<code>weak</code> (or <code>unowned</code>)', '<code>private</code>', '<code>lazy</code>'], 1, 'Otherwise both hold each other forever.');
  ask('What does <code>[weak self]</code> in a stored closure prevent?', ['Errors', 'That object and closure hold each other', 'That it runs twice', 'Copies of structs'], 1, 'Inside, <code>self</code> is then optional.');

  chapter(12);
  prints(sw`
actor Counter {
    private(set) var n = 0
    func add() { n += 1 }
}
let c = Counter()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 { group.addTask { await c.add() } }
}
print(await c.n)`, ['A number below 100', '100', '0', 'Something else each time'], 1, 'The actor lets them in one after another.');
  ask('<code>async let a = f(); async let b = g()</code>: what is special?', ['They run one after another', 'Both run at the same time, and <code>await</code> collects the results', 'They are never waited for', 'They run on two actors'], 1, 'Structured: they never outlive their function.');
  ask('How does a task learn that it was cancelled?', ['It is stopped by force', 'It has to check, for example with <code>Task.checkCancellation()</code>', 'It gets <code>nil</code>', 'Not at all'], 1, '<code>Task.sleep</code> checks by itself and throws.');
  ask('What does <code>Sendable</code> promise?', ['That it can be sent by mail', 'That a value may safely go from one task or actor to another', 'That it is fast', 'That it is <code>Codable</code>'], 1, 'Structs of sendable parts are it by themselves.');

  chapter(13);
  ask('What can you do with a <code>~Copyable</code> value?', ['Copy it twice', 'Move it, or lend it out', 'Nothing', 'Put it into an <code>Array</code>'], 1, 'There is always exactly one owner.');
  ask('A function takes its parameter as <code>consuming</code>. What does that mean?', ['It only reads it', 'It becomes the owner; the caller may not use the value any more', 'It changes it and gives it back', 'It copies it'], 1, '<code>borrowing</code> only looks, <code>inout</code> changes.');
  ask('What is a <code>Span</code>?', ['A distance in time', 'A safe, checked window onto elements that lie in a row', 'A copy of an array', 'A range of numbers'], 1, 'It cannot outlive the thing it looks at.');
  ask('Your program is slow. What do you do first?', ['Use unsafe pointers', 'Measure in a release build', 'Change all classes to structs', 'Write it in C'], 1, 'The slow place is seldom where you expect it.');

  chapter(14);
  prints(sw`
@propertyWrapper struct Limited {
    private var value = 0
    var wrappedValue: Int { get { value } set { value = min(newValue, 10) } }
    init(wrappedValue: Int) { self.wrappedValue = wrappedValue }
}
struct Boat { @Limited var speed = 5 }
var b = Boat()
b.speed = 99
print(b.speed)`, ['99', '5', '10', 'It does not compile'], 2, 'Every write goes through <code>wrappedValue</code>.');
  ask('What makes it possible to write views below each other in SwiftUI, without commas?', ['A macro', 'A result builder', 'An operator', 'A subscript'], 1, 'It is called <code>ViewBuilder</code>.');
  ask('What can a macro **not** do?', ['Add code', 'Change or delete the code you wrote', 'See names in the source', 'Add a protocol'], 1, '*Expand Macro* in Xcode shows what it added.');
  ask('What does <code>if #available(iOS 26, *)</code> decide?', ['What is compiled', 'While running: whether the system is new enough', 'Which phone is sold', 'Which Xcode is needed'], 1, '<code>#if</code>, on the other hand, decides while compiling.');

  chapter(15);
  ask('You write no access level in front of a function. Who can see it?', ['Only this file', 'The whole module', 'Everybody', 'Only the type'], 1, 'That is <code>internal</code>.');
  prints(sw`
import Foundation
struct Boat: Decodable { let name: String; let seats: Int? }
let data = Data(#"{"name": "Tern", "colour": "red"}"#.utf8)
let boat = try JSONDecoder().decode(Boat.self, from: data)
print(boat.name, boat.seats ?? 0)`, ['An error: colour is unknown', 'Tern 0', 'An error: seats is missing', 'Tern red'], 1, 'Unknown keys are ignored, and an optional may be missing.');
  ask('In Swift Testing, what happens after <code>try #require(value)</code> fails?', ['The test goes on', 'The test ends there', 'All tests end', 'The test runs again'], 1, '<code>#expect</code> would go on.');
  ask('In <code>Package.swift</code>: which versions does <code>from: "2.3.0"</code> allow?', ['Only 2.3.0', 'From 2.3.0 up to below 3.0.0', 'All', 'Below 2.3.0'], 1, 'A new first number may break things.');

  // The right answer was often written second. Before the app starts, the options of every question
  // are rotated, always in the same way, so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Swift Final Exam', summary: all.length + ' questions about the whole course, four from each of Chapters 1 to 15. Pass with 70% or more.', questions: all };
})();
