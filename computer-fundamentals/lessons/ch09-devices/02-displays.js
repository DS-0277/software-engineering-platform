(function () {
  window.LESSONS.push({
    id: 'displays',
    title: 'Displays',
    summary: 'How a screen makes a picture: pixels and red, green and blue subpixels, resolution, size and pixel density (PPI), scaling, refresh rate and response time, the framebuffer and how the GPU sends frames, panel types (LCD with IPS, VA and TN, OLED, mini-LED), brightness, HDR and colour gamut, and screen tearing with V-Sync and adaptive sync.',
    sections: [
      {
        heading: 'Pixels and subpixels',
        html: `
          <p>A screen is a grid of <b>pixels</b>. Each pixel is made of three tiny <b>subpixels</b>: red, green and blue. By setting each one\'s brightness from 0 to 255 (8-bit colour, Chapter 2), a pixel can show about 16.7 million colours; look at a screen through a magnifying glass and you can see the stripes.</p>
          <p><b>Resolution</b> is the number of pixels: 1920 × 1080 ("1080p" or Full HD), 2560 × 1440 ("1440p"), 3840 × 2160 ("4K" or UHD). A 4K screen has 8.3 million pixels, and so about 25 million subpixels.</p>`
      },
      {
        heading: 'Size, pixel density and scaling',
        html: `
          <p>Screen size is measured diagonally in inches. <b>Pixel density</b>, in pixels per inch (PPI), says how sharp it looks:</p>
          <p style="text-align:center"><b>PPI = √(width² + height²) ÷ diagonal</b></p>
          <p>A 24-inch 1080p monitor is about 92 PPI; a 27-inch 4K monitor about 163 PPI; a phone 400 to 500 PPI. How sharp it looks also depends on distance: a TV is fine at 50 PPI from across a room.</p>
          <p>On high-density screens, the OS uses <b>scaling</b> (for example 150% or 200%) so text and buttons are drawn with more pixels instead of becoming tiny. Apple calls 200% scaling "Retina".</p>`,
        examples: [
          {
            code: `function ppi(w, h, inches) { return Math.sqrt(w * w + h * h) / inches; }
for (const [name, w, h, d] of [['24" 1080p', 1920, 1080, 24], ['27" 1440p', 2560, 1440, 27], ['27" 4K', 3840, 2160, 27], ['6.1" phone', 2556, 1179, 6.1]])
  console.log(name.padEnd(11), Math.round(ppi(w, h, d)), 'PPI');`
          }
        ]
      },
      {
        heading: 'Refresh rate and the framebuffer',
        html: `
          <p>The GPU draws each picture into a <b>framebuffer</b> in VRAM: one colour value per pixel. The display then reads it out and redraws the whole screen many times a second; that is the <b>refresh rate</b>, in hertz. At 60 Hz a new frame appears every 16.7 ms; at 144 Hz every 6.9 ms; at 240 Hz every 4.2 ms. Higher rates make motion and scrolling look smoother.</p>
          <p><b>Response time</b> is how fast a pixel can change colour (a few ms on LCDs, under 0.1 ms on OLED). Slow pixels leave a blur behind moving objects.</p>
          <p>If the GPU swaps in a new frame while the screen is halfway through drawing the old one, you see a <b>tear</b>: the top half from one frame, the bottom from the next. <b>V-Sync</b> waits for the screen to finish (adding latency); <b>adaptive sync</b> (G-Sync, FreeSync) lets the screen wait for the GPU instead, so frames appear as soon as they are ready, without tearing.</p>`
      },
      {
        heading: 'Panel types',
        html: `
          <table class="tbl">
            <tr><th>Type</th><th>How it works</th><th>Strengths</th><th>Weaknesses</th></tr>
            <tr><td><b>LCD (IPS, VA, TN)</b></td><td>A white backlight shines through liquid crystals that twist to block or pass light, then colour filters</td><td>Cheap, bright, no burn-in</td><td>Blacks look grey because the backlight leaks through</td></tr>
            <tr><td>IPS</td><td>LCD with crystals that turn sideways</td><td>Good colours and viewing angles</td><td>Glow in dark scenes</td></tr>
            <tr><td>VA</td><td>Vertically aligned crystals</td><td>Deeper blacks than IPS</td><td>Slower, smearing in dark scenes</td></tr>
            <tr><td><b>Mini-LED</b></td><td>LCD whose backlight is thousands of small dimmable zones</td><td>Very bright HDR, better blacks</td><td>Halos around bright objects</td></tr>
            <tr><td><b>OLED</b></td><td>Every subpixel makes its own light; off means truly black</td><td>Perfect blacks, instant response, thin</td><td>Can burn in static images over time; less full-screen brightness</td></tr>
          </table>
          <p>Phones mostly use OLED; laptops and monitors use all of these.</p>`
      },
      {
        heading: 'Brightness, HDR and colour',
        html: `
          <ul>
            <li><b>Brightness</b> is measured in nits (candela per m²): about 300 to 500 for a normal monitor, 1,000+ for HDR highlights and phones in sunlight.</li>
            <li><b>Contrast ratio</b> is brightest white ÷ darkest black: about 1,000:1 for IPS, 3,000:1 for VA, effectively infinite for OLED.</li>
            <li><b>HDR</b> (high dynamic range) uses 10-bit colour and very bright highlights next to deep shadows, closer to what eyes see in real life.</li>
            <li><b>Colour gamut</b> is the range of colours a screen can show: sRGB (the web\'s standard), the wider DCI-P3 (films, Apple devices) and Adobe RGB (print). Designers and photographers <b>calibrate</b> their screens so colours match.</li>
          </ul>
          <p>Easy on the eyes: match screen brightness to the room, use the OS night mode in the evening, and choose a flicker-free (DC-dimmed) screen if PWM flicker bothers you.</p>`
      }
    ],
    mistakes: [
      'Judging sharpness by resolution alone: a big 1080p screen can look blurrier than a small one.',
      'Buying a 144 Hz monitor and leaving it at 60 Hz in the OS settings, or using a cable that cannot carry 144 Hz (Chapter 8).',
      'Leaving a static image on an OLED at full brightness for hours every day.',
      'Expecting an HDR label on a dim, edge-lit monitor to look like real HDR.'
    ],
    recap: [
      'Pixels are made of red, green and blue subpixels; resolution counts pixels.',
      'PPI = diagonal pixels ÷ diagonal inches; OS scaling keeps things readable.',
      'The GPU fills a framebuffer; the screen refreshes 60 to 240+ times a second.',
      'Tearing comes from mid-refresh swaps; V-Sync and adaptive sync fix it.',
      'LCD (IPS, VA), mini-LED and OLED trade brightness, blacks, speed and burn-in.'
    ],
    exercises: [
      {
        id: 'disp-est',
        kind: 'estimate',
        title: 'Pixel density',
        instructions: '<p>What is the pixel density of a 27-inch 4K (3840 × 2160) monitor, in <b>PPI</b>?</p>',
        answer: 163,
        range: [158, 168],
        unit: 'PPI',
        steps: '√(3840² + 2160²) = √(14,745,600 + 4,665,600) ≈ 4,406 pixels along the diagonal. 4,406 ÷ 27 ≈ <b>163 PPI</b>.',
        hint: 'Pythagoras for the diagonal in pixels, then divide by the inches.'
      },
      {
        id: 'disp-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which panel?',
        instructions: '<p>Pick the best panel type for each person.</p>',
        buckets: ['IPS LCD', 'VA LCD', 'OLED', 'Mini-LED'],
        items: [
          { text: 'Watches films in a dark room and wants perfect blacks', bucket: 'OLED', why: 'Pixels switch fully off.' },
          { text: 'Office work with a spreadsheet and taskbar on screen all day, on a budget', bucket: 'IPS LCD', why: 'Cheap, no burn-in, good colours.' },
          { text: 'Wants deep blacks on a budget and does not mind some smearing', bucket: 'VA LCD', why: 'High contrast for an LCD.' },
          { text: 'Edits HDR video and needs very bright highlights without burn-in risk', bucket: 'Mini-LED', why: 'Many dimming zones, very bright.' }
        ],
        hint: 'Blacks, budget, burn-in and brightness.'
      },
      {
        id: 'disp-code',
        title: 'Screen numbers',
        instructions: `<p>Write <code>ppi(w, h, inches)</code> (rounded to a whole number), <code>frameMs(hz)</code> (time per frame, rounded to one decimal) and <code>framebufferMB(w, h, bitsPerPixel)</code> (the size of one frame in megabytes, 1 MB = 1,000,000 bytes, rounded to one decimal).</p>`,
        starter: `function ppi(w, h, inches) {
}

function frameMs(hz) {
}

function framebufferMB(w, h, bitsPerPixel) {
}

console.log(ppi(3840, 2160, 27), frameMs(144), framebufferMB(3840, 2160, 32));`,
        solution: `function ppi(w, h, inches) {
  return Math.round(Math.sqrt(w * w + h * h) / inches);
}

function frameMs(hz) {
  return Math.round(1000 / hz * 10) / 10;
}

function framebufferMB(w, h, bitsPerPixel) {
  return Math.round(w * h * bitsPerPixel / 8 / 1e6 * 10) / 10;
}

console.log(ppi(3840, 2160, 27), frameMs(144), framebufferMB(3840, 2160, 32));`,
        tests: `
          test('27" 4K', () => assertEqual(ppi(3840, 2160, 27), 163));
          test('24" 1080p', () => assertEqual(ppi(1920, 1080, 24), 92));
          test('frame times', () => { assertEqual(frameMs(60), 16.7); assertEqual(frameMs(144), 6.9); assertEqual(frameMs(240), 4.2); });
          test('4K framebuffer', () => assertEqual(framebufferMB(3840, 2160, 32), 33.2));
          test('1080p framebuffer', () => assertEqual(framebufferMB(1920, 1080, 24), 6.2));
        `,
        hint: 'Bits ÷ 8 = bytes; bytes ÷ 1,000,000 = MB.'
      }
    ],
    quiz: [
      { q: 'Each pixel on a normal screen is made of…', options: ['One white light', 'Red, green and blue subpixels', 'Cyan, magenta and yellow dots', 'A tiny bulb'], answer: 1, explain: 'RGB, added together.' },
      { q: 'Which is sharpest?', options: ['24" 1080p', '27" 1440p', '27" 4K', '32" 1080p'], answer: 2, explain: 'About 163 PPI.' },
      { q: 'At 144 Hz, a new frame appears about every…', options: ['16.7 ms', '6.9 ms', '1 ms', '144 ms'], answer: 1, explain: '1000 ÷ 144.' },
      { q: 'Screen tearing happens when…', options: ['The screen is cracked', 'A new frame is swapped in while the screen is mid-redraw', 'The brightness is too high', 'The cable is too long'], answer: 1, explain: 'V-Sync or adaptive sync fix it.' },
      { q: 'Why does OLED show perfect black?', options: ['It has a black filter', 'Each subpixel makes its own light and can switch fully off', 'Its backlight is very dim', 'It uses more pixels'], answer: 1, explain: 'No backlight to leak.' },
      { q: 'A risk with OLED is…', options: ['Burn-in from static images', 'Low resolution', 'No colour', 'Very slow response'], answer: 0, explain: 'Modern OLEDs reduce it with pixel shifting.' }
    ],
    project: {
      id: 'disp-project',
      kind: 'decision',
      title: 'Choose a monitor',
      instructions: `<p>Advise three people on a monitor (size, resolution, refresh rate, panel type) and one setting to check after plugging it in.</p>
        <ul>
          <li><b>Jo</b>, a programmer, reads text 8 hours a day on a Mac and wants it crisp.</li>
          <li><b>Kai</b> plays fast online shooters on a PC with a mid-range graphics card.</li>
          <li><b>Lin</b> is a photographer who prints her work.</li>
        </ul>`,
      prompts: [
        { label: 'Jo', rows: 3 },
        { label: 'Kai', rows: 3 },
        { label: 'Lin', rows: 3 }
      ],
      checklist: [
        'Jo: high PPI (27" 4K or 5K) with 200% scaling, IPS, no burn-in worries for static code',
        'Kai: 1440p or 1080p at 144 to 240 Hz with adaptive sync; set the refresh rate in the OS; DisplayPort',
        'Lin: wide gamut (Adobe RGB / DCI-P3), IPS or calibrated mini-LED, hardware calibration',
        'Mentions a setting or check after plugging in (scaling, refresh rate, colour profile)'
      ],
      model: `<p><b>Jo</b>: a 27-inch 4K (163 PPI) or 5K (218 PPI) IPS monitor at 200% scaling, so text is drawn with lots of pixels and looks sharp, like a laptop\'s Retina screen. 60 Hz is fine; avoid OLED for static code all day. Check the scaling setting in System Settings → Displays.</p>
        <p><b>Kai</b>: a 27-inch 1440p at 165 to 240 Hz with FreeSync/G-Sync. A mid-range card can reach high frame rates at 1440p but not at 4K. A fast IPS or OLED panel. Connect with DisplayPort and set the refresh rate in the OS; turn on adaptive sync.</p>
        <p><b>Lin</b>: a wide-gamut monitor covering Adobe RGB and DCI-P3, 27-inch 4K IPS, ideally with hardware calibration. Calibrate it with a colorimeter and set a lower brightness (about 120 nits) so screen and print match.</p>`,
      hint: 'What does each person look at most: text, motion, or colour?'
    }
  });
})();
