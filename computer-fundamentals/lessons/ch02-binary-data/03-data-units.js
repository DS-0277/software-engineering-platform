(function () {
  var dl = `// size in megabytes (MB), speed in megabits per second (Mbps)
function downloadSeconds(sizeMB, speedMbps) {
  return (sizeMB * 8) / speedMbps;      // bytes -> bits, then divide by bits per second
}

// a drive sold as "TB" (10^12 bytes) shown by Windows in GiB-style "GB" (2^30 bytes)
function shownGB(advertisedTB) {
  return advertisedTB * 1e12 / 2 ** 30;
}`;

  window.LESSONS.push({
    id: 'data-units',
    title: 'Data Units: KB, KiB, MB and Mbps',
    summary: 'The ladder of units from bytes to petabytes, the two meanings of "kilo" (1,000 or 1,024) and why a 1 TB drive shows up as 931 GB, bits versus bytes in internet speeds (Mbps versus MB/s), working out download times, and a light first look at bandwidth and latency.',
    sections: [
      {
        heading: 'The ladder of units',
        html: `
          <p>Data sizes use the same prefixes as metres and grams. Each step up is (about) a thousand times bigger:</p>
          <table class="tbl">
            <tr><th>Unit</th><th>Bytes</th><th>Roughly…</th></tr>
            <tr><td>1 byte (B)</td><td>1</td><td>one letter of plain English text</td></tr>
            <tr><td>1 kilobyte (KB)</td><td>1,000</td><td>a short email</td></tr>
            <tr><td>1 megabyte (MB)</td><td>1,000,000</td><td>a small photo, a minute of MP3 music</td></tr>
            <tr><td>1 gigabyte (GB)</td><td>1,000,000,000</td><td>an hour of HD video, a big app</td></tr>
            <tr><td>1 terabyte (TB)</td><td>10<sup>12</sup></td><td>a laptop drive; about 250,000 photos</td></tr>
            <tr><td>1 petabyte (PB)</td><td>10<sup>15</sup></td><td>a large company's data; a big data-centre rack</td></tr>
          </table>
          <p>Beyond those come exabytes (EB) and zettabytes (ZB): all the data stored in the world is measured in hundreds of zettabytes.</p>`
      },
      {
        heading: '1,000 or 1,024?',
        html: `
          <p>Here is a real source of confusion. Because computers count in powers of two, and 2<sup>10</sup> = <b>1,024</b> is close to 1,000, people long used "kilobyte" to mean 1,024 bytes. Now there are two sets of names:</p>
          <table class="tbl">
            <tr><th>Decimal (SI)</th><th>Value</th><th>Binary (IEC)</th><th>Value</th></tr>
            <tr><td>kilobyte, KB</td><td>1,000</td><td>kibibyte, KiB</td><td>1,024</td></tr>
            <tr><td>megabyte, MB</td><td>1,000²</td><td>mebibyte, MiB</td><td>1,024² = 1,048,576</td></tr>
            <tr><td>gigabyte, GB</td><td>1,000³</td><td>gibibyte, GiB</td><td>1,024³ ≈ 1.074 billion</td></tr>
            <tr><td>terabyte, TB</td><td>1,000⁴</td><td>tebibyte, TiB</td><td>1,024⁴ ≈ 1.1 trillion</td></tr>
          </table>
          <p>Who uses which:</p>
          <ul>
            <li><b>Drive makers</b> use decimal: a "1 TB" drive holds 1,000,000,000,000 bytes.</li>
            <li><b>Windows</b> measures in binary units but labels them "GB": that same drive shows as <b>931 GB</b>. Nothing is missing; it is the same number of bytes divided by a bigger unit.</li>
            <li><b>macOS</b> (since 2009), iOS and most Linux tools use decimal, so the drive shows as 1 TB (minus what the system uses).</li>
            <li><b>RAM</b> is always made in powers of two: "16 GB" of RAM is really 16 GiB.</li>
          </ul>`,
        examples: [
          {
            code: `const bytes = 1e12;                         // a "1 TB" drive
console.log((bytes / 1e9).toFixed(0), 'GB (decimal)');
console.log((bytes / 2 ** 30).toFixed(0), 'GiB (what Windows calls "GB")');
console.log('difference:', (100 - bytes / 2 ** 40 * 100).toFixed(1) + '%');`
          }
        ]
      },
      {
        heading: 'Bits for speed, bytes for size',
        html: `
          <p>File sizes are measured in <b>bytes</b> (capital B). Internet and network speeds are measured in <b>bits per second</b> (small b): Mbps or Mb/s means megabits per second. Since a byte is 8 bits:</p>
          <pre class="code-block">100 Mbps  =  100 ÷ 8  =  12.5 MB per second</pre>
          <p>So downloading a 1 GB (1,000 MB) file on a "100 Mbps" connection takes at least:</p>
          <pre class="code-block">1,000 MB × 8 = 8,000 Mb      8,000 Mb ÷ 100 Mbps = 80 seconds</pre>
          <p>In practice it takes a little longer: some of the bits carry addresses and error checks rather than your file, Wi-Fi loses some speed, and the server at the other end may be slower than your line. Downloads in browsers and app stores usually show <b>MB/s</b>, which is why your "500 Mbps" connection never shows 500 there: at best about 60 MB/s.</p>`,
        examples: [
          {
            code: dl + `

console.log('1 GB on 100 Mbps:', downloadSeconds(1000, 100), 's');
console.log('a 50 GB game on 500 Mbps:', (downloadSeconds(50000, 500) / 60).toFixed(1), 'minutes');
console.log('"2 TB" shows as', shownGB(2).toFixed(0), 'GB in Windows');`
          }
        ]
      },
      {
        heading: 'Bandwidth, throughput and latency',
        html: `
          <p>Three words that are easy to mix up (the Networking course goes much deeper):</p>
          <ul>
            <li><b>Bandwidth:</b> the most data a link can carry per second. The width of the pipe. "Up to 500 Mbps".</li>
            <li><b>Throughput:</b> how much actually gets through per second, right now. Usually lower than the bandwidth.</li>
            <li><b>Latency:</b> how long one small message takes to arrive, in milliseconds. The length of the pipe.</li>
          </ul>
          <p>They matter for different things. A big download cares mostly about bandwidth. A video call or an online game cares mostly about latency: 30 ms feels instant, 300 ms feels broken, even on a very wide connection. The same words also apply inside the computer: memory and storage have both a bandwidth (GB per second) and a latency (nanoseconds or microseconds). You will see that in Chapters 6 and 7.</p>`,
        tip: 'A lorry full of hard drives driving across the country has enormous bandwidth (petabytes per day) and terrible latency (hours). Cloud providers really do offer this for moving huge data sets.'
      }
    ],
    mistakes: [
      'Expecting a 100 Mbps connection to download at 100 MB per second: divide by 8.',
      'Thinking a "1 TB" drive that shows 931 GB is faulty or missing space: it is the 1,000 versus 1,024 difference.',
      'Writing MB when you mean Mb (or the other way round) in a report or a spec.',
      'Blaming bandwidth for a laggy game: latency is usually the problem.'
    ],
    recap: [
      'B = byte, b = bit; 1 byte = 8 bits.',
      'KB, MB, GB, TB go up by 1,000; KiB, MiB, GiB, TiB go up by 1,024.',
      'Drives are sold in decimal units; Windows shows binary units labelled "GB", so 1 TB shows as 931 GB.',
      'Download time ≈ size in MB × 8 ÷ speed in Mbps, plus some overhead.',
      'Bandwidth is capacity, throughput is what you actually get, latency is the delay for one message.'
    ],
    exercises: [
      {
        id: 'du-time',
        kind: 'estimate',
        title: 'How long will it take?',
        instructions: '<p>You download a <b>3 GB</b> (3,000 MB) film on a <b>200 Mbps</b> connection. Ignoring overheads, how many <b>seconds</b> does it take?</p>',
        answer: 120,
        range: [118, 122],
        unit: 'seconds',
        steps: '3,000 MB × 8 = 24,000 Mb. 24,000 ÷ 200 = <b>120 seconds</b> (2 minutes).',
        hint: 'Turn megabytes into megabits first.'
      },
      {
        id: 'du-drive',
        kind: 'scenario',
        type: 'choice',
        title: 'The missing space',
        instructions: '<p>Ana buys a "2 TB" external drive. Windows says it holds 1.81 TB. What happened?</p>',
        options: [
          { text: 'The drive is faulty', why: 'Nothing is wrong with it.' },
          { text: 'The maker measured in 1,000s; Windows divides by 1,024s but still writes "TB"', why: 'Yes. 2 × 10¹² bytes ÷ 2⁴⁰ ≈ 1.82 TiB, shown as "1.81 TB".' },
          { text: 'Windows uses 10% for itself', why: 'The OS is not even on this drive.' },
          { text: 'Formatting deleted 190 GB', why: 'Formatting uses only a tiny amount for the file system.' }
        ],
        answer: 1,
        hint: 'Compare 10¹² with 2⁴⁰.'
      },
      {
        id: 'du-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Bandwidth or latency?',
        instructions: '<p>Which one mainly limits each activity?</p>',
        buckets: ['Bandwidth', 'Latency'],
        items: [
          { text: 'Downloading a 60 GB game', bucket: 'Bandwidth', why: 'A lot of data; delay per message barely matters.' },
          { text: 'An online shooter game feeling laggy', bucket: 'Latency', why: 'Each small update must arrive quickly.' },
          { text: 'Backing up 500 GB of photos to the cloud', bucket: 'Bandwidth', why: 'Huge volume.' },
          { text: 'People talking over each other on a video call', bucket: 'Latency', why: 'Delay makes conversation awkward.' },
          { text: 'Streaming 4K video smoothly', bucket: 'Bandwidth', why: 'Needs about 25 Mbps sustained; buffering hides delay.' },
          { text: 'A remote desktop that reacts slowly to clicks', bucket: 'Latency', why: 'Each click waits for a round trip.' }
        ],
        hint: 'Lots of data, or quick back-and-forth?'
      }
    ],
    quiz: [
      { q: '100 Mbps is about how many MB per second?', options: ['100', '800', '12.5', '1,000'], answer: 2, explain: 'Divide by 8.' },
      { q: 'How many bytes is 1 KiB?', options: ['1,000', '1,024', '8', '1,000,000'], answer: 1, explain: '2¹⁰.' },
      { q: 'A "1 TB" drive shows as about 931 GB in Windows because…', options: ['Windows uses 1,024-based units but labels them GB', 'The drive is damaged', 'Formatting removed 7%', 'Drives shrink over time'], answer: 0, explain: '10¹² ÷ 2³⁰ ≈ 931.' },
      { q: 'Which is largest?', options: ['1 TB', '1 GB', '1 PB', '1 MB'], answer: 2, explain: 'Peta > tera > giga > mega.' },
      { q: 'Latency is…', options: ['The capacity of a link', 'The delay for one message to arrive', 'The size of a file', 'The number of devices'], answer: 1, explain: 'Measured in milliseconds.' },
      { q: 'Downloading 500 MB at 50 Mbps takes at least…', options: ['10 s', '80 s', '1 s', '400 s'], answer: 1, explain: '500 × 8 = 4,000 Mb ÷ 50 = 80 s.' }
    ],
    project: {
      id: 'du-project',
      title: 'A size and speed toolkit',
      instructions: `<p>Write three helpers that a file-sharing app could use:</p>
        <ul>
          <li><code>formatBytes(bytes, binary)</code>: turn a byte count into text with one decimal place, using decimal units (<code>B, KB, MB, GB, TB</code>, steps of 1,000) or, when <code>binary</code> is true, binary units (<code>B, KiB, MiB, GiB, TiB</code>, steps of 1,024). Plain bytes have no decimal place. Examples: <code>formatBytes(1500)</code> → <code>'1.5 KB'</code>, <code>formatBytes(1536, true)</code> → <code>'1.5 KiB'</code>, <code>formatBytes(999)</code> → <code>'999 B'</code>.</li>
          <li><code>downloadSeconds(bytes, mbps)</code>: seconds to download that many bytes at <code>mbps</code> megabits per second, ignoring overheads.</li>
          <li><code>fits(files, driveBytes)</code>: true if the total size of the array <code>files</code> (byte counts) is no more than <code>driveBytes</code>.</li>
        </ul>`,
      starter: `function formatBytes(bytes, binary) {
}

function downloadSeconds(bytes, mbps) {
}

function fits(files, driveBytes) {
}

console.log(formatBytes(1500), formatBytes(1536, true), downloadSeconds(1e9, 100));`,
      solution: `function formatBytes(bytes, binary) {
  const step = binary ? 1024 : 1000;
  const units = binary ? ['B', 'KiB', 'MiB', 'GiB', 'TiB'] : ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (bytes >= step && i < units.length - 1) { bytes /= step; i++; }
  return i === 0 ? bytes + ' B' : bytes.toFixed(1) + ' ' + units[i];
}

function downloadSeconds(bytes, mbps) {
  return (bytes * 8) / (mbps * 1e6);
}

function fits(files, driveBytes) {
  return files.reduce((a, b) => a + b, 0) <= driveBytes;
}

console.log(formatBytes(1500), formatBytes(1536, true), downloadSeconds(1e9, 100));`,
      tests: `
        test('1500 bytes', () => assertEqual(formatBytes(1500), '1.5 KB'));
        test('plain bytes', () => assertEqual(formatBytes(999), '999 B'));
        test('binary units', () => assertEqual(formatBytes(1536, true), '1.5 KiB'));
        test('a 1 TB drive in binary units', () => assertEqual(formatBytes(1e12, true), '931.3 GiB'));
        test('a 1 TB drive in decimal units', () => assertEqual(formatBytes(1e12), '1.0 TB'));
        test('download 1 GB at 100 Mbps', () => assertEqual(downloadSeconds(1e9, 100), 80));
        test('fits exactly', () => assertEqual(fits([4e9, 6e9], 1e10), true));
        test('does not fit', () => assertEqual(fits([4e9, 6e9, 1], 1e10), false));
      `,
      hint: 'Divide by the step while the number is at least one step and there is a bigger unit. Speed: bytes × 8 bits, divided by mbps × 1,000,000.'
    }
  });
})();
