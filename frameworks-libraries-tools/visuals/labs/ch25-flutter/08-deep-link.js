// 25.8 · from a link to a page
FWFLOW.labs.push({
  id: 'fl-link-flow', lesson: 'fl-navigation', kicker: 'Workflow · deep links', title: 'From a link to the right page',
  brief: 'A customer taps a link in a message. Follow it into the app, with the redirect for people who are not logged in, and see what happens without the proof file.',
  w: 960, h: 350,
  nodes: [
    { id: 'msg', x: 15, y: 40, w: 165, h: 66, label: 'Message', sub: '/orders/42', color: '#5f8a2e', shape: 'doc' },
    { id: 'os', x: 225, y: 40, w: 165, h: 66, label: 'Phone', sub: 'who opens this?', color: '#5a3f2a' },
    { id: 'proof', x: 225, y: 235, w: 165, h: 66, label: 'Proof file', sub: 'on bakery.example', color: '#d99a12', shape: 'doc' },
    { id: 'web', x: 15, y: 235, w: 165, h: 66, label: 'Browser', sub: 'the website', color: '#3f7fb3' },
    { id: 'router', x: 435, y: 40, w: 165, h: 66, label: 'go_router', sub: 'finds the route', color: '#7a4b78' },
    { id: 'login', x: 435, y: 235, w: 165, h: 66, label: 'Login page', sub: 'redirect', color: '#c4677a' },
    { id: 'home', x: 645, y: 40, w: 140, h: 66, label: 'Orders', sub: 'below it', color: '#a8957a' },
    { id: 'page', x: 805, y: 140, w: 140, h: 66, label: 'Order 42', sub: 'on top', color: '#17807a' }
  ],
  edges: [{ from: 'msg', to: 'os' }, { from: 'os', to: 'proof' }, { from: 'os', to: 'web' }, { from: 'os', to: 'router' }, { from: 'router', to: 'login' }, { from: 'login', to: 'page' }, { from: 'router', to: 'home' }, { from: 'home', to: 'page' }],
  steps: [
    { title: 'A tap on the link', text: 'The message contains https://bakery.example/orders/42. An ordinary web address.', on: ['msg', 'os'], go: [['msg', 'os']] },
    { title: 'Who may open it?', text: 'When the app was installed, the phone read a file on bakery.example that names the app. App and website agree, so the app may open this link.', on: ['os', 'proof'], go: [['os', 'proof']] },
    { title: 'Into the app', text: 'The app starts, or comes to the front, and gets the address /orders/42.', on: ['os', 'router'], go: [['os', 'router']] },
    { title: 'Not logged in?', text: 'redirect runs first. It sends the user to /login and remembers the wanted address. After the login the user goes on to the order.', on: ['router', 'login', 'page'], go: [['router', 'login'], ['login', 'page']] },
    { title: 'The pile of pages', text: 'orders/:id is a child of /orders. So go_router puts the list below and the order on top. The back arrow leads to the list.', on: ['router', 'home', 'page'], go: [['router', 'home'], ['home', 'page']] },
    { title: 'Without the proof file', text: 'If the file is missing or has a mistake in it, the phone does not trust the app. The same link opens the website in the browser. Nothing crashes, which makes this hard to notice.', on: ['msg', 'os', 'web'], go: [['os', 'web']], bad: ['proof'] }
  ]
});
