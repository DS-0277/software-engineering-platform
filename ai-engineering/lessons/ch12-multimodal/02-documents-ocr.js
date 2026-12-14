(function () {
  window.LESSONS.push({
    id: 'documents-ocr',
    title: 'Documents and OCR Grounding',
    summary: 'Getting reliable data out of PDFs, scans and forms: digital versus scanned documents, OCR and layout, choosing between page images and extracted text, linking every extracted field to the region of the page it came from, and routing uncertain fields to people.',
    sections: [
      {
        heading: 'Not all PDFs are the same',
        html: `
          <p>"Extract the total from this invoice" sounds simple. How hard it is depends on what the file really contains:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>What is inside</th><th>Approach</th></tr>
            <tr><td><b>Digital PDF</b></td><td>A text layer with exact characters and positions</td><td>Read the text and layout directly; cheap and exact</td></tr>
            <tr><td><b>Scanned PDF or photo</b></td><td>Only pixels</td><td>OCR or a vision model on the page image</td></tr>
            <tr><td><b>Mixed</b></td><td>Digital text plus stamps, signatures or handwritten notes</td><td>Text layer plus vision for the rest</td></tr>
            <tr><td><b>Forms and tables</b></td><td>Meaning depends on layout: which value belongs to which label or column</td><td>Layout-aware parsing or a vision model that sees the page</td></tr>
          </table>
          <p>Check first: if a PDF has a usable text layer, use it. Sending a perfectly good digital PDF through OCR adds cost and errors.</p>`
      },
      {
        heading: 'OCR, layout and vision models',
        html: `
          <p><b>OCR</b> (optical character recognition) turns page pixels into words, each with a <b>bounding box</b> (its position on the page) and often a confidence. Layout analysis groups words into lines, blocks, tables and key-value pairs.</p>
          <p>There are two main ways to extract fields:</p>
          <ul>
            <li><b>OCR first, then a text model</b>: send the recognised words (with their positions or as a reconstructed layout) to a language model. Cheaper per page, and every word comes with a box, which makes grounding easy.</li>
            <li><b>Page image to a vision model</b>: the model sees layout, stamps, ticks and handwriting directly. Often better on messy forms, but image tokens cost more and the model\'s answer does not come with positions unless you ask for them.</li>
          </ul>
          <p>Many production pipelines combine them: OCR gives words and boxes; a vision or text model decides which words are the total, the date, the supplier.</p>`
      },
      {
        heading: 'Grounding fields to the page',
        html: `
          <p>The key reliability idea for documents is <b>grounding</b>: every extracted value should point to the region of the page it came from, like citations in RAG (Lesson 6.4).</p>
          <ul>
            <li>After extraction, <b>find the value among the OCR words</b> (allowing for formatting: "£1,240.00" vs "1240"). If found, store its page and box.</li>
            <li>A value with <b>no evidence</b> on the page is a likely hallucination or a computed value; flag it.</li>
            <li>In the review screen, show each field <b>next to its highlighted region</b>, so a person checks a field in a second instead of hunting through the page.</li>
          </ul>
          <p>The widget below links extracted fields to their regions on an invoice, and catches one that is not there.</p>`,
        examples: [
          {
            code: `// Normalise money so "£1,240.00" and "1240" compare equal.
const money = (s) => { const n = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n.toFixed(2); };
const words = [{ text: 'Total', box: [400, 700, 450, 715] }, { text: '£1,240.00', box: [470, 700, 540, 715] }];
const value = '1240';
const hit = words.find((w) => money(w.text) === money(value));
console.log(hit ? 'found at ' + hit.box.join(',') : 'NO EVIDENCE');`
          }
        ]
      },
      {
        heading: 'Cross-checks and confidence',
        html: `
          <p>Documents carry their own checks; use them:</p>
          <ul>
            <li><b>Arithmetic</b>: line items × quantities add up to the subtotal; subtotal plus VAT equals the total.</li>
            <li><b>Formats</b>: dates parse, VAT numbers match the country pattern, IBANs pass their checksum.</li>
            <li><b>Known data</b>: the supplier exists in your system; the purchase order number matches an open order.</li>
            <li><b>OCR confidence</b>: low-confidence words in key fields lower the field\'s confidence.</li>
          </ul>
          <p>Combine these into a decision per document: <b>auto-accept</b> when all key fields are grounded and checks pass, otherwise <b>send to review</b> with the failing fields highlighted. Track the auto-accept rate and the error rate of auto-accepted documents (Lesson 12.4).</p>`
      },
      {
        heading: 'Documents in RAG',
        html: `
          <p>When documents feed retrieval (Chapter 6), keep the layout information:</p>
          <ul>
            <li>Chunk by structure (sections, tables) rather than fixed character counts, and keep <b>page numbers and regions</b> with each chunk, so citations can open the exact place.</li>
            <li>Turn tables into a form that keeps rows and headers together (for example Markdown tables or one row per line with headers repeated).</li>
            <li>For charts and diagrams, store a model-written description alongside the image, so text search can find them.</li>
          </ul>`,
        tip: 'Keep a small set of the ugliest real documents you receive (crooked scans, faxes, handwritten notes) in your eval set. They are where pipelines break.'
      }
    ],
    mistakes: [
      'OCR-ing digital PDFs that already have a perfect text layer.',
      'Extracting fields with no link back to where they appear on the page.',
      'Accepting values that appear nowhere on the page.',
      'Ignoring the arithmetic and format checks documents provide.',
      'A review screen that shows the field but not the page region.',
      'Chunking documents for RAG without page numbers, breaking citations.'
    ],
    recap: [
      'Check whether a PDF has a text layer; scans and photos need OCR or a vision model.',
      'OCR gives words with boxes and confidence; vision models see layout, stamps and handwriting.',
      'Ground every field to a page region; values with no evidence are flagged.',
      'Cross-check arithmetic, formats and known data; auto-accept only grounded, consistent documents.',
      'For RAG, chunk by structure and keep page numbers and regions for citations.'
    ],
    exercises: [
      {
        id: 'dox-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which approach?',
        instructions: '<p>Choose the best first approach for each document.</p>',
        buckets: ['Read the text layer', 'OCR then a text model', 'Vision model on the page'],
        items: [
          { text: 'An invoice PDF exported from the supplier\'s accounting software', bucket: 'Read the text layer', why: 'Exact text is already there.' },
          { text: 'A clean scan of a typed delivery note, thousands a day', bucket: 'OCR then a text model', why: 'Cheap at volume, with boxes for grounding.' },
          { text: 'A delivery form with ticked boxes and a handwritten note', bucket: 'Vision model on the page', why: 'Ticks and handwriting need the image.' },
          { text: 'Our own returns policy, written in a word processor', bucket: 'Read the text layer', why: 'Digital text.' },
          { text: 'A phone photo of a crumpled receipt', bucket: 'Vision model on the page', why: 'Messy layout and lighting.' },
          { text: 'A batch of faxed purchase orders with a fixed template', bucket: 'OCR then a text model', why: 'Regular layout, high volume.' }
        ],
        hint: 'Is there a text layer? Is the layout messy or handwritten?'
      },
      {
        id: 'dox-review',
        kind: 'estimate',
        title: 'Review workload',
        instructions: '<p>You process 2,000 invoices a day. 78% are auto-accepted; the rest go to review, which takes 90 seconds each with highlighted fields. How many hours of review per day?</p>',
        answer: 11,
        range: [10.8, 11.2],
        unit: 'hours',
        steps: ['Reviewed: 22% × 2,000 = 440', '440 × 90 s = 39,600 s', '÷ 3,600 = 11 hours'],
        hint: 'Count the invoices sent to review first.'
      },
      {
        id: 'dox-ground',
        title: 'Find a field on the page',
        instructions: `<p>Write <code>ground(value, words)</code>. <code>words</code> are OCR words <code>{ text, page, box: [x0, y0, x1, y1] }</code> in reading order. The value may span several words ("Oak Living Ltd"). Compare case-insensitively, ignoring punctuation except digits, letters and spaces (so "Ltd." matches "Ltd").</p>
          <p>Find the first run of consecutive words on the same page whose texts, joined by spaces and normalised, equal the normalised value. Return <code>{ page, box }</code> where <code>box</code> is the union of their boxes (min x0, min y0, max x1, max y1), or <code>null</code> if not found.</p>`,
        starter: `function ground(value, words) {
}

console.log(ground('Oak Living Ltd', [{ text: 'Oak', page: 1, box: [10, 10, 40, 20] }, { text: 'Living', page: 1, box: [45, 10, 90, 20] }, { text: 'Ltd.', page: 1, box: [95, 10, 120, 20] }]));`,
        solution: `function ground(value, words) {
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\\s+/g, ' ').trim();
  const target = norm(value);
  if (!target) return null;
  for (let i = 0; i < words.length; i++) {
    let joined = '';
    for (let j = i; j < words.length && words[j].page === words[i].page; j++) {
      joined = norm(joined + ' ' + words[j].text);
      if (joined === target) {
        const run = words.slice(i, j + 1);
        return { page: words[i].page, box: [Math.min(...run.map((w) => w.box[0])), Math.min(...run.map((w) => w.box[1])), Math.max(...run.map((w) => w.box[2])), Math.max(...run.map((w) => w.box[3]))] };
      }
      if (joined.length > target.length) break;
    }
  }
  return null;
}

console.log(ground('Oak Living Ltd', [{ text: 'Oak', page: 1, box: [10, 10, 40, 20] }, { text: 'Living', page: 1, box: [45, 10, 90, 20] }, { text: 'Ltd.', page: 1, box: [95, 10, 120, 20] }]));`,
        tests: `
          const W = [
            { text: 'Invoice', page: 1, box: [10, 5, 60, 15] },
            { text: 'Oak', page: 1, box: [10, 20, 40, 30] }, { text: 'Living', page: 1, box: [45, 21, 90, 31] }, { text: 'Ltd.', page: 1, box: [95, 20, 120, 30] },
            { text: 'Total', page: 2, box: [400, 700, 450, 715] }, { text: '1,240.00', page: 2, box: [470, 700, 540, 716] }
          ];
          test('multi-word value', () => assertEqual(ground('Oak Living Ltd', W), { page: 1, box: [10, 20, 120, 31] }));
          test('case and punctuation', () => assertEqual(ground('INVOICE', W), { page: 1, box: [10, 5, 60, 15] }));
          test('numbers with punctuation', () => assertEqual(ground('124000', W), { page: 2, box: [470, 700, 540, 716] }));
          test('not on the page', () => assertEqual(ground('Pine Furniture', W), null));
          test('does not cross pages', () => assertEqual(ground('Ltd Total', W), null));
        `,
        hint: 'Grow a run from each starting word and compare the normalised join.'
      }
    ],
    quiz: [
      { q: 'A PDF has a usable text layer. What should you do first?', options: ['OCR it anyway', 'Read the text and layout directly', 'Convert it to an image', 'Ask the user to retype it'], answer: 1, explain: 'Cheaper and exact.' },
      { q: 'What does OCR usually give you besides words?', options: ['Colours', 'Bounding boxes and confidence', 'Translations', 'Embeddings'], answer: 1, explain: 'Positions make grounding easy.' },
      { q: 'An extracted total appears nowhere on the page. What is it?', options: ['Fine', 'Likely a hallucination or a computed value: flag it', 'Always correct', 'A layout error'], answer: 1, explain: 'No evidence, no auto-accept.' },
      { q: 'Which is a document cross-check?', options: ['The font size', 'Line items add up to the subtotal and total', 'The file name', 'The page count'], answer: 1, explain: 'Documents carry their own arithmetic.' },
      { q: 'Why show the highlighted page region next to each field in review?', options: ['It looks nice', 'A person can confirm a field in seconds', 'It is required by law', 'It saves storage'], answer: 1, explain: 'Grounding speeds up review.' },
      { q: 'When chunking documents for RAG, what should each chunk keep?', options: ['Nothing extra', 'Page numbers and regions for citations', 'The OCR confidence only', 'The file size'], answer: 1, explain: 'So citations open the exact place.' }
    ],
    project: {
      id: 'dox-project',
      title: 'Accept or review an invoice',
      instructions: `<p>Write <code>decideInvoice(fields, words, { minConf = 0.85 } = {})</code>. <code>fields</code> is <code>{ supplier, date, subtotal, vat, total }</code> as strings from a model; <code>words</code> are OCR words <code>{ text, page, box, conf }</code>.</p>
        <ol>
          <li>For each field in that order, find it on the page: a run of consecutive words on one page whose normalised join (lower case; keep only letters, digits and spaces; collapse spaces) equals the normalised value. Money fields (subtotal, vat, total) are compared as numbers with 2 decimals instead, against single words.</li>
          <li>A field with no match gets issue <code>'FIELD: no evidence'</code>. A matched field whose lowest word <code>conf</code> is below <code>minConf</code> gets <code>'FIELD: low confidence'</code>.</li>
          <li>If subtotal + vat differs from total by more than 0.01: issue <code>'totals do not add up'</code>.</li>
          <li><code>date</code> must be <code>YYYY-MM-DD</code> (a real calendar date) or issue <code>'date: bad format'</code> (after the evidence check).</li>
        </ol>
        <p>Return <code>{ decision: 'accept' | 'review', issues, evidence }</code>, where <code>evidence</code> maps each found field to <code>{ page, box }</code> (box = union of the words).</p>`,
      starter: `function decideInvoice(fields, words, { minConf = 0.85 } = {}) {
}
`,
      solution: `function decideInvoice(fields, words, { minConf = 0.85 } = {}) {
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\\s+/g, ' ').trim();
  const money = (s) => { const n = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n.toFixed(2); };
  const union = (run) => [Math.min(...run.map((w) => w.box[0])), Math.min(...run.map((w) => w.box[1])), Math.max(...run.map((w) => w.box[2])), Math.max(...run.map((w) => w.box[3]))];
  function find(key, value) {
    if (['subtotal', 'vat', 'total'].includes(key)) {
      const m = money(value);
      const w = words.find((x) => m !== null && money(x.text) === m);
      return w ? [w] : null;
    }
    const target = norm(value);
    for (let i = 0; i < words.length; i++) {
      let joined = '';
      for (let j = i; j < words.length && words[j].page === words[i].page; j++) {
        joined = norm(joined + ' ' + words[j].text);
        if (joined === target) return words.slice(i, j + 1);
        if (joined.length > target.length) break;
      }
    }
    return null;
  }
  const issues = [], evidence = {};
  for (const key of ['supplier', 'date', 'subtotal', 'vat', 'total']) {
    const run = find(key, fields[key]);
    if (!run) { issues.push(key + ': no evidence'); continue; }
    evidence[key] = { page: run[0].page, box: union(run) };
    if (Math.min(...run.map((w) => w.conf ?? 1)) < minConf) issues.push(key + ': low confidence');
  }
  const s = parseFloat(money(fields.subtotal)), v = parseFloat(money(fields.vat)), t = parseFloat(money(fields.total));
  if (!(Math.abs(s + v - t) <= 0.01)) issues.push('totals do not add up');
  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(fields.date || '');
  const real = m && (() => { const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; })();
  if (!real) issues.push('date: bad format');
  return { decision: issues.length ? 'review' : 'accept', issues, evidence };
}
`,
      tests: `
        const words = [
          { text: 'Oak', page: 1, box: [10, 20, 40, 30], conf: 0.99 }, { text: 'Living', page: 1, box: [45, 20, 90, 30], conf: 0.98 }, { text: 'Ltd', page: 1, box: [95, 20, 120, 30], conf: 0.97 },
          { text: '2026-12-09', page: 1, box: [400, 20, 480, 30], conf: 0.95 },
          { text: '£1,033.33', page: 1, box: [470, 660, 540, 672], conf: 0.93 },
          { text: '£206.67', page: 1, box: [470, 680, 540, 692], conf: 0.7 },
          { text: '£1,240.00', page: 1, box: [470, 700, 540, 712], conf: 0.96 }
        ];
        const good = { supplier: 'Oak Living Ltd', date: '2026-12-09', subtotal: '1033.33', vat: '206.67', total: '1240.00' };
        test('low confidence goes to review', () => assertEqual(decideInvoice(good, words), { decision: 'review', issues: ['vat: low confidence'], evidence: { supplier: { page: 1, box: [10, 20, 120, 30] }, date: { page: 1, box: [400, 20, 480, 30] }, subtotal: { page: 1, box: [470, 660, 540, 672] }, vat: { page: 1, box: [470, 680, 540, 692] }, total: { page: 1, box: [470, 700, 540, 712] } } }));
        test('accept when all good', () => assertEqual(decideInvoice(good, words, { minConf: 0.6 }).decision, 'accept'));
        test('hallucinated total', () => assertEqual(decideInvoice({ ...good, total: '1250.00' }, words, { minConf: 0.6 }).issues, ['total: no evidence', 'totals do not add up']));
        test('bad date', () => assertEqual(decideInvoice({ ...good, date: '2026-02-30' }, words, { minConf: 0.6 }).issues, ['date: no evidence', 'date: bad format']));
      `,
      hint: 'Reuse the grounding search from the exercise, with a money comparison for the amounts.'
    }
  });
})();
