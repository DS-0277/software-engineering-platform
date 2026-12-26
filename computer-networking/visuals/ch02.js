/* Chapter 2: reading packets. */
(function () {
  'use strict';
  KTLAB.custom('bits-lab', function (box) {
    var v = 0, task = 0, TASKS = [['Make 192', 192], ['Make 10, the start of many private addresses', 10], ['Make 0xff', 255], ['Make 172', 172], ['Make 0x0a', 10, 1], ['Make the mask byte with five ones on the left', 248]];
    var row = el('div', { class: 'cn-bits', role: 'group', 'aria-label': 'Eight bits' }), out = el('div', { class: 'cn-vals', 'aria-live': 'polite' }), goal = el('p', { class: 'hb-note' });
    for (var i = 7; i >= 0; i--) (function (b) { row.appendChild(el('button', { type: 'button', 'data-b': b, onclick: function () { v ^= 1 << b; draw(); } }, [el('small', { text: String(1 << b) }), el('b', { text: '0' })])); })(i);
    box.appendChild(goal); box.appendChild(row); box.appendChild(out); box.appendChild(el('div', { class: 'kl-row' }, [el('button', { type: 'button', class: 'btn small', text: 'All off', onclick: function () { v = 0; draw(); } }), el('button', { type: 'button', class: 'btn small', text: '+ 1', onclick: function () { v = (v + 1) & 255; draw(); } })]));
    function draw() {
      var parts = []; [].forEach.call(row.children, function (c) { var b = +c.getAttribute('data-b'), on = v >> b & 1; c.classList.toggle('on', !!on); c.setAttribute('aria-pressed', String(!!on)); c.lastChild.textContent = on; if (on) parts.push(1 << b); });
      var s = ('0000000' + v.toString(2)).slice(-8), mask = /^1*0*$/.test(s);
      out.innerHTML = '<div><small>Binary</small><b>' + s.slice(0, 4) + ' ' + s.slice(4) + '</b></div><div><small>Decimal</small><b>' + v + '</b><span>' + (parts.length ? parts.join(' + ') : 'no bit is on') + '</span></div><div><small>Hex</small><b>0x' + ('0' + v.toString(16)).slice(-2) + '</b><span>' + s.slice(0, 4) + ' is ' + (v >> 4).toString(16) + ', ' + s.slice(4) + ' is ' + (v & 15).toString(16) + '</span></div><div><small>In a mask?</small><b>' + (mask ? 'yes' : 'no') + '</b><span>' + (mask ? 'ones on the left, zeros on the right' : 'ones and zeros are mixed') + '</span></div>';
      if (task < TASKS.length && v === TASKS[task][1] && !(TASKS[task][2] && 0)) { task++; }
      goal.innerHTML = task < TASKS.length ? '<b>Task ' + (task + 1) + ' of ' + TASKS.length + ':</b> ' + TASKS[task][0] + '.' : '<b>All tasks done.</b> You can read masks now.';
    }
    draw();
  });
  KTINFO.sheet('capture-clues', { title: 'Clues in a capture', sub: 'Eight things that catch the eye of an experienced reader.', c: 'teal', blocks: [
    { title: 'Nobody answers', cards: [
      { op: 'ARP', title: 'Question, question, question', text: 'Nobody in this network has the address, or the device is off.', c: 'persimmon' },
      { op: 'SYN', title: 'The same SYN after 1, 2 and 4 seconds', text: 'A firewall swallows it, or there is no way back.', c: 'persimmon' },
      { op: 'DNS', title: 'A pause of 5 seconds, then another server', text: 'The first name server in the list is dead.', c: 'persimmon' }
    ] },
    { title: 'Somebody says no', cards: [
      { op: 'RST', title: 'Right after a SYN', text: 'The computer is there. No program listens on this port.', c: 'rose' },
      { op: 'ICMP', title: 'Destination unreachable', text: 'A router or firewall gives up and names the reason.', c: 'rose' },
      { op: 'NXDOMAIN', title: 'In a DNS answer', text: 'This name does not exist. Look for a typing error.', c: 'rose' }
    ] },
    { title: 'It works, but', cards: [
      { op: 'Retransmission', title: 'The same bytes twice', text: 'Something got lost on the way. A few are normal, many are not.', c: 'mustard' },
      { op: 'Zero window', title: 'The receiver says stop', text: 'The program there reads too slowly. The network is innocent.', c: 'mustard' }
    ], n: 2 },
    { note: 'First ask who is silent. Then ask who said no. Only then look at speed.' }
  ] });
})();
