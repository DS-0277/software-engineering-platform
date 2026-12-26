window.LESSONS.push({
  id: 'http-1',
  title: 'HTTP/1.1 by hand',
  summary: 'A few lines of text, an empty line, and why browsers open six connections.',
  sections: [
    {
      heading: 'Readable text',
      html: `
<p>HTTP/1.1 is so simple that you can type it. The client sends a <b>request</b>: first line, headers, an empty line, and sometimes a body. The server sends back a <b>response</b> in the same form.</p>
<p>Only one header is mandatory in the request: <code>Host</code>. A server with one address can hold hundreds of websites, and this is how it knows which one is meant.</p>
`,
      examples: [
        { caption: 'A complete visit', noRun: true, lang: 'http', code: `GET /chairs HTTP/1.1
Host: shop.birch.example
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 1840

<h1>Chairs</h1> ...` }
      ]
    },
    {
      heading: 'The first digit of the answer',
      html: `
<div class="tbl"><table><tr><th>Status</th><th>Means</th><th>Known examples</th></tr><tr><td>2xx</td><td>It worked</td><td><code>200</code> here it is, <code>204</code> done, nothing to show</td></tr><tr><td>3xx</td><td>Look somewhere else</td><td><code>301</code> moved for good, <code>304</code> your copy is still right</td></tr><tr><td>4xx</td><td>You have made a mistake</td><td><code>400</code> I don't understand, <code>403</code> not allowed, <code>404</code> not there, <code>429</code> too many requests</td></tr><tr><td>5xx</td><td>I have made a mistake</td><td><code>500</code> the program failed, <code>502</code> the server behind me is gone, <code>504</code> it takes too long</td></tr></table></div>
`
    },
    {
      heading: 'Where does the answer end?',
      html: `
<p>TCP is a stream without borders. So the client has to know when the answer is over. There are two ways: <code>Content-Length</code> names the size in advance. If it isn't known yet, the server sends <b>chunks</b>, each with its length in front, and at the end one with length 0.</p>
`
    },
    {
      heading: 'One after the other',
      html: `
<p>In HTTP/1.1, a connection <b>stays open</b> after the answer and can be used for the next request. That saves the handshakes. But the answers have to come in order: if the first one takes long, all the others wait. This is called <b>head-of-line blocking</b>.</p>
<p>Browsers help themselves by opening up to <b>six connections</b> to each server.</p>
`
    }
  ],
  exercises: [
    {
      id: 'http-1-1',
      title: 'Talk to a web server',
      instructions: `<p>No browser and no <code>curl</code>: only a bare TCP connection with <code>nc</code>.</p>
<ol><li>Send this request by hand:</li></ol>
<p><code>printf 'GET / HTTP/1.1\\r\\nHost: shop.birch.example\\r\\nConnection: close\\r\\n\\r\\n' | nc shop.birch.example 80</code></p>
<ol><li>Send it again without the line <code>Host</code>. What does the server answer?</li><li>Look in the packet list at how the text travels.</li></ol>`,
      kind: 'net',
      net: `laptop anna 10,40 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router net 40,40 count=2 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Internet
switch sw 65,40 label=Switch
server web 90,18 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 90,72 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
anna -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n}\n'},serve:{nginx:true}}},
      open: 'anna',
      h: 230,
      cap: 'anna',
      goals: [
      { t: 'The server has answered a request typed by hand', f: function (n, h) { return (h.saw('anna', /nc [^]*|HTTP\/1\.1 200 OK/) && h.ran('anna', /printf .*nc/) && h.saw('anna', /HTTP\/1\.1 200 OK[^]*Birch/)); } },
      { t: 'Without Host, it refuses', f: function (n, h) { return (h.saw('anna', /HTTP\/1\.1 400 Bad Request/)); } }
    ],
      ask: [
      { q: 'What does the empty line in the request say?', options: [['The connection is over', '"Connection: close" says that.'], ['Nothing, it is only for looks', 'Without it, no answer comes.'], ['The headers are over', 'Without it, the server goes on waiting for more headers. Try it out if you like.']], answer: 2 }
    ],
      hint: '<code>\\r\\n</code> stands for "new line" in HTTP. At the end, there are two of them.',
      solution: `@anna
printf 'GET / HTTP/1.1\\r\\nHost: shop.birch.example\\r\\nConnection: close\\r\\n\\r\\n' | nc shop.birch.example 80
printf 'GET / HTTP/1.1\\r\\nConnection: close\\r\\n\\r\\n' | nc shop.birch.example 80`
    },
    {
      id: 'http-1-2',
      title: 'Whose turn is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The visitor', 'The operator', 'Nobody, all is well'],
      items: [
      { text: '404 Not Found', bucket: 'The visitor', why: '' },
      { text: '401 Unauthorized', bucket: 'The visitor', why: '' },
      { text: '500 Internal Server Error', bucket: 'The operator', why: '' },
      { text: '502 Bad Gateway', bucket: 'The operator', why: '' },
      { text: '429 Too Many Requests', bucket: 'The visitor', why: '' },
      { text: '504 Gateway Timeout', bucket: 'The operator', why: '' },
      { text: '304 Not Modified', bucket: 'Nobody, all is well', why: '' },
      { text: '206 Partial Content', bucket: 'Nobody, all is well', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is the Host header needed?', options: ['To encrypt the connection', 'So that the answer finds its way back', 'So that a server with many websites knows which one is meant', 'It isn\'t, it is optional'], answer: 2, explain: 'The address in the IP packet is the same for all of them.' },
    { q: 'A page answers with 502 Bad Gateway. What does that mean?', options: ['The visitor has mistyped the address', 'The front server is running, but the one behind it doesn\'t answer properly', 'The page has moved', 'The password is wrong'], answer: 1, explain: 'So look at the program behind the web server, not at the visitor.' },
    { q: 'What is head-of-line blocking in HTTP/1.1?', options: ['A slow answer holds up all the answers after it on the same connection', 'Headers are sent before the body', 'The server only allows six visitors', 'The first line is too long'], answer: 0, explain: 'That is why browsers open several connections at once.' },
    { q: 'How does the client know that the answer is complete?', options: ['After one second without data', 'The server sends the word END', 'By the status code', 'By Content-Length, or by a chunk with the length 0'], answer: 3, explain: 'Without one of the two, only the end of the connection would show it.' }
  ],
  project:
  {
    id: 'http-1-p',
    title: 'Five addresses, five answers',
    instructions: `<p>A colleague sends you five addresses and says: "Something is wrong everywhere." Look at each one with <code>curl -i</code> and decide.</p>
<p><code>/</code>, <code>/sale</code>, <code>/staff</code>, <code>/stock</code>, <code>/chairz</code>, each at <code>http://shop.birch.example</code>.</p>
<ol><li>For the second visit to <code>/</code>, send along the ETag that you got: <code>curl -i -H 'If-None-Match: "..."' http://shop.birch.example/</code>. What does the server save?</li></ol>`,
    kind: 'net',
    net: `laptop anna 10,40 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router net 40,40 count=2 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Internet
switch sw 65,40 label=Switch
server web 90,18 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 90,72 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
anna -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n  location /sale { return 301 /offers.html; }\n  location /staff { deny all; }\n  location /stock { proxy_pass http://203.0.113.80:8080; }\n}\n','/var/www/shop/offers.html':'<h1>Offers</h1>\n'},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: 'anna',
    goals: [
    { t: 'You looked at all five', f: function (n, h) { return (['/sale', '/staff', '/stock', '/chairz'].every(function (p) { return h.ran('anna', new RegExp('curl .*example' + p)); }) && h.saw('anna', /200 OK/)); } },
    { t: 'The server said "your copy is still right"', f: function (n, h) { return (h.saw('anna', /304 Not Modified/)); } }
  ],
    ask: [
    { q: 'Which of them needs the operator?', options: [['/stock', '502 Bad Gateway: the web server is running, but the program behind it doesn\'t answer. No visitor can change that.'], ['/sale', '301 is no error. With <code>curl -L</code>, you get to the offers.'], ['/staff', '403: the page is there, but not for you. That is on purpose.'], ['/chairz', '404: there is no such page. Somebody has mistyped it.']], answer: 0 }
  ],
    hint: 'Copy the ETag with its quotation marks, and put the whole header into single quotes.',
    solution: `@anna
curl -i http://shop.birch.example/
curl -i http://shop.birch.example/sale
curl -i http://shop.birch.example/staff
curl -i http://shop.birch.example/stock
curl -i http://shop.birch.example/chairz
curl -i -H 'If-None-Match: "878d5ba4-1a"' http://shop.birch.example/`
  }
});
