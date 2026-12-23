window.LESSONS.push({
  id: 'sw-motion',
  title: 'Animation, drawing and charts',
  summary: 'Movement that explains: how SwiftUI animates a change of state, springs and curves, transitions for views that come and go, a picture that grows into its page, animations in several steps, your own shapes and Canvas, and charts from your data.',
  sections: [
    { heading: 'The problem', html: fm`
You tap "Add". Somewhere a number changes from 2 to 3. Did it work? Was that my tap? Without movement, the eye misses the change.

With too much movement, it is worse. Everything flies and bounces, and people wait for the show to end. Good animation answers one question: **what has just happened, and where did it go?**` },
    { heading: 'How it works', html: fm`
You do not animate views. You change **state**, and tell SwiftUI to take the change slowly:

~~~
Button("Add") {
    withAnimation(.snappy) { count += 1 }      // everything that follows from this change
}

Image(systemName: "basket")
    .scaleEffect(isFull ? 1.3 : 1)
    .animation(.bouncy, value: isFull)         // only this view, only when isFull changes
~~~

**Which curve?** ‹.smooth› has no bounce, ‹.snappy› a tiny one, ‹.bouncy› a clear one. All three are springs. ‹.linear(duration: 1)› moves at a steady speed, good for a turning wheel. The default is a good choice for almost everything.

**Views that come and go** need a transition:

~~~
if showNote {
    NoteCard().transition(.move(edge: .bottom).combined(with: .opacity))
}
~~~

**Numbers that roll**: ‹Text(total, format: .number).contentTransition(.numericText())›.

**A picture that becomes a page.** Mark the start and name the target:

~~~
@Namespace private var hero

BreadTile(bread).matchedTransitionSource(id: bread.id, in: hero)
// and on the detail screen
.navigationTransition(.zoom(sourceID: bread.id, in: hero))
~~~

**Several steps**: ‹phaseAnimator› walks through a list of states, for example small, large, normal. ‹keyframeAnimator› moves several values on their own timelines, like in a cartoon film.` },
    { heading: 'Under the hood', html: fm`
**What does SwiftUI really do?** It calculates the screen for the old and the new state. For each number that differs (position, size, opacity, colour), it fills in the steps between, up to 120 times per second. Your ‹body› usually runs only once, for the target.

**That explains the riddles.**

- *It jumps instead of moving.* There is nothing between the two states: a different text, another symbol, or two branches of an ‹if› ([[#sw-inside|two identities]]).
- *It fades instead of moving.* SwiftUI sees one view that leaves and another one that arrives.
- *Too much moves.* ‹withAnimation› covers everything that depends on the changed state.

**Why springs?** If you change your mind in the middle of the movement, a spring takes over the current speed and turns around softly. A curve with a fixed duration would make a kink.

**Drawing.** A ‹Shape› describes a path for a given rectangle. It is a view like any other: you can fill, animate and tap it.

~~~
struct Slice: Shape {
    func path(in rect: CGRect) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: rect.midX, y: rect.minY))
        p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY))
        p.addLine(to: CGPoint(x: rect.minX, y: rect.maxY))
        p.closeSubpath()
        return p
    }
}
~~~

For 500 snowflakes, 500 views are too many. ‹Canvas› is one view in which you paint them all. With ‹TimelineView(.animation)› around it, it repaints for each picture.` },
    { heading: 'Worked example', html: fm`
**Charts** are descriptions too. You say what each mark means. Axes, colours and labels for VoiceOver come by themselves:

~~~
import Charts

struct SalesChart: View {
    let days: [DaySales]             // day: Date, count: Int, kind: String
    @State private var chosen: Date?

    var body: some View {
        Chart(days) { d in
            BarMark(
                x: .value("Day", d.day, unit: .day),
                y: .value("Sold", d.count)
            )
            .foregroundStyle(by: .value("Kind", d.kind))      // colours and legend
        }
        .chartXSelection(value: $chosen)                      // touch a day
        .frame(height: 220)
    }
}
~~~

‹BarMark›, ‹LineMark›, ‹PointMark›, ‹AreaMark›, ‹SectorMark› (for a pie) and ‹RuleMark› (a line for the goal) can be combined in one chart.

**A heart that is happy.** Three steps after each tap:

~~~
Image(systemName: "heart.fill")
    .phaseAnimator([1.0, 1.4, 1.0], trigger: likes) { view, size in
        view.scaleEffect(size)
    } animation: { _ in .bouncy(duration: 0.25) }
    .sensoryFeedback(.impact, trigger: likes)
~~~

For symbols there is a shorter way: ‹.symbolEffect(.bounce, value: likes)›.` },
    { heading: 'In real tools', html: fm`
- **Slow Animations**, in the debug options of the simulated phone, shows each movement ten times slower.
- **The canvas** plays animations. A ‹#Preview› with a button is the best place to try them.
- **Instruments** counts dropped frames. See [[#sw-performance|lesson 22.23]].
- **Lottie and Rive** are packages that play animations made by designers in other tools.
- **For games and 3D**: SpriteKit for flat games, RealityKit for 3D. SceneKit is out of date and should not be used for new work.` },
    { heading: 'Common mistakes', html: fm`
- **‹.animation(.default)› without ‹value›.** It is out of date and animates things you did not expect.
- **A transition without an animated change.** The view just appears.
- **Long shows.** Over 0.4 seconds, people start waiting.
- **Movement with no meaning**: things that pulse forever.
- **Forgetting people who get dizzy.** Read ‹accessibilityReduceMotion›, and fade instead of flying.
- **A pie with nine slices.** Bars are easier to compare.` },
    { heading: 'Best practices', html: fm`
- Say in one sentence what the movement explains. If you cannot, leave it out.
- Start with ‹withAnimation› and the default. Tune later.
- Let things come from the place where they were touched.
- Give each chart a title that says the result: "Saturday is our best day".` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: build the lab above for real. A button that puts a bread into a basket, with ‹.snappy›, ‹.bouncy› and ‹.linear(duration: 0.8)›. Tap five times quickly and feel the difference.` }
  ],
  recap: [
    'Change state with withAnimation; SwiftUI fills in the steps between.',
    'Numbers can move. A new identity can only fade.',
    'Views that come and go need a transition.',
    'Springs react softly when you change direction.',
    'Use Canvas for hundreds of things, Swift Charts for data, and respect Reduce Motion.'
  ],
  exercises: [
    { id: 'swm2-between', title: 'Fill in the steps between',
      instructions: '<p>Write <code>frames(from, to, count, curve)</code>. <code>from</code> and <code>to</code> are objects with the same keys. Return <code>count</code> pictures after the start. Picture <code>i</code> (from 1) is at time <code>t = i / count</code>, and <code>curve(t)</code> says how far the movement is.</p><ul><li>Numbers move: <code>from + (to - from) * progress</code>, rounded to 2 decimals.</li><li>Everything else (texts, symbols) cannot be halved. It jumps to the new value in the first picture.</li></ul><p>Also write <code>easeOut(t)</code>: <code>1 - (1 - t) ** 2</code>.</p>',
      starter: `function easeOut(t) {
  return t;
}
function frames(from, to, count, curve) {
  return Array.from({ length: count }, () => to);
}`,
      solution: `function easeOut(t) {
  return 1 - (1 - t) ** 2;
}
function frames(from, to, count, curve) {
  return Array.from({ length: count }, (_, i) => {
    const p = curve((i + 1) / count), picture = {};
    for (const k of Object.keys(to)) {
      picture[k] = typeof to[k] === 'number' ? Math.round((from[k] + (to[k] - from[k]) * p) * 100) / 100 : to[k];
    }
    return picture;
  });
}`,
      tests: `
        const linear = t => t;
        test('steady', () => assertEqual(frames({ x: 0 }, { x: 100 }, 4, linear), [{ x: 25 }, { x: 50 }, { x: 75 }, { x: 100 }]));
        test('fast start, soft end', () => assertEqual(frames({ x: 0 }, { x: 100 }, 4, easeOut).map(f => f.x), [43.75, 75, 93.75, 100]));
        test('two values together', () => assertEqual(frames({ x: 0, opacity: 1 }, { x: 10, opacity: 0 }, 2, linear)[0], { x: 5, opacity: 0.5 }));
        test('a symbol jumps', () => assertEqual(frames({ s: 'heart', size: 1 }, { s: 'heart.fill', size: 2 }, 2, linear), [{ s: 'heart.fill', size: 1.5 }, { s: 'heart.fill', size: 2 }]));
      `,
      hint: 'For each picture: calculate the progress once, then go through all keys.' },
    { kind: 'scenario', type: 'choice', id: 'swm2-fade', title: 'It fades, but should move',
      instructions: '<p>A card should slide from left to right when <code>isRight</code> changes. Instead, it fades out on the left and in on the right: <code>if isRight { HStack { Spacer(); Card() } } else { HStack { Card(); Spacer() } }</code>. Why?</p>',
      options: [
        { text: 'Two branches are two views. Use one: Card().frame(maxWidth: .infinity, alignment: isRight ? .trailing : .leading)', why: 'The same view gets a new position, and that is a number that can move.' },
        { text: 'The animation is too short', why: 'A longer one would only fade more slowly.' },
        { text: 'Spacers cannot be animated', why: 'The problem is that there are two different cards.' },
        { text: '.transition(.slide) is missing', why: 'Then two cards would slide, one out and one in.' }
      ],
      answer: 0,
      hint: 'For SwiftUI: is it the same card?' },
    { kind: 'scenario', type: 'sort', id: 'swm2-tool', title: 'Which tool?',
      instructions: '<p>Choose the simplest tool that does the job.</p>',
      buckets: ['withAnimation', '.transition', '.phaseAnimator', 'Canvas', 'Chart'],
      items: [
        { text: 'The basket bar grows when something is added', bucket: 'withAnimation', why: 'One value changes.' },
        { text: 'A message slides in from the top and leaves again', bucket: '.transition', why: 'A view comes and goes.' },
        { text: 'A bell that swings left, right and back to the middle', bucket: '.phaseAnimator', why: 'Several steps after one trigger.' },
        { text: '800 grains of flour that fall', bucket: 'Canvas', why: 'Too many for single views.' },
        { text: 'Breads sold per weekday', bucket: 'Chart', why: 'Data becomes bars.' }
      ],
      hint: 'Is it a value, a view that comes and goes, several steps, hundreds of things, or data?' }
  ],
  quiz: [
    { q: 'What do you animate in SwiftUI?', options: ['A change of state', 'A view object', 'A video'], answer: 0, explain: 'The views follow the state.' },
    { q: 'What does value: do in .animation(.bouncy, value: isFull)?', options: ['It animates only when isFull changes', 'It sets the speed', 'It repeats the animation'], answer: 0, explain: 'Without it, unexpected things may move.' },
    { q: 'Why are springs a good default?', options: ['They take over the current speed if you change direction', 'They are always the fastest', 'They need no state'], answer: 0, explain: 'No kink when somebody taps twice.' },
    { q: 'A view inside an if should slide in. What does it need?', options: ['A .transition and an animated change', 'A Canvas', 'Only .padding'], answer: 0, explain: 'The transition says how, withAnimation says that.' },
    { q: 'What does accessibilityReduceMotion tell you?', options: ['The person wants less movement', 'The battery is low', 'The phone is old'], answer: 0, explain: 'Fade instead of flying.' }
  ],
  project: { id: 'swm2-project', title: 'From the menu into the basket', kind: 'decision',
    instructions: '<p>Plan the movement for "Add to basket": from the tap on a bread to the new total in the bar at the bottom. Say what moves, how long, and what people with Reduce Motion see. Then describe one chart for the owner.</p>',
    prompts: [{ label: 'The movement, step by step', rows: 4 }, { label: 'With Reduce Motion', rows: 2 }, { label: 'The chart: marks, axes, title', rows: 3 }],
    checklist: ['It starts where the finger was.', 'It takes less than half a second.', 'A second tap in between does no harm.', 'The number changes visibly.', 'With Reduce Motion nothing flies.', 'The title of the chart says the result.'],
    model: '<p>The button gets smaller for a moment while it is pressed. A small copy of the picture moves to the basket bar in 0.35 s with .snappy. The basket symbol bounces once, the total rolls with numericText, and the phone gives a light tap. A second tap starts another copy; springs do not mind. Reduce Motion: no copy, only the total fades to the new number, with the same tap in the hand. Chart: BarMark, weekday on x, breads sold on y, a RuleMark for the average, title "Saturday sells twice as much as Monday".</p>',
    hint: 'What should the eye follow? Only that moves.' }
});
