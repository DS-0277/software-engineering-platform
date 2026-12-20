(function () {
  window.LESSONS.push({
    id: 'touch-and-sensors',
    title: 'Touchscreens, Cameras and Sensors',
    summary: 'The inputs that make phones and laptops aware of the world: how a capacitive touchscreen finds your fingers, styluses, how a camera sensor turns light into numbers (pixels, the Bayer filter, megapixels), microphones, and the motion, location and other sensors (accelerometer, gyroscope, magnetometer, GPS, proximity, light, fingerprint and face ID) and how apps ask permission to use them.',
    sections: [
      {
        heading: 'Capacitive touchscreens',
        html: `
          <p>Under the glass of a phone is a transparent grid of electrodes in rows and columns. Each crossing works like a tiny <b>capacitor</b> that stores a little charge. Your finger conducts electricity, so when it comes close it pulls some of that charge away. A controller scans the grid (like a keyboard matrix) many times a second, finds the crossings whose value dropped, and calculates the centre of each touch, even between electrodes.</p>
          <p>Because it measures every crossing, it can track many fingers at once (<b>multi-touch</b>). It is also why a gloved finger or a pen does not work: neither conducts. Older <b>resistive</b> screens, which needed a press, used two flexible layers touching.</p>
          <p>A <b>stylus</b> such as the Apple Pencil is active: it sends its own signal for exact position, plus pressure and tilt, and the screen ignores the palm resting on it.</p>`
      },
      {
        heading: 'Camera sensors',
        html: `
          <p>A camera sensor (CMOS) is a grid of millions of light-sensitive <b>photosites</b>. Each turns incoming light into an electric charge, which is measured and converted into a number, a value for that pixel.</p>
          <p>Photosites only measure brightness, not colour. So a <b>Bayer filter</b> covers them with a mosaic of tiny red, green and blue filters (twice as many green, because our eyes are most sensitive to it). The camera\'s image processor then guesses the two missing colours at every pixel from its neighbours (<b>demosaicing</b>).</p>
          <p><b>Megapixels</b> count photosites: 12 MP is 4,032 × 3,024. More megapixels allow bigger prints and cropping, but tiny photosites gather less light and are noisier in the dark. Phones make up for small sensors with <b>computational photography</b>: they combine many quick shots into one (night mode, HDR, portrait blur).</p>`
      },
      {
        heading: 'Microphones',
        html: `
          <p>A microphone has a thin membrane that vibrates with sound. In phones and laptops it is a tiny <b>MEMS</b> chip whose vibration changes a capacitance. An <b>analogue-to-digital converter</b> samples it, typically 48,000 times a second at 16 or 24 bits (Chapter 2).</p>
          <p>Devices often have several microphones; comparing them tells where a sound came from, so software can focus on your voice and cancel background noise (<b>beamforming</b>).</p>`
      },
      {
        heading: 'Motion and location sensors',
        html: `
          <table class="tbl">
            <tr><th>Sensor</th><th>Measures</th><th>Used for</th></tr>
            <tr><td><b>Accelerometer</b></td><td>Acceleration in 3 directions, including gravity</td><td>Rotating the screen, step counting, fall detection</td></tr>
            <tr><td><b>Gyroscope</b></td><td>Rotation speed around 3 axes</td><td>Games, camera stabilisation, AR</td></tr>
            <tr><td><b>Magnetometer</b></td><td>The Earth\'s magnetic field</td><td>Compass, map direction</td></tr>
            <tr><td><b>Barometer</b></td><td>Air pressure</td><td>Altitude, counting floors climbed</td></tr>
            <tr><td><b>GPS / GNSS</b></td><td>Timing signals from satellites</td><td>Position to a few metres</td></tr>
            <tr><td><b>Proximity and light</b></td><td>Something close to the screen; room brightness</td><td>Screen off during calls; auto-brightness</td></tr>
          </table>
          <p>Most are tiny MEMS chips: microscopic moving structures etched into silicon. The accelerometer, for example, is a minute weight on springs; when the phone moves, the weight lags behind, and the change in capacitance gives the acceleration. Software fuses several sensors (<b>sensor fusion</b>) for a steady estimate of orientation.</p>
          <p>GPS receivers measure how long signals take to arrive from at least four satellites; since radio travels at the speed of light, a timing error of just 10 nanoseconds is 3 metres.</p>`
      },
      {
        heading: 'Biometrics and privacy',
        html: `
          <p><b>Fingerprint sensors</b> read the ridges of your finger (capacitive, optical or ultrasonic). <b>Face ID</b> projects tens of thousands of invisible infrared dots and reads their pattern to build a 3D map of your face. Both store a mathematical template, not a picture, inside a secure part of the chip, and never send it to the app.</p>
          <p>Cameras, microphones and location reveal a lot about you, so operating systems make apps <b>ask permission</b> and show indicators (a green or orange dot on phones, a light next to a laptop camera) while they are in use. Check app permissions in Settings now and then.</p>`
      }
    ],
    mistakes: [
      'Expecting a touchscreen to work with ordinary gloves or a plastic pen.',
      'Choosing a phone by megapixels alone: sensor size and processing matter more.',
      'Thinking Face ID or a fingerprint sends your face or finger image to apps.',
      'Granting every app location "always" when "while using" is enough.'
    ],
    recap: [
      'Capacitive touchscreens scan a grid of electrodes for the charge a finger steals.',
      'Camera sensors count light at each photosite; a Bayer filter and demosaicing add colour.',
      'MEMS microphones and an ADC turn sound into samples; several mics allow beamforming.',
      'Accelerometer, gyroscope, magnetometer, barometer and GPS sense motion and position.',
      'Biometric templates stay in secure hardware; permissions control apps\' access.'
    ],
    exercises: [
      {
        id: 'touch-est',
        kind: 'estimate',
        title: 'Size of a raw photo',
        instructions: '<p>A 12-megapixel camera records 12 bits per photosite in its RAW file (no compression). About how many <b>MB</b> is one RAW photo?</p>',
        answer: 18,
        range: [17, 19],
        unit: 'MB',
        steps: '12,000,000 photosites × 12 bits = 144,000,000 bits ÷ 8 = 18,000,000 bytes ≈ <b>18 MB</b>. A JPEG of the same photo is around 3 MB.',
        hint: 'Photosites × bits ÷ 8 = bytes.'
      },
      {
        id: 'touch-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which sensor?',
        instructions: '<p>Which sensor makes each feature work?</p>',
        buckets: ['Accelerometer', 'Gyroscope', 'Magnetometer', 'GPS', 'Proximity'],
        items: [
          { text: 'The screen turns sideways when you rotate the phone', bucket: 'Accelerometer', why: 'It senses which way gravity pulls.' },
          { text: 'The map arrow points the way you are facing', bucket: 'Magnetometer', why: 'A compass.' },
          { text: 'The screen goes dark when you hold the phone to your ear', bucket: 'Proximity', why: 'Detects something close.' },
          { text: 'A running app records your route', bucket: 'GPS', why: 'Satellite positioning.' },
          { text: 'A racing game steers as you tilt and twist the phone smoothly', bucket: 'Gyroscope', why: 'Rotation speed.' }
        ],
        hint: 'Gravity, north, closeness, position, turning.'
      },
      {
        id: 'touch-code',
        title: 'Find the touches',
        instructions: `<p>A touch grid is an array of rows of numbers: the <b>drop</b> in charge at each crossing (0 means nothing). Write <code>touches(grid, threshold)</code> that returns the crossings above the threshold as <code>[row, col]</code> pairs, and <code>centre(grid, threshold)</code> that returns the weighted centre of all those crossings as <code>[row, col]</code> rounded to one decimal (weight = the value). Return <code>null</code> from <code>centre</code> if nothing is touched.</p>`,
        starter: `function touches(grid, threshold) {
}

function centre(grid, threshold) {
}

const g = [[0, 0, 0, 0], [0, 2, 6, 0], [0, 2, 6, 0], [0, 0, 0, 0]];
console.log(touches(g, 1), centre(g, 1));`,
        solution: `function touches(grid, threshold) {
  const out = [];
  grid.forEach((row, r) => row.forEach((v, c) => { if (v > threshold) out.push([r, c]); }));
  return out;
}

function centre(grid, threshold) {
  let sw = 0, sr = 0, sc = 0;
  for (const [r, c] of touches(grid, threshold)) { const w = grid[r][c]; sw += w; sr += r * w; sc += c * w; }
  if (!sw) return null;
  return [Math.round(sr / sw * 10) / 10, Math.round(sc / sw * 10) / 10];
}

const g = [[0, 0, 0, 0], [0, 2, 6, 0], [0, 2, 6, 0], [0, 0, 0, 0]];
console.log(touches(g, 1), centre(g, 1));`,
        tests: `
          const g = [[0, 0, 0, 0], [0, 2, 6, 0], [0, 2, 6, 0], [0, 0, 0, 0]];
          test('four crossings', () => assertEqual(JSON.stringify(touches(g, 1)), '[[1,1],[1,2],[2,1],[2,2]]'));
          test('centre leans to the stronger side', () => assertEqual(JSON.stringify(centre(g, 1)), '[1.5,1.8]'));
          test('threshold filters', () => assertEqual(touches(g, 3).length, 2));
          test('no touch', () => assertEqual(centre([[0, 0], [0, 0]], 1), null));
        `,
        hint: 'A weighted average: sum of position × value, divided by the sum of values.'
      }
    ],
    quiz: [
      { q: 'A capacitive touchscreen detects your finger because…', options: ['It presses two layers together', 'Your finger draws away a little electric charge', 'It feels heat', 'A camera watches it'], answer: 1, explain: 'That is why gloves do not work.' },
      { q: 'What does a Bayer filter do?', options: ['Blurs the background', 'Puts red, green and blue filters over the photosites so colour can be worked out', 'Removes noise', 'Compresses the photo'], answer: 1, explain: 'Then demosaicing fills in missing colours.' },
      { q: 'Which sensor rotates the screen when you turn the phone?', options: ['Barometer', 'Accelerometer', 'Microphone', 'Light sensor'], answer: 1, explain: 'It senses gravity.' },
      { q: 'GPS works out position by…', options: ['Asking the phone company', 'Timing signals from several satellites', 'Using the compass', 'Measuring air pressure'], answer: 1, explain: 'At least four satellites.' },
      { q: 'More megapixels on a tiny phone sensor can mean…', options: ['Always better photos', 'Smaller photosites that are noisier in the dark', 'Longer battery life', 'Faster charging'], answer: 1, explain: 'Sensor size and processing matter more.' },
      { q: 'Face ID stores…', options: ['Your photo in the cloud', 'A mathematical template in secure hardware on the device', 'Nothing', 'A video of you'], answer: 1, explain: 'Apps only learn "matched" or "not matched".' }
    ],
    project: {
      id: 'touch-project',
      title: 'A step counter from accelerometer data',
      instructions: `<p>An accelerometer gives samples <code>[x, y, z]</code> in m/s². Write:</p>
        <ul>
          <li><code>magnitude(s)</code>: √(x² + y² + z²), rounded to two decimals.</li>
          <li><code>countSteps(samples, threshold)</code>: count a step each time the magnitude rises <b>above</b> <code>threshold</code> after having been at or below it (a rising crossing). The first sample counts as "below" to start.</li>
          <li><code>orientation(s)</code>: return <code>'portrait'</code> if |y| is the largest component, <code>'landscape'</code> if |x| is, and <code>'flat'</code> if |z| is.</li>
        </ul>`,
      starter: `function magnitude(s) {
}

function countSteps(samples, threshold) {
}

function orientation(s) {
}

const walk = [[0, 9.8, 0.5], [0.5, 12.5, 1], [0, 9.6, 0], [0.4, 12.9, 0.8], [0, 9.7, 0.2], [0.3, 13.1, 1.2], [0, 9.8, 0]];
console.log(magnitude([0, 9.8, 0.5]), countSteps(walk, 11), orientation([0.2, 9.7, 1.1]));`,
      solution: `function magnitude(s) {
  return Math.round(Math.sqrt(s[0] * s[0] + s[1] * s[1] + s[2] * s[2]) * 100) / 100;
}

function countSteps(samples, threshold) {
  let steps = 0, above = false;
  for (const s of samples) {
    const m = magnitude(s);
    if (m > threshold && !above) { steps++; above = true; }
    else if (m <= threshold) above = false;
  }
  return steps;
}

function orientation(s) {
  const a = s.map(Math.abs);
  if (a[1] >= a[0] && a[1] >= a[2]) return 'portrait';
  if (a[0] >= a[2]) return 'landscape';
  return 'flat';
}

const walk = [[0, 9.8, 0.5], [0.5, 12.5, 1], [0, 9.6, 0], [0.4, 12.9, 0.8], [0, 9.7, 0.2], [0.3, 13.1, 1.2], [0, 9.8, 0]];
console.log(magnitude([0, 9.8, 0.5]), countSteps(walk, 11), orientation([0.2, 9.7, 1.1]));`,
      tests: `
        const walk = [[0, 9.8, 0.5], [0.5, 12.5, 1], [0, 9.6, 0], [0.4, 12.9, 0.8], [0, 9.7, 0.2], [0.3, 13.1, 1.2], [0, 9.8, 0]];
        test('magnitude', () => assertEqual(magnitude([0, 9.8, 0.5]), 9.81));
        test('three steps', () => assertEqual(countSteps(walk, 11), 3));
        test('staying high is one step', () => assertEqual(countSteps([[0, 12, 0], [0, 12.5, 0], [0, 13, 0]], 11), 1));
        test('orientation', () => { assertEqual(orientation([0.2, 9.7, 1.1]), 'portrait'); assertEqual(orientation([9.6, 0.3, 1]), 'landscape'); assertEqual(orientation([0.1, 0.2, 9.8]), 'flat'); });
      `,
      hint: 'Keep a flag for "currently above". Count only when it flips from false to true.'
    }
  });
})();
