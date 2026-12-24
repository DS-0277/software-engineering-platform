window.LESSONS.push({
  id: 'an-motion',
  title: 'Animation, drawing and charts',
  summary: 'Movement that explains instead of showing off: animate a value, let things appear and leave, let a photo fly from the list to the page. Draw your own shapes with Canvas, make a small chart, and respect people who have switched animations off.',
  sections: [
    { heading: 'The problem', html: fm`
You tap "Add", and the number at the basket jumps from 2 to 3. Did it work? You look twice. If the number rises softly and the basket nods for a moment, you know without thinking.

Good movement answers a question: where did this come from, where did it go, what has changed? Movement without a question costs battery and patience.` },
    { heading: 'How it works', html: fm`
In Compose you do not say "move this". You change the state, and an animation fills in the pictures between old and new. There are five tools, from small to large:

- **One value:** ‹animateDpAsState›, ‹animateColorAsState›, ‹animateFloatAsState›. You give the goal, and get the value for this moment.
- **Several values together:** ‹updateTransition›. Colour, size and corner follow one state.
- **Appearing and leaving:** ‹AnimatedVisibility(visible = …) { … }› with ‹fadeIn() + slideInVertically()›.
- **Changing the content:** ‹AnimatedContent(targetState = …)›. The old number leaves upwards, the new one comes from below.
- **A size that changes with its content:** ‹Modifier.animateContentSize()›. One line for a card that unfolds.

~~~
val width by animateDpAsState(if (open) 300.dp else 120.dp, label = "card width")
Card(Modifier.width(width)) { … }
~~~

**Spring or duration?** The standard is a **spring**. It has no fixed duration, but a stiffness and a bounce, and if you change your mind in the middle, it bends smoothly to the new goal. ‹tween(300)› has a fixed duration in milliseconds. In the lab you can compare both, and see each picture in between.

**In a list,** ‹Modifier.animateItem()› lets rows slide when one is removed. That needs a ‹key›, [[#an-lists|lesson 23.9]].` },
    { heading: 'Under the hood', html: fm`
**An animation is a state that changes 60 to 120 times per second.** If a composable reads it, it runs again each time. Better read it late, in the drawing phase ([[#an-inside|lesson 23.13]]):

~~~
val fade by animateFloatAsState(if (sold) 0.4f else 1f, label = "fade")
Image(photo, null, Modifier.graphicsLayer { alpha = fade })      // lambda: only drawing
~~~

‹graphicsLayer { }› can move, turn, scale and fade. The phone's graphics chip does it, and nothing has to be measured again.

**Shared elements:** the small photo in the list grows into the large photo of the page. Compose measures both, and draws one that travels from here to there. Both get the same key:

~~~
SharedTransitionLayout {
    AnimatedContent(openBread, label = "menu") { bread ->
        if (bread == null) MenuList(
            photo = { Modifier.sharedElement(rememberSharedContentState("photo-\${it.id}"), this@AnimatedContent) }
        ) else BreadPage(
            photo = Modifier.sharedElement(rememberSharedContentState("photo-\${bread.id}"), this@AnimatedContent)
        )
    }
}
~~~

**Canvas** gives you an empty area and a pen. The point (0, 0) is at the **top** left, and y grows **downwards**. Sizes are in pixels, so turn dp into pixels with ‹8.dp.toPx()›.

**People who get dizzy** switch animations off in the settings of the phone. Compose then jumps straight to the end. Try it once: does the message still arrive when nothing moves?` },
    { heading: 'Worked example', html: fm`
A button that nods, a number that rolls, and a small chart:

~~~
@Composable
fun BasketBadge(count: Int) {
    AnimatedContent(
        targetState = count,
        transitionSpec = {
            if (targetState > initialState) (slideInVertically { it } + fadeIn()) togetherWith (slideOutVertically { -it } + fadeOut())
            else (slideInVertically { -it } + fadeIn()) togetherWith (slideOutVertically { it } + fadeOut())
        },
        label = "count"
    ) { n -> Text("$n") }
}

@Composable
fun WeekChart(sold: List<Int>, modifier: Modifier = Modifier) {
    var open by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { open = true }
    val grown by animateFloatAsState(if (open) 1f else 0f, tween(600), label = "bars")
    val color = MaterialTheme.colorScheme.primary
    val max = sold.max().coerceAtLeast(1)

    Canvas(modifier.height(120.dp).semantics { contentDescription = "Sold per day: \${sold.joinToString()}" }) {
        val slot = size.width / sold.size
        sold.forEachIndexed { i, n ->
            val h = size.height * n / max * grown
            drawRoundRect(
                color,
                topLeft = Offset(i * slot + slot * 0.15f, size.height - h),    // y grows downwards
                size = Size(slot * 0.7f, h),
                cornerRadius = CornerRadius(6.dp.toPx())
            )
        }
    }
}
~~~

- The direction of the number tells you whether it is more or less.
- The bars stand at the bottom because the top edge is calculated: height minus bar.
- Without ‹semantics›, a blind person would find an empty area. A drawing has no words of its own.
- ‹open› starts as false and becomes true right after the first picture. Only so do the bars have a way to go.` },
    { heading: 'In real tools', html: fm`
- **Animation Preview** in Android Studio: click the icon next to a ‹@Preview›, and pull the time back and forth. For this, each animation has a ‹label›.
- **Lottie** plays animations that a designer has made in After Effects.
- **Vico** is a chart library for Compose. Take a library as soon as you need axes, touch and scrolling. Draw small things yourself.
- **Physics from Material 3:** ‹MaterialTheme.motionScheme› holds ready springs, so that everything in the app moves in the same way.
- **On the phone:** Settings → Accessibility → Colour and motion → Remove animations. Test it once.` },
    { heading: 'Common mistakes', html: fm`
- **An animation that starts at its goal.** ‹animate…AsState(1f)› has nothing to do at the first run. Start with ‹remember { mutableStateOf(false) }›, and switch it in a ‹LaunchedEffect›, or use ‹Animatable›.
- **Everything moves.** Then nothing gets attention.
- **More than half a second** for something that people do twenty times a day.
- **‹if (visible) AnimatedVisibility(visible = true)›.** The ‹if› removes it before it can leave with a movement.
- **Reading an animated value high up** in the screen. Everything below runs again, 60 times per second.` },
    { heading: 'Best practices', html: fm`
- Use springs, unless something has to take an exact time.
- Move what the finger has touched. Leave the rest alone.
- Never show something important only by movement or only by colour.
- Look at each animation in slow motion once. Developer options: "Animator duration scale 5x".` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build ‹WeekChart› with your own numbers. Then open the Animation Preview and look for the picture in the middle.` }
  ],
  recap: [
    'Change the state; the animation fills in the pictures between.',
    'AnimatedVisibility lets things appear and leave, AnimatedContent exchanges them.',
    'Springs bend to a new goal, tween has a fixed duration.',
    'Read animated values late, with graphicsLayer { }.',
    'On a Canvas, y grows downwards, and a drawing needs a description.'
  ],
  exercises: [
    { id: 'cj-bars', title: 'Work out the bars',
      instructions: '<p>Write <code>bars(values, width, height)</code> for a bar chart on a Canvas. Return one <code>{ x, y, w, h }</code> for each value.</p><ul><li>All bars get slots of the same width. A bar takes the middle 70% of its slot.</li><li>The largest value is as high as the canvas. If all values are 0, all heights are 0.</li><li>Remember that <code>y</code> is the <b>top</b> edge and grows downwards.</li><li>Round all numbers with <code>Math.round</code>.</li></ul>',
      starter: `function bars(values, width, height) {
  return values.map((v, i) => ({ x: 0, y: 0, w: 0, h: v }));
}`,
      solution: `function bars(values, width, height) {
  const max = Math.max(1, ...values), slot = width / values.length;
  return values.map((v, i) => {
    const h = height * v / max;
    return { x: Math.round(i * slot + slot * 0.15), y: Math.round(height - h), w: Math.round(slot * 0.7), h: Math.round(h) };
  });
}`,
      tests: `
        test('one bar fills the height', () => assertEqual(bars([4], 100, 50), [{ x: 15, y: 0, w: 70, h: 50 }]));
        test('small bars stand at the bottom', () => assertEqual(bars([10, 5], 200, 100)[1], { x: 115, y: 50, w: 70, h: 50 }));
        test('zero', () => assertEqual(bars([0, 0], 200, 100).map(b => [b.y, b.h]), [[100, 0], [100, 0]]));
        test('seven days', () => { const b = bars([1, 2, 3, 4, 5, 6, 7], 700, 70); assertEqual(b.length, 7); assertEqual(b[6], { x: 615, y: 0, w: 70, h: 70 }); });
      `,
      hint: 'slot = width / number. The top edge is height minus the height of the bar.' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-motion', title: 'Which tool moves it?',
      instructions: '<p>Choose the smallest tool that does the job.</p>',
      buckets: ['animate…AsState', 'AnimatedVisibility', 'AnimatedContent', 'animateItem', 'sharedElement'],
      items: [
        { text: 'The heart turns from grey to red', bucket: 'animate…AsState', why: 'One value: a colour.' },
        { text: '"In the basket" slides in from below and leaves again', bucket: 'AnimatedVisibility', why: 'Something appears and leaves.' },
        { text: '2 rolls away, 3 comes', bucket: 'AnimatedContent', why: 'One content replaces another.' },
        { text: 'The rows below move up when one is deleted', bucket: 'animateItem', why: 'It belongs to rows with a key.' },
        { text: 'The photo in the list grows into the photo of the page', bucket: 'sharedElement', why: 'The same thing in two places.' },
        { text: 'A card gets wider when it is chosen', bucket: 'animate…AsState', why: 'One value: a width.' }
      ], hint: 'A value, a coming and going, an exchange, a row, or the same thing in two places?' },
    { kind: 'scenario', type: 'choice', id: 'cj-no-goodbye', title: 'It leaves without a goodbye',
      instructions: '<p>A message slides in nicely, but when it should leave, it is gone at once. The code: <code>if (show) { AnimatedVisibility(visible = true) { Message() } }</code>. What is wrong?</p>',
      options: [
        { text: 'The if removes AnimatedVisibility itself. Write AnimatedVisibility(visible = show)', why: 'It has to stay in the composition to be able to play the way out.' },
        { text: 'fadeOut() is missing', why: 'There is a standard way out. It has no chance to run.' },
        { text: 'It needs a longer tween', why: 'Nothing is there any more that could take longer.' },
        { text: 'show must be rememberSaveable', why: 'That concerns rotation.' }
      ], answer: 0, hint: 'Who is still there when show becomes false?' }
  ],
  quiz: [
    { q: 'What starts an animation in Compose?', options: ['A change of state', 'A call of start()', 'A timer'], answer: 0, explain: 'You give the new goal.' },
    { q: 'What is special about a spring?', options: ['It bends to a new goal at any time', 'It always takes 300 ms', 'It only works for colours'], answer: 0, explain: 'It has stiffness and bounce, no duration.' },
    { q: 'Where is the point (0, 0) of a Canvas?', options: ['Top left', 'Bottom left', 'In the middle'], answer: 0, explain: 'y grows downwards.' },
    { q: 'Why graphicsLayer { alpha = fade }?', options: ['Only drawing runs again', 'It looks better', 'It saves the value'], answer: 0, explain: 'Composition and layout are skipped.' },
    { q: 'What does a chart need for a blind person?', options: ['A contentDescription with the numbers', 'Larger bars', 'Nothing'], answer: 0, explain: 'A drawing has no words.' }
  ],
  project: { id: 'an-motion-project', title: 'Three movements for the bakery', kind: 'decision',
    instructions: '<p>You may animate exactly three things in the bakery app. Choose them. For each one: which question does it answer, which tool do you use, how long does it take, and what happens when animations are switched off?</p>',
    prompts: [{ label: 'Movement 1', rows: 3 }, { label: 'Movement 2', rows: 3 }, { label: 'Movement 3', rows: 3 }, { label: 'What stays still on purpose?', rows: 2 }],
    checklist: ['Each movement answers a question.', 'The tool fits.', 'Nothing frequent takes longer than about half a second.', 'Without animations, the message still arrives.', 'Something stays still on purpose.'],
    model: '<p>1. The number at the basket rolls up: "Has it worked?" AnimatedContent, about 200 ms. Without animations the number simply changes, and TalkBack says "3 breads in the basket". 2. The photo flies from the list to the page: "Where am I now?" sharedElement with the standard spring. Without animations the page opens at once. 3. The bar of the order grows from "Kneading" to "Ready": "How far is it?" animateFloatAsState. The step is written next to it, so nobody depends on the bar. The menu itself stays still: people read there, and want to scroll quickly.</p>',
    hint: 'Where do people look twice today, because they are not sure?' }
});
