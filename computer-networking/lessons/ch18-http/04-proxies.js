window.LESSONS.push({
  id: 'proxies',
  title: 'Proxies and load balancers',
  summary: 'A server in front of the servers, and what it has to pass on.',
  sections: [
    {
      heading: 'The porter',
      html: `
<p>Hardly any large website lets visitors straight at its programs. In front of them stands a <b>reverse proxy</b>: it accepts the connection, looks at the request, and opens its own connection to a server behind it. It can do a lot at this place:</p>
<ul><li>finish the encryption, so that only one server needs the certificate</li><li>spread the load over several servers (<b>load balancer</b>)</li><li>leave out servers that have failed</li><li>hand out stored copies, slow down pushy visitors</li></ul>
`
    },
    {
      heading: 'Layer 4 or layer 7?',
      html: `
<div class="tbl"><table><tr><th></th><th>Layer 4</th><th>Layer 7</th></tr><tr><td>Looks at</td><td>Address and port</td><td>The HTTP request: name, path, headers</td></tr><tr><td>Ends TLS?</td><td>No, passes it through</td><td>Yes</td></tr><tr><td>Can say "<code>/api</code> goes over there"</td><td>No</td><td>Yes</td></tr><tr><td>Effort</td><td>Very small, millions of connections</td><td>Larger</td></tr><tr><td>Good for</td><td>Mail, databases, games, in front of layer 7</td><td>Websites and interfaces</td></tr></table></div>
`
    },
    {
      heading: 'How to distribute',
      html: `
<ul><li><b>In turn</b> (round robin): one after the other. The usual one.</li><li><b>Fewest connections</b> (<code>least_conn</code>): good if some requests take far longer than others.</li><li><b>By a feature</b> (<code>ip_hash</code>, <code>hash</code>): the same visitor always gets to the same server.</li></ul>
<p>The last one is called a <b>sticky session</b>. It is a makeshift: if the server fails, its visitors lose their shopping baskets. It is better to keep such data in a common place.</p>
`
    },
    {
      heading: 'Who is calling?',
      html: `
<p>For the app behind it, all requests come from the address of the proxy. So the proxy writes the real one into a header:</p>
<p><b>Never trust this header blindly.</b> Every visitor can send it along and write anything into it. Only the entry that your own proxy has added counts, the last one.</p>
`,
      examples: [
        { caption: 'The usual lines', noRun: true, lang: 'nginx', code: `location / {
  proxy_pass http://shop_apps;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'proxies-1',
      title: 'Two servers behind one name',
      instructions: `<p>The shop runs on two servers, App 1 and App 2, on port 8080. In front stands nginx, but so far it only uses App 1.</p>
<ol><li>Load the page several times: <code>curl "http://shop.birch.example/?[1-4]"</code>. Who answers, and which address does the app see?</li><li>Add App 2 to the group <code>shop_apps</code>: <code>server 203.0.113.92:8080;</code></li><li>Pass on the real address: <code>proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;</code>. Load, and visit it several times once more.</li></ol>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `upstream shop_apps {
  server 203.0.113.91:8080;
}

server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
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
app1:{serve:{http:{port:8080,pages:{'/':{echo:true}}}}},
app2:{serve:{http:{port:8080,pages:{'/':{echo:true}}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n'},serve:{nginx:true}}},
      open: 'web',
      h: 270,
      cap: false,
      tab: 'code',
      goals: [
      { t: 'Both servers answer in turn', f: function (n, h) { return (h.ran('web', /reload|restart/) && h.saw('anna', /App 1/) && h.saw('anna', /App 2/)); } },
      { t: 'The app sees Anna\'s real address', f: function (n, h) { return (h.saw('anna', /x-forwarded-for: 198\.51\.100\.10/i)); } }
    ],
      ask: [
      { q: 'Why did the app see 203.0.113.80 as the visitor at first?', options: [['Because Anna\'s computer has this address', 'Her address is 198.51.100.10.'], ['Because of NAT on the router', 'There is none here.'], ['Because the proxy opens a connection of its own to the app', 'There are two TCP connections: from Anna to the proxy, and from the proxy to the app.']], answer: 2 }
    ],
      hint: 'The new line for the server belongs into the block <code>upstream</code>, the header into the block <code>location</code>.',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `upstream shop_apps {
  server 203.0.113.91:8080;
  server 203.0.113.92:8080;
}

server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
`
    },
      solution: `@write web:/etc/nginx/conf.d/shop.conf
@web
nginx -t
sudo nginx -s reload
@anna
curl "http://shop.birch.example/?[1-4]"`
    },
    {
      id: 'proxies-2',
      title: 'Three programs, one address',
      instructions: `<p><code>shop.birch.example/</code> should go to the shop, <code>/api/</code> to the stock program and <code>/blog/</code> to the blog. What do you need?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A load balancer on layer 4', why: 'It doesn\'t see the path, only address and port.' },
      { text: 'A reverse proxy on layer 7', why: 'It reads the request and can decide by the path.' },
      { text: 'Three public addresses', why: 'Possible, but then these are three different names for the visitors.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How many TCP connections are there between a visitor and the app behind a reverse proxy?', options: ['One', 'Two: from the visitor to the proxy, and from the proxy to the app', 'None', 'One for each header'], answer: 1, explain: 'That is why the app sees the address of the proxy.' },
    { q: 'A visitor sends the header "X-Forwarded-For: 10.0.0.1" along. What do you believe?', options: ['The address, it stands there after all', 'Nothing, the header is always forged', 'Only the entry that your own proxy has added', 'The first entry'], answer: 2, explain: 'Everything in front of it may have been written by the visitor.' },
    { q: 'Some requests take 20 ms, others 20 seconds. Which way of distributing fits?', options: ['In turn', 'To the server with the fewest open connections', 'By chance', 'All to the strongest one'], answer: 1, explain: 'In turn, one server could by chance get all the long ones.' },
    { q: 'What can a load balancer on layer 4 not do?', options: ['Decide by the path of the address', 'Distribute mail connections', 'Pass encrypted connections through', 'Leave out a failed server'], answer: 0, explain: 'It never opens the envelope. For that, it can manage many more connections.' }
  ],
  project:
  {
    id: 'proxies-p',
    title: 'A server fails on Saturday',
    instructions: `<p>Half of the visitors get an error, the other half don't. App 2 has a fault: it still accepts connections, but answers with <code>500</code>. Meanwhile, App 1 is fine.</p>
<ol><li>Show the fault: load the page four times.</li><li>Take App 2 out of the group for now: write <code>down</code> behind it. The visitors must not notice anything any more.</li><li>For the future: a page <code>/health</code> tells whether an app is well. Ask both directly: <code>curl -i http://203.0.113.91:8080/health</code>, and the same for <code>.92</code>.</li><li>App 1 now carries everything. As a reserve, enter the old server <code>203.0.113.93:8080</code> with <code>backup</code>. It should only be used if App 1 fails as well.</li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `upstream shop_apps {
  server 203.0.113.91:8080;
  server 203.0.113.92:8080;
}

server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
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
server app3 14,82 ip=203.0.113.93/24 gw=203.0.113.1 label="Old server"
anna -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
sw -- app1
sw -- app2
sw -- app3`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
app1:{serve:{http:{port:8080,pages:{'/':'<h1>Shop, from App 1</h1>\n','/health':'ok\n'}}}},
app2:{serve:{http:{port:8080,pages:{'/':{status:500,body:'Database not reachable\n'},'/health':{status:503,body:'sick\n'}}}}},
app3:{serve:{http:{port:8080,pages:{'/':'<h1>Shop, from the old server</h1>\n','/health':'ok\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n'},serve:{nginx:true}}},
    open: 'anna',
    h: 280,
    cap: false,
    goals: [
    { t: 'You saw both: errors and good answers', f: function (n, h) { return (h.saw('anna', /Database not reachable|HTTP\/1\.1 500/) && h.saw('anna', /from App 1/)); } },
    { t: 'You asked both apps how they are', f: function (n, h) { return (h.saw('anna', /503 Service Unavailable|sick/) && h.ran('anna', /91:8080\/health/)); } },
    { t: 'Now every visit works', f: function (n, h) { return ([1, 2, 3].every(function (i) { return /from App 1/.test(h.web('anna', 'http://shop.birch.example/?' + i).body || ''); }) && h.ran('web', /reload|restart/)); } },
    { t: 'If App 1 fails, the old server steps in', f: function (n, h) { return ((function () { var C = h.dev('web').services.nginx && h.dev('web').services.nginx.conf, u = C && C.ups.shop_apps; return !!u && u.L.some(function (s) { return s.host === '203.0.113.93' && s.backup; }); })()); } }
  ],
    hint: '<code>server 203.0.113.92:8080 down;</code> and <code>server 203.0.113.93:8080 backup;</code>',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `upstream shop_apps {
  server 203.0.113.91:8080;
  server 203.0.113.92:8080 down;
  server 203.0.113.93:8080 backup;
}

server {
  listen 80;
  server_name shop.birch.example;
  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
  }
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@anna
curl "http://203.0.113.91:8080/health"
curl -i "http://203.0.113.92:8080/health"
curl -i "http://203.0.113.92:8080/"
curl "http://203.0.113.91:8080/"
@web
nginx -t
sudo nginx -s reload
@anna
curl "http://shop.birch.example/?[1-4]"`
  }
});
