(function () {
  window.LESSONS.push({
    id: 'transistors-and-gates',
    title: 'Transistors and Logic Gates',
    summary: 'How a transistor works as a switch controlled by electricity, how a few of them make NOT, NAND and NOR gates (CMOS), how gates are drawn and wired into circuits, how chips are made, and why the number of gates and their switching speed decide what a chip can do.',
    sections: [
      {
        heading: 'A switch controlled by electricity',
        html: `
          <p>A <b>transistor</b> is a switch with no moving parts. It has three connections. In the kind used in chips (a MOSFET), they are called the <b>source</b>, the <b>drain</b> and the <b>gate</b>:</p>
          <ul>
            <li>Current can flow between source and drain only when the switch is "on".</li>
            <li>The voltage on the <b>gate</b> decides whether it is on. No current flows into the gate itself; it works by its electric field, like a magnet pulling a door open without touching it.</li>
          </ul>
          <p>The magic is that <b>the output of one transistor can control the gate of another</b>. Switches controlling switches is all you need to compute. Transistors are made from <b>silicon</b>, a <i>semiconductor</i>: by adding tiny amounts of other elements ("doping"), engineers make regions that conduct only when the gate allows it.</p>
          <p>The 3D model below shows one transistor. Raise the gate voltage and watch the channel open.</p>`
      },
      {
        heading: 'Two kinds, working as a pair',
        html: `
          <p>Modern chips use <b>CMOS</b> (complementary metal-oxide-semiconductor) logic, with two opposite kinds of transistor:</p>
          <ul>
            <li>an <b>nMOS</b> transistor turns <b>on</b> when its gate is <b>1</b>,</li>
            <li>a <b>pMOS</b> transistor turns <b>on</b> when its gate is <b>0</b>.</li>
          </ul>
          <p>The simplest gate, <b>NOT</b> (an inverter), is one of each. The pMOS connects the output to the power supply (1), the nMOS connects it to ground (0). Their gates are joined to the input:</p>
          <ul>
            <li>Input 0: the pMOS is on, the nMOS is off, so the output is pulled up to <b>1</b>.</li>
            <li>Input 1: the pMOS is off, the nMOS is on, so the output is pulled down to <b>0</b>.</li>
          </ul>
          <p>Exactly one of the pair is on at a time, so (apart from the moment of switching) almost no current flows straight through. That is why CMOS chips with billions of transistors do not melt.</p>`
      },
      {
        heading: 'Building gates',
        html: `
          <p>With more pairs you get more gates. A <b>NAND</b> gate uses 4 transistors: two nMOS in a row (series) to ground, so the output only drops to 0 when <i>both</i> inputs are 1, and two pMOS side by side (parallel) to power. AND is a NAND followed by a NOT (6 transistors), which is why designers love NAND: it is the cheapest useful gate.</p>
          <table class="tbl">
            <tr><th>Gate</th><th>Transistors (CMOS)</th></tr>
            <tr><td>NOT</td><td>2</td></tr>
            <tr><td>NAND, NOR</td><td>4</td></tr>
            <tr><td>AND, OR</td><td>6</td></tr>
            <tr><td>XOR</td><td>8 to 12</td></tr>
            <tr><td>1 bit of fast memory (SRAM)</td><td>6</td></tr>
          </table>
          <p>Gates are drawn with standard symbols: AND has a flat back and round front, OR a curved back and pointed front, NOT a triangle, and a small circle ("bubble") on an output means "inverted", so NAND is AND with a bubble. Use the playground to wire your own.</p>`
      },
      {
        heading: 'From gates to chips',
        html: `
          <p>Chips are made by <b>photolithography</b>: light is shone through a pattern (a mask) onto a silicon wafer coated with light-sensitive material, then the exposed areas are etched, doped or covered with metal. This is repeated dozens of times to build up layers of transistors and the wiring between them. Each wafer holds hundreds of chips, cut apart at the end.</p>
          <ul>
            <li>Today's leading factories (TSMC, Samsung, Intel) make features measured in <b>nanometres</b>. Names like "3 nm" are now marketing labels for a generation rather than one exact size, but transistors really are only a few dozen atoms wide in places.</li>
            <li>The most advanced machines use <b>extreme ultraviolet</b> light (EUV, 13.5 nm wavelength), made by only one company in the world, ASML, and each costs well over 100 million dollars.</li>
            <li>A factory ("fab") costs 10 to 20 billion dollars, which is why only a handful of companies make leading-edge chips.</li>
          </ul>`
      },
      {
        heading: 'Speed, delay and heat',
        html: `
          <p>Every gate takes a tiny time to switch, called its <b>propagation delay</b> (a few picoseconds, trillionths of a second). A signal passing through a chain of gates adds up their delays. The longest chain between two clocked storage points (next lessons) sets the fastest safe <b>clock speed</b>.</p>
          <p>Every time a transistor switches, it uses a little energy, which turns into heat. Roughly:</p>
          <pre class="code-block">power ≈ (how many transistors switch) × (voltage)² × (clock frequency)</pre>
          <p>Notice the voltage is squared: lowering it a little saves a lot of power. This formula is why phones throttle when they get hot, why laptops slow down on battery, and why clock speeds stopped climbing around 2005 (Chapter 1).</p>`
      }
    ],
    mistakes: [
      'Thinking a transistor is a tiny amplifier only: in digital chips it is used as an on/off switch.',
      'Picturing current flowing into the gate: the gate controls the channel with its electric field.',
      'Assuming AND is the cheapest gate: NAND and NOR are cheaper in CMOS.',
      'Taking "3 nm" literally as the size of a transistor: it is a generation name.'
    ],
    recap: [
      'A transistor is an electrically controlled switch; the gate voltage opens or closes the channel.',
      'CMOS pairs nMOS (on at 1) with pMOS (on at 0); a NOT gate is one of each.',
      'NAND and NOR take 4 transistors; AND and OR take 6.',
      'Chips are made by photolithography, layer by layer, at nanometre scale.',
      'Gate delays limit clock speed; power grows with switching, voltage squared and frequency.'
    ],
    exercises: [
      {
        id: 'tg-not',
        kind: 'scenario',
        type: 'choice',
        title: 'Inside the inverter',
        instructions: '<p>In a CMOS NOT gate, the input is 1. Which transistor is on, and what is the output?</p>',
        options: [
          { text: 'pMOS on, output 1', why: 'pMOS turns on with a 0 input.' },
          { text: 'nMOS on, output 0', why: 'Yes. The nMOS connects the output to ground.' },
          { text: 'Both on, output 1', why: 'Both on would short power to ground; CMOS avoids that.' },
          { text: 'Neither on, output stays the same', why: 'One of the pair is always on.' }
        ],
        answer: 1,
        hint: 'nMOS: on at 1. pMOS: on at 0.'
      },
      {
        id: 'tg-count',
        kind: 'estimate',
        title: 'Count the transistors',
        instructions: '<p>A small circuit has 20 NAND gates, 10 NOT gates and 4 AND gates (CMOS). How many transistors is that?</p>',
        answer: 124,
        range: [124, 124],
        unit: 'transistors',
        steps: '20 × 4 = 80, 10 × 2 = 20, 4 × 6 = 24. Total <b>124</b>.',
        hint: 'NAND 4, NOT 2, AND 6.'
      },
      {
        id: 'tg-power',
        kind: 'scenario',
        type: 'choice',
        title: 'Cooler and longer battery',
        instructions: '<p>A phone chip designer can either lower the voltage by 20% or lower the clock frequency by 20%. Which saves more power, using power ≈ switching × voltage² × frequency?</p>',
        options: [
          { text: 'Lower the voltage', why: 'Yes. 0.8² = 0.64, a 36% saving, against 20% for the clock. (In practice lower voltage also needs a lower clock, and both together save even more.)' },
          { text: 'Lower the frequency', why: 'Frequency counts once; voltage counts twice (squared).' },
          { text: 'They save the same', why: 'Voltage is squared.' },
          { text: 'Neither saves power', why: 'Both do.' }
        ],
        answer: 0,
        hint: 'Which term is squared?'
      }
    ],
    quiz: [
      { q: 'What controls whether a MOSFET transistor conducts?', options: ['The voltage on its gate', 'The temperature', 'The current into the drain', 'A tiny motor'], answer: 0, explain: 'Its electric field opens the channel.' },
      { q: 'A pMOS transistor is on when its gate is…', options: ['1', '0', 'Either', 'Neither'], answer: 1, explain: 'The opposite of nMOS.' },
      { q: 'How many transistors in a CMOS NOT gate?', options: ['1', '2', '4', '6'], answer: 1, explain: 'One pMOS and one nMOS.' },
      { q: 'Why do CMOS circuits use little power when idle?', options: ['They are switched off', 'Only one of each pair is on, so almost no current flows straight through', 'They run on batteries', 'Silicon is cold'], answer: 1, explain: 'Power is mostly spent while switching.' },
      { q: 'What limits a chip\'s clock speed?', options: ['The longest chain of gate delays between storage points', 'The number of USB ports', 'The size of RAM', 'The screen'], answer: 0, explain: 'The signal must settle before the next tick.' },
      { q: 'Chips are made by…', options: ['3D printing', 'Photolithography: light through masks, etching and doping, layer by layer', 'Hand soldering', 'Casting molten silicon into moulds'], answer: 1, explain: 'Repeated dozens of times.' }
    ],
    project: {
      id: 'tg-project',
      title: 'Simulate a CMOS gate',
      instructions: `<p>Model transistors in code. A transistor is <code>{ type: 'n' | 'p', gate: 'A' }</code>. An nMOS conducts when its input is 1, a pMOS when it is 0.</p>
        <p>A CMOS gate has a <b>pull-up</b> network (pMOS, connecting the output to 1) and a <b>pull-down</b> network (nMOS, to 0). Each network is described as <code>{ series: [...] }</code> (all must conduct) or <code>{ parallel: [...] }</code> (any one conducting is enough).</p>
        <p>Write <code>conducts(t, inputs)</code> for one transistor, <code>network(net, inputs)</code> for a network, and <code>gate(g, inputs)</code> that returns 1 if the pull-up conducts, 0 if the pull-down conducts, and the text <code>'short'</code> if both do or <code>'float'</code> if neither does (both are design errors).</p>`,
      starter: `const NAND = {
  up: { parallel: [{ type: 'p', gate: 'A' }, { type: 'p', gate: 'B' }] },
  down: { series: [{ type: 'n', gate: 'A' }, { type: 'n', gate: 'B' }] }
};

function conducts(t, inputs) {
}
function network(net, inputs) {
}
function gate(g, inputs) {
}

console.log(gate(NAND, { A: 1, B: 1 }), gate(NAND, { A: 0, B: 1 }));`,
      solution: `const NAND = {
  up: { parallel: [{ type: 'p', gate: 'A' }, { type: 'p', gate: 'B' }] },
  down: { series: [{ type: 'n', gate: 'A' }, { type: 'n', gate: 'B' }] }
};

function conducts(t, inputs) {
  return t.type === 'n' ? inputs[t.gate] === 1 : inputs[t.gate] === 0;
}
function network(net, inputs) {
  if (net.series) return net.series.every((t) => conducts(t, inputs));
  return net.parallel.some((t) => conducts(t, inputs));
}
function gate(g, inputs) {
  const up = network(g.up, inputs), down = network(g.down, inputs);
  if (up && down) return 'short';
  if (!up && !down) return 'float';
  return up ? 1 : 0;
}

console.log(gate(NAND, { A: 1, B: 1 }), gate(NAND, { A: 0, B: 1 }));`,
      tests: `
        const NOR = { up: { series: [{ type: 'p', gate: 'A' }, { type: 'p', gate: 'B' }] }, down: { parallel: [{ type: 'n', gate: 'A' }, { type: 'n', gate: 'B' }] } };
        const NOT = { up: { series: [{ type: 'p', gate: 'A' }] }, down: { series: [{ type: 'n', gate: 'A' }] } };
        const BAD = { up: { parallel: [{ type: 'p', gate: 'A' }] }, down: { parallel: [{ type: 'n', gate: 'B' }] } };
        const all = (g) => [[0,0],[0,1],[1,0],[1,1]].map(([A, B]) => gate(g, { A, B })).join('');
        test('one nMOS', () => { assertEqual(conducts({ type: 'n', gate: 'A' }, { A: 1 }), true); assertEqual(conducts({ type: 'n', gate: 'A' }, { A: 0 }), false); });
        test('one pMOS', () => assertEqual(conducts({ type: 'p', gate: 'A' }, { A: 0 }), true));
        test('NAND', () => assertEqual(all(NAND), '1110'));
        test('NOR', () => assertEqual(all(NOR), '1000'));
        test('NOT', () => assertEqual(gate(NOT, { A: 0 }) + '' + gate(NOT, { A: 1 }), '10'));
        test('a broken design shorts', () => assertEqual(gate(BAD, { A: 0, B: 1 }), 'short'));
        test('or floats', () => assertEqual(gate(BAD, { A: 1, B: 0 }), 'float'));
      `,
      hint: 'series → every(...), parallel → some(...). Then compare the two networks.'
    }
  });
})();
