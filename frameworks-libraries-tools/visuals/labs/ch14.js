// Chapter 14 · labs: a data-flow diorama in 3D, query and reconnect workflows, route loaders, and a picture of the query cache
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'serverstate', file: 'ch14-query-cache.jpg', title: 'The query cache as a pantry',
    alt: 'A warm wooden room called "Data pantry". In the centre stands an oak chest of drawers labelled "QUERY CACHE". Its drawers are tagged with query keys: [\'product\', 42] with a green "fresh" badge, [\'products\', {page: 2}] with an amber "stale" badge, and [\'me\'] with a grey "unused, gc in 5 min" badge. On the left three small figures labelled Header, Product page and Cart all point at the [\'product\', 42] drawer, and a single trolley labelled "1 request (deduplicated)" leaves for a building labelled "API SERVER" outside the door. On the right a courier labelled "background refetch" brings a fresh parcel while a person still reads the "old value", under a speech bubble "stale-while-revalidate: show cache now, refresh quietly". At the bottom a person with a clipboard labelled "mutation: rename product" pulls a string labelled "invalidate [\'products\']" that raises red flags on the drawers.',
    caption: 'Every drawer is one cache entry, named by its query key. Components that ask for the same key share one drawer and one request. Old data is shown at once while a fresh copy is fetched, and a mutation marks the drawers it affects as stale.' });

  /* --------------------------------------------------------------- 3D: the data-flow diorama */
  FW3D.labs.push({
    id: 'data-flow-diorama', lesson: 'dataflow', kicker: '3D lab · one click through a whole React app', title: 'Rename a project: from click to fresh screen',
    brief: 'Follow a "Rename project" click through form state, a mutation, the API, the database, the query cache and back to every component that shows the name. Then forget the invalidation, and try an optimistic update that the server rejects.',
    stats: ['Change', 'Now at', 'Screen shows'],
    stations: [
      { id: 'form', name: 'RENAME FORM', sub: 'form state (RHF + Zod)', color: C.mustard, model: 'desk', x: -12, z: 4 },
      { id: 'mut', name: 'useMutation', sub: 'PATCH /projects/7', color: C.persimmon, model: 'gears', x: -6, z: 4 },
      { id: 'api', name: 'API SERVER', sub: 'validates again', color: C.plum, model: 'server', x: 1, z: 6 },
      { id: 'db', name: 'DATABASE', sub: 'projects table', color: C.lake, model: 'drum', x: 8, z: 6 },
      { id: 'cache', name: 'QUERY CACHE', sub: "['projects'] ['project',7]", color: C.teal, model: 'shelf', x: -1, z: -3 },
      { id: 'sidebar', name: 'SIDEBAR', sub: "useQuery(['projects'])", color: C.moss, model: 'monitor', x: 7, z: -6 },
      { id: 'header', name: 'HEADER', sub: "useQuery(['project',7])", color: C.rose, model: 'laptop', x: 7, z: -1 },
      { id: 'url', name: 'URL', sub: '/projects/7?tab=board', color: C.oak, model: 'sign', x: -10, z: -5 }
    ],
    tracks: [['form', 'mut'], ['mut', 'api'], ['api', 'db'], ['mut', 'cache'], ['cache', 'sidebar'], ['cache', 'header'], ['url', 'cache'], ['api', 'cache']],
    code: [
      { f: 'RenameProject.tsx' },
      { id: 'c1', t: "const { id } = useParams();                                   // URL state: 7" },
      { id: 'c2', t: "const form = useForm({ resolver: zodResolver(renameSchema) }); // form state" },
      { id: 'c3', t: 'const rename = useMutation({ mutationFn: api.renameProject,' },
      { id: 'c4', t: "  onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] })," },
      { id: 'c5', t: "  onMutate: async v => { const prev = qc.getQueryData(['project', id]); qc.setQueryData(['project', id], p => ({ ...p, name: v.name })); return { prev }; }," },
      { id: 'c6', t: "  onError: (e, v, ctx) => qc.setQueryData(['project', id], ctx.prev) });" },
      { id: 'c7', t: '<form onSubmit={form.handleSubmit(v => rename.mutate({ id, ...v }))}>' }
    ],
    scenarios: [
      { key: 'loop', label: 'Closed loop (invalidate)', tone: 'ok', item: '"Atlas" → "Atlas v2"', steps: [
        { at: 'url', pk: 'req', tag: 'id = 7', title: 'The URL says which project', text: 'useParams reads id 7 from /projects/7. The page did not copy it into state.', lines: ['c1'] },
        { at: 'form', pk: 'req', tag: 'valid', title: 'Form state validates', text: 'The user types "Atlas v2". Zod checks it is 1 to 60 characters before anything is sent.', lines: ['c2', 'c7'] },
        { at: 'mut', pk: 'req', tag: 'PATCH', title: 'The mutation runs', text: 'rename.mutate sends PATCH /projects/7 { name: "Atlas v2" }.', lines: ['c3'] },
        { at: 'api', pk: 'req', tag: '200 OK', title: 'The server validates again', text: 'The same Zod schema runs on the server. Client checks are for the user; server checks are for safety.' },
        { at: 'db', pk: 'res', tag: 'UPDATE', title: 'The database changes', text: 'The source of truth now says "Atlas v2". Nothing on the screen knows yet.' },
        { at: 'cache', pk: 'res', tag: 'stale', title: 'onSuccess invalidates', text: 'invalidateQueries([\'projects\']) marks [\'projects\'] and [\'project\', 7] stale (prefix match) and refetches the ones on screen.', lines: ['c4'] },
        { at: 'sidebar', pk: 'res', tag: 'Atlas v2', result: 'Atlas v2', title: 'The sidebar re-renders', text: 'Its query refetched, so it shows the new name.' },
        { at: 'header', pk: 'res', tag: 'Atlas v2', result: 'Atlas v2', title: 'The header re-renders too', text: 'Every component reading those keys is up to date. The loop is closed.' }
      ] },
      { key: 'forgot', label: 'Forgot to invalidate', tone: 'bad', item: '"Atlas" → "Atlas v2"', bad: ['c3'], steps: [
        { at: 'form', pk: 'req', tag: 'valid', title: 'Same form', text: 'The user submits "Atlas v2".', lines: ['c7'] },
        { at: 'mut', pk: 'req', tag: 'PATCH', title: 'Mutation without onSuccess', text: 'This version of the code sends the request but never touches the cache.', lines: ['c3'] },
        { at: 'api', pk: 'res', tag: '200 OK', title: 'The server succeeds', text: 'No error anywhere. The toast says "Saved".' },
        { at: 'db', pk: 'res', tag: 'Atlas v2', title: 'The database has the new name', text: 'The truth has changed.' },
        { at: 'cache', pk: 'warn', tag: 'still fresh', title: 'The cache still thinks it is fresh', text: 'staleTime is 60 s, so the cached "Atlas" is served without asking the server.' },
        { at: 'sidebar', pk: 'stuck', tag: 'Atlas', result: 'Atlas', title: 'The sidebar shows the old name',
          text: 'The user wonders if saving worked, and refreshes the page.',
          pop: { kind: 'red', t: 'Flow broken: the loop was never closed', p: 'A successful mutation changed the server, but no cache entry was invalidated or updated, so every component keeps showing cached data. Add onSuccess: invalidateQueries({ queryKey: [\'projects\'] }) or update the cache with setQueryData.', fix: 'loop', fixStep: 5 } }
      ] },
      { key: 'optimistic', label: 'Optimistic update, server says no', tone: 'warn', item: '"Atlas" → "Admin"', steps: [
        { at: 'form', pk: 'req', tag: 'valid', title: 'A name the server will reject', text: 'The user types "Admin": the client schema allows it, but the server reserves that name.' },
        { at: 'mut', pk: 'req', tag: 'onMutate', title: 'Snapshot, then change the cache first', text: 'onMutate saves the previous project and writes "Admin" into [\'project\', 7] before the request finishes.', lines: ['c5'] },
        { at: 'header', pk: 'res', tag: 'Admin', result: 'Admin', title: 'The header updates instantly', text: 'Feels fast: no spinner.' },
        { at: 'api', pk: 'warn', tag: '409 Conflict', title: 'The server rejects it', text: '"Admin" is reserved. The response is an error.' },
        { at: 'cache', pk: 'warn', tag: 'rollback', title: 'onError restores the snapshot', text: 'The saved previous value goes back into the cache, and an error message appears next to the field.', lines: ['c6'],
          pop: { kind: 'warn', t: 'Optimistic updates need a rollback', p: 'Without onError restoring the snapshot, the header would keep saying "Admin" although the server never accepted it. Always keep the previous value and invalidate on settle.' } },
        { at: 'header', pk: 'res', tag: 'Atlas', result: 'Atlas', title: 'Back to the truth', text: 'The header shows "Atlas" again, matching the database.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: a query's life */
  FWFLOW.labs.push({
    id: 'query-lifecycle', lesson: 'serverstate', kicker: 'Workflow · the life of one query', title: "useQuery(['product', 42]) from first mount to garbage collection",
    brief: 'Step through what TanStack Query does as components mount, the data goes stale, the window regains focus, a mutation invalidates, and the last component unmounts.',
    w: 940, h: 340,
    nodes: [
      { id: 'comp', x: 20, y: 30, w: 190, h: 64, label: 'Components', sub: 'Header, Page, Cart', color: '#3f7fb3' },
      { id: 'obs', x: 260, y: 30, w: 170, h: 64, label: 'Observers', sub: 'one per useQuery', color: '#7a4a8c', shape: 'pill' },
      { id: 'cache', x: 480, y: 30, w: 200, h: 64, label: 'QueryCache', sub: "['product', 42]", color: '#17807a', shape: 'drum' },
      { id: 'fetch', x: 730, y: 30, w: 190, h: 64, label: 'queryFn', sub: 'GET /products/42', color: '#d9622b' },
      { id: 'api', x: 730, y: 230, w: 190, h: 64, label: 'API', sub: 'source of truth', color: '#5f8a2e', shape: 'cloud' },
      { id: 'focus', x: 260, y: 230, w: 170, h: 64, label: 'Window focus', sub: 'or reconnect', color: '#d99a12', shape: 'pill' },
      { id: 'mut', x: 480, y: 230, w: 200, h: 64, label: 'Mutation', sub: 'invalidate', color: '#b0453f' },
      { id: 'gc', x: 20, y: 230, w: 190, h: 64, label: 'gc timer', sub: '5 min after last', color: '#8a7560', shape: 'pill' }
    ],
    edges: [{ from: 'comp', to: 'obs' }, { from: 'obs', to: 'cache' }, { from: 'cache', to: 'fetch' }, { from: 'fetch', to: 'api' }, { from: 'focus', to: 'cache', dashed: true }, { from: 'mut', to: 'cache', dashed: true }, { from: 'cache', to: 'gc', dashed: true }],
    steps: [
      { title: 'Three components mount', text: 'Header, ProductPage and CartLine all call useQuery with the key [\'product\', 42]. Each gets an observer.', on: ['comp', 'obs'], go: [['comp', 'obs']] },
      { title: 'One cache entry', text: 'The key is hashed; all three observers attach to the same Query object. It has no data yet: status "pending".', on: ['obs', 'cache'], go: [['obs', 'cache']] },
      { title: 'One request', text: 'The first observer starts queryFn; the others see a fetch already in flight and share its promise. Deduplicated.', on: ['cache', 'fetch', 'api'], go: [['cache', 'fetch'], ['fetch', 'api']] },
      { title: 'Data arrives', text: 'The cache stores data and dataUpdatedAt and notifies all three observers. They re-render once with the product.', on: ['cache', 'obs', 'comp'], go: [['obs', 'cache']] },
      { title: 'Time passes: stale', text: 'After staleTime (here 60 s) the data is marked stale. Nothing happens yet; stale data is still shown.', on: ['cache'] },
      { title: 'Focus returns', text: 'The user switches back to the tab. Stale + active observers → a background refetch. The old data stays on screen meanwhile (isFetching true).', on: ['focus', 'cache', 'fetch'], go: [['focus', 'cache'], ['cache', 'fetch']] },
      { title: 'A mutation invalidates', text: 'Renaming the product calls invalidateQueries([\'product\']). The entry becomes stale at once and refetches because it is on screen.', on: ['mut', 'cache', 'fetch'], go: [['mut', 'cache'], ['cache', 'fetch']] },
      { title: 'Everyone leaves', text: 'The user navigates away; the last observer unmounts. A gc timer starts. Come back within 5 minutes and the data shows instantly; otherwise it is removed.', on: ['cache', 'gc'], go: [['cache', 'gc']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: reconnect */
  FWFLOW.labs.push({
    id: 'socket-reconnect', lesson: 'realtime', kicker: 'Workflow · surviving a bad network', title: 'A WebSocket drops on a train, and comes back',
    brief: 'Step through what a robust real-time client does when its connection drops: queue, back off, reconnect, resync and dedupe.',
    w: 940, h: 340,
    nodes: [
      { id: 'ui', x: 20, y: 30, w: 180, h: 64, label: 'Chat UI', sub: 'React', color: '#3f7fb3' },
      { id: 'client', x: 250, y: 30, w: 200, h: 64, label: 'Live client', sub: 'queue + backoff', color: '#7a4a8c' },
      { id: 'ws', x: 500, y: 30, w: 180, h: 64, label: 'WebSocket', sub: 'wss://…', color: '#17807a', shape: 'pill' },
      { id: 'server', x: 740, y: 30, w: 180, h: 64, label: 'Server', sub: '+ Redis pub/sub', color: '#5f8a2e', shape: 'cloud' },
      { id: 'queue', x: 250, y: 230, w: 200, h: 64, label: 'Outbox queue', sub: 'unsent messages', color: '#d99a12', shape: 'doc' },
      { id: 'timer', x: 500, y: 230, w: 180, h: 64, label: 'Backoff timer', sub: '0.5s, 1s, 2s… + jitter', color: '#b0453f', shape: 'pill' },
      { id: 'cache', x: 20, y: 230, w: 180, h: 64, label: 'Query cache', sub: "['messages', room]", color: '#d9622b', shape: 'drum' }
    ],
    edges: [{ from: 'ui', to: 'client' }, { from: 'client', to: 'ws' }, { from: 'ws', to: 'server' }, { from: 'client', to: 'queue', dashed: true }, { from: 'client', to: 'timer', dashed: true }, { from: 'client', to: 'cache' }],
    steps: [
      { title: 'Connected', text: 'Messages flow both ways; incoming events update the [\'messages\', room] cache and the UI re-renders.', on: ['ui', 'client', 'ws', 'server', 'cache'], go: [['client', 'ws'], ['ws', 'server'], ['client', 'cache']] },
      { title: 'Tunnel: the socket closes', text: 'onclose fires (or heartbeats stop answering). The client marks itself offline and shows "Reconnecting…".', on: ['ws'], bad: ['ws'] },
      { title: 'The user keeps typing', text: 'New messages go into the outbox queue with client-generated ids instead of being lost.', on: ['ui', 'client', 'queue'], go: [['ui', 'client'], ['client', 'queue']] },
      { title: 'Back off with jitter', text: 'Retry after ~0.5 s, then 1 s, 2 s, 4 s… capped at 30 s, each with randomness so thousands of phones do not reconnect at the same instant.', on: ['client', 'timer'], go: [['client', 'timer']] },
      { title: 'Reconnected', text: 'onopen: reset the backoff, flush the outbox in order. The server dedupes by message id, so a message sent twice is stored once.', on: ['client', 'ws', 'server', 'queue'], go: [['client', 'ws'], ['ws', 'server']] },
      { title: 'Resync', text: 'Events sent while offline were missed. invalidateQueries([\'messages\', room]) (or "give me everything after id 812") fills the gap.', on: ['client', 'cache', 'server'], go: [['client', 'cache']] },
      { title: 'Dedupe on arrival', text: 'An event and the refetch may both contain message 813. Merge by id so it appears once.', on: ['cache', 'ui'] }
    ]
  });

  /* --------------------------------------------------------------- workflow: route loaders vs waterfalls */
  FWFLOW.labs.push({
    id: 'loader-waterfall', lesson: 'reactrouter', kicker: 'Workflow · why routers load data', title: 'Fetch-in-effect waterfall vs parallel route loaders',
    brief: 'Navigate to /w/3/projects/7. First see the three requests run one after another when each component fetches in useEffect, then in parallel with route loaders.',
    w: 940, h: 340,
    nodes: [
      { id: 'nav', x: 20, y: 130, w: 160, h: 64, label: 'Navigate', sub: '/w/3/projects/7', color: '#3f7fb3', shape: 'pill' },
      { id: 'match', x: 220, y: 130, w: 170, h: 64, label: 'Route match', sub: 'root › workspace › project', color: '#7a4a8c' },
      { id: 'l1', x: 450, y: 20, w: 200, h: 64, label: 'root loader', sub: 'GET /me', color: '#17807a' },
      { id: 'l2', x: 450, y: 130, w: 200, h: 64, label: 'workspace loader', sub: 'GET /workspaces/3', color: '#d99a12' },
      { id: 'l3', x: 450, y: 240, w: 200, h: 64, label: 'project loader', sub: 'GET /projects/7', color: '#d9622b' },
      { id: 'render', x: 720, y: 130, w: 200, h: 64, label: 'Render', sub: 'layouts + Outlet', color: '#5f8a2e' }
    ],
    edges: [{ from: 'nav', to: 'match' }, { from: 'match', to: 'l1' }, { from: 'match', to: 'l2' }, { from: 'match', to: 'l3' }, { from: 'l1', to: 'render' }, { from: 'l2', to: 'render' }, { from: 'l3', to: 'render' }, { from: 'l1', to: 'l2', dashed: true, label: 'waits' }, { from: 'l2', to: 'l3', dashed: true, label: 'waits' }],
    steps: [
      { title: 'The URL changes', text: 'Link calls history.pushState; the router matches three nested routes: root, workspace and project.', on: ['nav', 'match'], go: [['nav', 'match']] },
      { title: 'Without loaders: render, then fetch', text: 'The root layout renders and fetches /me in useEffect. Its children cannot render until /me arrives.', on: ['l1'], bad: ['l2', 'l3'] },
      { title: 'Waterfall', text: 'Then the workspace layout renders and fetches; only after that does the project page start. 3 × 200 ms = 600 ms of spinners.', on: ['l1', 'l2', 'l3'], go: [['l1', 'l2'], ['l2', 'l3']], bad: ['l3'] },
      { title: 'With loaders: all at once', text: 'The router knows all matched routes before rendering, so it starts every loader in parallel: about 200 ms in total.', on: ['match', 'l1', 'l2', 'l3'], go: [['match', 'l1'], ['match', 'l2'], ['match', 'l3']] },
      { title: 'Render with data', text: 'Each layout renders with useLoaderData() and passes the next level to its Outlet. With a query library, loaders call queryClient.ensureQueryData so the cache is shared.', on: ['l1', 'l2', 'l3', 'render'], go: [['l1', 'render'], ['l2', 'render'], ['l3', 'render']] }
    ]
  });
})();
