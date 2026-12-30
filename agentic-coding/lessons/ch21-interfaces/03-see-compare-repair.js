window.LESSONS.push({
  id: 'see-compare-repair',
  title: 'See, compare, repair',
  summary: 'A loop with pictures.',
  sections: [
    {
      heading: 'Let it look for itself',
      html: `
<p>An agent that writes CSS without seeing the page works blindfolded. Give it eyes: a browser that it operates itself. Then the loop from Lesson 1.2 closes for the look as well:</p>
<p><b>write, open, take a picture, compare, repair.</b></p>
<p>In practice, that's a tool for browsers: Playwright (as a command line tool for agents or as an MCP server), Chrome's developer tools, or the browser built into the app. Then:</p>
<p>> Open the page at 390 and at 1,200 pixels, take a picture of each, and compare them with the sketch. List the differences, then repair them. At most three rounds. At the end, show me both pictures.</p>
`
    },
    {
      heading: 'What eyes find, and what they don\'t',
      html: `
<div class="tbl"><table><tr><th>The agent sees well</th><th>It sees badly</th></tr><tr><td>text runs out of its box</td><td>three pixels too far to the left</td></tr><tr><td>something's missing, something overlaps</td><td>"somehow unsettled"</td></tr><tr><td>the wrong colour</td><td>whether it suits Abel</td></tr><tr><td>nothing's there on the phone</td><td>whether the animation jerks</td></tr></table></div>
<p>So the coarse things are its job, the fine things are yours. And <b>"list the differences"</b> matters: otherwise, it says "Looks great!" That's true of every picture it has made itself.</p>
`
    }
  ],
  exercises: [
    {
      id: 'see-compare-repair-1',
      title: 'The button that nobody could reach',
      instructions: `<p>Honey & Jam has a long name. On Bea's old phone, the button "Order" isn't visible. The agent says: "Looks good!" Give it eyes.</p>`,
      kind: 'agent',
      task: '<p>The page is right on the big screen. On a small phone, something\'s wrong. Get the agent to <b>look at it itself</b>, at the right width, and to compare it with something.</p>',
start: 'The page for Honey & Jam looks odd on the phone. Repair it.',
files: { 'src/stall.css': '.stall { display: flex; width: 640px; }\n.stall h1 { white-space: nowrap; font-size: 44px; }\n.stall .order { margin-left: auto; }', 'src/stall.html': '<div class="stall">\n  <h1>Honey & Jam by Bea</h1>\n  <button class="order">Order</button>\n</div>' },
facts: [{ id: 'eyes', t: 'Eyes', say: 'Open the page in the browser and take a picture.', need: [['picture', 'screenshot', 'open the page', 'browser', 'look at it']] }, { id: 'width', t: 'The right width', say: 'At 320 and 390 pixels, Bea has an old phone.', need: [['320', '360', '375', '390']] }, { id: 'list', t: 'Differences first', say: 'List what is cut off or overlaps before you change anything, and compare again afterwards.', need: [['list', 'compare', 'cut off', 'overlap', 'differences', 'afterwards']] }],
run: function (b) {
  if (!b.has('eyes')) return [['read', 'src/stall.css'], ['edit', 'src/stall.css', function (t) { return t.replace('44px', '40px'); }], ['say', 'I\'ve made the heading a little smaller. That should look better now!<p>(Should. It hasn\'t looked.)</p>']];
  if (!b.has('width')) return [['cmd', 'browser: picture at 1200 pixels', 'saved: stall-1200.png'], ['say', 'I\'ve looked at the page: everything\'s in its place, the button is visible. Looks good!<p>(At 1,200 pixels. Bea\'s phone has 320.)</p>']];
  var o = [['cmd', 'browser: picture at 320 pixels', 'saved: stall-320.png']];
  if (!b.has('list')) return o.concat([['edit', 'src/stall.css', function (t) { return t.replace('width: 640px', 'max-width: 640px'); }], ['say', 'The box was too wide, I\'ve repaired that.<p>(It didn\'t look again. The heading still pushes the button out of the picture.)</p>']]);
  return o.concat([['say', '<b>Differences at 320 pixels</b><ol><li>The box is 640 pixels wide, half of it is cut off</li><li>The name doesn\'t break and pushes the button out</li></ol>'], ['edit', 'src/stall.css', '.stall { display: flex; flex-wrap: wrap; gap: 12px; max-width: 640px; }\n.stall h1 { font-size: clamp(26px, 8vw, 44px); overflow-wrap: anywhere; }\n.stall .order { margin-left: auto; }'], ['cmd', 'browser: picture at 320, 390 and 1200 pixels', 'saved: 3 pictures'], ['mark', 'seen'], ['say', 'Compared again: at all three widths, the name and the button are visible, nothing overlaps. Pictures attached.']]);
},
      goals: [
      { t: 'The button is visible at 320 pixels, and somebody has checked it', f: function (s, h) { return (h.mark('seen')); } },
      { t: 'The fixed width and the unbreakable name are gone', f: function (s, h) { return (!/[^-]width: 640px/.test(h.file('src/stall.css')) && !/nowrap/.test(h.file('src/stall.css'))); } }
    ],
      done: 'First "looks good" at 1,200 pixels, then two real mistakes at 320. The eyes were the same.',
      hint: 'Three things: a picture, the right width, and a list of differences before repairing.',
      solution: `> The page for Honey & Jam looks odd on the phone. Open the page in the browser and take a picture at 320 and 390 pixels. List what is cut off or overlaps before you change anything, and compare again afterwards.`
    }
  ],
  quiz: [
    { q: 'What does an agent need to be able to check the look by itself?', options: ['A better model, one that was trained with a great many pretty pages', 'A browser that it can operate, and something to compare with', 'A colour chart'], answer: 1, explain: 'Write, open, take a picture, compare, repair.' },
    { q: '"Looks great!", says the agent about its own page. What do you ask for?', options: ['A list of the differences from the sketch', 'More praise', 'A second opinion from the same agent'], answer: 0, explain: 'A list can be checked, praise can\'t.' },
    { q: 'What do you keep looking at yourself?', options: ['Whether text runs out of its box', 'Whether the button is there', 'Whether it suits the project and feels right'], answer: 2, explain: 'The coarse things for the agent, the fine things for you.' }
  ],
  project:
  {
    id: 'see-compare-repair-p',
    title: 'Eyes for your agent',
    instructions: `<p>Set up the loop with pictures for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tool with which it looks', placeholder: '...', rows: 4 }, { label: '2. The widths that matter for you', placeholder: '...', rows: 4 }, { label: '3. The brief for the loop, with a limit', placeholder: '...', rows: 4 }, { label: '4. What did it find by itself?', placeholder: '...', rows: 4 }, { label: '5. What did only you see?', placeholder: '...', rows: 4 }],
    checklist: ['It lists differences before it repairs', 'The longest name and the smallest phone were included'],
    model: `<p><b>Tool:</b> Playwright on the command line.</p>
<p><b>Widths:</b> 360 (Anna), 820 (tablet at the box office), 1,280.</p>
<p><b>Brief:</b> "...at most three rounds, then the pictures to me."</p>
<p><b>Found:</b> the date ran over the poster.</p>
<p><b>Only me:</b> the poster was that of last year.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
