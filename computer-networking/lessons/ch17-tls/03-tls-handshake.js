window.LESSONS.push({
  id: 'tls-handshake',
  title: 'The TLS 1.3 handshake',
  summary: 'Agree on a key and show an identity card, in a single round trip.',
  sections: [
    {
      heading: 'Before the first word',
      html: `
<p>TCP stands. Before the first HTTP request leaves, both sides have to agree on a method, get a common key, and the server has to prove who it is. This is the <b>handshake</b>. In TLS 1.3, it takes <b>one</b> round trip.</p>
`
    },
    {
      heading: 'The messages',
      html: `
<ol><li><b>Client Hello</b>: "I speak TLS 1.3, know these methods, and want to go to <code>shop.birch.example</code>. And here is already my part of the key."</li><li><b>Server Hello</b>: "We take AES-128-GCM, and here is my part of the key." From here on, both have the secret, and <b>everything is encrypted</b>.</li><li><b>Encrypted Extensions</b>: details, for example which HTTP version.</li><li><b>Certificate</b>: the identity card of the server.</li><li><b>Certificate Verify</b>: a signature over the whole conversation so far. Only the owner of the private key can make it.</li><li><b>Finished</b>: a checksum over everything. If somebody has changed a message on the way, it doesn't fit.</li><li>The client also sends <b>Finished</b>, and right behind it the first request.</li></ol>
<p>In TLS 1.2, the certificate was still readable for everybody, and it took two round trips. Everything older, TLS 1.0, 1.1 and SSL, is considered broken and should be switched off.</p>
`
    },
    {
      heading: 'What the first message gives away',
      html: `
<p>The Client Hello can't be encrypted yet, because there is no key. So it shows the name of the website, the <b>SNI</b> (Server Name Indication). It is needed because hundreds of websites with different certificates can live on one address.</p>
<p>It also carries <b>ALPN</b>: the list of languages that the client would like to speak inside the tunnel, such as <code>h2</code> and <code>http/1.1</code>.</p>
`
    },
    {
      heading: 'Second visit: with a ticket',
      html: `
<p>At the end, the server hands out a <b>session ticket</b>. On the next visit, the client shows it. Certificate and signature are then left out, which saves computing time and data.</p>
<p>With <b>0-RTT</b>, the first request can even travel along in the first packet. The catch: somebody could record this packet and send it again. So it is only allowed for requests that do no harm if they arrive twice, such as loading a page. Never for "order now".</p>
`
    }
  ],
  exercises: [
    {
      id: 'tls-handshake-1',
      title: 'Look inside',
      instructions: `<p>In this lab, the packet list knows the keys, just as Wireshark does if you give it a key log file. So it shows what is inside the encrypted records.</p>
<ol><li>Visit the shop with <code>curl -v https://shop.birch.example/</code>, and compare the messages with the packets.</li><li>Visit it a second time. Which messages are missing?</li></ol>`,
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
      h: 230,
      cap: 'anna',
      tab: 'console',
      keylog: true,
      goals: [
      { t: 'The first handshake, with a certificate', f: function (n, h) { return (h.saw('anna', /Certificate Verify \(IN\)[^]*SSL certificate verify ok/)); } },
      { t: 'The second one, with a ticket', f: function (n, h) { return (h.saw('anna', /SSL reusing session/)); } }
    ],
      ask: [
      { q: 'Which message is the first one that is encrypted?', options: [['Server Hello', 'It carries the second part of the key. Only after it do both sides know the key.'], ['Encrypted Extensions', 'The name says it. From here on, in TLS 1.3, everything is encrypted, including the certificate.'], ['The HTTP request', 'That was so in TLS 1.2, more or less. In 1.3, it begins much earlier.'], ['Client Hello', 'Everybody can read it, including the name of the website.']], answer: 1 }
    ],
      hint: 'Simply press the arrow key and Enter for the second visit.',
      solution: `@anna
curl -v https://shop.birch.example/
curl -v https://shop.birch.example/`
    },
    {
      id: 'tls-handshake-2',
      title: 'The TLS 1.3 handshake',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Client Hello, with a part of the key', 'Server Hello, with the other part', 'Certificate and signature of the server', 'Finished from the server', 'Finished from the client', 'The first HTTP request']
    }
  ],
  quiz: [
    { q: 'How does the server prove that the certificate really belongs to it?', options: ['By its IP address', 'By signing the conversation with the private key that fits the certificate', 'By sending the private key', 'By a password'], answer: 1, explain: 'The certificate itself is public, anybody can copy it. The private key is not.' },
    { q: 'Why can the name of the website be read in the Client Hello?', options: ['By mistake', 'Because names are never encrypted', 'Because the server needs it to choose the certificate, before there is a common key', 'Because DNS wants it that way'], answer: 2, explain: 'With Encrypted Client Hello, there is a solution for this. You will get to know it later in this chapter.' },
    { q: 'What is dangerous about 0-RTT?', options: ['It uses no encryption', 'It needs twice as long', 'The certificate gets lost', 'The first request can be recorded and sent again'], answer: 3, explain: 'A copy of "load the page" does no harm. A copy of "transfer 100 euros" does.' },
    { q: 'What does ALPN agree on?', options: ['Which protocol is spoken inside the tunnel, for example HTTP/2', 'Which certificate is used', 'How long the key is valid', 'Which port is used'], answer: 0, explain: 'So no extra round trip is needed to ask for HTTP/2.' }
  ],
  project:
  {
    id: 'tls-handshake-p',
    title: 'What does a round trip cost?',
    instructions: `<p>The shop has moved far away: a round trip takes 200 ms. Measure how long it takes until the encrypted tunnel stands, <code>time_appconnect</code>, minus the time until TCP stands, <code>time_connect</code>.</p>
<ol><li>With TLS 1.2: <code>curl -s -o /dev/null --tls-max 1.2 -w "%{time_connect} %{time_appconnect}\\n" https://shop.birch.example/</code></li><li>The same with TLS 1.3, by leaving out <code>--tls-max 1.2</code>.</li><li>Once more with TLS 1.3 over QUIC, with <code>--http3-only</code>.</li></ol>`,
    kind: 'net',
    net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=99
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/ssl/shop.pem;\n  ssl_certificate_key /etc/ssl/shop.key;\n  listen 443 quic;\n  http3 on;\n  root /var/www/shop;\n}\n'},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: 'anna',
    goals: [
    { t: 'Measured with TLS 1.2', f: function (n, h) { return (h.ran('anna', /--tls-max 1\.2.*time_appconnect|time_appconnect.*--tls-max 1\.2/)); } },
    { t: 'Measured with TLS 1.3', f: function (n, h) { return (h.ran('anna', /^(?!.*(tls-max|http3)).*time_appconnect/)); } },
    { t: 'Measured with QUIC', f: function (n, h) { return (h.ran('anna', /--http3-only.*time_appconnect|time_appconnect.*--http3-only/)); } }
  ],
    ask: [
    { q: 'How many round trips does TLS itself need?', options: [['1.2: two, 1.3: one, and with QUIC it is done together with the connection', '0.4 seconds, 0.2 seconds, and with QUIC, both times are the same.'], ['1.2: one, 1.3: two', 'It is the other way round.'], ['All need the same number, only the encryption is quicker', 'Computing takes less than a millisecond. The way is what counts.']], answer: 0 }
  ],
    hint: 'Both numbers count from the start of the command. The first line should read about <code>0.4 0.8</code>, with 0.2 s for the name in front.',
    solution: `@anna
curl -s -o /dev/null --tls-max 1.2 -w "%{time_connect} %{time_appconnect}\\n" https://shop.birch.example/
curl -s -o /dev/null -w "%{time_connect} %{time_appconnect}\\n" https://shop.birch.example/
curl -s -o /dev/null --http3-only -w "%{time_connect} %{time_appconnect}\\n" https://shop.birch.example/`
  }
});
