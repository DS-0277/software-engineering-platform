/* Consoles inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('neighbours-meet', {
    net: `laptop anna 14,50 ip6=2001:db8::10/64
pc ben 86,20 ip6=2001:db8::20/64
pc cleo 86,80 ip6=2001:db8::30/64
plain sw 50,50 label=Switch
anna -- sw
ben -- sw
cleo -- sw`,
    open: 'anna',
    h: 260,
    cap: 'anna',
    say: 'ping -c 1 2001:db8::20'
  });
})();
