(function () {
  window.LESSONS.push({
    id: 'usb-and-thunderbolt',
    title: 'USB, USB-C and Thunderbolt',
    summary: 'The ports you use every day: the difference between a connector (USB-A, USB-C) and what runs over it, the confusing USB speed names from USB 2.0 to USB4, USB Power Delivery and charging, Thunderbolt, docks and hubs, cables that look the same but are not, and alternate modes that carry video.',
    sections: [
      {
        heading: 'Connector versus protocol',
        html: `
          <p>Two different things are both called "USB":</p>
          <ul>
            <li>The <b>connector</b>: the plug shape. USB-A (the flat rectangle), USB-B (printers), Micro-USB (older phones) and <b>USB-C</b> (small, oval, reversible).</li>
            <li>The <b>protocol</b>: the rules and speed of the data, such as USB 2.0, USB 3.2 or USB4, plus extras like charging and video.</li>
          </ul>
          <p>USB-C is only a shape. A USB-C port might do slow USB 2.0 and nothing else, or 80 Gbit/s Thunderbolt 5 with video and 140 W charging. Look for the symbols or the spec sheet: a lightning bolt for Thunderbolt, a "D" shape for DisplayPort, numbers like 10 or 40 for Gbit/s.</p>`
      },
      {
        heading: 'USB speeds and names',
        html: `
          <p>USB names were renamed several times, so the same speed has several names. Speeds are in <b>gigabits</b> per second; divide by 8 (and expect a bit less) for gigabytes.</p>
          <table class="tbl">
            <tr><th>Speed</th><th>Names you will see</th><th>Real copy speed</th></tr>
            <tr><td>480 Mbit/s</td><td>USB 2.0, Hi-Speed</td><td>≈ 35 to 40 MB/s</td></tr>
            <tr><td>5 Gbit/s</td><td>USB 3.0 = USB 3.1 Gen 1 = USB 3.2 Gen 1 = "USB 5Gbps"</td><td>≈ 400 to 450 MB/s</td></tr>
            <tr><td>10 Gbit/s</td><td>USB 3.1 Gen 2 = USB 3.2 Gen 2 = "USB 10Gbps"</td><td>≈ 900 to 1,050 MB/s</td></tr>
            <tr><td>20 Gbit/s</td><td>USB 3.2 Gen 2×2 = "USB 20Gbps" (USB-C only)</td><td>≈ 2 GB/s</td></tr>
            <tr><td>40 Gbit/s</td><td>USB4 = "USB 40Gbps"; Thunderbolt 3 and 4</td><td>≈ 3 to 3.8 GB/s</td></tr>
            <tr><td>80 Gbit/s</td><td>USB4 Version 2.0 = "USB 80Gbps"; Thunderbolt 5 (up to 120 for video)</td><td>≈ 6+ GB/s</td></tr>
          </table>
          <p>A connection runs at the speed of its slowest part: port, cable or device. USB-A ports with a blue (or teal or red) tongue are usually 5 or 10 Gbit/s; black or white are often USB 2.0.</p>`,
        examples: [
          {
            code: `// time to copy 50 GB over different links (about 80% of the raw rate is usable)
const links = { 'USB 2.0': 0.48, 'USB 5Gbps': 5, 'USB 10Gbps': 10, 'USB4 / Thunderbolt 4': 40 };
for (const [name, gbit] of Object.entries(links)) {
  const seconds = 50 * 8 / (gbit * 0.8);
  console.log(name.padEnd(22), seconds >= 60 ? (seconds / 60).toFixed(1) + ' min' : seconds.toFixed(0) + ' s');
}`
          }
        ]
      },
      {
        heading: 'Power Delivery and charging',
        html: `
          <p>Plain USB ports supply little power: 2.5 W on USB 2.0, 4.5 W on USB 3. <b>USB Power Delivery</b> (USB PD) lets a charger and a device agree on a higher voltage over USB-C:</p>
          <table class="tbl">
            <tr><th>Voltage × current</th><th>Power</th><th>Typical use</th></tr>
            <tr><td>5 V × 3 A</td><td>15 W</td><td>Phones, earbuds</td></tr>
            <tr><td>9 V × 3 A</td><td>27 W</td><td>Fast phone charging</td></tr>
            <tr><td>20 V × 3 A</td><td>60 W</td><td>Small laptops (any USB-C cable)</td></tr>
            <tr><td>20 V × 5 A</td><td>100 W</td><td>Larger laptops (needs a 5 A "e-marked" cable)</td></tr>
            <tr><td>48 V × 5 A</td><td>240 W</td><td>Extended Power Range: gaming laptops, monitors</td></tr>
          </table>
          <p>Power is volts × amps. The device asks for what it can take, so a 100 W charger is safe for a phone. A weaker charger still works, just more slowly (or a big laptop may drain while working hard).</p>`
      },
      {
        heading: 'Thunderbolt, docks and video',
        html: `
          <p><b>Thunderbolt</b> (by Intel, now built on USB4) uses USB-C plugs and guarantees a lot: 40 Gbit/s, two 4K screens, PCIe tunnelling (so an external SSD or even a graphics card enclosure behaves almost like it is inside), and at least 15 W for accessories. Thunderbolt 5 raises this to 80 Gbit/s (120 for video). Macs and many Windows laptops have it.</p>
          <p>USB-C ports can also carry video through <b>DisplayPort Alt Mode</b>, sending a DisplayPort signal directly over some of the cable\'s wires. A <b>dock</b> plugs into one Thunderbolt or USB-C port and adds screens, Ethernet, USB ports and charging, so a laptop connects to a whole desk with one cable.</p>
          <p>A <b>hub</b> shares one port\'s bandwidth between several devices: four drives on one 10 Gbit/s hub share 10 Gbit/s.</p>`
      },
      {
        heading: 'Cables that look the same',
        html: `
          <p>USB-C cables look identical but differ inside:</p>
          <ul>
            <li><b>Charge-only or USB 2.0 cables</b> (often bundled with phones): fine for charging, slow for data, no video.</li>
            <li><b>Full-featured 10 or 20 Gbit/s</b> cables with extra high-speed wire pairs.</li>
            <li><b>40 or 80 Gbit/s</b> USB4 and Thunderbolt cables, usually short (up to about 1 m when passive) or active with chips inside.</li>
            <li><b>5 A cables</b> with an e-marker chip for 100 W or more.</li>
          </ul>
          <p>If an SSD is mysteriously slow or a monitor shows nothing, the cable is the first suspect. Newer cables carry logos stating speed and watts, such as "40Gbps 240W".</p>`
      }
    ],
    mistakes: [
      'Assuming every USB-C port is fast or carries video: check its symbol or spec.',
      'Using the phone\'s charging cable for a fast SSD or monitor and getting USB 2.0 speeds or no picture.',
      'Mixing up gigabits and gigabytes: 10 Gbit/s is about 1 GB/s, not 10 GB/s.',
      'Plugging many fast drives into one hub and expecting each to get full speed.'
    ],
    recap: [
      'USB-C is a connector shape; USB 2.0, USB 3.2, USB4 and Thunderbolt are protocols.',
      'Speeds: 480 Mbit/s, then 5, 10, 20, 40 and 80 Gbit/s; in practice 10 Gbit/s copies about 1 GB/s.',
      'USB PD negotiates up to 240 W; power = volts × amps.',
      'Thunderbolt and USB4 add PCIe tunnelling and video; docks give one-cable desks.',
      'Cables differ inside: the slowest of port, cable and device sets the speed.'
    ],
    exercises: [
      {
        id: 'usb-est',
        kind: 'estimate',
        title: 'Copy a photo library',
        instructions: '<p>You copy 50 GB of photos to an SSD over a USB 10Gbps link. Assuming about 80% of the link speed is usable, about how many <b>seconds</b> does it take?</p>',
        answer: 50,
        range: [40, 60],
        unit: 's',
        steps: '50 GB × 8 = 400 Gbit. Usable speed ≈ 10 × 0.8 = 8 Gbit/s. 400 ÷ 8 = <b>50 seconds</b>.',
        hint: 'Turn gigabytes into gigabits first (× 8).'
      },
      {
        id: 'usb-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is my monitor blank?',
        instructions: '<p>Lee plugs a USB-C monitor into their laptop\'s USB-C port with the cable from their phone charger. The monitor says "No signal", but the laptop charges from it. What is the most likely cause?</p>',
        options: [
          { text: 'The phone cable is USB 2.0 only: it carries power but not the high-speed pairs needed for DisplayPort Alt Mode', why: 'Charging works over any cable; video needs a full-featured one.' },
          { text: 'The monitor is broken', why: 'It is powering the laptop fine, so it is working.' },
          { text: 'The laptop needs more RAM', why: 'RAM has nothing to do with the video link.' },
          { text: 'USB-C can never carry video', why: 'It can, through DisplayPort Alt Mode or Thunderbolt.' }
        ],
        answer: 0,
        hint: 'Power works but data does not. What is different about the cable?'
      },
      {
        id: 'usb-code',
        title: 'The slowest link wins',
        instructions: `<p>Write <code>chainSpeed(parts)</code> where <code>parts</code> is a list such as <code>['USB 10Gbps', 'USB 2.0', 'USB4']</code> (port, cable, device). Return the effective speed in Gbit/s, the lowest of the parts. Names: <code>'USB 2.0'</code> 0.48, <code>'USB 5Gbps'</code> 5, <code>'USB 10Gbps'</code> 10, <code>'USB 20Gbps'</code> 20, <code>'USB4'</code> 40, <code>'Thunderbolt 4'</code> 40, <code>'Thunderbolt 5'</code> 80. Then write <code>copySeconds(gb, parts)</code> for the time to copy <code>gb</code> gigabytes at 80% of that speed, rounded to the nearest second.</p>`,
        starter: `function chainSpeed(parts) {
}

function copySeconds(gb, parts) {
}

console.log(chainSpeed(['USB4', 'USB 2.0', 'USB 10Gbps']), copySeconds(50, ['USB 10Gbps', 'USB4', 'USB 10Gbps']));`,
        solution: `const SPEED = { 'USB 2.0': 0.48, 'USB 5Gbps': 5, 'USB 10Gbps': 10, 'USB 20Gbps': 20, 'USB4': 40, 'Thunderbolt 4': 40, 'Thunderbolt 5': 80 };

function chainSpeed(parts) {
  return Math.min(...parts.map((p) => SPEED[p]));
}

function copySeconds(gb, parts) {
  return Math.round(gb * 8 / (chainSpeed(parts) * 0.8));
}

console.log(chainSpeed(['USB4', 'USB 2.0', 'USB 10Gbps']), copySeconds(50, ['USB 10Gbps', 'USB4', 'USB 10Gbps']));`,
        tests: `
          test('a slow cable ruins it', () => assertEqual(chainSpeed(['USB4', 'USB 2.0', 'USB 10Gbps']), 0.48));
          test('all fast', () => assertEqual(chainSpeed(['Thunderbolt 5', 'Thunderbolt 5', 'USB4']), 40));
          test('50 GB at 10Gbps', () => assertEqual(copySeconds(50, ['USB 10Gbps', 'USB4', 'USB 10Gbps']), 50));
          test('50 GB over USB 2.0', () => assertEqual(copySeconds(50, ['USB 2.0']), 1042));
        `,
        hint: "Look up each part's speed and take the minimum; then gigabytes × 8 ÷ usable gigabits per second."
      }
    ],
    quiz: [
      { q: 'USB-C is…', options: ['A speed', 'A connector shape', 'A brand of cable', 'Always Thunderbolt'], answer: 1, explain: 'Many protocols run over it.' },
      { q: '"USB 3.2 Gen 2" runs at…', options: ['5 Gbit/s', '10 Gbit/s', '20 Gbit/s', '40 Gbit/s'], answer: 1, explain: 'Also called USB 10Gbps.' },
      { q: 'About how fast is a 10 Gbit/s link in real megabytes per second?', options: ['About 100 MB/s', 'About 1,000 MB/s', 'About 10,000 MB/s', 'About 80,000 MB/s'], answer: 1, explain: 'Divide by 8, minus overhead.' },
      { q: 'USB PD at 20 V and 5 A gives…', options: ['25 W', '100 W', '20 W', '240 W'], answer: 1, explain: 'Watts = volts × amps.' },
      { q: 'What does Thunderbolt add over basic USB?', options: ['Only a different plug', 'Guaranteed high speed, PCIe tunnelling and video', 'Wireless charging', 'Nothing'], answer: 1, explain: 'It even runs external graphics cards.' },
      { q: 'An external SSD is copying at only 40 MB/s over USB-C. The likeliest culprit?', options: ['A USB 2.0 cable or port', 'The SSD is full of photos', 'The screen brightness', 'Too much RAM'], answer: 0, explain: '480 Mbit/s ≈ 40 MB/s.' }
    ],
    project: {
      id: 'usb-project',
      kind: 'decision',
      title: 'Set up a one-cable desk',
      instructions: `<p>Sam has a laptop with two Thunderbolt 4 ports and wants one cable at the desk to connect: two 4K monitors, wired Ethernet, a keyboard and mouse, a fast external SSD for video editing, and charging (the laptop\'s charger is 96 W).</p>`,
      prompts: [
        { label: 'What should Sam buy (dock, cable), and what should the specs say?', rows: 4 },
        { label: 'Where should the external SSD plug in, and why?', rows: 2 },
        { label: 'What could go wrong, and how would Sam spot it?', rows: 3 }
      ],
      checklist: [
        'A Thunderbolt 4 (or USB4) dock with two video outputs, Ethernet and USB',
        'Dock supplies at least about 90 to 100 W charging; a certified Thunderbolt cable',
        'The fast SSD on the laptop\'s second port or a Thunderbolt downstream port, not a shared USB hub port',
        'Mentions bandwidth sharing, cable quality and checking the monitors\' resolution and refresh rate'
      ],
      model: `<p>Buy a <b>Thunderbolt 4 dock</b> with two HDMI or DisplayPort outputs that support 4K at 60 Hz, gigabit (or 2.5 Gb) Ethernet, several USB ports and <b>at least 96 W</b> of laptop charging, plus the <b>certified Thunderbolt cable</b> that comes with it (40 Gbit/s, 100 W or more).</p>
        <p>Plug the <b>fast SSD</b> into the laptop\'s other Thunderbolt port (or a Thunderbolt downstream port on the dock), so it does not share bandwidth with the monitors and USB devices on the dock\'s hub.</p>
        <p>Things to watch: a monitor stuck at 30 Hz means the link is short of bandwidth; a "slow charger" warning means the dock gives too few watts; slow SSD copies point to a USB hub port or a poor cable.</p>`,
      hint: 'List everything that needs bandwidth or power, then add it up.'
    }
  });
})();
