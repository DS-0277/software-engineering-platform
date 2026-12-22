// Chapter 12 · labs: a custom element's life and its shadow boundary in 3D, Solid's one-click workflow, and a picture of the framework landscape
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'choosefw', file: 'ch12-framework-landscape.jpg', title: 'The frontend framework landscape',
    alt: 'A warm illustrated map of a valley with labelled towns connected by wooden roads. The largest town, REACT, has many workshops and a bridge to a harbour labelled REACT NATIVE. A neat walled city labelled ANGULAR has official buildings marked ROUTER, FORMS, HTTP and a clock tower showing a six-month calendar. A friendly town labelled VUE sits between them with gardens marked PINIA and VUE ROUTER. A small fast village labelled SVELTE has a big compiler mill turning code into tiny parcels. A lightning-quick hamlet labelled SOLID has thin copper wires between houses. A neutral trading post labelled WEB COMPONENTS / LIT sits at a crossroads with roads to every town. A tiny cottage labelled PREACT stands near React. At the valley entrance, a signpost reads "Team skills · App type · Ecosystem · Performance · Longevity".',
    caption: 'Every framework is a different town in the same valley: pick by who is moving in (the team), what you are building, and which roads (ecosystem, mobile, hiring) you will need.' });

  /* --------------------------------------------------------------- 3D: custom element lifecycle + shadow boundary */
  FW3D.labs.push({
    id: 'shadow-boundary', lesson: 'webcomponents', kicker: '3D lab · a custom element\'s life', title: '<star-rating> from upgrade to events',
    brief: 'Follow the browser as it upgrades a custom element, renders into its shadow root and sends a click event out. Then see what happens when the event is not composed.',
    stats: ['Scenario', 'Callbacks', 'Event seen outside'],
    stations: [
      { id: 'parser', name: 'HTML PARSER', sub: '<star-rating value="2">', color: C.mustard, model: 'book', x: -11, z: 0 },
      { id: 'registry', name: 'customElements', sub: 'define("star-rating")', color: C.plum, model: 'shelf', x: -6, z: -3.5 },
      { id: 'host', name: 'HOST ELEMENT', sub: '<star-rating>', color: C.persimmon, model: 'box', x: -1, z: 0 },
      { id: 'shadow', name: 'SHADOW ROOT', sub: 'mode: open', color: C.teal, model: 'gate', x: 4, z: 0 },
      { id: 'stars', name: '5 × <button>', sub: 'inside shadow', color: C.lake, model: 'stack', x: 9, z: 0 },
      { id: 'page', name: 'PAGE LISTENER', sub: 'document', color: C.moss, model: 'monitor', x: -1, z: 5 }
    ],
    tracks: [['parser', 'host'], ['registry', 'host'], ['host', 'shadow'], ['shadow', 'stars'], ['host', 'page']],
    code: [
      { f: 'star-rating.js' },
      { id: 'd1', t: 'customElements.define(\'star-rating\', StarRating)' },
      { id: 'c1', t: 'constructor() { super(); this.attachShadow({ mode: \'open\' }) }' },
      { id: 'c2', t: 'static observedAttributes = [\'value\', \'max\']' },
      { id: 'c3', t: 'connectedCallback() { this.render() }' },
      { id: 'e1', t: 'this.dispatchEvent(new CustomEvent(\'rating-change\', { detail: n, bubbles: true, composed: true }))' },
      { id: 'e2', t: 'shadowButton.dispatchEvent(new CustomEvent(\'rating-change\', { detail: n, bubbles: true }))   // ✗ not composed' }
    ],
    scenarios: [
      { key: 'upgrade', label: 'Upgrade and render', tone: 'ok', item: 'element', steps: [
        { at: 'parser', pk: 'req', title: 'The parser meets an unknown tag', text: 'The script has not run yet, so <star-rating> is created as an undefined element (it matches :not(:defined)).' },
        { at: 'registry', pk: 'req', tag: 'define()', title: 'The class is registered', text: 'customElements.define runs. The browser now upgrades every <star-rating> already in the page.', lines: ['d1'] },
        { at: 'host', pk: 'res', tag: 'constructor', title: 'Constructor', text: 'super() first; attachShadow creates the private tree. No attributes or children are read here.', lines: ['c1'] },
        { at: 'host', pk: 'res', tag: 'attributeChangedCallback', title: 'Observed attributes', text: 'value="2" is observed, so attributeChangedCallback("value", null, "2") runs.', lines: ['c2'] },
        { at: 'shadow', pk: 'res', tag: 'connectedCallback', title: 'Connected', text: 'The element is in the document; render() writes styles and buttons into the shadow root.', lines: ['c3'] },
        { at: 'stars', pk: 'res', tag: '★★☆☆☆', result: 'rendered', title: 'Isolated stars', text: 'Page CSS cannot style these buttons and their CSS cannot leak out.' }
      ] },
      { key: 'composed', label: 'Click: composed event', tone: 'ok', item: 'click', steps: [
        { at: 'stars', pk: 'req', title: 'The user clicks the 4th star', text: 'The click starts inside the shadow root.' },
        { at: 'host', pk: 'req', tag: 'value="4"', title: 'The element updates and dispatches', text: 'It sets value="4" and dispatches a CustomEvent with composed: true.', lines: ['e1'] },
        { at: 'page', pk: 'res', tag: 'target = <star-rating>', result: 'heard', title: 'The page hears it', text: 'Outside listeners receive the event retargeted to the host element. They never see the inner button.' }
      ] },
      { key: 'notcomposed', label: 'Not composed', tone: 'bad', item: 'click', bad: ['e2'], steps: [
        { at: 'stars', pk: 'req', title: 'Dispatched from inside the shadow tree', text: 'The event is fired on an inner button without composed: true.', lines: ['e2'] },
        { at: 'shadow', pk: 'warn', tag: 'stops here', title: 'It bubbles up to the shadow root...', text: '...and stops. A non-composed event does not cross the shadow boundary.' },
        { at: 'page', pk: 'stuck', tag: 'nothing', result: 'silent', title: 'The page never hears it', text: 'React, Vue or plain listeners on the page see nothing.',
          pop: { kind: 'red', t: 'Flow broken: the event never leaves the component', p: 'Events from inside a shadow root stop at the boundary unless they are composed. Dispatch on the host (this.dispatchEvent) or set composed: true and bubbles: true.', fix: 'composed', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: Solid one click */
  FWFLOW.labs.push({
    id: 'solid-click', lesson: 'solid', kicker: 'Workflow · fine-grained updates', title: 'One click in a Solid counter',
    brief: 'Compare with React: no component re-runs, no diff. Follow what Solid actually executes.',
    w: 920, h: 320,
    nodes: [
      { id: 'body', x: 20, y: 20, w: 210, h: 64, label: 'Counter() body', sub: 'ran once at mount', color: '#7a4a8c' },
      { id: 'signal', x: 360, y: 20, w: 200, h: 64, label: 'count signal', sub: 'subscribers: 2', color: '#d9622b', shape: 'drum' },
      { id: 'text', x: 650, y: 20, w: 240, h: 64, label: 'effect → Text node', sub: 'num.data = count()', color: '#17807a' },
      { id: 'memo', x: 360, y: 200, w: 200, h: 64, label: 'createMemo double', sub: 'count() * 2', color: '#3f7fb3' },
      { id: 'show', x: 650, y: 200, w: 240, h: 64, label: '<Show when={double() > 4}>', sub: 'effect', color: '#5f8a2e' },
      { id: 'click', x: 20, y: 200, w: 180, h: 54, label: 'onClick', sub: 'setCount(c => c + 1)', color: '#d99a12', shape: 'pill' }
    ],
    edges: [{ from: 'body', to: 'signal', dashed: true }, { from: 'click', to: 'signal' }, { from: 'signal', to: 'text' }, { from: 'signal', to: 'memo' }, { from: 'memo', to: 'show' }],
    steps: [
      { title: 'Mount: the body runs once', text: 'Counter() creates the signal, the memo and two effects, builds the DOM from a template, and returns. It will never be called again.', on: ['body', 'signal'], go: [['body', 'signal']] },
      { title: 'A click', text: 'The button\'s handler calls setCount(c => c + 1).', on: ['click', 'signal'], go: [['click', 'signal']] },
      { title: 'Notify subscribers', text: 'The signal has two subscribers: the text effect and the memo.', on: ['signal', 'text', 'memo'] },
      { title: 'One text node changes', text: 'The text effect sets num.data. No component function ran, no virtual DOM was diffed.', on: ['text'], go: [['signal', 'text']] },
      { title: 'Memo, then Show', text: 'double recomputes; if its value changed, <Show> re-evaluates its condition and inserts or removes its children.', on: ['memo', 'show'], go: [['signal', 'memo'], ['memo', 'show']] },
      { title: 'React for comparison', text: 'React would call Counter() again, build a new element tree and diff it. Solid did three small effect runs instead.', on: ['body'], bad: [] }
    ]
  });
})();
