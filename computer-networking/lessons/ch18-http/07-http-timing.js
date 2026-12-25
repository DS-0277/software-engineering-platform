window.LESSONS.push({
  id: 'http-timing',
  title: 'Where did the time go?',
  summary: 'Take a slow page apart, into five pieces.',
  sections: [
    {
      heading: 'Five pieces',
      html: `
<p>"The website is slow" isn't a measurement. A visit consists of five parts, and each has a different cause:</p>
<div class="tbl"><table><tr><th>Part</th><th>Ends with</th><th>Slow? Then look at</th></tr><tr><td>Look up the name</td><td><code>time_namelookup</code></td><td>The resolver, a missing entry in the memory</td></tr><tr><td>TCP</td><td><code>time_connect</code></td><td>The distance, loss</td></tr><tr><td>TLS</td><td><code>time_appconnect</code></td><td>The distance, TLS 1.2, a very long chain</td></tr><tr><td>Waiting for the first byte</td><td><code>time_starttransfer</code></td><td>The <b>program</b> on the server, the database</td></tr><tr><td>Loading</td><td><code>time_total</code></td><td>The size, the bandwidth</td></tr></table></div>
<p>Mind: <code>curl</code> counts all of them <b>from the beginning</b>. So for the length of a part, subtract the value before it.</p>
`
    },
    {
      heading: 'A form for curl',
      html: `
<p>You don't want to type that every time. Put it into a file:</p>
<p>And then: <code>curl -s -o /dev/null -w "@timing.txt" https://shop.birch.example/</code>. In the browser, the developer tools show the same in the tab Network, under "Timing".</p>
`,
      examples: [
        { caption: 'timing.txt', noRun: true, lang: 'text', code: `name:    %{time_namelookup}\\n
connect: %{time_connect}\\n
TLS:     %{time_appconnect}\\n
first:   %{time_starttransfer}\\n
total:   %{time_total}\\n` }
      ]
    },
    {
      heading: 'What the round trip tells you',
      html: `
<p>Measure the round trip with <code>ping</code>. Then you know what is normal: TCP costs one, TLS 1.3 one more, and the first byte another one. If a part takes much longer than its round trips, you have found the culprit.</p>
`,
      tip: 'Measure several times, and from several places. The first visit is always slower: DNS, connections and memories have to be filled first.'
    }
  ],
  exercises: [
    {
      id: 'http-timing-1',
      title: 'Four complaints',
      instructions: `<p>Four addresses are "slow", each for a different reason. The file <code>timing.txt</code> is already there. Measure all four: <code>curl -s -o /dev/null -w "@timing.txt" ADDRESS</code></p>
<ol><li><code>http://shop.birch.example/</code></li><li><code>http://far.birch.example/</code></li><li><code>http://api.birch.example/report</code></li><li><code>http://shop.birch.example/film.txt</code></li></ol>
<p>Measure each address twice, so that you can tell a one-time effect from a lasting one.</p>`,
      kind: 'net',
      net: `laptop anna 9,28 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server res 9,80 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
switch sw 26,50 label=Switch
router net 46,50 count=4 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 g0/3=192.0.3.1/24 label=Internet
server ns 38,84 ip=192.0.3.53/24 gw=192.0.3.1 label="DNS server"
server far 66,84 ip=192.0.2.80/24 gw=192.0.2.1 label="Far server"
switch sw2 68,40 label=Switch
server web 91,20 ip=203.0.113.80/24 gw=203.0.113.1 dns=198.51.100.53 label="Web server"
server app 91,68 ip=203.0.113.91/24 gw=203.0.113.1 label="Report program"
anna -- sw
res -- sw
sw -- net:g0/0 ms=4 rate=8
net:g0/1 -- sw2 ms=4
sw2 -- web
sw2 -- app
net:g0/2 -- far ms=140
net:g0/3 -- ns ms=250`,
      more: {anna:{files:{'timing.txt':'name:    %{time_namelookup}\\nconnect: %{time_connect}\\nfirst:   %{time_starttransfer}\\ntotal:   %{time_total}\\n'}},
res:{serve:{dns:{recursive:true,forward:['192.0.3.53']}}},
ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\napi 300 A 203.0.113.80\nfar 300 A 192.0.2.80\n'}}}},
far:{serve:{http:{pages:{'/':'<h1>Far away</h1>\n'}}}},
app:{serve:{http:{port:8080,pages:{'/report':{slow:2000,body:'Report: 412 chairs sold\n'}}}}},
web:{files:Object.assign({'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n}\n','/etc/nginx/conf.d/api.conf':'server {\n  listen 80;\n  server_name api.birch.example;\n  location /report { proxy_pass http://203.0.113.91:8080; }\n}\n'},{'/var/www/shop/film.txt':'film '.repeat(300000)}),serve:{nginx:true}}},
      open: 'anna',
      h: 270,
      cap: false,
      goals: [
      { t: 'All four measured', f: function (n, h) { return (['shop\\.birch\\.example\\/?["\']?$', 'far\\.', 'api\\..*report', 'film'].every(function (p) { return h.ran('anna', new RegExp('curl .*' + p)); })); } }
    ],
      ask: [
      { q: 'shop.birch.example: the first time slow, the second time fast?', options: [['The database', 'Then the first byte would be late every time.'], ['The line is too thin', 'The page is tiny.'], ['Looking up the name', 'The resolver had to ask far away. Afterwards, it knew the answer.']], answer: 2 },
      { q: 'far.birch.example?', options: [['The program is slow', 'Even the TCP connection takes long. No program is involved in that yet.'], ['The server is far away', 'Every single part takes a long round trip. A CDN would help.'], ['The file is too large', 'It only has a few bytes.']], answer: 1 },
      { q: 'api.birch.example/report?', options: [['The program on the server', 'Everything is quick, only the first byte takes two seconds. Look into the program and the database.'], ['The distance', 'The connection stood after a few milliseconds.'], ['The size', 'Between the first byte and the end, hardly any time passes.']], answer: 0 },
      { q: 'film.txt?', options: [['It is large, and the line is thin', 'The first byte comes quickly, but then it takes its time. Compress it, or use a thicker line.'], ['The server thinks for too long', 'The first byte came at once.'], ['The name server', 'It has long since answered.']], answer: 0 }
    ],
      hint: '<code>cat timing.txt</code> shows the form.',
      solution: `@anna
curl -s -o /dev/null -w "@timing.txt" http://shop.birch.example/
curl -s -o /dev/null -w "@timing.txt" http://shop.birch.example/
curl -s -o /dev/null -w "@timing.txt" http://far.birch.example/
curl -s -o /dev/null -w "@timing.txt" http://api.birch.example/report
curl -s -o /dev/null -w "@timing.txt" http://shop.birch.example/film.txt`
    },
    {
      id: 'http-timing-2',
      title: 'Do the sums',
      instructions: `<p>name 0.020, connect 0.060, TLS 0.100, first 1.340, total 1.350. How long does the program on the server take, roughly?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '1.34 seconds', why: 'That is counted from the start. Subtract what came before it.' },
      { text: '1.2 seconds', why: 'From 0.100 to 1.340 are 1.24 s. One round trip of 0.04 s of it is the way.' },
      { text: '10 milliseconds', why: 'That is the loading at the end.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Connect 0.03, TLS 0.06, first byte 3.2, total 3.21 seconds. Where do you look?', options: ['At the DNS server', 'At the bandwidth', 'At the program and its database', 'At the certificate'], answer: 2, explain: 'The line is quick and the file is small. The server thinks for three seconds.' },
    { q: 'time_connect is 0.3 seconds, and all further parts take about 0.3 as well. What helps?', options: ['An edge or a server closer to the visitors', 'A faster database', 'A larger hard disk', 'Shorter headers'], answer: 0, explain: 'Every part costs one long round trip.' },
    { q: 'Why do you measure more than once?', options: ['curl needs to warm up', 'The first time, DNS and memories are still empty', 'Because the numbers are always wrong', 'To load the server'], answer: 1, explain: 'Both numbers are interesting: the first is what new visitors feel, the second is what returning ones feel.' },
    { q: 'What does time_starttransfer say?', options: ['When the name was found', 'When the whole file has arrived', 'How long the transfer takes', 'When the first byte of the answer arrived, counted from the start'], answer: 3, explain: 'It is also called TTFB, time to first byte.' }
  ],
  project:
  {
    id: 'http-timing-p',
    title: 'Make it faster',
    instructions: `<p>The report takes over two seconds, and everybody opens it all day long, although it only changes once an hour. Repair it at the place where the time is lost, without changing the program:</p>
<ol><li>Measure <code>http://api.birch.example/report</code> and find out which part is slow.</li><li>On <code>web</code>, nginx stands in front of the program. Let it keep the answer: the lines for the memory are already there, but the block <code>location /report</code> doesn't use them yet: <code>proxy_cache reports;</code> and <code>proxy_cache_valid 200 1h;</code></li><li>Measure twice more. The second time, the first byte must come within 0.2 seconds.</li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/api.conf': `proxy_cache_path /var/cache/nginx keys_zone=reports:10m;

server {
  listen 80;
  server_name api.birch.example;
  location /report {
    proxy_pass http://203.0.113.91:8080;
  }
}
`
  },
    net: `laptop anna 9,28 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server res 9,80 ip=198.51.100.53/24 gw=198.51.100.1 label="Resolver"
switch sw 26,50 label=Switch
router net 46,50 count=4 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 g0/3=192.0.3.1/24 label=Internet
server ns 38,84 ip=192.0.3.53/24 gw=192.0.3.1 label="DNS server"
server far 66,84 ip=192.0.2.80/24 gw=192.0.2.1 label="Far server"
switch sw2 68,40 label=Switch
server web 91,20 ip=203.0.113.80/24 gw=203.0.113.1 dns=198.51.100.53 label="Web server"
server app 91,68 ip=203.0.113.91/24 gw=203.0.113.1 label="Report program"
anna -- sw
res -- sw
sw -- net:g0/0 ms=4 rate=8
net:g0/1 -- sw2 ms=4
sw2 -- web
sw2 -- app
net:g0/2 -- far ms=140
net:g0/3 -- ns ms=250`,
    more: {anna:{files:{'timing.txt':'name:    %{time_namelookup}\\nconnect: %{time_connect}\\nfirst:   %{time_starttransfer}\\ntotal:   %{time_total}\\n'}},
res:{serve:{dns:{recursive:true,forward:['192.0.3.53']}}},
ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\napi 300 A 203.0.113.80\nfar 300 A 192.0.2.80\n'}}}},
far:{serve:{http:{pages:{'/':'<h1>Far away</h1>\n'}}}},
app:{serve:{http:{port:8080,pages:{'/report':{slow:2000,body:'Report: 412 chairs sold\n'}}}}},
web:{files:Object.assign({'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n}\n'},{'/var/www/shop/film.txt':'film '.repeat(300000)}),serve:{nginx:true}}},
    open: 'anna',
    h: 270,
    cap: false,
    goals: [
    { t: 'You measured the slow version', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /first:\s+([\d.]+)/.exec(l.out); return !l.before && /report/.test(l.line) && m && +m[1] > 1.5; })); } },
    { t: 'The report now comes from the memory', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /first:\s+([\d.]+)/.exec(l.out); return !l.before && /report/.test(l.line) && m && +m[1] < 0.2 && +m[1] > 0; })); } }
  ],
    hint: 'Both lines belong into the block <code>location /report</code>. Then test and load.',
    solfiles: {
    'web:/etc/nginx/conf.d/api.conf': `proxy_cache_path /var/cache/nginx keys_zone=reports:10m;

server {
  listen 80;
  server_name api.birch.example;
  location /report {
    proxy_pass http://203.0.113.91:8080;
    proxy_cache reports;
    proxy_cache_valid 200 1h;
  }
}
`
  },
    solution: `@anna
curl -s -o /dev/null -w "@timing.txt" http://api.birch.example/report
@write web:/etc/nginx/conf.d/api.conf
@web
nginx -t
sudo nginx -s reload
@anna
curl -s -o /dev/null -w "@timing.txt" http://api.birch.example/report
curl -s -o /dev/null -w "@timing.txt" http://api.birch.example/report`
  }
});
