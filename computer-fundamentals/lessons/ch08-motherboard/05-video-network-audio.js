(function () {
  window.LESSONS.push({
    id: 'video-network-audio',
    title: 'Video, Network and Audio Ports',
    summary: 'The rest of the back panel: HDMI and DisplayPort versions and the bandwidth a screen needs (resolution × refresh rate × colour depth), DSC compression and adapters, the Ethernet port and its speeds and cables (lightly, since networking gets its own course), and audio jacks, optical and HDMI audio.',
    sections: [
      {
        heading: 'HDMI and DisplayPort',
        html: `
          <p>Two connectors carry the picture to almost every screen:</p>
          <table class="tbl">
            <tr><th>Version</th><th>Max bandwidth</th><th>Example of what it can drive</th></tr>
            <tr><td>HDMI 1.4</td><td>10.2 Gbit/s</td><td>4K at 30 Hz, 1080p at 120 Hz</td></tr>
            <tr><td>HDMI 2.0</td><td>18 Gbit/s</td><td>4K at 60 Hz</td></tr>
            <tr><td>HDMI 2.1</td><td>48 Gbit/s</td><td>4K at 120 to 144 Hz, 8K at 60 Hz (with DSC)</td></tr>
            <tr><td>DisplayPort 1.4</td><td>32.4 Gbit/s</td><td>4K at 120 Hz, 4K at 240 Hz with DSC</td></tr>
            <tr><td>DisplayPort 2.1</td><td>up to 80 Gbit/s</td><td>4K at 240 Hz, 8K, several monitors</td></tr>
          </table>
          <p><b>HDMI</b> is universal on TVs, consoles and projectors, and carries audio. <b>DisplayPort</b> is common on PC monitors and graphics cards; it can chain several monitors from one port (MST) and also runs inside USB-C (Alt Mode, lesson 4). Both are digital; the old analogue VGA (blue, 15 pins) and DVI are fading away.</p>`
      },
      {
        heading: 'How much bandwidth a screen needs',
        html: `
          <p>A screen is redrawn many times a second, and every pixel needs its colour sent each time:</p>
          <p style="text-align:center"><b>bits per second ≈ width × height × refresh rate × bits per pixel × ~1.2</b></p>
          <p>Bits per pixel is 24 for normal 8-bit colour (8 each for red, green and blue) or 30 for 10-bit HDR. The extra ~20% covers blanking intervals and encoding overhead.</p>
          <p>4K at 60 Hz with 8-bit colour: 3840 × 2160 × 60 × 24 × 1.2 ≈ <b>14.3 Gbit/s</b>, which fits HDMI 2.0. 4K at 144 Hz with 10-bit HDR needs about <b>43 Gbit/s</b>: right at the edge of HDMI 2.1 (it fits because real monitors use slimmer blanking than our 1.2 estimate), or DisplayPort 1.4 with <b>DSC</b> (Display Stream Compression, a visually lossless compression about 3:1).</p>
          <p>If a cable or port is too slow, the computer quietly drops the refresh rate or colour depth: a 144 Hz monitor stuck at 60 Hz is often a cable or port problem.</p>`,
        examples: [
          {
            code: `function videoGbps(w, h, hz, bitsPerPixel) {
  return w * h * hz * bitsPerPixel * 1.2 / 1e9;
}
const PORTS = { 'HDMI 2.0': 14.4, 'DP 1.4': 25.9, 'HDMI 2.1': 42.6 };   // usable data rates
for (const [name, w, h, hz, bpp] of [['1080p 60', 1920, 1080, 60, 24], ['4K 60', 3840, 2160, 60, 24], ['4K 144 HDR', 3840, 2160, 144, 30]]) {
  const need = videoGbps(w, h, hz, bpp);
  const fits = Object.keys(PORTS).filter((p) => PORTS[p] >= need);
  console.log(name.padEnd(11), need.toFixed(1), 'Gbit/s  fits:', fits.join(', ') || 'only with DSC');
}`
          }
        ]
      },
      {
        heading: 'The Ethernet port',
        html: `
          <p>The <b>RJ45</b> Ethernet port connects to a router or switch with a cable. Wired connections are faster, steadier and lower-latency than Wi-Fi, which is why gamers and offices still use them. Common speeds:</p>
          <ul>
            <li><b>1 Gbit/s</b> (gigabit): on almost every computer and router; about 110 MB/s.</li>
            <li><b>2.5 Gbit/s</b>: on many newer motherboards and routers.</li>
            <li><b>10 Gbit/s</b>: workstations, servers and network storage.</li>
          </ul>
          <p>Cables are rated by category: <b>Cat5e</b> handles gigabit (and usually 2.5 Gbit/s), <b>Cat6/6A</b> handles 10 Gbit/s. A link runs at the slowest of the two ports and the cable. Laptops without the port use a USB or Thunderbolt adapter. How networks actually work (IP addresses, routers, Wi-Fi) is the subject of its own course.</p>`
      },
      {
        heading: 'Audio ports',
        html: `
          <ul>
            <li><b>3.5 mm jacks</b>: the classic headphone plug. On desktops they are colour-coded: green for speakers or headphones, pink for a microphone, blue for line in. Laptops often have one combined headset jack.</li>
            <li><b>Optical (S/PDIF, Toslink)</b>: sends digital audio as light to a sound bar or amplifier.</li>
            <li><b>HDMI audio and eARC</b>: HDMI carries sound to a TV; with eARC, the TV can send sound back down the same cable to a sound bar.</li>
            <li><b>USB and Bluetooth audio</b>: headsets and speakers with their own digital-to-analogue converter (DAC).</li>
          </ul>
          <p>Inside every analogue output is a DAC, turning the stream of samples from Chapter 2 back into a varying voltage for the speaker. Mics use the opposite, an analogue-to-digital converter (ADC).</p>`
      }
    ],
    mistakes: [
      'Plugging the monitor into the motherboard\'s video port when a graphics card is installed: you get the CPU\'s graphics or no picture.',
      'Using an old HDMI cable for a 4K 120 Hz screen and wondering why it is stuck at 60 Hz.',
      'Leaving a high-refresh monitor at 60 Hz in the OS display settings.',
      'Expecting a Cat5 cable from a drawer to give 10 Gbit/s.'
    ],
    recap: [
      'HDMI (TVs, audio) and DisplayPort (PC monitors, chaining, USB-C) carry the picture.',
      'Bandwidth ≈ width × height × refresh × bits per pixel × 1.2; DSC compresses when it does not fit.',
      'Ethernet (RJ45) at 1, 2.5 or 10 Gbit/s needs a cable of the right category.',
      'Audio: 3.5 mm jacks, optical, HDMI eARC, USB and Bluetooth; DACs and ADCs convert.'
    ],
    exercises: [
      {
        id: 'port-est',
        kind: 'estimate',
        title: 'A 1440p gaming monitor',
        instructions: '<p>About how many <b>Gbit/s</b> does a 2560 × 1440 monitor at 165 Hz with 8-bit colour (24 bits per pixel) need, using the 1.2 overhead factor?</p>',
        answer: 17.5,
        range: [16, 19],
        unit: 'Gbit/s',
        steps: '2560 × 1440 = 3.69 M pixels. × 165 = 608 M pixels/s. × 24 bits = 14.6 Gbit/s. × 1.2 ≈ <b>17.5 Gbit/s</b>: too much for HDMI 2.0, fine for DisplayPort 1.4 or HDMI 2.1.',
        hint: 'Pixels × refresh × 24 × 1.2, then divide by a billion.'
      },
      {
        id: 'port-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which port?',
        instructions: '<p>Pick the best port for each job.</p>',
        buckets: ['HDMI', 'DisplayPort', 'Ethernet (RJ45)', 'Optical audio'],
        items: [
          { text: 'Connect a games console to a TV', bucket: 'HDMI', why: 'Every TV has HDMI.' },
          { text: 'Chain two monitors from one graphics card output', bucket: 'DisplayPort', why: 'DisplayPort MST.' },
          { text: 'Steady, low-latency internet for online gaming', bucket: 'Ethernet (RJ45)', why: 'Wired beats Wi-Fi for stability.' },
          { text: 'Send digital sound to an old amplifier without HDMI', bucket: 'Optical audio', why: 'S/PDIF over light.' },
          { text: 'A 240 Hz esports monitor on a PC graphics card', bucket: 'DisplayPort', why: 'Monitors support their top refresh rates over DisplayPort first.' }
        ],
        hint: 'TVs love HDMI; PC monitors love DisplayPort.'
      },
      {
        id: 'port-code',
        title: 'Will it fit?',
        instructions: `<p>Write <code>needGbps(w, h, hz, bpp)</code> (rounded to one decimal) using the formula with the 1.2 factor, and <code>bestLink(w, h, hz, bpp)</code> that returns the first of these that fits, as a string: <code>'HDMI 2.0'</code> (14.4), <code>'DP 1.4'</code> (25.9), <code>'HDMI 2.1'</code> (42.6), <code>'DP 2.1'</code> (77.4). If none fits, return <code>'DSC needed'</code>. Compare using the unrounded value.</p>`,
        starter: `function needGbps(w, h, hz, bpp) {
}

function bestLink(w, h, hz, bpp) {
}

console.log(needGbps(3840, 2160, 60, 24), bestLink(3840, 2160, 60, 24), bestLink(2560, 1440, 165, 24));`,
        solution: `function raw(w, h, hz, bpp) { return w * h * hz * bpp * 1.2 / 1e9; }

function needGbps(w, h, hz, bpp) {
  return Math.round(raw(w, h, hz, bpp) * 10) / 10;
}

function bestLink(w, h, hz, bpp) {
  const LINKS = [['HDMI 2.0', 14.4], ['DP 1.4', 25.9], ['HDMI 2.1', 42.6], ['DP 2.1', 77.4]];
  const need = raw(w, h, hz, bpp);
  const hit = LINKS.find((l) => l[1] >= need);
  return hit ? hit[0] : 'DSC needed';
}

console.log(needGbps(3840, 2160, 60, 24), bestLink(3840, 2160, 60, 24), bestLink(2560, 1440, 165, 24));`,
        tests: `
          test('4K 60', () => assertEqual(needGbps(3840, 2160, 60, 24), 14.3));
          test('4K 60 on HDMI 2.0', () => assertEqual(bestLink(3840, 2160, 60, 24), 'HDMI 2.0'));
          test('1440p 165', () => assertEqual(bestLink(2560, 1440, 165, 24), 'DP 1.4'));
          test('4K 144 HDR', () => assertEqual(bestLink(3840, 2160, 144, 30), 'DP 2.1'));
          test('8K 120 HDR', () => assertEqual(bestLink(7680, 4320, 120, 30), 'DSC needed'));
        `,
        hint: 'Keep one helper for the unrounded number; round only for display.'
      }
    ],
    quiz: [
      { q: 'Which port is on almost every TV and carries audio too?', options: ['DisplayPort', 'HDMI', 'VGA', 'RJ45'], answer: 1, explain: 'TVs, consoles and projectors.' },
      { q: 'A 144 Hz monitor is stuck at 60 Hz. A likely cause?', options: ['An old cable or port without enough bandwidth, or the OS setting', 'Too little storage', 'A slow mouse', 'The keyboard layout'], answer: 0, explain: 'Check the cable, port and display settings.' },
      { q: 'Which uses the most bandwidth?', options: ['1080p at 60 Hz', '4K at 60 Hz', '4K at 144 Hz with 10-bit colour', '1440p at 60 Hz'], answer: 2, explain: 'More pixels, more frames, more bits.' },
      { q: 'DSC is…', options: ['A cable type', 'Visually lossless compression for video links', 'A sound format', 'A monitor brand'], answer: 1, explain: 'About 3:1.' },
      { q: 'Gigabit Ethernet copies files at roughly…', options: ['1 GB/s', '110 MB/s', '10 MB/s', '1 MB/s'], answer: 1, explain: '1,000 Mbit/s ÷ 8, minus overhead.' },
      { q: 'A green 3.5 mm jack on a desktop is for…', options: ['A microphone', 'Speakers or headphones', 'Ethernet', 'Line in'], answer: 1, explain: 'Pink is the microphone.' }
    ],
    project: {
      id: 'port-project',
      kind: 'decision',
      title: 'Connect a home theatre and a gaming desk',
      instructions: `<p>Rae has: a PC with a graphics card (HDMI 2.1 and DisplayPort 1.4 outputs), a 4K 144 Hz HDR monitor (HDMI 2.1 and DisplayPort 1.4 inputs), a 4K TV with HDMI eARC, a sound bar with HDMI eARC and optical inputs, and a router with a free gigabit port in the same room.</p>`,
      prompts: [
        { label: 'How should the monitor connect, and what will Rae get at 4K 144 Hz HDR?', rows: 3 },
        { label: 'How should the TV and sound bar connect?', rows: 2 },
        { label: 'Wi-Fi or Ethernet for the PC, and what cable?', rows: 2 }
      ],
      checklist: [
        'Monitor: HDMI 2.1 with an Ultra High Speed cable (or DisplayPort 1.4 with DSC) for 4K 144 Hz HDR',
        'Calculates or estimates ≈ 43 Gbit/s needed',
        'TV to sound bar over HDMI eARC (optical as a fallback)',
        'Ethernet with a Cat5e or Cat6 cable for a steady gigabit link'
      ],
      model: `<p><b>Monitor</b>: 4K 144 Hz HDR needs about 3840 × 2160 × 144 × 30 × 1.2 ≈ 43 Gbit/s. DisplayPort 1.4 (25.9 usable) only manages it with DSC, which most modern cards and monitors support; HDMI 2.1 with a certified <b>Ultra High Speed</b> cable is the simplest choice. Then set 144 Hz in the OS display settings.</p>
        <p><b>TV and sound bar</b>: connect the TV\'s eARC port to the sound bar\'s eARC port with an HDMI cable; the TV sends sound from all its sources to the bar. Optical works as a fallback but cannot carry the best surround formats.</p>
        <p><b>Network</b>: a Cat5e or Cat6 cable to the router gives a steady 1 Gbit/s with low latency, better than Wi-Fi for gaming and big downloads.</p>`,
      hint: 'Work out the monitor bandwidth first.'
    }
  });
})();
