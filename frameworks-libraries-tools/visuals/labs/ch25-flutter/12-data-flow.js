// 25.12 · from the server to the screen
FWFLOW.labs.push({
  id: 'fl-data-flow', lesson: 'fl-data', kicker: 'Workflow · a request', title: 'From JSON to a list on the screen',
  brief: 'One request, step by step, and the three ways in which it does not end with a full list.',
  w: 960, h: 340,
  nodes: [
    { id: 'page', x: 15, y: 40, w: 160, h: 66, label: 'BreadPage', sub: 'FutureBuilder', color: '#5a3f2a' },
    { id: 'api', x: 215, y: 40, w: 160, h: 66, label: 'BreadApi', sub: 'knows the URL', color: '#17807a' },
    { id: 'server', x: 415, y: 40, w: 160, h: 66, label: 'Server', sub: 'JSON text', color: '#3f7fb3', shape: 'cloud' },
    { id: 'json', x: 415, y: 230, w: 160, h: 66, label: 'fromJson', sub: 'text to Bread', color: '#7a4b78' },
    { id: 'full', x: 785, y: 230, w: 160, h: 66, label: 'Full list', sub: 'or: empty', color: '#5f8a2e' },
    { id: 'load', x: 15, y: 230, w: 160, h: 66, label: 'Loading', sub: 'a circle', color: '#d99a12' },
    { id: 'err', x: 785, y: 40, w: 160, h: 66, label: 'Error page', sub: 'Try again', color: '#c8372d' }
  ],
  edges: [{ from: 'page', to: 'api' }, { from: 'page', to: 'load' }, { from: 'api', to: 'server' }, { from: 'server', to: 'json' }, { from: 'json', to: 'full' }, { from: 'server', to: 'err' }, { from: 'json', to: 'err' }],
  steps: [
    { title: 'The page opens', text: 'The State starts the request once and keeps the Future in a field.', on: ['page', 'api'], go: [['page', 'api']] },
    { title: 'Meanwhile: loading', text: 'The Future is not finished. FutureBuilder shows the circle, and the app stays usable.', on: ['page', 'load'], go: [['page', 'load']] },
    { title: 'The server answers', text: 'Status 200 and a text with JSON. At this point it is only a text.', on: ['api', 'server'], go: [['api', 'server']] },
    { title: 'Translate at the border', text: 'jsonDecode makes maps, and fromJson makes Bread objects. From here on, everything has a type.', on: ['server', 'json'], go: [['server', 'json']] },
    { title: 'Full, or empty', text: 'The list appears. If it has no items, a friendly sentence appears instead of a blank page.', on: ['json', 'full'], go: [['json', 'full']] },
    { title: 'Status 500, or no answer', text: 'The server has a problem, or the timeout is over. The user gets a message and a button to try again.', on: ['server', 'err'], go: [['server', 'err']], bad: ['server'] },
    { title: 'Unexpected JSON', text: 'A field is missing or has another type. fromJson throws, right at the border, with the name of the type. That is much better than a null that causes a crash three pages later.', on: ['json', 'err'], go: [['json', 'err']], bad: ['json'] }
  ]
});
