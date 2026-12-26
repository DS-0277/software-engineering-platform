window.LESSONS.push({
  id: 'long-lived',
  title: 'Connections that stay',
  summary: 'WebSocket, Server-Sent Events and gRPC, and why they break after a minute.',
  sections: [
    {
      heading: 'When the server wants to speak first',
      html: `
<p>HTTP knows only question and answer. But in a chat or with a price that changes, the server has something to say without having been asked. Asking every second ("polling") is wasteful. There are better ways:</p>
<div class="tbl"><table><tr><th></th><th>Direction</th><th>Good for</th></tr><tr><td><b>Server-Sent Events</b> (SSE)</td><td>From the server to the browser</td><td>News, progress, answers of an AI word by word</td></tr><tr><td><b>WebSocket</b></td><td>Both</td><td>Chat, games, working on a document together</td></tr><tr><td><b>gRPC</b></td><td>Both, between programs</td><td>Services that call each other</td></tr><tr><td><b>WebTransport</b></td><td>Both, over HTTP/3</td><td>New: also with single packets that may get lost</td></tr></table></div>
`
    },
    {
      heading: 'A WebSocket is a converted HTTP connection',
      html: `
<p>It begins as an ordinary request with <code>Upgrade: websocket</code>. The server answers with <code>101 Switching Protocols</code>. After that, no HTTP is spoken any more on this TCP connection, but small frames in both directions.</p>
<p>A proxy in between has to go along with that. That is why nginx needs three lines:</p>
`,
      examples: [
        { caption: 'WebSocket through nginx', noRun: true, lang: 'nginx', code: `location /chat {
  proxy_pass http://203.0.113.91:8080;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
}` }
      ]
    },
    {
      heading: 'The silent death',
      html: `
<p>Long connections are silent most of the time. Everything on the way becomes impatient: a proxy often closes after 60 seconds, a router forgets its NAT entry after a few minutes. Nobody tells the two ends.</p>
<p>The cure: a small <b>ping</b> every 20 to 30 seconds. And every program must be able to set up a lost connection again by itself.</p>
`
    },
    {
      heading: 'gRPC',
      html: `
<p>gRPC calls functions on another computer: <code>GetStock(name: "chair")</code>. It runs over HTTP/2, packs data in a compact binary form, and can send streams in both directions. Browsers can't speak it directly. Between servers, it is very common.</p>
`
    }
  ],
  exercises: [
    {
      id: 'long-lived-1',
      title: 'An upgrade in the capture',
      instructions: `<p>On the app server, a chat is running at <code>ws://shop.birch.example/chat</code>. In front stands nginx, which doesn't know about WebSockets yet.</p>
<ol><li>Try it: <code>echo hello | websocat ws://shop.birch.example/chat</code></li><li>Add the three missing lines at <code>/chat</code> in the configuration, load it and try again.</li><li>Find the answer <code>101 Switching Protocols</code> in the packet list, and the frames behind it.</li></ol>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://203.0.113.91:8080;
  }
  location /chat {
    proxy_pass http://203.0.113.91:8080;
  }
}
`
    },
      net: `laptop anna 10,40 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router net 40,40 count=2 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Internet
switch sw 65,40 label=Switch
server web 90,18 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 90,72 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
server app1 65,82 ip=203.0.113.91/24 gw=203.0.113.1 label="App 1"
server app2 40,82 ip=203.0.113.92/24 gw=203.0.113.1 label="App 2"
anna -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
sw -- app1
sw -- app2`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
app1:{serve:{http:{port:8080,pages:{'/':'<h1>Shop</h1>\n','/chat':{ws:'echo'}}}}},
app2:{serve:{http:{port:8080,pages:{'/':'<h1>Shop</h1>\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n'},serve:{nginx:true}}},
      open: 'anna',
      h: 270,
      cap: 'anna',
      goals: [
      { t: 'Without the lines, it fails', f: function (n, h) { return (h.saw('anna', /websocat: .*(400|426|404|502|UnexpectedStatus|error)/i)); } },
      { t: 'The chat answers', f: function (n, h) { return (h.ran('web', /reload|restart/) && (n.lines || []).some(function (l) { return !l.before && /websocat/.test(l.line) && /^hello/m.test(l.out); })); } },
      { t: 'The packet list shows the change', f: function (n, h) { return (h.seen('http.response.code == 101', 'anna')); } }
    ],
      hint: 'The three lines stand in the text above.',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://203.0.113.91:8080;
  }
  location /chat {
    proxy_pass http://203.0.113.91:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
`
    },
      solution: `@anna
echo hello | websocat ws://shop.birch.example/chat
@write web:/etc/nginx/conf.d/shop.conf
@web
nginx -t
sudo nginx -s reload
@anna
echo hello | websocat ws://shop.birch.example/chat`
    },
    {
      id: 'long-lived-2',
      title: 'What fits best?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Server-Sent Events', 'WebSocket', 'gRPC'],
      items: [
      { text: 'Show the result of a football match live', bucket: 'Server-Sent Events', why: '' },
      { text: 'Chat between two people', bucket: 'WebSocket', why: '' },
      { text: 'The shop program asks the stock program, a thousand times a second', bucket: 'gRPC', why: '' },
      { text: 'Show the progress of an upload check', bucket: 'Server-Sent Events', why: '' },
      { text: 'A drawing board that several people use', bucket: 'WebSocket', why: '' },
      { text: 'Programs in different languages in one data centre', bucket: 'gRPC', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How does a WebSocket connection begin?', options: ['With a UDP packet', 'As an HTTP request with the header Upgrade', 'With an e-mail', 'With a DNS record of its own'], answer: 1, explain: 'If the server agrees, it answers with 101, and from then on another language is spoken.' },
    { q: 'A chat drops out whenever nobody writes for a minute. What is the most likely reason?', options: ['The server is too slow', 'The certificate has expired', 'A proxy or router closes silent connections', 'WebSocket only allows one minute'], answer: 2, explain: 'A small ping every 20 to 30 seconds keeps the connection alive.' },
    { q: 'You want to show an answer in the browser word by word, as it is being made. The browser sends nothing in the meantime. What is the simplest way?', options: ['Server-Sent Events', 'gRPC', 'A new request for each word', 'FTP'], answer: 0, explain: 'They are ordinary HTTP, pass through most proxies, and connect again by themselves.' },
    { q: 'What does gRPC run over?', options: ['HTTP/1.1', 'Its own protocol on port 25', 'Only over Bluetooth', 'HTTP/2'], answer: 3, explain: 'It uses the streams of HTTP/2, so many calls can run at the same time over one connection.' }
  ],
  project:
  {
    id: 'long-lived-p',
    title: 'The news arrive all at once',
    instructions: `<p>The shop shows the state of an order live, at <code>/live</code>: one line every two seconds, over Server-Sent Events. Directly at the app, it works: <code>curl -N http://203.0.113.91:8080/live</code>. Over the website, nothing comes for a long time, and then everything at once or an error.</p>
<ol><li>Compare both ways, always with <code>curl -N</code>.</li><li>nginx collects answers before it passes them on. Switch that off at <code>/live</code>: <code>proxy_buffering off;</code></li><li>Between two lines, there can be a pause of over a minute. By default, nginx closes after 60 seconds of silence. Set <code>proxy_read_timeout 1h;</code>.</li><li>A program asks for the stock with gRPC, straight at the app: <code>grpcurl -plaintext -d '{"name":"chair"}' 203.0.113.91:50051 shop.Stock/Get</code>. How many chairs are there?</li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://203.0.113.91:8080;
  }
  location /live {
    proxy_pass http://203.0.113.91:8080;
  }
}
`
  },
    net: `laptop anna 10,40 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router net 40,40 count=2 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Internet
switch sw 65,40 label=Switch
server web 90,18 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 90,72 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
server app1 65,82 ip=203.0.113.91/24 gw=203.0.113.1 label="App 1"
server app2 40,82 ip=203.0.113.92/24 gw=203.0.113.1 label="App 2"
anna -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
sw -- app1
sw -- app2`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
app1:{serve:{http:{port:8080,pages:{'/':'<h1>Shop</h1>\n','/live':{sse:['order received','wood is being cut','being glued','on its way'],every:2000}}},grpc:{port:50051,'shop.Stock/Get':{by:'name',rows:{chair:{name:'chair',left:12},table:{name:'table',left:3}}}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n'},serve:{nginx:true}}},
    open: 'anna',
    h: 270,
    cap: 'anna',
    goals: [
    { t: 'You compared both ways', f: function (n, h) { return (h.ran('anna', /curl .*91:8080\/live/) && h.ran('anna', /curl .*shop\.birch\.example\/live/)); } },
    { t: 'The lines come through one by one, and pauses are allowed', f: function (n, h) { return ((function () { var t = String(h.dev('web').files['/etc/nginx/conf.d/shop.conf']).replace(/#.*/g, ''); return h.ran('web', /reload|restart/) && /proxy_buffering\s+off;/.test(t) && /proxy_read_timeout\s+(\d+h|\d{2,}m|[1-9]\d{2,}s?);/.test(t); })()); } },
    { t: 'You asked for the stock with gRPC', f: function (n, h) { return (h.saw('anna', /"left": 12/)); } }
  ],
    hint: 'Both lines belong into the block <code>location /live</code>.',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://203.0.113.91:8080;
  }
  location /live {
    proxy_pass http://203.0.113.91:8080;
    proxy_buffering off;
    proxy_read_timeout 1h;
  }
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@anna
curl -N http://203.0.113.91:8080/live
curl -N http://shop.birch.example/live
@web
nginx -t
sudo nginx -s reload
@anna
curl -N http://shop.birch.example/live
grpcurl -plaintext -d '{"name":"chair"}' 203.0.113.91:50051 shop.Stock/Get`
  }
});
