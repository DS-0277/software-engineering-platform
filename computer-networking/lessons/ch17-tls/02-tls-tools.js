window.LESSONS.push({
  id: 'tls-tools',
  title: 'The tools inside TLS',
  summary: 'Fingerprints, keys, signatures, and a secret that two people agree on in public.',
  sections: [
    {
      heading: 'Four tools',
      html: `
<p>TLS is put together from four tools. Each one solves one problem.</p>
<div class="tbl"><table><tr><th>Tool</th><th>Solves</th><th>Today in TLS</th></tr><tr><td><b>Hash</b></td><td>Has something been changed?</td><td>SHA-256, SHA-384</td></tr><tr><td><b>Symmetric encryption</b></td><td>Nobody may read it. One key for both sides, very fast</td><td>AES-GCM, ChaCha20-Poly1305</td></tr><tr><td><b>Key exchange</b></td><td>How do both get the same key, if everybody listens?</td><td>X25519, together with ML-KEM</td></tr><tr><td><b>Signature</b></td><td>Who is it, really?</td><td>ECDSA, RSA, Ed25519</td></tr></table></div>
`
    },
    {
      heading: 'Hash: the fingerprint',
      html: `
<p>A hash function turns any amount of data into a short number of fixed length. The same input always gives the same number. If a single letter changes, the number is a completely different one. And nobody can find a second text with the same number, or work out the text from the number.</p>
`
    },
    {
      heading: 'Two kinds of keys',
      html: `
<p>With <b>symmetric</b> encryption, both sides use the same key. That is fast: a modern processor manages several gigabytes per second. But how does the key get to the other side?</p>
<p>With <b>asymmetric</b> methods, everybody has a pair: a <b>public</b> key that anybody may know, and a <b>private</b> one that never leaves the computer. What one of them does can only be undone or checked with the other. That is slow, so TLS uses it only at the beginning.</p>
`
    },
    {
      heading: 'Agreeing on a secret in public',
      html: `
<p>The most beautiful trick is the <b>Diffie-Hellman key exchange</b>. Both sides think up a secret number, mix it with a public one and send each other the result. Each side then mixes in its own secret number once more. Both now have the same number, and whoever has listened to everything can't work it out.</p>
<p>In TLS, these secret numbers are new for every connection, and are thrown away afterwards. If somebody records everything today and steals the private key of the server next year, it helps them nothing. This is called <b>forward secrecy</b>.</p>
`
    },
    {
      heading: 'Signatures: the other way round',
      html: `
<p>Whoever has the private key can sign a text: they compute the hash of the text and work the private key into it. Everybody can check it with the public key. This proves two things at once: <b>who</b> signed it, and that <b>nothing</b> has been changed since then.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tls-tools-1',
      title: 'Is the price list genuine?',
      instructions: `<p>Ben has put two price lists on the web server, each with a signature. One of them has been changed by somebody afterwards. Anna has Ben's public key, <code>ben.pub</code>.</p>
<ol><li>Fetch the files: <code>curl -O http://shop.birch.example/list-1.txt</code>, and the same with <code>list-1.sig</code>, <code>list-2.txt</code> and <code>list-2.sig</code>. Several at once: <code>curl -s -O "http://shop.birch.example/list-1.txt"</code> and so on.</li><li>Compare the fingerprints: <code>openssl dgst -sha256 list-1.txt</code></li><li>Check the signatures: <code>openssl dgst -sha256 -verify ben.pub -signature list-1.sig list-1.txt</code></li></ol>`,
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
anna:{files:{}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  root /var/www/shop;\n}\n'},serve:{nginx:true}}},
      open: 'anna',
      h: 230,
      cap: false,
      play: `@web
openssl genpkey -algorithm EC -out ben.key
openssl pkey -in ben.key -pubout -out /var/www/shop/ben.pub
echo "chair 89 EUR, table 240 EUR, lamp 45 EUR" > /var/www/shop/list-1.txt
echo "chair 95 EUR, table 260 EUR, lamp 49 EUR" > /var/www/shop/list-2.txt
openssl dgst -sha256 -sign ben.key -out /var/www/shop/list-1.sig /var/www/shop/list-1.txt
openssl dgst -sha256 -sign ben.key -out /var/www/shop/list-2.sig /var/www/shop/list-2.txt
sed -i 's/95/9/' /var/www/shop/list-2.txt
@anna
curl -s -o ben.pub http://shop.birch.example/ben.pub`,
      goals: [
      { t: 'You looked at a fingerprint', f: function (n, h) { return (h.saw('anna', /SHA2-256\(\S+\)= [0-9a-f]{64}/)); } },
      { t: 'One signature is right', f: function (n, h) { return (h.saw('anna', /Verified OK/)); } },
      { t: 'The other one isn\'t', f: function (n, h) { return (h.saw('anna', /Verification failure/)); } }
    ],
      ask: [
      { q: 'Which list may Anna believe?', options: [['Both, because they lie on our own server', 'That is exactly what somebody has made use of. A signature protects even if the place isn\'t safe.'], ['Only list 1', 'The signature fits the text and Ben\'s key. So the text is just as Ben signed it.'], ['Only list 2, because it is newer', 'A chair for 9 euros? The signature doesn\'t fit any more.']], answer: 1 }
    ],
      hint: 'With <code>curl -O URL</code>, the file gets the same name as on the server.',
      solution: `@anna
curl -s -O http://shop.birch.example/list-1.txt
curl -s -O http://shop.birch.example/list-1.sig
curl -s -O http://shop.birch.example/list-2.txt
curl -s -O http://shop.birch.example/list-2.sig
openssl dgst -sha256 list-1.txt
openssl dgst -sha256 -verify ben.pub -signature list-1.sig list-1.txt
openssl dgst -sha256 -verify ben.pub -signature list-2.sig list-2.txt`
    },
    {
      id: 'tls-tools-2',
      title: 'Which tool helps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Hash', 'Symmetric encryption', 'Key exchange', 'Signature'],
      items: [
      { text: 'Compare a large download with the number on the website', bucket: 'Hash', why: '' },
      { text: 'Encrypt a film quickly', bucket: 'Symmetric encryption', why: '' },
      { text: 'Get the same key on both sides, although somebody is listening', bucket: 'Key exchange', why: '' },
      { text: 'Prove that a text comes from Ben', bucket: 'Signature', why: '' },
      { text: 'One key for locking and unlocking', bucket: 'Symmetric encryption', why: '' },
      { text: 'Turn 3 GB into 32 bytes', bucket: 'Hash', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Why does TLS use symmetric encryption for the data?', options: ['Because it needs no key', 'Because it is far faster than the methods with two keys', 'Because it is newer', 'Because it can also sign'], answer: 1, explain: 'The slow methods are only used at the beginning, to agree on a key and to check who is there.' },
    { q: 'You check a signature. Which key do you need?', options: ['The private key of the signer', 'Your own private key', 'The public key of the signer', 'The password of the server'], answer: 2, explain: 'Only the owner can sign with the private key. Everybody can check it with the public one.' },
    { q: 'What does forward secrecy mean?', options: ['The key is sent in advance', 'The connection stays open for a long time', 'The next website is already encrypted', 'Old recordings stay unreadable, even if the private key is stolen later'], answer: 3, explain: 'The keys for the data are made fresh for every connection, and are then forgotten.' },
    { q: 'Two people have agreed on a secret with Diffie-Hellman. Somebody has recorded everything. What can they do?', options: ['Nothing with the recording: they lack both secret numbers', 'They can work out the key at once', 'They can read half of the messages', 'They only need to wait for the next message'], answer: 0, explain: 'But they could have stood in the middle from the start and talked to both. Against that, you need signatures and certificates.' }
  ],
  project:
  {
    id: 'tls-tools-p',
    title: 'A sealed offer',
    instructions: `<p>Anna wants to send an offer to Ben. Nobody else should be able to read it, and Ben should see that it comes from her. Everything happens on Anna's laptop, with the file <code>offer.txt</code>.</p>
<ol><li>Make a private key, <code>anna.key</code>: <code>openssl genpkey -algorithm EC -out anna.key</code></li><li>Take the public key out of it, into <code>anna.pub</code>: <code>openssl pkey -in anna.key -pubout -out anna.pub</code></li><li>Sign the offer. The signature goes into <code>offer.sig</code>.</li><li>Encrypt the offer with a password into <code>offer.enc</code>: <code>openssl enc -aes-256-cbc -pbkdf2 -k PASSWORD -in offer.txt -out offer.enc</code>. Decrypt it once as a test, with <code>-d</code> and without <code>-out</code>.</li></ol>`,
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
anna:{files:{'offer.txt':'20 chairs for 1500 EUR, delivery in March\n'}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  root /var/www/shop;\n}\n'},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: false,
    goals: [
    { t: 'There is a key pair, and the public key belongs to the private one', f: function (n, h) { return (!!h.dev('anna').files['anna.pub'] && h.ran('anna', /genpkey/) && h.show('anna', 'openssl pkey -in anna.key -pubout').trim() === String(h.dev('anna').files['anna.pub']).trim()); } },
    { t: 'The signature fits the offer', f: function (n, h) { return (/Verified OK/.test(h.show('anna', 'openssl dgst -sha256 -verify anna.pub -signature offer.sig offer.txt'))); } },
    { t: 'The offer is encrypted, and you could open it again', f: function (n, h) { return (/BEGIN ENC/.test(h.dev('anna').files['offer.enc'] || '') && h.ran('anna', /openssl enc .*-d\b/) && h.saw('anna', /20 chairs for 1500 EUR/)); } }
  ],
    hint: 'For signing: <code>openssl dgst -sha256 -sign anna.key -out offer.sig offer.txt</code><br>For opening: <code>openssl enc -d -aes-256-cbc -pbkdf2 -k PASSWORD -in offer.enc</code>',
    solution: `@anna
openssl genpkey -algorithm EC -out anna.key
openssl pkey -in anna.key -pubout -out anna.pub
openssl dgst -sha256 -sign anna.key -out offer.sig offer.txt
openssl enc -aes-256-cbc -pbkdf2 -k oakwood7 -in offer.txt -out offer.enc
openssl enc -d -aes-256-cbc -pbkdf2 -k oakwood7 -in offer.enc`
  }
});
