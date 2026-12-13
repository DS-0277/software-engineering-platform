(function () {
  window.LESSONS.push({
    id: 'rest-apis',
    title: 'Designing REST APIs',
    summary: 'A REST API exposes resources at URLs and uses HTTP methods and status codes the way the web already understands them. Good design makes APIs predictable, safe to retry and cheap to page through.',
    sections: [
      {
        heading: 'Resources, not actions',
        html: `
          <p>A REST API is built around <b>resources</b>: nouns like bookings, rooms, guests. Each has a URL, and the HTTP <b>method</b> says what to do with it:</p>
          <table class="table">
            <tr><th>Method</th><th>Meaning</th><th>Example</th><th>Safe to repeat?</th></tr>
            <tr><td><code>GET</code></td><td>read</td><td><code>GET /bookings/42</code></td><td>yes</td></tr>
            <tr><td><code>POST</code></td><td>create (or run an action)</td><td><code>POST /bookings</code></td><td>not by itself</td></tr>
            <tr><td><code>PUT</code></td><td>replace</td><td><code>PUT /bookings/42</code></td><td>yes</td></tr>
            <tr><td><code>PATCH</code></td><td>change some fields</td><td><code>PATCH /bookings/42</code></td><td>depends</td></tr>
            <tr><td><code>DELETE</code></td><td>remove</td><td><code>DELETE /bookings/42</code></td><td>yes</td></tr>
          </table>
          <p>Prefer <code>POST /bookings/42/cancellation</code> over <code>POST /cancelBooking?id=42</code>: the URL names a thing, and tools such as caches, gateways and logs understand the method.</p>`
      },
      {
        heading: 'Status codes tell the client what to do',
        html: `
          <ul>
            <li><b>2xx, it worked:</b> <code>200 OK</code>, <code>201 Created</code> (with a <code>Location</code> header), <code>204 No Content</code>.</li>
            <li><b>4xx, the client should change something:</b> <code>400</code> bad input, <code>401</code> not signed in, <code>403</code> not allowed, <code>404</code> not found, <code>409</code> conflict (for example the room is taken), <code>429</code> too many requests.</li>
            <li><b>5xx, the server failed:</b> <code>500</code>, <code>503</code> (try later). Only these, plus 429, are worth retrying.</li>
          </ul>
          <p>Return a consistent error body, for example <code>{ "error": "room_taken", "message": "Room 12 is booked for those nights" }</code>, so clients can react to the code rather than parse text.</p>`
      },
      {
        heading: 'Try the booking API',
        html: '<p>Send requests to a small pretend hotel-booking API. Watch the status codes, and try sending the same booking twice, with and without an idempotency key.</p>'
      },
      {
        heading: 'Lists, filters and pages',
        html: `
          <p>A list endpoint must never return "everything": 10 rows in testing becomes 3 million in production. Always <b>page</b>:</p>
          <ul>
            <li><b>Offset paging</b> (<code>?offset=40&amp;limit=20</code>) is simple, but slow for deep pages and it skips or repeats items when rows are added.</li>
            <li><b>Cursor paging</b> (<code>?after=bk_8812&amp;limit=20</code>, returning <code>next</code>) stays fast and stable. Prefer it for large or changing lists.</li>
          </ul>
          <p>Filter and sort with query parameters (<code>?status=confirmed&amp;sort=-checkIn</code>), and put a sensible maximum on <code>limit</code>.</p>`
      },
      {
        heading: 'Idempotency keys make retries safe',
        html: `
          <p>The network fails at the worst moment: the client sends <code>POST /bookings</code>, the server creates the booking, and the response is lost. The client retries and creates a <b>second</b> booking.</p>
          <p>Fix: the client sends a unique <code>Idempotency-Key</code> header with each logical operation. The server stores the key with the result; a repeat with the same key returns the <b>stored result</b> instead of doing it again. Payment APIs work this way.</p>`,
        tip: 'Design the API from the client\'s side first: write the requests a real screen will send, then shape resources to match.'
      }
    ],
    mistakes: [
      'Verbs in URLs (/getBooking, /doCancel) instead of resources and methods.',
      'Returning 200 with an error message in the body.',
      'List endpoints without paging or a maximum page size.',
      'POST endpoints that create duplicates when retried.',
      'Leaking database tables straight into the API shape.'
    ],
    recap: [
      'Resources at URLs; methods say what to do.',
      'Status codes: 2xx worked, 4xx client should change something, 5xx server failed.',
      'Page every list; prefer cursors for large or changing data.',
      'Idempotency keys make POST retries safe.',
      'Design from the client\'s screens, not the database.'
    ],
    exercises: [
      {
        id: 'rest-status',
        kind: 'scenario',
        type: 'sort',
        title: 'Which status code?',
        instructions: '<p>Pick the best status code for each response of a booking API.</p>',
        buckets: ['201 Created', '404 Not Found', '409 Conflict', '429 Too Many Requests', '503 Service Unavailable'],
        items: [
          { text: 'A new booking was stored', bucket: '201 Created', why: 'And a Location header pointing at it.' },
          { text: 'The room is already booked for those nights', bucket: '409 Conflict', why: 'The request clashes with current state.' },
          { text: 'GET /bookings/999 and there is no such booking', bucket: '404 Not Found', why: 'The resource does not exist.' },
          { text: 'A client sent 500 requests in one second', bucket: '429 Too Many Requests', why: 'Rate limited; tell it when to retry.' },
          { text: 'The database is down for maintenance', bucket: '503 Service Unavailable', why: 'A server-side, temporary failure.' }
        ],
        hint: 'Who has to change something: the client or the server?'
      },
      {
        id: 'rest-idem',
        title: 'Make booking idempotent',
        instructions: `<p>Write <code>makeApi()</code> returning an object with <code>book(key, request)</code>. Each new key creates a booking with ids <code>'bk1'</code>, <code>'bk2'</code>, … and returns <code>{ status: 201, id }</code>. A repeated key must return <b>exactly the same result</b> again without creating a new booking. <code>count()</code> returns how many bookings exist.</p>`,
        starter: `function makeApi() {
  // your code here
}

const api = makeApi();
console.log(api.book('k-1', { room: 12 }));
console.log(api.book('k-1', { room: 12 }));  // a retry
console.log(api.count());`,
        solution: `function makeApi() {
  const seen = new Map();
  let n = 0;
  return {
    book(key, request) {
      if (seen.has(key)) return seen.get(key);
      n += 1;
      const result = { status: 201, id: 'bk' + n };
      seen.set(key, result);
      return result;
    },
    count() { return n; }
  };
}

const api = makeApi();
console.log(api.book('k-1', { room: 12 }));
console.log(api.book('k-1', { room: 12 }));
console.log(api.count());`,
        tests: `
          test('first booking', () => assertEqual(makeApi().book('a', {}), { status: 201, id: 'bk1' }));
          test('a retry returns the same result', () => { const api = makeApi(); const a = api.book('a', {}); assertEqual(api.book('a', {}), a); assertEqual(api.count(), 1); });
          test('different keys make different bookings', () => { const api = makeApi(); api.book('a', {}); assertEqual(api.book('b', {}).id, 'bk2'); assertEqual(api.count(), 2); });
        `,
        hint: 'Remember results in a Map from key to result.'
      }
    ],
    quiz: [
      { q: 'Which URL is most RESTful for cancelling booking 42?', options: ['POST /cancelBooking?id=42', 'POST /bookings/42/cancellation', 'GET /bookings/42/cancel', 'DELETE /cancel'], answer: 1, explain: 'A resource, with a method.' },
      { q: 'Which responses are worth retrying automatically?', options: ['400 and 404', '5xx and 429', 'Every error', '201'], answer: 1, explain: 'Client errors will fail again.' },
      { q: 'Why prefer cursor paging for a big, changing list?', options: ['It is shorter to type', 'It stays fast and does not skip or repeat items when rows are added', 'It returns everything', 'Browsers require it'], answer: 1, explain: 'Offsets shift.' },
      { q: 'What does an idempotency key prevent?', options: ['Slow responses', 'Duplicate actions when a request is retried', 'Unauthorised access', 'Large payloads'], answer: 1, explain: 'Same key, same result.' },
      { q: 'Returning 200 with { error: "not found" } is…', options: ['Best practice', 'Misleading: clients, caches and monitoring see success', 'Required by REST', 'Faster'], answer: 1, explain: 'Use real status codes.' }
    ],
    project: {
      id: 'rest-project',
      kind: 'decision',
      title: 'Design an API for a gym class booking app',
      instructions: `<p>Members browse classes, book a spot, join a waiting list when full, and cancel. Trainers see their class lists. Design the API.</p>`,
      prompts: [
        { label: 'Resources and their URLs', rows: 4 },
        { label: 'Key requests with methods and status codes (including errors)', rows: 5 },
        { label: 'Paging, filtering and retries', rows: 3 }
      ],
      checklist: [
        'Resources such as /classes, /classes/{id}/bookings, /bookings/{id}, /classes/{id}/waitlist.',
        'POST /classes/{id}/bookings → 201, or 409 when full (with a hint to join the waitlist).',
        'Cancel with DELETE /bookings/{id} (204) or POST /bookings/{id}/cancellation.',
        'GET /classes paged with a cursor and filtered by date, studio or trainer.',
        'Idempotency-Key on booking POSTs; 401/403 for members vs trainers.'
      ],
      model: `<p><b>Resources:</b> <code>/classes</code>, <code>/classes/{id}</code>, <code>/classes/{id}/bookings</code>, <code>/classes/{id}/waitlist</code>, <code>/bookings/{id}</code>, <code>/me/bookings</code>.</p>
        <p><b>Requests:</b> <code>GET /classes?date=2026-12-14&amp;studio=north&amp;after=…</code> (200, cursor paged). <code>POST /classes/c7/bookings</code> with an Idempotency-Key → 201 + Location, or 409 <code>class_full</code>. <code>POST /classes/c7/waitlist</code> → 201 with position. <code>DELETE /bookings/b9</code> → 204; 403 if it is someone else\'s. <code>GET /classes/c7/bookings</code> for trainers only (403 for members).</p>
        <p><b>Retries:</b> only 5xx and 429, with backoff; the key makes booking retries safe.</p>`,
      hint: 'List the screens first, then the requests each screen sends.'
    }
  });
})();
