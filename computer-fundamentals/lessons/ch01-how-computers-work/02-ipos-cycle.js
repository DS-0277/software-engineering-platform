(function () {
  var station = `function runStation(readings, limit) {
  const history = [];                       // STORE: keep every reading
  const alerts = [];
  for (const r of readings) {               // INPUT: one reading at a time
    history.push(r);
    const last3 = history.slice(-3);        // PROCESS: average of the last 3
    const avg = last3.reduce((a, b) => a + b, 0) / last3.length;
    if (avg > limit) alerts.push('ALERT avg ' + avg.toFixed(1)); // OUTPUT
  }
  return { history, alerts };
}`;

  window.LESSONS.push({
    id: 'ipos-cycle',
    title: 'Input, Process, Store, Output',
    summary: 'Every computer job follows the same four steps. Follow a single keypress from your finger to the screen, learn why memory and storage are different things (and what "Save" really does), and see how sensors, loops and analog signals fit in.',
    sections: [
      {
        heading: 'Four steps for every job',
        html: `
          <p>Whatever a computer is doing, it is running the same cycle again and again:</p>
          <ol>
            <li><b>Input:</b> data comes in. A keypress, a mouse move, a photo from the camera, a packet from the network, a reading from a temperature sensor.</li>
            <li><b>Process:</b> the CPU (and sometimes the GPU) follows instructions that work on the data: compare, calculate, decide.</li>
            <li><b>Store:</b> results are kept, briefly in memory (RAM) or for good in storage (an SSD).</li>
            <li><b>Output:</b> something comes out. Pixels on the screen, sound from the speakers, a file sent over the network, a motor that turns.</li>
          </ol>
          <p>This is often shortened to <b>IPO</b> or <b>IPOS</b>. It is a simple model, but it is a very good first question to ask about any system: <i>what comes in, what happens to it, what is kept, and what goes out?</i></p>`
      },
      {
        heading: 'Following one keypress',
        html: `
          <p>Pressing the letter <b>K</b> in a document feels instant, but it travels through every part of the computer. The scene below walks through it step by step:</p>
          <ol>
            <li>The keyboard's own little chip (firmware) notices a key closed and sends a code over USB or Bluetooth.</li>
            <li>The computer gets an <b>interrupt</b>: a signal that says "something happened, deal with it" (Chapter 9).</li>
            <li>The operating system's keyboard driver turns the code into the letter "k" and passes it to the app that has focus.</li>
            <li>The app <b>processes</b> it: it adds "k" to the document in <b>RAM</b>.</li>
            <li>The app asks for the text to be drawn; the GPU turns letters into pixels and the screen shows them.</li>
          </ol>
          <p>All of that takes a few thousandths of a second. Notice that nothing has been written to the <b>storage</b> yet.</p>`
      },
      {
        heading: 'Memory versus storage',
        html: `
          <p>The "store" step has two very different places, and mixing them up causes a lot of confusion:</p>
          <table class="tbl">
            <tr><th></th><th>Memory (RAM)</th><th>Storage (SSD, hard drive)</th></tr>
            <tr><td><b>Keeps data when power is off?</b></td><td>No (it is <i>volatile</i>)</td><td>Yes (it is <i>non-volatile</i>)</td></tr>
            <tr><td><b>Speed</b></td><td>Very fast (nanoseconds)</td><td>Much slower (microseconds to milliseconds)</td></tr>
            <tr><td><b>Typical size</b></td><td>8 to 64 GB</td><td>256 GB to several TB</td></tr>
            <tr><td><b>Used for</b></td><td>Programs and data in use right now</td><td>Files, apps and the operating system, for later</td></tr>
          </table>
          <p>When you open a document, it is <b>copied</b> from storage into RAM. Every change you type changes the copy in RAM. Pressing <b>Save</b> writes the RAM copy back to storage. That is why a power cut loses your unsaved work: it was only ever in RAM. Apps with "autosave" simply press Save for you every few seconds.</p>
          <p>Try it in the widget: type, save, then cut the power.</p>`,
        tip: 'Think of RAM as your desk (fast to reach, cleared every evening) and storage as the filing cabinet (big, slower, keeps things for years).'
      },
      {
        heading: 'Loops, sensors and real time',
        html: `
          <p>Many computers run the cycle in a tight loop, forever:</p>
          <ul>
            <li>A <b>game</b> reads the controller, updates the world and draws a frame, 60 or more times a second.</li>
            <li>A <b>thermostat</b> reads the temperature every few seconds, compares it with the target, and switches the heating on or off.</li>
            <li>A car's <b>anti-lock brakes</b> read wheel speeds hundreds of times a second and pulse the brakes before a wheel locks.</li>
          </ul>
          <p>When the output must arrive within a fixed time to be useful (brakes, pacemakers, aircraft controls), the system is called <b>real-time</b>. Its programs are designed so the worst case is always fast enough, not just the average.</p>`,
        examples: [
          {
            code: station + `

// Readings from a temperature sensor, once a minute (°C)
const result = runStation([21, 22, 24, 27, 29, 30, 26, 22], 25);
console.log('stored:', result.history.length, 'readings');
console.log(result.alerts);`
          }
        ]
      },
      {
        heading: 'Analog in, digital inside',
        html: `
          <p>The world is <b>analog</b>: temperature, sound and light change smoothly. Computers are <b>digital</b>: inside, everything is a number made of bits. So the edges of the cycle need converters:</p>
          <ul>
            <li>An <b>ADC</b> (analog-to-digital converter) measures a smooth signal many times a second and turns each measurement into a number. Your microphone and camera do this.</li>
            <li>A <b>DAC</b> (digital-to-analog converter) does the reverse: it turns numbers back into a smooth voltage, for example to drive headphones.</li>
          </ul>
          <p>How often you measure (the <b>sample rate</b>) and how precisely (the <b>bit depth</b>) decide the quality. You will see exactly how in the media lesson of Chapter 2.</p>`
      }
    ],
    mistakes: [
      'Thinking typing writes to the SSD: your changes live in RAM until you (or autosave) press Save.',
      'Calling the storage "memory" when buying a phone or laptop: they are different parts with different jobs.',
      'Thinking more RAM keeps your files safer: RAM is wiped at power-off no matter how much you have.',
      'Forgetting the cycle runs constantly: even an idle computer is processing inputs (timers, network, sensors).'
    ],
    recap: [
      'Every job is input, process, store, output, usually in a loop.',
      'A keypress travels from the keyboard firmware, through an interrupt, the driver and the app, to the GPU and screen.',
      'RAM is fast and volatile; storage is slower and keeps data with the power off.',
      '"Save" copies your work from RAM to storage; a power cut loses anything not saved.',
      'Sensors and speakers sit at the analog edge; ADCs and DACs convert between smooth signals and numbers.'
    ],
    exercises: [
      {
        id: 'ipo-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which step is it?',
        instructions: '<p>Sort each event in a music app into input, process, store or output.</p>',
        buckets: ['Input', 'Process', 'Store', 'Output'],
        items: [
          { text: 'You tap the play button', bucket: 'Input', why: 'Data from you into the computer.' },
          { text: 'The app decodes the compressed song into sound samples', bucket: 'Process', why: 'The CPU works on the data.' },
          { text: 'The song is downloaded and kept for offline listening', bucket: 'Store', why: 'Saved to storage for later.' },
          { text: 'Sound comes out of your headphones', bucket: 'Output', why: 'Out of the computer, into the world.' },
          { text: 'The app picks the next song based on what you skipped', bucket: 'Process', why: 'A decision made by the program.' },
          { text: 'The microphone hears you say "next song"', bucket: 'Input', why: 'A sensor bringing data in.' },
          { text: 'The album cover appears on screen', bucket: 'Output', why: 'Pixels shown to you.' },
          { text: 'Your playlist is kept in RAM while you edit it', bucket: 'Store', why: 'Short-term storage in memory.' }
        ],
        hint: 'In, worked on, kept, or out?'
      },
      {
        id: 'ipo-order',
        kind: 'scenario',
        type: 'order',
        title: 'The journey of a keypress',
        instructions: '<p>Put the journey of one keypress in order.</p>',
        items: ['The keyboard\'s chip detects the key and sends a code', 'The computer receives an interrupt', 'The keyboard driver turns the code into a letter', 'The app adds the letter to the document in RAM', 'The GPU draws the letter and the screen shows it'],
        hint: 'From your finger to your eyes.'
      },
      {
        id: 'ipo-power',
        kind: 'scenario',
        type: 'choice',
        title: 'The power cut',
        instructions: '<p>You typed for 40 minutes in an app with no autosave and pressed Save once, after 10 minutes. The power goes off. What do you have when the computer starts again?</p>',
        options: [
          { text: 'Everything, because it was in memory', why: 'Memory (RAM) is wiped when the power goes off.' },
          { text: 'The first 10 minutes of work', why: 'Yes. Only what was saved to storage survives; the last 30 minutes were only in RAM.' },
          { text: 'Nothing, the file is gone', why: 'The saved version is on the SSD and survives.' },
          { text: 'Everything, because SSDs are fast', why: 'Speed has nothing to do with it; unsaved work never reached the SSD.' }
        ],
        answer: 1,
        hint: 'What did the Save button actually copy, and where to?'
      },
      {
        id: 'ipo-code',
        title: 'A thermostat, in code',
        instructions: `<p>Write <code>thermostat(temps, target)</code>. For each temperature reading in the array <code>temps</code>, decide what the heater should do and return the list of decisions:</p>
          <ul>
            <li><code>'ON'</code> if the reading is more than 0.5 below the target,</li>
            <li><code>'OFF'</code> if it is more than 0.5 above the target,</li>
            <li><code>'KEEP'</code> otherwise (inside the comfort band, leave the heater as it is).</li>
          </ul>
          <p>Input (the readings), process (the comparison) and output (the decisions) in a few lines.</p>`,
        starter: `function thermostat(temps, target) {
  // return an array with one decision per reading
}

console.log(thermostat([18, 19.8, 20, 20.4, 21], 20));`,
        solution: `function thermostat(temps, target) {
  return temps.map((t) => {
    if (t < target - 0.5) return 'ON';
    if (t > target + 0.5) return 'OFF';
    return 'KEEP';
  });
}

console.log(thermostat([18, 19.8, 20, 20.4, 21], 20));`,
        tests: `
          test('cold, comfortable and warm', () => assertEqual(thermostat([18, 20, 22], 20).join(','), 'ON,KEEP,OFF'));
          test('the band edges count as KEEP', () => assertEqual(thermostat([19.5, 20.5], 20).join(','), 'KEEP,KEEP'));
          test('just outside the band', () => assertEqual(thermostat([19.4, 20.6], 20).join(','), 'ON,OFF'));
          test('one decision per reading', () => assertEqual(thermostat([1, 2, 3, 4, 5], 3).length, 5));
          test('no readings, no decisions', () => assertEqual(thermostat([], 20).length, 0));
        `,
        hint: 'temps.map(...) gives one result per reading. Compare with target - 0.5 and target + 0.5.'
      }
    ],
    quiz: [
      { q: 'Which is an output?', options: ['A webcam picture coming in', 'A printed page', 'A mouse click', 'A sensor reading'], answer: 1, explain: 'It leaves the computer into the world.' },
      { q: 'Where are your changes kept while you type, before saving?', options: ['On the SSD', 'In RAM', 'In the keyboard', 'In the GPU'], answer: 1, explain: 'Save copies them to storage.' },
      { q: 'RAM is called volatile because…', options: ['It gets hot', 'It loses its contents when the power is off', 'It changes speed', 'It can explode'], answer: 1, explain: 'Storage is non-volatile.' },
      { q: 'What does an ADC do?', options: ['Turns a smooth analog signal into numbers', 'Adds two numbers', 'Draws pixels', 'Compresses files'], answer: 0, explain: 'Microphones and cameras need one.' },
      { q: 'A "real-time" system is one that…', options: ['Shows the current time', 'Must respond within a guaranteed time', 'Runs only in the daytime', 'Has no storage'], answer: 1, explain: 'Brakes and pacemakers cannot be late, even once.' },
      { q: 'A game draws 60 frames per second. How long does it have for each loop of input, process and output?', options: ['About 1.7 ms', 'About 16.7 ms', 'About 60 ms', 'One second'], answer: 1, explain: '1000 ms ÷ 60 ≈ 16.7 ms.' }
    ],
    project: {
      id: 'ipo-project',
      title: 'A weather station',
      instructions: `<p>A small weather station sends a temperature reading every minute. Write <code>runStation(readings, limit)</code> that runs the whole IPOS cycle and returns <code>{ history, alerts }</code>:</p>
        <ul>
          <li><b>Input:</b> go through <code>readings</code> one at a time.</li>
          <li><b>Store:</b> push every reading onto <code>history</code>.</li>
          <li><b>Process:</b> after storing it, work out the average of the <b>last three</b> readings in the history (or fewer, at the start).</li>
          <li><b>Output:</b> if that average is above <code>limit</code>, push the text <code>'ALERT avg '</code> followed by the average with one decimal place (use <code>avg.toFixed(1)</code>) onto <code>alerts</code>.</li>
        </ul>
        <p>Averaging smooths out one-off spikes, so a single bad reading does not set off an alarm.</p>`,
      starter: `function runStation(readings, limit) {
  const history = [];
  const alerts = [];
  // your loop here
  return { history, alerts };
}

console.log(runStation([21, 22, 24, 27, 29, 30, 26, 22], 25));`,
      solution: station + `

console.log(runStation([21, 22, 24, 27, 29, 30, 26, 22], 25));`,
      tests: `
        test('stores every reading', () => assertEqual(runStation([1, 2, 3, 4], 100).history.join(','), '1,2,3,4'));
        test('no alerts below the limit', () => assertEqual(runStation([20, 21, 22], 25).alerts.length, 0));
        test('alerts use the average of the last three', () => assertEqual(runStation([21, 22, 24, 27, 29, 30, 26, 22], 25).alerts.join('|'), 'ALERT avg 26.7|ALERT avg 28.7|ALERT avg 28.3|ALERT avg 26.0'));
        test('one spike does not trigger', () => assertEqual(runStation([20, 20, 32, 20, 20], 25).alerts.length, 0));
        test('the first reading averages over itself', () => assertEqual(runStation([30], 25).alerts.join(''), 'ALERT avg 30.0'));
      `,
      hint: 'history.slice(-3) gives the last three (or fewer). Add them with reduce and divide by the length of that slice.'
    }
  });
})();
