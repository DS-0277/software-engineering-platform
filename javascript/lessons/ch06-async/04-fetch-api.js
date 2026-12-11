window.LESSONS.push({
  id: 'fetch-api',
  title: 'Fetching Data (HTTP & fetch)',
  summary: 'Talk to servers: get data, send data, and handle errors. Practice with a pretend server.',
  sections: [
    {
      heading: 'How web apps get data',
      html: `
        <p>Most apps ask a <b>server</b> for data over the internet. They send an <b>HTTP request</b> and get back a <b>response</b>. A request has:</p>
        <ul>
          <li>a <b>URL</b> (the address)</li>
          <li>a <b>method</b>: <code>GET</code> (read), <code>POST</code> (create), <code>PUT</code>/<code>PATCH</code> (update), <code>DELETE</code> (remove)</li>
          <li>optional <b>headers</b> and a <b>body</b> (the data you send)</li>
        </ul>
        <p>A response has a <b>status code</b>: <code>200</code> OK, <code>201</code> created, <code>404</code> not found, <code>500</code> server error. And it often has a JSON body.</p>
        <p class="note">In this course we use a <b>pretend server</b> at <code>https://api.example.com</code>. It has <code>/users</code>, <code>/users/1</code>, <code>/todos</code>, plus <code>/error</code> (always fails with 500) and <code>/fail</code> (network failure). The code is exactly what you would write for a real server.</p>`,
      examples: []
    },
    {
      heading: 'GET data with fetch',
      html: `
        <p><code>fetch(url)</code> returns a <b>promise</b> for a response. Then <code>response.json()</code> returns another promise for the data. So you <code>await</code> twice.</p>`,
      examples: [
        {
          code: `const response = await fetch("https://api.example.com/users");
console.log(response.status, response.ok);   // 200 true

const users = await response.json();
console.log(users.length, "users");
console.log(users.map((u) => u.name));`
        }
      ]
    },
    {
      heading: 'Errors: the surprise about fetch',
      html: `
        <p>Important: <code>fetch</code> only <b>rejects</b> for a real <b>network failure</b>. A <code>404</code> or <code>500</code> response is still a "successful" fetch! So always check <code>response.ok</code> (true for status 200 to 299) yourself.</p>`,
      examples: [
        {
          code: `async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

try {
  console.log(await getJson("https://api.example.com/users/2"));
  console.log(await getJson("https://api.example.com/users/99"));
} catch (error) {
  console.log("Problem:", error.message);
}

try {
  await getJson("https://api.example.com/fail");
} catch (error) {
  console.log("Network problem:", error.message);
}`
        }
      ]
    },
    {
      heading: 'Sending data with POST',
      html: `
        <p>To send data, pass an options object as the second argument: the <code>method</code>, a <code>headers</code> object saying the body is JSON, and the <code>body</code> as a JSON <b>string</b>.</p>`,
      examples: [
        {
          code: `const response = await fetch("https://api.example.com/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Linus", city: "Helsinki" })
});

console.log(response.status);        // 201 (created)
console.log(await response.json());  // the new user, with an id`
        }
      ]
    },
    {
      heading: 'Building URLs and good habits',
      html: `
        <ul>
          <li>Build query strings safely with <code>URLSearchParams</code> or <code>encodeURIComponent</code>.</li>
          <li>Show a <b>loading</b> state while waiting, and an <b>error</b> state when it fails.</li>
          <li>Run independent requests together with <code>Promise.all</code>.</li>
          <li>Real servers can be slow: consider a timeout or <code>AbortController</code> to cancel.</li>
        </ul>`,
      examples: [
        {
          code: `const params = new URLSearchParams({ q: "hello world", page: 2 });
console.log("https://api.example.com/search?" + params);
// https://api.example.com/search?q=hello+world&page=2

const [users, todos] = await Promise.all([
  fetch("https://api.example.com/users").then((r) => r.json()),
  fetch("https://api.example.com/todos").then((r) => r.json())
]);
console.log(users.length, "users and", todos.length, "todos");`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'fa-names',
      title: 'List the user names',
      instructions: `<p>Finish <code>getUserNames()</code>. It fetches <code>https://api.example.com/users</code> and returns an array of the user <b>names</b>.</p>`,
      starter: `async function getUserNames() {

}`,
      hint: 'const response = await fetch("https://api.example.com/users"); const users = await response.json(); return users.map((u) => u.name);',
      solution: `async function getUserNames() {
  const response = await fetch("https://api.example.com/users");
  const users = await response.json();
  return users.map((u) => u.name);
}`,
      tests: `
        test('returns the names', async () => assertEqual(await getUserNames(), ['Ada Lovelace', 'Alan Turing', 'Grace Hopper']));
        test('uses fetch', () => assert(source.includes('fetch('), 'Use fetch().'));
      `
    },
    {
      id: 'fa-check',
      title: 'Check the response',
      instructions: `<p>Finish <code>getUser(id)</code>. Fetch <code>https://api.example.com/users/ID</code>. If the response is not ok, <b>throw</b> an <code>Error</code> with the message <code>"User not found"</code>. Otherwise return the user object.</p>`,
      starter: `async function getUser(id) {

}`,
      hint: 'const response = await fetch("https://api.example.com/users/" + id); if (!response.ok) throw new Error("User not found"); return response.json();',
      solution: `async function getUser(id) {
  const response = await fetch("https://api.example.com/users/" + id);
  if (!response.ok) {
    throw new Error("User not found");
  }
  return response.json();
}`,
      tests: `
        test('finds user 2', async () => assertEqual((await getUser(2)).name, 'Alan Turing'));
        test('throws for a missing user', async () => assertRejects(getUser(99), 'User not found'));
        test('checks response.ok', () => assert(source.includes('.ok'), 'Check response.ok.'));
      `
    },
    {
      id: 'fa-post',
      title: 'Create a user',
      instructions: `<p>Finish <code>createUser(name, city)</code>. Send a <code>POST</code> request to <code>https://api.example.com/users</code> with a JSON body <code>{ name, city }</code> and the JSON header. Return the new user that the server sends back.</p>`,
      starter: `async function createUser(name, city) {

}`,
      hint: 'fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, city }) }), then return (await response.json()).',
      solution: `async function createUser(name, city) {
  const response = await fetch("https://api.example.com/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, city })
  });
  return response.json();
}`,
      tests: `
        test('returns the new user with an id', async () => { const u = await createUser('Linus', 'Helsinki'); assertEqual([u.name, u.city, u.id], ['Linus', 'Helsinki', 4]); });
        test('sends POST', () => assert(source.includes('POST'), 'Use method: "POST".'));
        test('sends a JSON body', () => assert(source.includes('JSON.stringify'), 'Use JSON.stringify for the body.'));
      `
    },
    {
      id: 'fa-safe',
      title: 'Safe loader',
      instructions: `<p>Finish <code>safeLoad(path)</code>. Fetch <code>https://api.example.com</code> + path and return an object that never throws:</p>
        <ul><li>success: <code>{ status: "ok", data }</code></li><li>bad status (like 404/500): <code>{ status: "error", message: "HTTP 500" }</code> (with the real code)</li><li>network failure: <code>{ status: "offline" }</code></li></ul>`,
      starter: `async function safeLoad(path) {

}`,
      hint: 'Wrap everything in try/catch. Inside: if (!response.ok) return { status: "error", message: "HTTP " + response.status }; In catch: return { status: "offline" }.',
      solution: `async function safeLoad(path) {
  try {
    const response = await fetch("https://api.example.com" + path);
    if (!response.ok) {
      return { status: "error", message: "HTTP " + response.status };
    }
    return { status: "ok", data: await response.json() };
  } catch (error) {
    return { status: "offline" };
  }
}`,
      tests: `
        test('success', async () => { const r = await safeLoad('/todos'); assertEqual(r.status, 'ok'); assertEqual(r.data.length, 3); });
        test('404 is an error', async () => assertEqual(await safeLoad('/nothing-here'), { status: 'error', message: 'HTTP 404' }));
        test('500 is an error', async () => assertEqual(await safeLoad('/error'), { status: 'error', message: 'HTTP 500' }));
        test('network failure is offline', async () => assertEqual(await safeLoad('/fail'), { status: 'offline' }));
      `
    }
  ],
  mistakes: [
    'Assuming <code>fetch</code> rejects on 404/500. It does not: check <code>response.ok</code>.',
    'Forgetting the second <code>await</code> for <code>response.json()</code>.',
    'Sending an object as the body without <code>JSON.stringify</code>.',
    'Forgetting the <code>Content-Type: application/json</code> header when posting JSON.'
  ],
  recap: [
    'HTTP: URL + method (GET, POST, PUT, DELETE) + optional headers and body. The response has a status code and usually JSON.',
    '<code>const response = await fetch(url)</code>, then <code>await response.json()</code>.',
    'Always check <code>response.ok</code>. <code>fetch</code> only rejects on network failure.',
    'To send JSON: <code>method: "POST"</code>, a JSON header, and <code>body: JSON.stringify(data)</code>.'
  ],
  quiz: [
    {
      q: 'What happens when a server answers with status 404?',
      options: ['fetch rejects', 'fetch resolves and response.ok is false', 'fetch throws a SyntaxError', 'Nothing, it keeps waiting'],
      answer: 1,
      explain: 'A 404 is still a response, so the promise resolves. You must check response.ok (or response.status).'
    },
    {
      q: 'How do you get the data out of a response?',
      options: ['response.data', 'await response.json()', 'response.body', 'JSON.parse(response)'],
      answer: 1,
      explain: 'response.json() reads the body and parses it. It returns a promise, so use await.'
    },
    {
      q: 'Which HTTP method is normally used to <b>create</b> something new?',
      options: ['GET', 'POST', 'DELETE', 'HEAD'],
      answer: 1,
      explain: 'POST sends new data to the server. GET reads, PUT/PATCH update, DELETE removes.'
    },
    {
      q: 'Which status code means "created"?',
      options: ['200', '201', '301', '404'],
      answer: 1,
      explain: '201 Created is the usual answer after a successful POST.'
    }
  ],
  project: {
    id: 'fetch-api-project',
    title: 'Project: Tiny API client',
    instructions: `<p>Build a reusable client for the pretend server at <code>https://api.example.com</code>. Everything is <code>async</code>.</p>
      <ol>
        <li><code>request(path, options)</code>: fetch <code>https://api.example.com + path</code>. If the response is not ok, throw an <code>Error</code> with the message <code>"HTTP STATUS"</code> (for example <code>"HTTP 404"</code>). Otherwise return the parsed JSON.</li>
        <li><code>api.getUsers()</code>, <code>api.getUser(id)</code>, <code>api.getTodos()</code>: simple GETs using <code>request</code>.</li>
        <li><code>api.addUser(user)</code>: POST the user as JSON and return the created user.</li>
        <li><code>dashboard()</code>: load users and todos <b>together</b> and return <code>{ users: N, openTodos: M }</code>, where N is the number of users and M the number of todos that are not done.</li>
        <li><code>tryUser(id)</code>: return the user's name, or <code>"unknown"</code> if the request fails for any reason.</li>
      </ol>`,
    starter: `const BASE = "https://api.example.com";

async function request(path, options) {

}

const api = {
  getUsers() {

  },
  getUser(id) {

  },
  getTodos() {

  },
  addUser(user) {

  }
};

async function dashboard() {

}

async function tryUser(id) {

}`,
    hint: 'request: const response = await fetch(BASE + path, options); if (!response.ok) throw new Error("HTTP " + response.status); return response.json(); Other methods just call request(...).',
    solution: `const BASE = "https://api.example.com";

async function request(path, options) {
  const response = await fetch(BASE + path, options);
  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
  return response.json();
}

const api = {
  getUsers() {
    return request("/users");
  },
  getUser(id) {
    return request("/users/" + id);
  },
  getTodos() {
    return request("/todos");
  },
  addUser(user) {
    return request("/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
  }
};

async function dashboard() {
  const [users, todos] = await Promise.all([api.getUsers(), api.getTodos()]);
  return { users: users.length, openTodos: todos.filter((t) => !t.done).length };
}

async function tryUser(id) {
  try {
    const user = await api.getUser(id);
    return user.name;
  } catch (error) {
    return "unknown";
  }
}`,
    tests: `
      test('request returns parsed JSON', async () => assertEqual((await request('/todos')).length, 3));
      test('request throws "HTTP 404"', async () => assertRejects(request('/nothing'), 'HTTP 404'));
      test('request throws "HTTP 500"', async () => assertRejects(request('/error'), 'HTTP 500'));
      test('getUsers', async () => assertEqual((await api.getUsers()).length, 3));
      test('getUser', async () => assertEqual((await api.getUser(3)).name, 'Grace Hopper'));
      test('getUser for a missing id fails', async () => assertRejects(api.getUser(42), 'HTTP 404'));
      test('addUser', async () => { const u = await api.addUser({ name: 'Linus', city: 'Helsinki' }); assertEqual([u.name, u.id], ['Linus', 4]); });
      test('dashboard', async () => assertEqual(await dashboard(), { users: 3, openTodos: 2 }));
      test('dashboard loads together (about 100 ms)', async () => { const s = performance.now(); await dashboard(); assert(performance.now() - s < 180, 'Load users and todos together with Promise.all.'); });
      test('tryUser works', async () => assertEqual(await tryUser(1), 'Ada Lovelace'));
      test('tryUser falls back', async () => assertEqual(await tryUser(99), 'unknown'));
    `,
    stretch: [
      'Add a <code>retry</code> to <code>request</code> so it tries 3 times for server errors (500 or above).',
      'Add <code>api.updateUser(id, changes)</code> using PATCH. (The pretend server will answer 404; see how your error handling copes.)'
    ]
  }
});
