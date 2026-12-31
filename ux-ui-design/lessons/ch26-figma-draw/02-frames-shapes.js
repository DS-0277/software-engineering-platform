window.LESSONS.push({
  id: 'frames-shapes',
  title: 'Frames and shapes',
  summary: 'Building the first ferry screen.',
  sections: [
    {
      heading: 'Boxes in boxes',
      html: `
<p>Everything on a screen is a box in a box. The screen is a frame. The card is a frame inside it. The row in the card is a frame, and in the row stand two texts. Beginners draw rectangles and lay texts <b>on top</b>. Professionals put texts <b>inside</b> frames. The picture is the same, until something changes.</p>
`
    },
    {
      heading: 'Frame, group, section',
      html: `
<div class="tbl"><table><tr><th></th><th>What it's for</th></tr><tr><td><b>Frame</b></td><td>screens and parts. Has a colour, corners, distances, can cut off what sticks out, can have auto layout. <b>You nearly always want this one.</b></td></tr><tr><td><b>Group</b></td><td>hold a few things together for a moment. Has no properties of its own.</td></tr><tr><td><b>Section</b></td><td>a coloured area on the canvas for sorting: "Ready for development".</td></tr><tr><td><b>Rectangle, circle, line</b></td><td>pictures, ornaments, dividing lines. Not for cards or buttons.</td></tr></table></div>
`
    },
    {
      heading: 'Numbers that help from the start',
      html: `
<ul><li><b>Screen sizes:</b> a common size to begin with is 390 or 393 by about 850 for iPhones, 412 for Android, 1440 for the desktop. Then test with 320.</li><li><b>Position X and Y</b> always counts from the upper left corner of the <b>parent</b> frame.</li><li><b>Whole pixels:</b> "X 16.37" makes thin lines blurry.</li><li><b>Work at 1x:</b> 16 is 16. When exporting, you choose 2x or 3x for sharp displays, or SVG for icons.</li></ul>
<div class="home-box"><b>The same in Figma</b><p><b>F</b> for the screen (choose "iPhone" on the right). <b>T</b> for the title. Then don't draw a rectangle for the card: write the two texts, select both, press <b>Shift + A</b>. Figma puts a frame around them. Fill, corners and padding on the right.</p></div>
`,
      tip: 'Name the parts by what they are and not by what they look like. "Card, sailing" survives the redesign. "Beige box" doesn\'t.'
    }
  ],
  exercises: [
    {
      id: 'frames-shapes-1',
      title: 'Build the first screen',
      instructions: `<p>The frame is empty except for a title. Put a card with two texts <b>inside</b> it, and a button. Use the plus menu below the board.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Next sailing"
  t text "Next sailing" size=24 weight=700`,
      can: { '*': ['text', 'size', 'weight', 'color', 'pad', 'gap', 'radius', 'fill', 'w', 'kind'] }, add: [['Card (frame)', 'frame fill=sand w=fill', 's'], ['Text', 'text "Text"', '?'], ['Button', 'button "Button"', 's']], remove: true, order: true, check: true,
      goals: [
      { t: 'There\'s a card: a frame inside the screen, as wide as the screen allows', f: function (s, h) { return (h.all('frame').some(function (n) { return n.id !== 's' && n.w >= 300; })); } },
      { t: 'In the card, not on top of it, are two texts', f: function (s, h) { return (h.all('frame').some(function (n) { return n.id !== 's' && h.kids(n.id).filter(function (k) { return h.n(k).type === 'text'; }).length >= 2; })); } },
      { t: 'The card has an inner distance of at least 12 and round corners', f: function (s, h) { return (h.all('frame').some(function (n) { return n.id !== 's' && +h.p(n.id, 'pad') >= 12 && +h.p(n.id, 'radius') >= 4; })); } },
      { t: 'Below the card is a button, full width', f: function (s, h) { return ((function () { var b = h.all('button')[0], c = h.all('frame').filter(function (n) { return n.id !== 's'; })[0]; return !!b && !!c && b.w >= 300 && b.y > c.y + c.h - 1; })()); } }
    ],
      hint: 'First add the card, then select it and add two texts. A button with <code>w=fill</code> is as wide as the screen.',
      solution: `add card frame fill=sand w=fill pad=14 gap=4 radius=10 in s
add c1 text "Alder, 09:40" weight=700 in card
add c2 text "Pier 2, 35 minutes" in card
add b button "Buy ticket" w=fill kind=main in s`
    },
    {
      id: 'frames-shapes-2',
      title: 'What do you use?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Frame', 'Shape', 'Section'],
      items: [
      { text: 'A card with a title and a price', bucket: 'Frame', why: 'Contains things.' },
      { text: 'A thin dividing line', bucket: 'Shape', why: 'Contains nothing.' },
      { text: 'A button', bucket: 'Frame', why: 'Text inside, with distances.' },
      { text: 'All the screens that Theo may build now', bucket: 'Section', why: 'Order on the canvas.' },
      { text: 'The whole screen', bucket: 'Frame', why: 'Always.' },
      { text: 'The sun in an illustration', bucket: 'Shape', why: 'A picture.' }
    ]
    },
    {
      id: 'frames-shapes-3',
      title: 'A card for ten passengers',
      instructions: `<p>The text in the card is sometimes one line long, sometimes four. How do you build it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A frame with padding, with the text inside', why: 'The height follows.' },
      { text: 'A rectangle, high enough for four lines', why: 'With one line, an empty hall.' },
      { text: 'Rectangle with text on top, once for each length', why: 'Four drawings, and a fifth case comes along.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the drawback of a rectangle with text on top?', options: ['It knows nothing about the text and doesn\'t grow along', 'It can\'t have any colour', 'It needs more memory, so that the file loads much more slowly for all the others'], answer: 0, explain: 'Text belongs inside a frame.' },
    { q: 'From where do X and Y count in Figma?', options: ['From the middle of the canvas', 'From the upper left corner of the parent frame', 'From the lower left corner of the screen that was drawn first in the whole file'], answer: 1, explain: 'If you move the card, its contents come along.' },
    { q: 'How do you name a frame for a sailing?', options: ['"Beige box 2"', '"Frame 88"', '"Card, sailing"'], answer: 2, explain: 'By what it is, not by what it looks like.' }
  ],
  project:
  {
    id: 'frames-shapes-p',
    title: 'Your first screen',
    instructions: `<p>Build the most important screen of your project out of frames.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The tree of parts: what\'s inside what? (Indent it.)', placeholder: '...', rows: 4 }, { label: 'Which are frames, which are shapes?', placeholder: '...', rows: 4 }, { label: 'The names of the five most important parts', placeholder: '...', rows: 4 }, { label: 'What happens to it when a text becomes twice as long?', placeholder: '...', rows: 4 }, { label: 'At which width did you start, at which did you test?', placeholder: '...', rows: 4 }],
    checklist: ['No text lies loosely on top of a rectangle'],
    model: `<p><b>Tonight</b> (frame)</p>
<ul><li><b>Head</b> (frame): "Tonight", icon</li><li><b>Turn</b> (frame): "Paper bin", "Alex"</li><li><b>Button "Done"</b> (frame): the word</li><li><b>Swap</b> (text)</li></ul>
<p><b>Shapes:</b> only the line below the head.</p>
<p><b>Text twice as long:</b> "Turn" gets higher and pushes the button down.</p>
<p><b>Width:</b> started at 390, tested at 320.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
