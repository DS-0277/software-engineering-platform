(function () {
  window.LESSONS.push({
    id: 'printers-and-output',
    title: 'Printers, Speakers and Other Output',
    summary: 'Getting results out of the computer and into the world: how inkjet and laser printers put dots on paper, DPI and why printers use CMYK instead of RGB, cost per page, 3D printers, speakers and headphones (DACs, drivers, Bluetooth codecs), haptics, and projectors.',
    sections: [
      {
        heading: 'How printers make a page',
        html: `
          <p>A printer turns a page into a fine grid of dots, measured in <b>DPI</b> (dots per inch); 600 DPI is sharp for text, 1,200+ for photos. The computer sends the page in a <b>page description language</b> (PDF, PostScript, PCL) or as a raster image, and the printer\'s own processor works out every dot.</p>
          <table class="tbl">
            <tr><th>Type</th><th>How it works</th><th>Good for</th></tr>
            <tr><td><b>Inkjet</b></td><td>A print head with hundreds of tiny nozzles fires droplets of liquid ink (heated into a bubble or pushed by a piezo crystal) as it sweeps across the page</td><td>Photos, occasional home printing</td></tr>
            <tr><td><b>Laser</b></td><td>A laser "draws" the page as static charge on a drum; powdered toner sticks to the charged areas, is rolled onto the paper and melted on by a hot fuser</td><td>Lots of text, offices; fast and cheap per page</td></tr>
            <tr><td><b>Thermal</b></td><td>Heat darkens special paper</td><td>Receipts, shipping labels</td></tr>
          </table>`
      },
      {
        heading: 'RGB for screens, CMYK for paper',
        html: `
          <p>Screens <b>add</b> light: red + green + blue at full power makes white (<b>additive</b> colour). Paper starts white and ink <b>absorbs</b> light: cyan absorbs red, magenta absorbs green, yellow absorbs blue (<b>subtractive</b> colour). Together they should make black but make a muddy brown, so printers add a black ink, <b>K</b> (key): <b>CMYK</b>.</p>
          <p>Converting from RGB to CMYK is approximate, and paper cannot show some bright screen colours, which is why prints can look duller than the screen. Designers preview prints with colour profiles (lesson 2).</p>`,
        examples: [
          {
            code: `// a simple RGB -> CMYK conversion (real printers use colour profiles)
function toCMYK(r, g, b) {
  const R = r / 255, G = g / 255, B = b / 255;
  const k = 1 - Math.max(R, G, B);
  if (k === 1) return [0, 0, 0, 100];
  const c = (1 - R - k) / (1 - k), m = (1 - G - k) / (1 - k), y = (1 - B - k) / (1 - k);
  return [c, m, y, k].map((v) => Math.round(v * 100));
}
console.log('orange', toCMYK(217, 112, 60), ' teal', toCMYK(63, 154, 143), ' black', toCMYK(0, 0, 0));`
          }
        ]
      },
      {
        heading: 'Cost per page and 3D printing',
        html: `
          <p>Cheap printers are often sold at a loss; the money is made on ink. Compare <b>cost per page</b>: cartridge price ÷ pages it prints. An inkjet cartridge of $30 for 300 pages is 10 cents a page; a laser toner of $80 for 3,000 pages is under 3 cents. "Ink tank" printers with refill bottles are cheaper still.</p>
          <p><b>3D printers</b> build objects layer by layer. The common type (FDM) melts plastic filament and draws each layer with a moving nozzle; resin printers harden liquid resin with UV light for fine detail. Software called a <b>slicer</b> cuts a 3D model into layers and writes <b>G-code</b>: a list of instructions such as "move to X 10 Y 20 while extruding".</p>`
      },
      {
        heading: 'Speakers, headphones and Bluetooth audio',
        html: `
          <p>Sound leaves the computer as a stream of numbers (Chapter 2). A <b>DAC</b> (digital-to-analogue converter) turns them back into a smoothly varying voltage; an <b>amplifier</b> strengthens it; a speaker <b>driver</b> (a coil and magnet attached to a cone) moves the air. Small speakers struggle with bass because moving low frequencies needs moving a lot of air.</p>
          <p><b>Bluetooth</b> headphones receive compressed audio and have the DAC inside them. The <b>codec</b> decides quality and delay: SBC (basic), AAC (Apple devices), aptX and LDAC (higher bit rates on many Android phones). Bluetooth adds roughly 100 to 300 ms of delay, which is why wired headphones are still used for music making and some games.</p>
          <p><b>Noise cancelling</b> headphones use microphones to hear outside noise and play the opposite wave so the two cancel out.</p>`
      },
      {
        heading: 'Haptics and projectors',
        html: `
          <ul>
            <li><b>Haptics</b>: a small motor vibrates a phone or game controller. Precise "linear" motors (Apple\'s Taptic Engine) can fake the click of a button that does not move, as on many trackpads.</li>
            <li><b>Projectors</b> shine a bright light through a small LCD or off a chip of millions of tiny tilting mirrors (DLP), then through a lens onto a wall. Brightness is measured in lumens; the room needs to be dark for a cheap one.</li>
            <li><b>E-ink</b> displays (e-readers) move black and white particles with an electric field; the image stays without power, so the battery lasts weeks, but they refresh slowly.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Comparing printers by purchase price instead of cost per page.',
      'Designing a poster in bright RGB colours and being surprised the print is duller.',
      'Using Bluetooth headphones for recording music and fighting the delay.',
      'Buying a projector with too few lumens for a bright room.'
    ],
    recap: [
      'Printers place dots: inkjets spray ink, lasers fuse toner from a charged drum.',
      'Screens mix light (RGB, additive); paper absorbs it (CMYK, subtractive).',
      'Compare printers by cost per page; 3D printers build layers from G-code.',
      'DAC → amplifier → speaker; Bluetooth codecs trade quality and delay.',
      'Haptics, projectors and e-ink are other ways to output information.'
    ],
    exercises: [
      {
        id: 'prnt-est',
        kind: 'estimate',
        title: 'Two years of printing',
        instructions: '<p>A family prints 100 pages a month. Inkjet: $30 cartridge, 300 pages. Laser: $80 toner, 3,000 pages. How many <b>dollars</b> does the laser save over 2 years in ink and toner?</p>',
        answer: 176,
        range: [170, 182],
        unit: '$',
        steps: '2,400 pages. Inkjet: 2,400 ÷ 300 × $30 = $240. Laser: 2,400 ÷ 3,000 × $80 = $64. Saving ≈ <b>$176</b>.',
        hint: 'Cost per page × pages for each, then subtract.'
      },
      {
        id: 'prnt-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is it brown?',
        instructions: '<p>A school printer has run out of black ink, so it prints black text using only cyan, magenta and yellow. The text comes out dark brown. Why?</p>',
        options: [
          { text: 'Real inks are not perfect absorbers, so C + M + Y makes a muddy dark brown, not pure black: that is why printers add a black (K) ink', why: 'K exists for exactly this reason (and to save colour ink).' },
          { text: 'Printers mix colours by adding light', why: 'That is screens (RGB). Paper absorbs light.' },
          { text: 'The paper is brown', why: 'White paper is assumed.' },
          { text: 'The printer is set to 72 DPI', why: 'DPI affects sharpness, not colour.' }
        ],
        answer: 0,
        hint: 'Subtractive colour, and real-world inks.'
      },
      {
        id: 'prnt-code',
        title: 'RGB to CMYK',
        instructions: `<p>Write <code>toCMYK(r, g, b)</code> using the simple formula: scale each channel to 0..1; <code>k = 1 − max(R, G, B)</code>; if <code>k</code> is 1 return <code>[0, 0, 0, 100]</code>; otherwise <code>c = (1 − R − k) / (1 − k)</code> and likewise <code>m</code> from G and <code>y</code> from B. Return percentages rounded to whole numbers. Then write <code>costPerPage(price, pages)</code> in cents, rounded to one decimal.</p>`,
        starter: `function toCMYK(r, g, b) {
}

function costPerPage(price, pages) {
}

console.log(toCMYK(255, 0, 0), toCMYK(0, 0, 0), costPerPage(30, 300));`,
        solution: `function toCMYK(r, g, b) {
  const R = r / 255, G = g / 255, B = b / 255;
  const k = 1 - Math.max(R, G, B);
  if (k === 1) return [0, 0, 0, 100];
  const c = (1 - R - k) / (1 - k), m = (1 - G - k) / (1 - k), y = (1 - B - k) / (1 - k);
  return [c, m, y, k].map((v) => Math.round(v * 100));
}

function costPerPage(price, pages) {
  return Math.round(price / pages * 100 * 10) / 10;
}

console.log(toCMYK(255, 0, 0), toCMYK(0, 0, 0), costPerPage(30, 300));`,
        tests: `
          test('red', () => assertEqual(toCMYK(255, 0, 0).join(), '0,100,100,0'));
          test('black', () => assertEqual(toCMYK(0, 0, 0).join(), '0,0,0,100'));
          test('white', () => assertEqual(toCMYK(255, 255, 255).join(), '0,0,0,0'));
          test('teal', () => assertEqual(toCMYK(63, 154, 143).join(), '59,0,7,40'));
          test('cost per page', () => { assertEqual(costPerPage(30, 300), 10); assertEqual(costPerPage(80, 3000), 2.7); });
        `,
        hint: 'Find k first; the other three are each divided by (1 − k).'
      }
    ],
    quiz: [
      { q: 'A laser printer fixes toner to paper with…', options: ['Liquid droplets', 'A hot fuser that melts it', 'Glue', 'Ultraviolet light'], answer: 1, explain: 'Charged drum, toner, then heat.' },
      { q: 'Printers use CMYK because…', options: ['Ink absorbs light (subtractive colour)', 'It is cheaper to spell', 'Screens use it too', 'It has more pixels'], answer: 0, explain: 'Screens use additive RGB.' },
      { q: 'Why add black (K) ink?', options: ['C + M + Y makes muddy brown, and black text is common', 'For laser printers only', 'To make paper white', 'For 3D printers'], answer: 0, explain: 'Also saves coloured ink.' },
      { q: 'Software that turns a 3D model into printer instructions is a…', options: ['Compiler', 'Slicer', 'Driver', 'Codec'], answer: 1, explain: 'It writes G-code.' },
      { q: 'What does a DAC do?', options: ['Turns digital samples into an analogue voltage', 'Records sound', 'Compresses music', 'Charges headphones'], answer: 0, explain: 'Digital-to-analogue converter.' },
      { q: 'A big reason wired headphones are used for music production is…', options: ['Bluetooth adds noticeable delay', 'Wired ones are louder', 'Bluetooth cannot play music', 'Wires are cheaper'], answer: 0, explain: 'Often 100 to 300 ms.' }
    ],
    project: {
      id: 'prnt-project',
      title: 'A tiny G-code interpreter',
      instructions: `<p>3D printers and CNC machines follow G-code. Write <code>runGcode(lines)</code> that simulates a print head starting at X 0, Y 0 with no filament used. Handle:</p>
        <ul>
          <li><code>G0 X.. Y..</code>: move without printing (either coordinate may be missing: keep the old one).</li>
          <li><code>G1 X.. Y.. E..</code>: move while printing; add the straight-line distance moved to <code>printed</code>; <code>E</code> adds to <code>filament</code>.</li>
          <li>Lines starting with <code>;</code> are comments; ignore blank lines and unknown commands.</li>
        </ul>
        <p>Return <code>{ x, y, printed, filament }</code> with <code>printed</code> and <code>filament</code> rounded to two decimals.</p>`,
      starter: `function runGcode(lines) {
}

console.log(runGcode(['; a 10 mm square', 'G0 X10 Y10', 'G1 X20 E0.5', 'G1 Y20 E0.5', 'G1 X10 E0.5', 'G1 Y10 E0.5']));`,
      solution: `function runGcode(lines) {
  let x = 0, y = 0, printed = 0, filament = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith(';')) continue;
    const [cmd, ...args] = line.split(/\\s+/);
    if (cmd !== 'G0' && cmd !== 'G1') continue;
    const v = {};
    for (const a of args) v[a[0].toUpperCase()] = parseFloat(a.slice(1));
    const nx = 'X' in v ? v.X : x, ny = 'Y' in v ? v.Y : y;
    if (cmd === 'G1') { printed += Math.hypot(nx - x, ny - y); filament += v.E || 0; }
    x = nx; y = ny;
  }
  return { x, y, printed: Math.round(printed * 100) / 100, filament: Math.round(filament * 100) / 100 };
}

console.log(runGcode(['; a 10 mm square', 'G0 X10 Y10', 'G1 X20 E0.5', 'G1 Y20 E0.5', 'G1 X10 E0.5', 'G1 Y10 E0.5']));`,
      tests: `
        test('a square', () => assertEqual(JSON.stringify(runGcode(['; a 10 mm square', 'G0 X10 Y10', 'G1 X20 E0.5', 'G1 Y20 E0.5', 'G1 X10 E0.5', 'G1 Y10 E0.5'])), JSON.stringify({ x: 10, y: 10, printed: 40, filament: 2 })));
        test('travel moves do not print', () => assertEqual(runGcode(['G0 X100 Y100']).printed, 0));
        test('diagonal', () => assertEqual(runGcode(['G1 X3 Y4 E1']).printed, 5));
        test('unknown and blank lines ignored', () => assertEqual(JSON.stringify(runGcode(['', 'M104 S200', 'G1 X1'])), JSON.stringify({ x: 1, y: 0, printed: 1, filament: 0 })));
      `,
      hint: 'Split each line on spaces; the first word is the command, the rest are letter + number pairs.'
    }
  });
})();
