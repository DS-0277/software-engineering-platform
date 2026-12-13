(function () {
  var start = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Staff' },
      { id: 'web', type: 'service', x: 220, y: 150, label: 'Upload app' },
      { id: 'files', type: 'objectstore', x: 220, y: 300, label: 'Scanned files' }
    ],
    edges: [{ from: 'u', to: 'web' }, { from: 'web', to: 'files' }]
  };
  var model = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Staff' },
      { id: 'web', type: 'service', x: 200, y: 150, label: 'Upload app' },
      { id: 'files', type: 'objectstore', x: 200, y: 300, label: 'Scanned files' },
      { id: 'q1', type: 'queue', x: 390, y: 60, label: 'To read' },
      { id: 'ocr', type: 'worker', x: 580, y: 60, label: 'Read text (OCR)' },
      { id: 'q2', type: 'queue', x: 580, y: 200, label: 'To classify' },
      { id: 'cls', type: 'worker', x: 760, y: 200, label: 'Classify' },
      { id: 'idx', type: 'search', x: 760, y: 340, label: 'Document search' }
    ],
    edges: [
      { from: 'u', to: 'web' }, { from: 'web', to: 'files' }, { from: 'web', to: 'q1', mode: 'async' },
      { from: 'q1', to: 'ocr', mode: 'async' }, { from: 'ocr', to: 'files' }, { from: 'ocr', to: 'q2', mode: 'async' },
      { from: 'q2', to: 'cls', mode: 'async' }, { from: 'cls', to: 'idx' }
    ]
  };

  window.LESSONS.push({
    id: 'pipeline',
    title: 'Pipeline (Pipes and Filters)',
    summary: 'Data flows one way through a chain of small, independent steps. How filters and pipes work, where the style shines, and why the order of steps matters.',
    sections: [
      {
        heading: 'Pipes and filters',
        html: `
          <p>The <b>pipeline</b> style, also called <b>pipes and filters</b>, processes data in a one-way chain of steps. It has two kinds of parts:</p>
          <ul>
            <li><b>Filters</b> are steps that each do one job on the data and pass the result on. They do not know who comes before or after them.</li>
            <li><b>Pipes</b> connect filters and carry data one way. A pipe can be a function call, a stream, a file or a message queue.</li>
          </ul>
          <p>The oldest and most famous example is the Unix shell: <code>cat access.log | grep " 500 " | cut -d' ' -f1 | sort | uniq -c</code>. Five small programs, each doing one thing, combined into a tool nobody wrote in one piece.</p>`
      },
      {
        heading: 'Kinds of filter',
        html: `
          <p>Filters usually fall into four roles:</p>
          <table class="tbl">
            <tr><th>Role</th><th>What it does</th><th>Example</th></tr>
            <tr><td><b>Producer</b> (source)</td><td>Starts the flow</td><td>Read a log file, receive uploads</td></tr>
            <tr><td><b>Transformer</b></td><td>Changes each item</td><td>Parse a line into fields, resize an image</td></tr>
            <tr><td><b>Tester</b></td><td>Lets some items through and drops others</td><td>Keep only errors, drop spam</td></tr>
            <tr><td><b>Consumer</b> (sink)</td><td>Ends the flow</td><td>Write to a database, send to a dashboard</td></tr>
          </table>
          <p>Because each filter is independent and has one job, filters are easy to test, reuse and reorder.</p>`
      },
      {
        heading: 'Order matters',
        html: `
          <p>Filters can often be rearranged, and the order changes both <b>correctness</b> and <b>cost</b>:</p>
          <ul>
            <li>A filter that drops data (a tester) should usually run <b>early</b>, so expensive steps later see fewer items.</li>
            <li>Some steps depend on others: you cannot filter by status code before the line has been parsed.</li>
            <li>Privacy steps, such as masking email addresses, must run <b>before</b> data leaves for any place that should not see it.</li>
          </ul>
          <p>Reorder the log pipeline below and watch the processing time and the warnings change.</p>`
      },
      {
        heading: 'Where it shines, where it does not',
        html: `
          <p>Pipelines are a natural fit for data that flows one way: ETL jobs (extract, transform, load), media processing (upload → scan for viruses → resize → store), log and event processing, compilers (lex → parse → check → generate code), and build pipelines.</p>
          <p>They are a poor fit for interactive, back-and-forth work such as a shopping cart, where the user keeps changing state.</p>
          <p>A pipeline can live inside one program, or its filters can be separate workers connected by queues. In the second form each stage can scale on its own: if reading text from scanned pages is slow, run ten OCR workers and one classifier. That form is the bridge to the event-driven styles in Chapter 5.</p>`,
        tip: 'Keep filters ignorant of each other. A filter that "knows" what the next one needs becomes coupled to it, and the pipeline loses its main benefit.'
      }
    ],
    mistakes: [
      'Putting an expensive step before a cheap filter that would have dropped most of the data.',
      'Letting a filter depend on the internal details of the next filter.',
      'Using a pipeline for interactive, stateful workflows where data must flow back and forth.',
      'Masking sensitive data at the end of a pipeline, after earlier steps have already stored or sent it.'
    ],
    recap: [
      'A pipeline passes data one way through independent filters connected by pipes.',
      'Filters are producers, transformers, testers or consumers.',
      'The order of filters affects correctness and cost: drop early, respect dependencies, mask before data leaves.',
      'Pipelines fit ETL, media, logs, compilers and builds, not interactive workflows.',
      'With queues between stages, each stage can scale independently.'
    ],
    exercises: [
      {
        id: 'pl-roles',
        kind: 'scenario',
        type: 'sort',
        title: 'Name the filter role',
        instructions: '<p>Sort the steps of a photo-upload pipeline by role.</p>',
        buckets: ['Producer', 'Transformer', 'Tester', 'Consumer'],
        items: [
          { text: 'Receive uploaded photos from the app', bucket: 'Producer', why: 'It starts the flow.' },
          { text: 'Drop files that are not images', bucket: 'Tester', why: 'It lets some items through and drops others.' },
          { text: 'Drop photos that fail the virus scan', bucket: 'Tester', why: 'Another tester.' },
          { text: 'Make a 200-pixel thumbnail', bucket: 'Transformer', why: 'It changes each item.' },
          { text: 'Remove GPS location data from each photo', bucket: 'Transformer', why: 'It changes each item (for privacy).' },
          { text: 'Save the results to object storage', bucket: 'Consumer', why: 'It ends the flow.' }
        ],
        hint: 'Starts, changes, drops, or ends?'
      },
      {
        id: 'pl-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the log pipeline',
        instructions: '<p>Put the steps in the best order. The rules: a step that needs fields must come after parsing; the security team wants email addresses masked as soon as they can be found, so no later step ever sees them; and the slow look-up should see as few lines as possible.</p>',
        items: ['Read raw log lines', 'Parse each line into fields', 'Mask email addresses', 'Keep only error lines', 'Look up the country of each IP address (slow)', 'Send to the dashboard'],
        hint: 'Parse first, then mask straight away, then drop, then the slow step, then send.'
      },
      {
        id: 'pl-design',
        kind: 'design',
        title: 'Build a document-processing pipeline',
        instructions: `<p>A law firm scans paper documents. Design the processing:</p>
          <ul>
            <li>Staff upload scans to an <b>Upload app</b>, which saves the files in <b>object storage</b>.</li>
            <li>The upload app must not wait for processing: it puts a job on a <b>queue</b> (asynchronous arrow).</li>
            <li>A <b>worker</b> reads the text from each scan (OCR), then passes the job through a <b>second queue</b> to a <b>second worker</b> that classifies the document (contract, invoice, letter).</li>
            <li>The classifier writes to a <b>search index</b> so staff can find documents.</li>
          </ul>`,
        palette: ['client', 'service', 'objectstore', 'queue', 'worker', 'search', 'db'],
        starter: start,
        rubric: [
          { text: 'Uploads are saved in object storage', edge: ['service', 'objectstore'], why: 'Connect the Upload app to object storage.' },
          { text: 'The upload app hands work to a queue without waiting', asyncEdge: ['service', 'queue'], why: 'Connect the app to a queue, then make that arrow asynchronous.' },
          { text: 'There are two worker stages', has: 'worker', min: 2, why: 'One worker reads text, another classifies.' },
          { text: 'Work flows queue → worker → queue → worker', path: ['queue', 'worker', 'queue', 'worker'], why: 'Put a second queue between the two workers, so each stage can scale on its own.' },
          { text: 'Results end up in a search index', path: ['worker', 'search'], why: 'Connect the classifier to a search index.' }
        ],
        reference: model,
        referenceNote: '<p>Each stage is a filter, each queue a pipe. If OCR is slow, add OCR worker replicas without touching anything else. The OCR worker also reads the file from object storage.</p>',
        hint: 'Start from the Upload app: an asynchronous arrow to a queue, then worker, queue, worker, search.'
      }
    ],
    quiz: [
      { q: 'What are the two kinds of part in a pipeline?', options: ['Clients and servers', 'Filters and pipes', 'Layers and modules', 'Ports and adapters'], answer: 1, explain: 'Filters do the work, pipes carry the data.' },
      { q: 'Which kind of filter drops some items?', options: ['Producer', 'Transformer', 'Tester', 'Consumer'], answer: 2, explain: 'Testers let some items through.' },
      { q: 'Why run a cheap tester before an expensive transformer?', options: ['It looks tidier', 'The expensive step then processes fewer items', 'Testers must always be first', 'It makes the pipeline two-way'], answer: 1, explain: 'Drop early, pay less.' },
      { q: 'Which is a poor fit for a pipeline?', options: ['An ETL job', 'Image processing', 'An interactive shopping cart', 'A compiler'], answer: 2, explain: 'Pipelines are for one-way flows.' },
      { q: 'What do queues between stages give you?', options: ['Two-way communication', 'Independent scaling of each stage', 'A single transaction', 'Fewer stages'], answer: 1, explain: 'Each stage can have as many workers as it needs.' },
      { q: 'A filter checks what the next filter needs and formats data especially for it. What is the problem?', options: ['None', 'It couples the filters, so they can no longer be reordered or reused freely', 'It is too slow', 'It makes testing easier'], answer: 1, explain: 'Filters should not know their neighbours.' }
    ],
    project: {
      id: 'pl-project',
      kind: 'decision',
      title: 'Design a video-upload pipeline',
      instructions: `<p>A learning platform lets teachers upload lesson videos (up to 2 GB). Each video must be virus-scanned, converted into three resolutions (1080p, 720p, 360p), given automatic subtitles, and given a thumbnail. Teachers should see "processing" immediately and get an email when the video is ready. Conversion is slow (about 3× the video length); subtitles take about 1× the length.</p>
        <p>Describe the pipeline: its filters in order, the pipes between them, which steps run in parallel, and how each stage scales.</p>`,
      prompts: [
        { label: 'Filters in order (with their role)', rows: 4 },
        { label: 'Pipes: how stages are connected', rows: 2 },
        { label: 'What can run in parallel, and how stages scale', rows: 3 },
        { label: 'What happens when a step fails', rows: 2 }
      ],
      checklist: [
        'The virus scan (a tester) runs first, before any expensive step.',
        'Conversion, subtitles and thumbnail can run in parallel after the scan.',
        'Stages are connected by queues, so the upload returns immediately.',
        'Slow stages (conversion) scale with more workers.',
        'Failures are handled: retries, and a dead-letter place for jobs that keep failing.'
      ],
      model: `<p><b>Filters.</b> (1) Producer: the upload app stores the file in object storage and puts a job on the <i>scan</i> queue. (2) Tester: virus scan; infected files are dropped and the teacher told. (3) Three transformers in parallel: convert to three resolutions, generate subtitles, make a thumbnail. (4) Consumer: when all three are done, mark the video ready and send the email.</p>
        <p><b>Pipes.</b> Queues between stages; files stay in object storage and only references travel in messages. A small "join" step waits for all three parallel results.</p>
        <p><b>Scaling.</b> Conversion is the bottleneck, so it gets the most workers (and can scale up when the queue grows); subtitles get fewer; thumbnails one or two.</p>
        <p><b>Failures.</b> Each stage retries a few times with a delay; jobs that still fail go to a dead-letter queue and the teacher sees "processing failed, we are looking at it". Steps are idempotent, so a retry does not create duplicates.</p>`,
      hint: 'Which step should run before you spend money on conversion?'
    }
  });
})();
