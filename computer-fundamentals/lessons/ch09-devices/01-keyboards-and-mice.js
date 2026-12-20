(function () {
  window.LESSONS.push({
    id: 'keyboards-and-mice',
    title: 'Keyboards, Mice and Touchpads',
    summary: 'How your fingers become data: the key matrix and scanning inside a keyboard, scan codes and how the operating system turns them into characters with a keyboard layout, mechanical versus membrane switches, polling rate and latency, how an optical mouse measures movement (DPI and sensitivity), touchpads and gestures, and wired versus wireless.',
    sections: [
      {
        heading: 'Inside a keyboard',
        html: `
          <p>A keyboard has about 100 keys, but wiring each to its own pin would need 100 wires. Instead the switches sit on a grid, a <b>key matrix</b>: rows and columns of wires with a switch where each row crosses a column.</p>
          <p>A small microcontroller inside <b>scans</b> the matrix hundreds of times a second: it powers one row at a time and checks which columns see the signal. If row 2 is powered and column 5 lights up, the key at (2, 5) is down.</p>
          <p>Two details matter for gamers and fast typists:</p>
          <ul>
            <li><b>Debouncing</b>: a metal contact bounces for a few milliseconds when pressed, so the controller waits for the signal to settle before counting one press.</li>
            <li><b>Ghosting and rollover</b>: pressing some combinations of three keys on a simple matrix makes a fourth look pressed. Diodes on each switch fix this; "N-key rollover" means any number of keys can be held at once.</li>
          </ul>`
      },
      {
        heading: 'Scan codes and layouts',
        html: `
          <p>The keyboard does not send letters. It sends a <b>scan code</b> for the key position: "the key in row 3, fourth from the left went down", then later "it went up". USB keyboards report these as HID usage codes.</p>
          <p>The operating system turns positions into characters with a <b>keyboard layout</b>. The same physical key types <code>Q</code> on a US QWERTY layout, <code>A</code> on a French AZERTY layout, and <code>'</code> on a Dvorak layout. That is why changing the layout in Settings changes what every key types, without touching the hardware.</p>
          <p>The OS also handles <b>modifiers</b> (Shift, Ctrl, Alt or Option, Cmd or Win), key repeat when you hold a key, and input methods for languages such as Chinese or Japanese, where several keys build one character.</p>`,
        examples: [
          {
            code: `// The same key positions, two layouts
const US = { 16: 'q', 17: 'w', 30: 'a', 44: 'z' };
const FR = { 16: 'a', 17: 'z', 30: 'q', 44: 'w' };
const pressed = [16, 17, 30, 44];               // scan codes from the keyboard
console.log('US layout:', pressed.map((c) => US[c]).join(''));
console.log('French layout:', pressed.map((c) => FR[c]).join(''));`
          }
        ]
      },
      {
        heading: 'Switches, polling and latency',
        html: `
          <ul>
            <li><b>Membrane</b> keyboards press a rubber dome onto contacts printed on plastic sheets: cheap, quiet and soft.</li>
            <li><b>Scissor</b> switches (most laptops) add a small hinge for a stable, short press.</li>
            <li><b>Mechanical</b> keyboards have an individual switch with a spring under every key, in different feels: linear, tactile (a bump) or clicky. They last for tens of millions of presses.</li>
            <li><b>Optical and Hall-effect</b> switches detect the key with light or a magnet, with no contact to wear or bounce.</li>
          </ul>
          <p>The computer asks the keyboard for news at its <b>polling rate</b>: a basic USB keyboard 125 times a second (every 8 ms), gaming keyboards and mice 1,000 Hz (1 ms) or more. Total input latency adds scanning, debouncing, polling, the OS and the app, and the screen redraw: typically 10 to 50 ms from press to pixels.</p>`
      },
      {
        heading: 'How a mouse measures movement',
        html: `
          <p>An optical mouse is a tiny camera. An LED or laser lights the surface, and a sensor takes thousands of small pictures a second. A chip compares each picture with the previous one to work out how far the pattern moved, and sends <b>counts</b> of movement in X and Y.</p>
          <p><b>DPI</b> (or CPI, counts per inch) is how many counts the mouse sends per inch moved. At 800 DPI, one inch of movement is 800 counts. The OS then multiplies by its <b>sensitivity</b> setting, often with <b>acceleration</b> (fast movements go further than slow ones), to decide how many pixels the pointer moves.</p>
          <p>Higher DPI is not automatically better: it means the pointer moves further for the same hand movement. Many gamers use 400 to 1,600 DPI and turn acceleration off so the same hand movement always gives the same result.</p>`
      },
      {
        heading: 'Touchpads and wireless',
        html: `
          <p>A <b>touchpad</b> is a grid of electrodes that senses the small change in capacitance where a finger touches (like a touchscreen, lesson 3), so it can track several fingers at once. The driver turns patterns into <b>gestures</b>: two fingers to scroll, pinch to zoom, three or four fingers to switch apps. Palm rejection ignores the side of your hand.</p>
          <p><b>Wireless</b> keyboards and mice use either <b>Bluetooth</b> (no dongle, pairs with phones and tablets too, slightly more latency) or a <b>2.4 GHz USB receiver</b> (lower latency, used by gaming mice). Batteries last months because the devices sleep between key presses.</p>`
      }
    ],
    mistakes: [
      'Thinking the keyboard sends letters: it sends key positions, and the OS layout chooses the letter.',
      'Typing a password after the layout changed by accident (Alt+Shift on Windows), so it comes out wrong.',
      'Buying the highest DPI mouse and then turning sensitivity right down to make it usable.',
      'Blaming the keyboard for missed key combinations that are really ghosting on a cheap matrix.'
    ],
    recap: [
      'Keys sit on a scanned matrix; debouncing and diodes make presses reliable.',
      'Keyboards send scan codes; the OS layout turns them into characters.',
      'Membrane, scissor, mechanical and optical switches feel and last differently.',
      'Polling rate (125 to 1,000+ Hz) is part of input latency.',
      'Optical mice compare surface images; DPI × OS sensitivity sets pointer speed.'
    ],
    exercises: [
      {
        id: 'kbd-est',
        kind: 'estimate',
        title: 'Across the screen',
        instructions: '<p>A mouse is set to 800 DPI and the OS moves the pointer one pixel per count (no acceleration). How many <b>inches</b> of hand movement take the pointer across a 2,560-pixel-wide screen?</p>',
        answer: 3.2,
        range: [3.2, 3.2],
        unit: 'inches',
        steps: '2,560 pixels ÷ 800 counts per inch = <b>3.2 inches</b> (about 8 cm).',
        hint: 'Pixels ÷ counts per inch.'
      },
      {
        id: 'kbd-order',
        kind: 'scenario',
        type: 'order',
        title: 'From key press to letter on screen',
        instructions: '<p>Put the steps in order.</p>',
        items: [
          'The switch closes where a row and column cross',
          'The keyboard controller finds it while scanning and waits for debouncing',
          'The computer polls the keyboard and receives the scan code',
          'The OS keyboard layout turns the scan code into a character',
          'The app receives the character and the screen redraws'
        ],
        hint: 'Hardware first, then the OS, then the app.'
      },
      {
        id: 'kbd-code',
        title: 'Scan a key matrix',
        instructions: `<p>A 3 × 4 matrix: <code>keys</code> is an array of 3 rows, each an array of 4 key names. <code>scan(keys, down)</code> receives <code>down</code>, a function <code>(row, col) => boolean</code> telling whether that switch is closed. Scan row by row, column by column, and return the names of the pressed keys in scan order. Then write <code>type(keys, down, layout)</code> that maps each pressed key name through the <code>layout</code> object (keep the name if it is not in the layout) and joins them into a string.</p>`,
        starter: `function scan(keys, down) {
}

function type(keys, down, layout) {
}

const keys = [['K1', 'K2', 'K3', 'K4'], ['K5', 'K6', 'K7', 'K8'], ['K9', 'K10', 'K11', 'K12']];
const down = (r, c) => (r === 0 && c === 1) || (r === 2 && c === 3);
console.log(scan(keys, down), type(keys, down, { K2: 'h', K12: 'i' }));`,
        solution: `function scan(keys, down) {
  const out = [];
  for (let r = 0; r < keys.length; r++)
    for (let c = 0; c < keys[r].length; c++)
      if (down(r, c)) out.push(keys[r][c]);
  return out;
}

function type(keys, down, layout) {
  return scan(keys, down).map((k) => (k in layout ? layout[k] : k)).join('');
}

const keys = [['K1', 'K2', 'K3', 'K4'], ['K5', 'K6', 'K7', 'K8'], ['K9', 'K10', 'K11', 'K12']];
const down = (r, c) => (r === 0 && c === 1) || (r === 2 && c === 3);
console.log(scan(keys, down), type(keys, down, { K2: 'h', K12: 'i' }));`,
        tests: `
          const keys = [['K1', 'K2', 'K3', 'K4'], ['K5', 'K6', 'K7', 'K8'], ['K9', 'K10', 'K11', 'K12']];
          test('two keys', () => assertEqual(scan(keys, (r, c) => (r === 0 && c === 1) || (r === 2 && c === 3)).join(), 'K2,K12'));
          test('nothing pressed', () => assertEqual(scan(keys, () => false).length, 0));
          test('scan order', () => assertEqual(scan(keys, (r, c) => c === 0).join(), 'K1,K5,K9'));
          test('layout', () => assertEqual(type(keys, (r, c) => (r === 0 && c === 1) || (r === 2 && c === 3), { K2: 'h', K12: 'i' }), 'hi'));
          test('unmapped key kept', () => assertEqual(type(keys, (r, c) => r === 1 && c === 0, {}), 'K5'));
        `,
        hint: 'Two nested loops over rows and columns.'
      }
    ],
    quiz: [
      { q: 'A keyboard sends the computer…', options: ['Letters', 'Scan codes for key positions', 'Fonts', 'Pixels'], answer: 1, explain: 'The OS layout picks the character.' },
      { q: 'Why is a key matrix used?', options: ['It looks nice', 'It needs far fewer wires than one per key', 'It makes keys louder', 'It is required by USB'], answer: 1, explain: 'Rows × columns.' },
      { q: 'Debouncing deals with…', options: ['A contact bouncing for a few ms when pressed', 'Dust under keys', 'Wireless interference', 'Fast typists'], answer: 0, explain: 'One press, counted once.' },
      { q: 'A polling rate of 1,000 Hz means the computer checks the device every…', options: ['1 second', '8 ms', '1 ms', '1 µs'], answer: 2, explain: '1 ÷ 1000 s.' },
      { q: 'An optical mouse measures movement by…', options: ['A rolling ball', 'Comparing thousands of tiny pictures of the surface', 'GPS', 'Measuring air pressure'], answer: 1, explain: 'A small camera.' },
      { q: 'Changing the keyboard layout from US to French…', options: ['Requires a new keyboard', 'Changes which character each key position types', 'Changes the scan codes', 'Breaks USB'], answer: 1, explain: 'Software mapping.' }
    ],
    project: {
      id: 'kbd-project',
      title: 'Input latency budget',
      instructions: `<p>Write <code>latency(parts)</code> that adds up an input chain in milliseconds and reports where the time goes. <code>parts</code> has: <code>scanHz</code> (keyboard matrix scan rate), <code>debounceMs</code>, <code>pollHz</code> (USB polling rate), <code>osMs</code>, <code>appMs</code>, <code>refreshHz</code> (screen). On average you wait half a period for each periodic step (scan, poll, screen refresh). Return <code>{ total, biggest }</code>: total rounded to one decimal, and the name of the largest single part (<code>'scan'</code>, <code>'debounce'</code>, <code>'poll'</code>, <code>'os'</code>, <code>'app'</code> or <code>'screen'</code>).</p>`,
      starter: `function latency(parts) {
}

console.log(latency({ scanHz: 1000, debounceMs: 5, pollHz: 125, osMs: 2, appMs: 8, refreshHz: 60 }));`,
      solution: `function latency(parts) {
  const half = (hz) => 1000 / hz / 2;
  const items = {
    scan: half(parts.scanHz), debounce: parts.debounceMs, poll: half(parts.pollHz),
    os: parts.osMs, app: parts.appMs, screen: half(parts.refreshHz)
  };
  let total = 0, biggest = null;
  for (const [k, v] of Object.entries(items)) {
    total += v;
    if (biggest === null || v > items[biggest]) biggest = k;
  }
  return { total: Math.round(total * 10) / 10, biggest };
}

console.log(latency({ scanHz: 1000, debounceMs: 5, pollHz: 125, osMs: 2, appMs: 8, refreshHz: 60 }));`,
      tests: `
        const base = { scanHz: 1000, debounceMs: 5, pollHz: 125, osMs: 2, appMs: 8, refreshHz: 60 };
        test('office setup', () => assertEqual(JSON.stringify(latency(base)), JSON.stringify({ total: 27.8, biggest: 'screen' })));
        test('gaming setup', () => assertEqual(latency(Object.assign({}, base, { pollHz: 1000, refreshHz: 240, debounceMs: 1 })).total, 14.1));
        test('slow app dominates', () => assertEqual(latency(Object.assign({}, base, { appMs: 40 })).biggest, 'app'));
      `,
      hint: 'Half a period is 1000 ÷ Hz ÷ 2 ms. Build an object of the six parts, then sum and find the largest.'
    }
  });
})();
