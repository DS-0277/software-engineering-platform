window.LESSONS.push({
  id: 'racks-power',
  title: 'Racks, patch panels and power',
  summary: 'Structured cabling, Power over Ethernet budgets, and labels that save hours.',
  sections: [
    {
      heading: 'The way of a cable',
      html: `
<p>In a well-built office, no cable runs straight from a computer to the switch. The way has three parts:</p>
<ol><li>A <b>patch cable</b> from the computer to the socket in the wall.</li><li>The <b>fixed cable</b> in the wall. It ends at the back of a <b>patch panel</b> in the rack and never moves again.</li><li>A short <b>patch cable</b> from the front of the panel to a port of the switch.</li></ol>
<p>When Lena moves to another desk, somebody moves one short patch cable. Nobody opens a wall.</p>
`
    },
    {
      heading: 'The rack',
      html: `
<p>Racks are 19 inches wide, and their height is counted in <b>units</b> (U) of 4.45 cm. A switch usually takes 1U. Put heavy things at the bottom, leave some space, and think about the way of the air: cold in at the front, warm out at the back. A small <b>UPS</b>, a box with a battery, lets switch, router and phones survive a short power cut.</p>
`
    },
    {
      heading: 'Power over Ethernet',
      html: `
<p>Phones, cameras and access points can get their power through the network cable. The switch first checks whether a device wants power, so a normal computer is safe.</p>
<div class="tbl"><table><tr><th>Standard</th><th>Power at the switch port</th><th>Arrives at the device</th><th>For</th></tr><tr><td>802.3af, PoE</td><td>15.4 W</td><td>12.95 W</td><td>Phones, simple cameras</td></tr><tr><td>802.3at, PoE+</td><td>30 W</td><td>25.5 W</td><td>Access points, moving cameras</td></tr><tr><td>802.3bt, type 3</td><td>60 W</td><td>51 W</td><td>Fast access points, video systems</td></tr><tr><td>802.3bt, type 4</td><td>90 W</td><td>about 71 W</td><td>Screens, small computers</td></tr></table></div>
<p>There are <b>two limits</b>: what one port can give, and what the switch can give <b>altogether</b>, its PoE budget. A 48-port switch with a budget of 370 W can't feed 48 cameras with 15 W each. The last ones simply stay dark.</p>
`
    },
    {
      heading: 'Labels',
      html: `
<p>Every socket, every panel port and both ends of every cable get a label. <code>2.14-B</code> could mean floor 2, room 14, socket B, and the panel port has the same name. On the switch, write the same name into the port description. Then a question like "which port is the camera at the door?" takes seconds, not an afternoon.</p>
`,
      tip: 'The best moment to write a label is while you are plugging in the cable. The second best moment never comes.'
    }
  ],
  exercises: [
    {
      id: 'racks-power-1',
      title: 'Why does the last camera stay dark?',
      instructions: `<p>Tom connects the tenth identical camera to the switch. The nine others run, the tenth gets no power on any port. A test with a laptop shows that the ports work.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The cable is longer than 100 m', why: 'Then the laptop would have trouble too.' },
      { text: 'Cameras need fibre', why: 'Fibre can\'t carry power.' },
      { text: 'The camera is broken', why: 'Possible, but all ports refuse only the power. Check the simple explanation first.' },
      { text: 'The PoE budget of the switch is used up', why: 'Nine cameras take all it can give. Use a bigger switch, a second one, or an injector for this camera.' }
    ],
      answer: 3
    },
    {
      id: 'racks-power-2',
      title: 'Where does the signal travel?',
      instructions: `<p>From Anna's computer to the switch:</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Patch cable at the desk', 'Socket in the wall', 'Fixed cable in the wall', 'Back of the patch panel', 'Front of the patch panel', 'Port of the switch']
    }
  ],
  quiz: [
    { q: 'Why does the fixed cable end at a patch panel and not in the switch?', options: ['The panel makes the signal stronger', 'The cable in the wall never has to move, only a short patch cable does', 'Switches have no sockets', 'It is cheaper to have no switch'], answer: 1, explain: 'The panel has no electronics at all. It is a tidy place to plug.' },
    { q: 'A switch has a PoE budget of 120 W. How many cameras with 15 W each can it feed?', options: ['4', '8', '15', 'As many as it has ports'], answer: 1, explain: '120 divided by 15 is 8. The number of ports doesn\'t help.' },
    { q: 'What happens when you plug a normal laptop into a PoE port?', options: ['It gets damaged by the voltage', 'It charges its battery', 'Nothing special, the switch only gives power to devices that ask for it', 'The port switches off for ever'], answer: 2, explain: 'The switch tests for a certain resistance first.' }
  ],
  project:
  {
    id: 'racks-power-p',
    title: 'The PoE sum',
    instructions: `<p>Birch & Co. wants to connect 14 phones (6 W each), 6 cameras (12 W each) and 4 access points (22 W each) to one switch. The offer names two switches with 48 PoE+ ports each: one with a budget of 370 W, one with 740 W, which costs a third more.</p>
<p>Work out the need. Which switch do you buy, and why? Think about what the company may add in the next years.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The sum', placeholder: '...', rows: 4 }, { label: 'My choice', placeholder: '...', rows: 4 }],
    checklist: ['I added up all three groups', 'I kept a reserve', 'I said what happens if the budget is used up'],
    model: `<p><b>The need.</b> 14 phones take 84 W, 6 cameras 72 W, 4 access points 88 W. Together that is <b>244 W</b> today.</p>
<p><b>My choice.</b> The 370 W switch is enough: 244 W are about two thirds of its budget, so 126 W stay free. That would feed five more access points or ten more cameras. The bigger switch only pays off if we plan more than that.</p>
<p><b>The risk.</b> If the budget runs out, the switch doesn't give power to further devices, and after a restart the order decides who gets some. So we give the access points a high priority on the switch and note the sum in our documents.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
