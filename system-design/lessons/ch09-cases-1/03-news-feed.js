(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 240, y: 160, label: 'Feed API' },
      { id: 'db', type: 'db', x: 480, y: 160, label: 'Posts + follows' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 160, y: 160 },
      { id: 'post', type: 'service', x: 320, y: 60, label: 'Post service' },
      { id: 'feed', type: 'service', x: 320, y: 260, label: 'Feed service', props: { replicas: 3 } },
      { id: 'pdb', type: 'db', x: 520, y: 60, label: 'Posts DB' },
      { id: 'bus', type: 'stream', x: 520, y: 160, label: 'New posts' },
      { id: 'fan', type: 'worker', x: 720, y: 160, label: 'Fan-out workers' },
      { id: 'fc', type: 'cache', x: 520, y: 290, label: 'Feed timelines (cache)' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'post' }, { from: 'lb', to: 'feed' }, { from: 'post', to: 'pdb' }, { from: 'post', to: 'bus', mode: 'async' }, { from: 'bus', to: 'fan', mode: 'async' }, { from: 'fan', to: 'fc' }, { from: 'feed', to: 'fc' }, { from: 'feed', to: 'pdb' }]
  };

  window.LESSONS.push({
    id: 'news-feed',
    title: 'Case Study: News Feed',
    summary: 'Design a social news feed: fan-out on write versus fan-out on read, precomputed timelines, the celebrity problem and the hybrid that solves it, ranking, and scaling to hundreds of millions of users.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> users post (text, images); users follow others; the home feed shows recent posts from people they follow, newest or ranked first, with infinite scroll.</p>
          <p><b>Non-functional:</b> loading the feed is fast (p99 under 300 ms); a new post appears in followers\' feeds within seconds (not necessarily instantly); the system serves 300 M daily users; posting must never be lost.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>300 M daily users × 10 feed loads = 3 B reads/day ≈ <b>35,000/s</b>, peak ~100,000/s.</li>
            <li>300 M × 0.5 posts/day = 150 M posts/day ≈ 1,700/s.</li>
            <li>Average 200 followers: fan-out on write = 1,700 × 200 = <b>340,000 timeline inserts/s</b>.</li>
            <li>Timeline cache: keep the newest 500 post ids per active user × 8 bytes × 300 M ≈ <b>1.2 TB</b> of memory across a cluster.</li>
          </ul>`
      },
      {
        heading: 'Fan-out on write or on read?',
        html: `
          <ul>
            <li><b>Fan-out on read (pull):</b> when you open the feed, fetch recent posts from everyone you follow and merge. Simple writes, but every feed load queries hundreds of accounts: slow and expensive at 100,000 loads/s.</li>
            <li><b>Fan-out on write (push):</b> when someone posts, insert the post id into each follower\'s precomputed timeline. Feed loads become a single cache read; writes multiply.</li>
          </ul>
          <p>Step through the scene below, including the <b>celebrity problem</b>: an account with 80 million followers turns one post into 80 million inserts.</p>`
      },
      {
        heading: 'The hybrid',
        html: `
          <p>Real systems combine them: <b>push</b> posts from normal accounts into followers\' timelines; <b>pull</b> posts from the few celebrities a user follows at read time, and merge. Inactive users can be skipped during fan-out and have their timeline rebuilt when they return.</p>
          <p><b>Ranking</b> then reorders the candidate posts (recency, engagement, relationship). The feed service fetches post bodies from the posts store (and a cache) by id, so a timeline stores only ids.</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Fan-out backlog:</b> fan-out runs in workers reading a stream; a spike delays timelines but never blocks posting. Alert on lag.</li>
            <li><b>Cache loss:</b> timelines are derived data; rebuild from posts and follows (pull) when missing.</li>
            <li><b>Deletes and privacy:</b> a deleted or blocked post must disappear: filter at read time as well as removing ids.</li>
            <li><b>At 10x:</b> shard timeline cache by user id, raise the celebrity threshold carefully, rank in a separate service with its own capacity.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Pure fan-out on read at high read volume.',
      'Pure fan-out on write including celebrities.',
      'Storing full post bodies in every timeline instead of ids.',
      'Making posting wait for fan-out to finish.'
    ],
    recap: [
      'Feed loads dominate: precompute timelines.',
      'Fan-out on write makes reads cheap but multiplies writes.',
      'Celebrities break push: pull their posts at read time (hybrid).',
      'Timelines store ids; bodies come from the posts store.',
      'Fan-out is asynchronous; timelines can be rebuilt.'
    ],
    exercises: [
      {
        id: 'feed-design',
        kind: 'design',
        title: 'Design the feed',
        instructions: '<p>Split the starter into a <b>post service</b> and a <b>feed service</b>. New posts are published <b>asynchronously</b> to a <b>stream</b>; <b>fan-out workers</b> write post ids into a timeline <b>cache</b>, which the feed service reads.</p>',
        palette: ['client', 'lb', 'service', 'db', 'stream', 'queue', 'worker', 'cache'],
        starter: start,
        rubric: [
          { text: 'At least two services (post and feed)', has: 'service', min: 2, why: 'Separate writing and reading.' },
          { text: 'Posts are published asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Posting must not wait for fan-out.' },
          { text: 'Workers consume new posts', edge: [['stream', 'queue'], 'worker'], why: 'Add fan-out workers.' },
          { text: 'Workers write timelines into a cache', edge: ['worker', 'cache'], why: 'Precompute timelines.' },
          { text: 'The feed service reads timelines', edge: ['service', 'cache'], why: 'Feed loads read the cache.' }
        ],
        reference: ref,
        referenceNote: '<p>Posting writes to the posts DB and publishes an event; workers push ids into followers\' timelines (except for celebrities, which the feed service pulls at read time).</p>',
        hint: 'Write path and read path meet at the timeline cache.'
      },
      {
        id: 'feed-celeb',
        kind: 'estimate',
        title: 'One celebrity post',
        instructions: '<p>A celebrity with 60 million followers posts. Fan-out workers can do 2 million timeline inserts per second in total. How many seconds does it take to deliver this one post by fan-out on write?</p>',
        answer: 30,
        tolerance: 0,
        unit: 'seconds',
        steps: '60,000,000 ÷ 2,000,000 = <b>30 seconds</b> of the whole fan-out fleet, for one post. That is why celebrity posts are pulled at read time.',
        hint: 'Followers ÷ insert rate.'
      }
    ],
    quiz: [
      { q: 'Fan-out on write makes which operation cheap?', options: ['Loading the feed', 'Posting', 'Following', 'Deleting'], answer: 0, explain: 'The timeline is precomputed.' },
      { q: 'The celebrity problem is…', options: ['One post creating millions of timeline inserts', 'Celebrities posting too little', 'Slow images', 'DNS'], answer: 0, explain: 'Pull for celebrities.' },
      { q: 'Timelines usually store…', options: ['Post ids', 'Full post bodies with images', 'Follower lists', 'Passwords'], answer: 0, explain: 'Bodies are fetched by id.' },
      { q: 'If the timeline cache is lost…', options: ['Rebuild timelines from posts and follows', 'All posts are lost', 'Users must re-follow', 'Nothing can be done'], answer: 0, explain: 'Timelines are derived data.' },
      { q: 'Fan-out should run…', options: ['Asynchronously in workers', 'Inside the posting request', 'Once a day', 'In the browser'], answer: 0, explain: 'Posting stays fast.' }
    ],
    project: {
      id: 'feed-project',
      kind: 'decision',
      title: 'Feed for a professional network',
      instructions: '<p>A professional network has 100 M users; most follow 300 people, and 5,000 company pages have over 1 M followers. Users open the feed 4 times a day. Design the feed strategy.</p>',
      prompts: [
        { label: 'Push, pull or hybrid, with thresholds', rows: 3 },
        { label: 'Storage and caching of timelines', rows: 3 },
        { label: 'Ranking and freshness', rows: 2 }
      ],
      checklist: [
        'Hybrid with a follower threshold for pull.',
        'Timelines of ids in a sharded cache, sized from estimates.',
        'Inactive users skipped in fan-out.',
        'Ranking applied after merging candidates.'
      ],
      model: `<ul>
        <li><b>Hybrid:</b> push for accounts under 100,000 followers; company pages and influencers pulled at read time and merged.</li>
        <li><b>Storage:</b> newest 300 ids per user that was active in the last 14 days, sharded by user id; others rebuilt on return.</li>
        <li><b>Ranking:</b> merge ~500 candidates, rank by recency, relationship and engagement; new posts appear within 10 s.</li>
      </ul>`,
      hint: 'Decide the threshold between push and pull.'
    }
  });
})();
