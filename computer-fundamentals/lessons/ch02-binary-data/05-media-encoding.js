(function () {
  var rle = `// run-length encoding: "AAAABBBCCD" -> [['A', 4], ['B', 3], ['C', 2], ['D', 1]]
function rleEncode(text) {
  const runs = [];
  for (const ch of text) {
    const last = runs[runs.length - 1];
    if (last && last[0] === ch) last[1]++;
    else runs.push([ch, 1]);
  }
  return runs;
}

function rleDecode(runs) {
  return runs.map(([ch, n]) => ch.repeat(n)).join('');
}`;

  window.LESSONS.push({
    id: 'media-encoding',
    title: 'Images, Sound and Video',
    summary: 'How pictures become grids of numbered pixels, how sound becomes thousands of samples a second, how video becomes a stream of frames, how big all of that is when stored raw, and how lossless and lossy compression make it small enough to use.',
    sections: [
      {
        heading: 'Images are grids of pixels',
        html: `
          <p>A digital image is a grid of tiny squares called <b>pixels</b> (picture elements). Each pixel is just numbers that describe its colour. Most screens mix colours from <b>red, green and blue</b> light (RGB), with one byte (0 to 255) for each:</p>
          <ul>
            <li><code>(255, 0, 0)</code> is pure red, <code>(0, 0, 0)</code> black, <code>(255, 255, 255)</code> white.</li>
            <li>3 bytes = 24 bits per pixel = 16.7 million possible colours ("true colour"). Many formats add a fourth byte for <b>transparency</b> (alpha), and HDR photos use 10 or more bits per channel.</li>
          </ul>
          <p>The <b>resolution</b> is the grid size. A Full HD image is 1920 × 1080 = about 2 million pixels; a 12-megapixel phone photo has 12 million. Zoom into the image in the widget below to see the pixels, and lower the <b>bit depth</b> to see what happens with fewer colours.</p>`
      },
      {
        heading: 'How big is a raw image?',
        html: `
          <p>Stored as plain numbers, an image's size is simple to work out:</p>
          <pre class="code-block">bytes = width × height × bytes per pixel</pre>
          <p>A 4000 × 3000 photo (12 megapixels) at 3 bytes per pixel is 36,000,000 bytes, about <b>36 MB</b>. Yet the JPEG your phone saves is only about 3 to 5 MB. The difference is <b>compression</b>, covered at the end of this lesson.</p>`,
        examples: [
          {
            code: `function rawImageBytes(w, h, bytesPerPixel) { return w * h * bytesPerPixel; }

console.log('Full HD screen:', rawImageBytes(1920, 1080, 3) / 1e6, 'MB');
console.log('12 MP photo:  ', rawImageBytes(4000, 3000, 3) / 1e6, 'MB');
console.log('4K with alpha:', rawImageBytes(3840, 2160, 4) / 1e6, 'MB');`
          }
        ]
      },
      {
        heading: 'Sound as samples',
        html: `
          <p>Sound is air pressure going up and down smoothly. A microphone turns it into a changing voltage, and an analog-to-digital converter <b>samples</b> that voltage many times a second, storing each measurement as a number.</p>
          <ul>
            <li><b>Sample rate:</b> how many measurements per second. CDs use <b>44,100</b> per second (44.1 kHz). The rule (from the Nyquist–Shannon theorem) is that you must sample at more than twice the highest pitch you want to keep; humans hear up to about 20,000 Hz, so 44.1 kHz is enough.</li>
            <li><b>Bit depth:</b> how precise each measurement is. CDs use <b>16 bits</b> (65,536 levels). Too few bits adds a hiss of rounding errors.</li>
            <li><b>Channels:</b> 1 for mono, 2 for stereo.</li>
          </ul>
          <pre class="code-block">bytes per second = sample rate × (bit depth ÷ 8) × channels
CD audio: 44,100 × 2 × 2 = 176,400 bytes/s ≈ 10.6 MB per minute</pre>
          <p>Use the sampling lab to see a wave measured at different rates and depths. Too few samples and the stored wave no longer looks like the original.</p>`
      },
      {
        heading: 'Video is many images',
        html: `
          <p>Video is a sequence of still images (<b>frames</b>) shown quickly enough that your eye sees motion: 24 frames per second for cinema, 30 or 60 for TV and games. Usually with a sound track beside it.</p>
          <p>Raw, that is enormous. Full HD at 60 frames per second:</p>
          <pre class="code-block">1920 × 1080 × 3 bytes × 60 frames ≈ 373 MB every second
                                     ≈ 1.3 TB per hour</pre>
          <p>Yet streaming services send HD video at about 5 megabits per second, roughly <b>600 times smaller</b>. Video compression (codecs such as H.264, H.265/HEVC and AV1) does this by storing only what changes from frame to frame and throwing away detail the eye barely notices. Your GPU has special circuits that decode these codecs without using much power (Chapter 5).</p>`
      },
      {
        heading: 'Compression: lossless and lossy',
        html: `
          <p>Compression stores the same information in fewer bytes. There are two families:</p>
          <table class="tbl">
            <tr><th></th><th>Lossless</th><th>Lossy</th></tr>
            <tr><td><b>Idea</b></td><td>Remove repetition; get back <b>exactly</b> the original</td><td>Throw away detail people barely notice; the original is gone</td></tr>
            <tr><td><b>Examples</b></td><td>ZIP, PNG, FLAC, GIF</td><td>JPEG, MP3, AAC, H.264, AV1, WebP (lossy mode)</td></tr>
            <tr><td><b>Typical saving</b></td><td>2 to 4 times smaller (text, code, screenshots)</td><td>10 to 100+ times smaller (photos, music, video)</td></tr>
            <tr><td><b>Use for</b></td><td>Documents, code, programs, screenshots, anything that must be exact</td><td>Photos, music, film</td></tr>
          </table>
          <p>The simplest lossless method is <b>run-length encoding</b> (RLE): instead of storing "AAAAAABBB", store "6 A, 3 B". It works brilliantly on images with big flat areas and badly on photos full of noise. Real compressors (like the DEFLATE inside ZIP and PNG) use cleverer tricks, but the idea is the same: describe repetition instead of repeating it.</p>
          <p>Already-compressed files (JPEGs, MP4s, ZIPs) barely shrink if you compress them again: the repetition has already been squeezed out.</p>`,
        examples: [
          {
            code: rle + `

const row = 'WWWWWWWWWWBBBWWWWWWWWWWW';   // one row of a black-and-white image
const runs = rleEncode(row);
console.log(runs, row.length + ' pixels -> ' + runs.length + ' runs');
console.log(rleDecode(runs) === row);`
          }
        ]
      }
    ],
    mistakes: [
      'Confusing resolution (number of pixels) with file size: compression changes the size a lot.',
      'Re-saving a JPEG again and again: each save throws away a little more detail.',
      'Using lossy formats for screenshots and text: JPEG makes sharp edges blurry; PNG keeps them crisp.',
      'Expecting a ZIP of photos or videos to be much smaller: they are already compressed.'
    ],
    recap: [
      'An image is a grid of pixels; each pixel is usually 3 bytes of red, green and blue.',
      'Raw image bytes = width × height × bytes per pixel.',
      'Sound is stored as samples: sample rate × bit depth × channels; CD audio is 44.1 kHz, 16-bit, stereo.',
      'Video is frames per second of images; raw HD video is hundreds of MB per second.',
      'Lossless compression (ZIP, PNG, FLAC) is exact; lossy (JPEG, MP3, H.264) throws away detail for much smaller files.'
    ],
    exercises: [
      {
        id: 'me-size',
        kind: 'estimate',
        title: 'A raw photo',
        instructions: '<p>A camera takes 6000 × 4000 pixel photos with 3 bytes per pixel. How many <b>MB</b> (millions of bytes) is one photo before compression?</p>',
        answer: 72,
        range: [71, 73],
        unit: 'MB',
        steps: '6000 × 4000 = 24,000,000 pixels × 3 bytes = 72,000,000 bytes = <b>72 MB</b>.',
        hint: 'Pixels × bytes per pixel, then divide by a million.'
      },
      {
        id: 'me-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Lossless or lossy?',
        instructions: '<p>Which kind of compression should each file use?</p>',
        buckets: ['Lossless', 'Lossy'],
        items: [
          { text: 'A program you will run', bucket: 'Lossless', why: 'One wrong bit breaks it.' },
          { text: 'Holiday photos to share', bucket: 'Lossy', why: 'JPEG or WebP: tiny detail loss, huge savings.' },
          { text: 'A screenshot of an error message', bucket: 'Lossless', why: 'PNG keeps text sharp.' },
          { text: 'A podcast episode', bucket: 'Lossy', why: 'MP3 or AAC.' },
          { text: 'A spreadsheet of accounts', bucket: 'Lossless', why: 'Numbers must be exact.' },
          { text: 'A film for streaming', bucket: 'Lossy', why: 'Raw video is far too big.' }
        ],
        hint: 'Must every bit come back exactly?'
      },
      {
        id: 'me-audio',
        title: 'Audio sizes',
        instructions: `<p>Write <code>audioBytes(seconds, sampleRate, bitDepth, channels)</code> that returns how many bytes of raw audio that is. Then a 3-minute CD-quality song (44,100 Hz, 16-bit, stereo) should come out at 31,752,000 bytes.</p>`,
        starter: `function audioBytes(seconds, sampleRate, bitDepth, channels) {
}

console.log(audioBytes(180, 44100, 16, 2));`,
        solution: `function audioBytes(seconds, sampleRate, bitDepth, channels) {
  return seconds * sampleRate * (bitDepth / 8) * channels;
}

console.log(audioBytes(180, 44100, 16, 2));`,
        tests: `
          test('a CD-quality song', () => assertEqual(audioBytes(180, 44100, 16, 2), 31752000));
          test('one second of mono 8-bit at 8 kHz (old phones)', () => assertEqual(audioBytes(1, 8000, 8, 1), 8000));
          test('studio quality: 96 kHz, 24-bit, stereo, 1 s', () => assertEqual(audioBytes(1, 96000, 24, 2), 576000));
        `,
        hint: 'Samples per second × bytes per sample × channels × seconds.'
      }
    ],
    quiz: [
      { q: 'How many bytes does one 24-bit RGB pixel take?', options: ['1', '3', '8', '24'], answer: 1, explain: 'One byte each for red, green and blue.' },
      { q: 'What is (0, 0, 255) in RGB?', options: ['Black', 'Red', 'Blue', 'White'], answer: 2, explain: 'Only the blue channel is on.' },
      { q: 'Why do CDs sample at 44,100 Hz?', options: ['It is a round number', 'More than twice the highest pitch people hear (about 20,000 Hz)', 'To save space', 'Because of the speakers'], answer: 1, explain: 'The Nyquist rule.' },
      { q: 'Which format is lossless?', options: ['JPEG', 'MP3', 'PNG', 'H.264'], answer: 2, explain: 'PNG keeps every pixel exactly.' },
      { q: 'Why is streaming HD video possible at about 5 Mbps?', options: ['Screens are small', 'Video codecs store only changes and drop invisible detail', 'Video is black and white', 'The internet is fast enough for raw video'], answer: 1, explain: 'Raw HD would be about 3,000 Mbps.' },
      { q: 'Run-length encoding works best on…', options: ['Random noise', 'Images with large flat areas', 'Already-zipped files', 'Encrypted files'], answer: 1, explain: 'Long runs of the same value.' }
    ],
    project: {
      id: 'me-project',
      title: 'Compress an image row with RLE',
      instructions: `<p>Write a run-length encoder and decoder:</p>
        <ul>
          <li><code>rleEncode(text)</code>: returns an array of <code>[character, count]</code> pairs, one per run. <code>'AAABCC'</code> → <code>[['A', 3], ['B', 1], ['C', 2]]</code>. An empty string gives an empty array.</li>
          <li><code>rleDecode(runs)</code>: turns the pairs back into the original text.</li>
          <li><code>ratio(text)</code>: how many times smaller the encoding is, counting each run as <b>2</b> stored values and each original character as <b>1</b>: <code>text.length / (runs × 2)</code>, rounded to 2 decimal places. A ratio below 1 means RLE made things <b>bigger</b>.</li>
        </ul>`,
      starter: `function rleEncode(text) {
}

function rleDecode(runs) {
}

function ratio(text) {
}

console.log(rleEncode('WWWWBBBWW'), ratio('WWWWWWWWWWBBBWWWWWWWWWWW'));`,
      solution: rle + `

function ratio(text) {
  return Math.round(text.length / (rleEncode(text).length * 2) * 100) / 100;
}

console.log(rleEncode('WWWWBBBWW'), ratio('WWWWWWWWWWBBBWWWWWWWWWWW'));`,
      tests: `
        test('simple runs', () => assertEqual(JSON.stringify(rleEncode('AAABCC')), '[["A",3],["B",1],["C",2]]'));
        test('empty', () => assertEqual(rleEncode('').length, 0));
        test('decode', () => assertEqual(rleDecode([['x', 2], ['y', 3]]), 'xxyyy'));
        test('round trip', () => { for (const t of ['WWWWBBBWW', 'abc', 'zzzzzzzzzz', 'a']) assertEqual(rleDecode(rleEncode(t)), t); });
        test('a flat image row compresses well', () => assertEqual(ratio('WWWWWWWWWWBBBWWWWWWWWWWW'), 4));
        test('noisy data gets bigger', () => assertEqual(ratio('ABABABAB'), 0.5));
      `,
      hint: 'Keep the last run; if the next character matches, add 1 to its count, otherwise start a new run.'
    }
  });
})();
