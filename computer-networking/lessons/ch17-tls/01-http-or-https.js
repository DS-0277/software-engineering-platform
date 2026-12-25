window.LESSONS.push({
  id: 'http-or-https',
  title: 'HTTP or HTTPS?',
  summary: 'The same language, once on a postcard and once in a sealed envelope.',
  sections: [
    {
      heading: 'One letter more',
      html: `
<p><b>HTTP</b> is the language of the web: "Give me this page", "Here it is". <b>HTTPS</b> is exactly the same language, sent through an encrypted tunnel. The tunnel is called <b>TLS</b>, Transport Layer Security. You may still meet its old name, SSL.</p>
<div class="tbl"><table><tr><th></th><th>HTTP</th><th>HTTPS</th></tr><tr><td>Port</td><td>80</td><td>443</td></tr><tr><td>Others on the way can read it</td><td>yes, every word</td><td>no</td></tr><tr><td>Others can change it unnoticed</td><td>yes</td><td>no</td></tr><tr><td>You know whom you are talking to</td><td>no</td><td>yes, by the certificate</td></tr><tr><td>HTTP/2 and HTTP/3 in browsers</td><td>no</td><td>yes</td></tr></table></div>
`
    },
    {
      heading: 'What the padlock says, and what it doesn\'t',
      html: `
<p>HTTPS promises three things: nobody <b>reads along</b>, nobody <b>changes</b> anything, and you are really talking to <b>the server with this name</b>.</p>
<p>It doesn't promise that the owner is honest. A thief can get a valid certificate for <code>birch-shop-discount.example</code>, because that name really belongs to the thief. Chrome therefore no longer shows a padlock, but a neutral symbol: encryption is normal now, not a mark of quality.</p>
<p>Two things stay visible in spite of HTTPS: the address of the server, and usually its name.</p>
`
    },
    {
      heading: 'From HTTP to HTTPS',
      html: `
<p>If somebody types only <code>shop.birch.example</code>, the browser tries HTTPS first today. Older links and programs still come over port 80. So a website keeps port 80 open for one single sentence: <b>"Please come back over HTTPS."</b> That is a redirect with the status 301.</p>
<p>The first request over port 80 is still open, and somebody on the way could swallow the redirect. The header <b>HSTS</b> closes this gap: "For the next year, only visit me over HTTPS." The browser remembers it and doesn't even try HTTP any more.</p>
`,
      tip: 'Since version 154, from autumn 2026, Chrome asks before it opens a public website over plain HTTP. Whoever still has only HTTP loses visitors.'
    }
  ],
  exercises: [
    {
      id: 'http-or-https-1',
      title: 'The same login twice',
      instructions: `<p>Anna logs in to the shop from a café. Look at the packets as the router of the café sees them.</p>
<ol><li>Over HTTP: <code>curl -d "user=anna&amp;password=birch42" http://shop.birch.example/login</code>. Find the packet with the password.</li><li>The same over HTTPS: <code>curl -d "user=anna&amp;password=birch42" https://shop.birch.example/login</code>. Look for the password again.</li></ol>`,
      kind: 'net',
      net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n  location /login { return 200 "Welcome, Anna!\\n"; }\n}\nserver {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/ssl/shop.pem;\n  ssl_certificate_key /etc/ssl/shop.key;\n  root /var/www/shop;\n  location /login { return 200 "Welcome, Anna!\\n"; }\n}\n'},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
      open: 'anna',
      h: 260,
      cap: 'cafe',
      tab: 'console',
      goals: [
      { t: 'Anna logged in over HTTP, and the café could read the password', f: function (n, h) { return (h.seen('http.file_data contains "birch42"', 'cafe')); } },
      { t: 'She logged in over HTTPS as well', f: function (n, h) { return (h.ran('anna', /curl .*https:/) && h.seen('tcp.port == 443 && tls.record.content_type == 23', 'cafe') && h.saw('anna', /Welcome, Anna/)); } }
    ],
      ask: [
      { q: 'What can the café still see during the second login?', options: [['The user name, but not the password', 'Both are inside the tunnel.'], ['The address of the server and the name shop.birch.example', 'The name stands readable in the first TLS message. Look at the packet "Client Hello".'], ['Nothing at all', 'The packets need an address to arrive.'], ['The page, but not the form', 'Everything that is HTTP is inside the tunnel.']], answer: 1 }
    ],
      hint: 'Type the first command, then look in the packet list for the line with <code>POST /login</code>. Open it and look at its body.',
      solution: `@anna
curl -d "user=anna&password=birch42" http://shop.birch.example/login
curl -d "user=anna&password=birch42" https://shop.birch.example/login`
    },
    {
      id: 'http-or-https-2',
      title: 'HTTP or HTTPS?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['HTTP', 'HTTPS'],
      items: [
      { text: 'Port 80', bucket: 'HTTP', why: '' },
      { text: 'Port 443', bucket: 'HTTPS', why: '' },
      { text: 'Somebody in the Wi-Fi can put advertising into the page', bucket: 'HTTP', why: 'Without protection, any text can be changed on the way.' },
      { text: 'The browser checks a certificate first', bucket: 'HTTPS', why: '' },
      { text: 'Protects a login in a café', bucket: 'HTTPS', why: '' },
      { text: 'Good enough for the single sentence "come back over HTTPS"', bucket: 'HTTP', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the difference between HTTP and HTTPS?', options: ['HTTPS is a newer language with other commands', 'HTTPS is HTTP inside an encrypted TLS connection', 'HTTPS is only for shops and banks', 'HTTPS is faster because it leaves out the headers'], answer: 1, explain: 'The requests and answers are the same. Only the envelope is different.' },
    { q: 'A website has a valid certificate. What do you know?', options: ['The owner is honest', 'The website has been checked for viruses', 'You are talking to the server that belongs to this name, and nobody reads along', 'The website belongs to a registered company'], answer: 2, explain: 'Whether you can trust the people behind the name is a different question. So read the name closely.' },
    { q: 'Why does a website still keep port 80 open?', options: ['Because HTTPS needs it for the first packet', 'For the pictures', 'Because port 443 is often full', 'To send visitors with old links on to HTTPS'], answer: 3, explain: 'Without this, old links would simply lead to an error.' },
    { q: 'What does HSTS do?', options: ['The browser remembers to visit this website only over HTTPS', 'It makes the encryption stronger', 'It renews the certificate', 'It hides the name of the website'], answer: 0, explain: 'So not even the first request goes over the open port 80, and nobody can swallow the redirect.' }
  ],
  project:
  {
    id: 'http-or-https-p',
    title: 'Everybody comes over HTTPS',
    instructions: `<p>The shop works over HTTP and over HTTPS. From now on, only HTTPS should be used. Change <code>/etc/nginx/conf.d/shop.conf</code> on the web server:</p>
<ol><li>Port 80 no longer shows the shop, but sends everybody to the same address with <code>https://</code>: <code>return 301 https://$host$request_uri;</code></li><li>The HTTPS server also sends the HSTS header, valid for a year: <code>add_header Strict-Transport-Security "max-age=31536000";</code></li><li>Test the file with <code>nginx -t</code>, and load it with <code>sudo nginx -s reload</code>.</li><li>On Anna's laptop, check with <code>curl -L http://shop.birch.example/</code>, and look at the header with <code>curl -I https://shop.birch.example/</code>.</li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  root /var/www/shop;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;
  root /var/www/shop;
}
`
  },
    net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
    open: 'web',
    h: 260,
    cap: false,
    tab: 'code',
    goals: [
    { t: 'Port 80 sends everybody to HTTPS, to the same page', f: function (n, h) { return (h.web('anna', 'http://shop.birch.example/chairs').status === 301 && h.web('anna', 'http://shop.birch.example/chairs').headers.location === 'https://shop.birch.example/chairs'); } },
    { t: 'The HTTPS server sends the HSTS header', f: function (n, h) { return (/max-age=\d{7,}/.test(h.web('anna', 'https://shop.birch.example/').headers['strict-transport-security'] || '')); } },
    { t: 'Anna followed the redirect to the shop', f: function (n, h) { return (h.ran('anna', /curl .*-\w*L/) && h.saw('anna', /Birch & Co\. shop/)); } }
  ],
    hint: 'In the first server block, the line <code>return 301 ...;</code> replaces the line with <code>root</code>.',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;
  add_header Strict-Transport-Security "max-age=31536000";
  root /var/www/shop;
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@web
nginx -t
sudo nginx -s reload
@anna
curl -L http://shop.birch.example/
curl -I https://shop.birch.example/`
  }
});
