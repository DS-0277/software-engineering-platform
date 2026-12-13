(function () {
  var start = {
    nodes: [
      { id: 'creator', type: 'client', x: 20, y: 120, label: 'Creators' },
      { id: 'api', type: 'service', x: 260, y: 120, label: 'Video API (transcodes inline)' },
      { id: 'db', type: 'db', x: 520, y: 120, label: 'Videos' },
      { id: 'viewers', type: 'client', x: 20, y: 300, label: 'Viewers' }
    ],
    edges: [{ from: 'creator', to: 'api' }, { from: 'api', to: 'db' }, { from: 'viewers', to: 'api' }]
  };
  var ref = {
    nodes: [
      { id: 'creator', type: 'client', x: 20, y: 80, label: 'Creators' },
      { id: 'api', type: 'service', x: 200, y: 80, label: 'Upload API (signed URLs)', props: { replicas: 2 } },
      { id: 'raw', type: 'objectstore', x: 380, y: 80, label: 'Raw uploads' },
      { id: 'q', type: 'queue', x: 560, y: 80, label: 'Transcode jobs' },
      { id: 'tx', type: 'worker', x: 740, y: 80, label: 'Transcoders', props: { replicas: 20 } },
      { id: 'out', type: 'objectstore', x: 740, y: 230, label: 'Renditions + manifests' },
      { id: 'meta', type: 'db', x: 380, y: 230, label: 'Video metadata' },
      { id: 'viewers', type: 'client', x: 20, y: 360, label: 'Viewers' },
      { id: 'cdn', type: 'cdn', x: 380, y: 360, label: 'CDN edges', props: { hitRate: 0.97 } }
    ],
    edges: [{ from: 'creator', to: 'api' }, { from: 'api', to: 'raw' }, { from: 'api', to: 'meta' }, { from: 'raw', to: 'q', mode: 'async' }, { from: 'q', to: 'tx', mode: 'async' }, { from: 'tx', to: 'out' }, { from: 'viewers', to: 'cdn' }, { from: 'cdn', to: 'out' }]
  };

  window.LESSONS.push({
    id: 'video-streaming',
    title: 'Case Study: Video Streaming Platform',
    summary: 'Design a video platform: resumable uploads, a transcoding pipeline that produces many renditions, adaptive bitrate playback, and a CDN that serves almost every byte from the edge.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> creators upload videos (up to a few GB); videos become watchable in several qualities; viewers play them on phones, laptops and TVs, seek, and see view counts.</p>
          <p><b>Non-functional:</b> playback starts in under 2 seconds and rarely stalls (rebuffering is the metric viewers feel); uploads survive flaky connections; huge read volume; cost per watched hour must stay low because bandwidth is the biggest bill.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>500 hours of video uploaded per minute ≈ 720,000 hours a day to transcode.</li>
            <li>Each hour stored in ~6 renditions ≈ 3 GB in total → about <b>2 PB of new storage a day</b>.</li>
            <li>100 million watched hours a day at an average 3 Mbit/s ≈ 3.4 Tbit/s average egress, far more at evening peaks: only a CDN can serve this.</li>
          </ul>
          <p>Watching is the hard part, not uploading: reads outweigh writes by thousands to one in bytes.</p>`
      },
      {
        heading: 'Upload and transcoding',
        html: `
          <ul>
            <li><b>Resumable uploads straight to object storage</b> with signed URLs; the API never carries the bytes. Large files are uploaded in chunks so a dropped connection resumes, not restarts.</li>
            <li><b>A transcoding pipeline</b>: an "uploaded" event puts a job in a queue; workers split the video into segments, encode each segment into several resolutions and bitrates in parallel, and write them back to object storage with a <i>manifest</i> that lists them.</li>
            <li>Splitting into segments makes the work parallel (a 2-hour film finishes in minutes on many workers) and retryable per segment.</li>
            <li>Thumbnails, captions and content checks are more consumers of the same event.</li>
          </ul>`
      },
      {
        heading: 'Adaptive bitrate and the CDN',
        html: `
          <p>The player downloads the manifest, then fetches the video as a series of small segments (2-6 seconds each). Before each segment it picks a quality based on its measured bandwidth and buffer: drop to 480p when the train enters a tunnel, climb back to 1080p after. This is <b>adaptive bitrate streaming</b> (formats such as HLS and DASH).</p>
          <p>Because segments are ordinary files with stable URLs, CDN edges cache them. Popular videos are pre-pushed to edges; the long tail is pulled on demand from an origin shield. Step through the scene below.</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Egress cost</b> dominates: maximise CDN hit ratio, use efficient codecs for popular videos (expensive to encode, cheap to serve), and place caches inside internet providers' networks.</li>
            <li><b>Transcoding spikes</b>: the queue absorbs bursts; spot instances are ideal for this retryable batch work.</li>
            <li><b>A CDN edge fails</b>: DNS or anycast moves viewers to the next edge; players retry a segment from another host.</li>
            <li><b>View counts</b>: count asynchronously from player heartbeats in a stream, never on the playback path.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Sending upload bytes through the application servers.',
      'Transcoding synchronously inside the upload request.',
      'One fixed quality for every viewer.',
      'Serving video from the origin instead of the CDN.'
    ],
    recap: [
      'Uploads go straight to object storage, resumable in chunks.',
      'An event-driven pipeline transcodes segments in parallel into many renditions.',
      'Players pick a quality per segment (adaptive bitrate).',
      'The CDN serves nearly every byte; egress is the main cost.',
      'Counts and analytics are asynchronous.'
    ],
    exercises: [
      {
        id: 'vid-design',
        kind: 'design',
        title: 'Design the video pipeline',
        instructions: '<p>The starter transcodes inside the API and serves viewers from it. Redesign: uploads land in <b>object storage</b>, a <b>queue</b> feeds <b>transcoding workers</b> that write renditions back to object storage, and viewers are served by a <b>CDN</b> in front of that storage.</p>',
        palette: ['client', 'lb', 'service', 'objectstore', 'queue', 'stream', 'worker', 'db', 'cdn', 'cache'],
        starter: start,
        rubric: [
          { text: 'The API writes uploads to object storage', edge: ['service', 'objectstore'], why: 'Keep big files out of the database and the API.' },
          { text: 'Transcoding happens asynchronously via a queue', asyncEdge: [['objectstore', 'service'], ['queue', 'stream']], why: 'Publish a job instead of transcoding inline.' },
          { text: 'Workers consume transcode jobs', edge: [['queue', 'stream'], 'worker'], why: 'Add transcoding workers.' },
          { text: 'Viewers go through a CDN to object storage', path: ['client', 'cdn', 'objectstore'], why: 'Serve segments from the edge.' }
        ],
        reference: ref,
        referenceNote: '<p>Creators upload to object storage through signed URLs. An event queues a transcode job; workers write renditions and a manifest. Viewers fetch segments from CDN edges, which fall back to the renditions bucket.</p>',
        hint: 'Separate the creator path (upload, queue, workers) from the viewer path (CDN, storage).'
      },
      {
        id: 'vid-est',
        kind: 'estimate',
        title: 'Peak egress',
        instructions: '<p>At the evening peak, 2 million people watch at the same time at an average of 4 Mbit/s. What is the total egress in Tbit/s?</p>',
        answer: 8,
        tolerance: 0.05,
        unit: 'Tbit/s',
        steps: '2,000,000 × 4 Mbit/s = 8,000,000 Mbit/s = <b>8 Tbit/s</b>. No single data centre link does that: it must come from many CDN edges.',
        hint: 'Viewers × bitrate, then convert Mbit to Tbit (÷ 1,000,000).'
      }
    ],
    quiz: [
      { q: 'Adaptive bitrate streaming means…', options: ['The player chooses a quality per segment based on bandwidth', 'The server compresses on the fly per user', 'Every viewer gets 4K', 'Video is sent as one big file'], answer: 0, explain: 'Segments come in several renditions.' },
      { q: 'Why split videos into segments before transcoding?', options: ['To transcode in parallel and retry small pieces', 'To save storage', 'To avoid a CDN', 'For security only'], answer: 0, explain: 'Many workers, small retries.' },
      { q: 'The largest cost of a video platform is usually…', options: ['Bandwidth (egress)', 'Database licences', 'DNS', 'Load balancers'], answer: 0, explain: 'Bytes to viewers.' },
      { q: 'Uploads should go…', options: ['Straight to object storage with signed, resumable uploads', 'Through the API servers', 'Into the database', 'Over email'], answer: 0, explain: 'Keep servers out of the byte path.' },
      { q: 'View counts are best collected…', options: ['Asynchronously from player events', 'By a database write before playback', 'By the CDN purge API', 'Never'], answer: 0, explain: 'Off the playback path.' }
    ],
    project: {
      id: 'vid-project',
      kind: 'decision',
      title: 'Launch in a new continent',
      instructions: '<p>The platform launches in a region where most viewers are on slow mobile networks and bandwidth is expensive. Describe what you change.</p>',
      prompts: [
        { label: 'Renditions and codecs', rows: 3 },
        { label: 'Edge placement', rows: 3 },
        { label: 'Player behaviour', rows: 3 }
      ],
      checklist: [
        'Lower-bitrate renditions and efficient codecs for popular titles.',
        'Edges close to viewers (inside providers) and pre-warming.',
        'Player starts low, adapts quickly, offers downloads for offline.',
        'Cost per watched hour tracked.'
      ],
      model: `<ul>
        <li><b>Renditions:</b> add 240p/360p ladders tuned for mobile; re-encode the top 5% of videos with a more efficient codec (cheaper per byte served).</li>
        <li><b>Edges:</b> place caches inside major mobile providers; pre-push trending videos overnight.</li>
        <li><b>Player:</b> start at a low quality for fast first frame, conservative switching, offline downloads on Wi-Fi. Track rebuffer ratio and cost per watched hour by region.</li>
      </ul>`,
      hint: 'Think bytes per viewer and distance to viewer.'
    }
  });
})();
