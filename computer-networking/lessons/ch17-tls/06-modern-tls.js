window.LESSONS.push({
  id: 'modern-tls',
  title: 'mTLS, ECH and ML-KEM',
  summary: 'Identity cards for clients, a hidden name, and protection against computers that don\'t exist yet.',
  sections: [
    {
      heading: 'When the client shows its card too',
      html: `
<p>Normally, only the server identifies itself. With <b>mutual TLS</b>, mTLS, the client has to show a certificate as well. No password travels over the line, and nobody can guess one.</p>
<p>You find it between servers in a data centre, in Kubernetes with a service mesh, with machines and with banking interfaces. For that, companies run <b>their own authority</b>. Public ones, such as Let's Encrypt, no longer issue certificates for clients.</p>
`
    },
    {
      heading: 'The last open word',
      html: `
<p>In the Client Hello, the name of the website is still readable. <b>Encrypted Client Hello</b>, ECH, became a standard in March 2026 (RFC 9849). It works like this:</p>
<ol><li>The provider puts a public key into the HTTPS record in DNS.</li><li>The browser encrypts the real Client Hello with it.</li><li>On the outside, only a common name of the provider can be read, the same for thousands of websites.</li></ol>
<p>It only helps if the DNS question is encrypted as well, and if many websites share an address. For a shop alone on its own address, the address already gives everything away.</p>
`
    },
    {
      heading: 'A computer that doesn\'t exist yet',
      html: `
<p>A large <b>quantum computer</b> could break today's key exchange and signatures. Nobody has one yet. But somebody can <b>record encrypted traffic today and open it in ten or fifteen years</b>. For letters, patents and medical files, that is reason enough to start now.</p>
<p>That is why browsers today send two key parts at once: the proven X25519, and <b>ML-KEM</b>, a new method that also withstands quantum computers. If one of them turns out to be weak, the other still holds. Together, it is called <code>X25519MLKEM768</code>. At Cloudflare, more than two thirds of the visits from people already used it in 2026.</p>
<p>The price: the key part grows from 32 to 1216 bytes. The Client Hello no longer fits into one packet. Some old firewalls stumble over that.</p>
<p>Signatures are still waiting. The new ones are so large that a handshake would grow by many kilobytes. Browsers and authorities are testing a new kind of certificate for this, the Merkle Tree Certificates.</p>
`
    }
  ],
  exercises: [
    {
      id: 'modern-tls-1',
      title: 'The hidden name',
      instructions: `<p>The shop is with a provider that offers ECH. Watch at the café router which name can be read.</p>
<ol><li><code>curl https://shop.birch.example/</code>, and find the Client Hello. Which name does it show? How many packets does it need?</li><li>Look at the HTTPS record: <code>dig shop.birch.example HTTPS</code></li><li><code>curl --ech hard https://shop.birch.example/</code>, and find the Client Hello again.</li></ol>`,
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
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\nshop 300 HTTPS 1 . alpn="h2" ech="ZWNoOnB1YmxpYy5jZG4uZXhhbXBsZQ=="\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/ssl/shop.pem;\n  ssl_certificate_key /etc/ssl/shop.key;\n  root /var/www/shop;\n}\n'},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
      open: 'anna',
      h: 260,
      cap: 'cafe',
      goals: [
      { t: 'Without ECH, the real name can be read', f: function (n, h) { return (h.seen('tls.handshake.extensions_server_name == "shop.birch.example"', 'cafe')); } },
      { t: 'You looked at the HTTPS record', f: function (n, h) { return (h.saw('anna', /IN\s+HTTPS\s+.*ech=/)); } },
      { t: 'With ECH, only the public name can be read', f: function (n, h) { return (h.seen('tls.handshake.extensions_server_name == "public.cdn.example"', 'cafe')); } }
    ],
      ask: [
      { q: 'What can the café still find out in spite of ECH?', options: [['The password', 'That is inside the tunnel.'], ['The page that Anna looks at', 'That has been encrypted all along.'], ['The address of the server, and with it perhaps the shop', 'If only one website lives there, the address is as good as the name. Behind a large provider, there are thousands.']], answer: 2 }
    ],
      hint: 'Look in the packet list for "Client Hello". The name stands behind "SNI".',
      solution: `@anna
curl https://shop.birch.example/
dig shop.birch.example HTTPS
curl --ech hard https://shop.birch.example/`
    },
    {
      id: 'modern-tls-2',
      title: 'What is it for?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['mTLS', 'ECH', 'ML-KEM'],
      items: [
      { text: 'The storage server only talks to the shop server', bucket: 'mTLS', why: '' },
      { text: 'The café shouldn\'t see the name of the website', bucket: 'ECH', why: '' },
      { text: 'Recordings from today should still be closed in 2040', bucket: 'ML-KEM', why: '' },
      { text: 'A machine logs in without a password', bucket: 'mTLS', why: '' },
      { text: 'Needs a key from DNS', bucket: 'ECH', why: '' },
      { text: 'Makes the Client Hello more than 1000 bytes larger', bucket: 'ML-KEM', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is different with mutual TLS?', options: ['The data is encrypted twice', 'The client also has to show a certificate', 'Both sides use the same private key', 'It needs no certificates'], answer: 1, explain: 'So the server knows who is calling before the first request arrives. No password is needed.' },
    { q: 'What does Encrypted Client Hello hide?', options: ['The IP address of the server', 'That you are using the internet', 'The name of the website in the first TLS message', 'The size of the packets'], answer: 2, explain: 'The address stays visible. So ECH helps above all with large providers, where thousands of websites share an address.' },
    { q: 'Why does it already make sense to use ML-KEM today, although there is no large quantum computer yet?', options: ['Because somebody can record encrypted traffic today and open it later', 'Because it is faster than X25519', 'Because the packets get smaller', 'Because old browsers demand it'], answer: 0, explain: 'For data that still has to be secret in fifteen years, the danger has already begun.' },
    { q: 'Why do browsers send X25519 and ML-KEM together?', options: ['One is for sending, the other for receiving', 'So that the server can choose the cheaper one', 'Because one of them alone is too short', 'The connection stays safe as long as one of the two holds'], answer: 3, explain: 'The new method is still young. If somebody finds a weakness in it, the proven one is still there.' }
  ],
  project:
  {
    id: 'modern-tls-p',
    title: 'Only with a card',
    instructions: `<p>The interface <code>api.birch.example</code> shows customer data, and should only be open to people with a card from the company. Anna keeps the company's own small authority on her laptop: <code>ca.pem</code> and <code>ca.key</code>. The web server already has a copy of the public part, <code>/etc/ssl/birch-ca.pem</code>.</p>
<ol><li>On Anna's laptop, make a key, <code>openssl genpkey -algorithm EC -out anna.key</code>, and a request with it: <code>openssl req -new -key anna.key -subj "/CN=anna" -out anna.csr</code></li><li>The authority signs it: <code>openssl x509 -req -in anna.csr -CA ca.pem -CAkey ca.key -days 90 -out anna.pem</code></li><li>Let nginx ask for the card: <code>ssl_client_certificate /etc/ssl/birch-ca.pem;</code> and <code>ssl_verify_client on;</code>. Then test and load.</li><li>Try it without a card: <code>curl https://api.birch.example/</code>, and with one: <code>curl --cert anna.pem --key anna.key https://api.birch.example/</code></li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name api.birch.example;
  ssl_certificate     /etc/ssl/api.pem;
  ssl_certificate_key /etc/ssl/api.key;
  location / { return 200 "Customer data, seen by: $ssl_client_s_dn\\n"; }
}
server {
  listen 80;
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},certs:{'/etc/ssl/api.pem':{names:['api.birch.example']}},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: false,
    play: `@web
openssl genpkey -algorithm EC -out /var/www/shop/ca.key
openssl req -x509 -new -key /var/www/shop/ca.key -subj "/CN=Birch Office CA" -days 3650 -out /var/www/shop/ca.pem
cp /var/www/shop/ca.pem /etc/ssl/birch-ca.pem
@anna
curl -s -o ca.pem http://shop.birch.example/ca.pem
curl -s -o ca.key http://shop.birch.example/ca.key
@web
rm /var/www/shop/ca.key
@anna`,
    goals: [
    { t: 'Anna has a card that was signed by the company\'s authority', f: function (n, h) { return (/anna\.pem: OK/.test(h.show('anna', 'openssl verify -CAfile ca.pem anna.pem'))); } },
    { t: 'Without a card, nobody gets in', f: function (n, h) { return (/No required SSL certificate/.test(h.show('anna', 'curl -s https://api.birch.example/'))); } },
    { t: 'With the card, Anna gets in', f: function (n, h) { return (/seen by: .*anna/.test(h.show('anna', 'curl -s --cert anna.pem --key anna.key https://api.birch.example/')) && h.ran('anna', /--cert/)); } }
  ],
    hint: 'The two lines for nginx belong into the block with <code>listen 443 ssl;</code>.',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name api.birch.example;
  ssl_certificate     /etc/ssl/api.pem;
  ssl_certificate_key /etc/ssl/api.key;
  ssl_client_certificate /etc/ssl/birch-ca.pem;
  ssl_verify_client on;
  location / { return 200 "Customer data, seen by: $ssl_client_s_dn\\n"; }
}
server {
  listen 80;
  root /var/www/shop;
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@anna
openssl genpkey -algorithm EC -out anna.key
openssl req -new -key anna.key -subj "/CN=anna" -out anna.csr
openssl x509 -req -in anna.csr -CA ca.pem -CAkey ca.key -days 90 -out anna.pem
@web
nginx -t
sudo nginx -s reload
@anna
curl https://api.birch.example/
curl --cert anna.pem --key anna.key https://api.birch.example/`
  }
});
