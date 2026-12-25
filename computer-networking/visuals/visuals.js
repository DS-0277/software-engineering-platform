/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('two-computers', 'The smallest network', 'first-track-3d', 'The first track', 'Cables are railway tracks in this course. Follow the first message, then try it without common rules.');
  v('packets', 'A big message becomes many small ones', 'junction-3d', 'Wagons at the junction', 'Two people share one line to the internet. Compare it with an old phone line, then add too much traffic.');
  v('layers', 'Wrapping', 'wrap-lab', 'Wrap it and unwrap it', 'Choose a message, wrap it for the journey, and count the bytes that each layer adds.');
  v('speed', '"The internet is slow"', 'spoil-the-call', 'Spoil a video call', 'Four sliders, four kinds of trouble. Try to reach the three goals.');
  v('birch-lab', 'How the lab works', 'journey-3d', 'The journey of one packet', 'The same things as on the map, as a railway. See a packet arrive, get lost, and find its way again.');
  // Chapter 2
  v('binary-hex', 'Eight bits, eight values', 'bits-lab', 'Flip the bits', 'Click a bit to turn it on or off. The same byte appears in binary, decimal and hex.');
  v('packet-bytes', 'One frame, five parts', 'byte-explorer', 'Every byte has a job', 'Click a field on the left, and its bytes light up on the right. Point at a byte to find its field.');
  v('capturing', 'Two kinds of filters', 'filter-lab', 'Write the filter', 'The office was busy for a few seconds. Try the filters one after the other in the field above the packet list.');
  v('capture-detective', 'How to read a capture you know nothing about', 'capture-clues', 'The clues', 'Eight things that you will see in captures, and what each of them tells you.');
  // Chapter 3
  v('copper', 'What is inside', 'copper-3d', 'Inside the cable', 'Follow a bit down a twisted pair, then switch on a motor next to it.');
  v('fibre', 'Light that can\'t get out', 'fibre-3d', 'Light in the glass', 'Send light through a thick core, a thin core, and a bend that is too tight.');
  v('fibre', 'Counting light', 'light-budget', 'Will the light arrive?', 'Build a fibre line and read the level at the other end.');
  v('signals', 'Bits need a clock and a level', 'noise-lab', 'Send bits through noise', 'Choose the number of levels and turn up the noise. How many bits arrive wrong?');
  v('racks-power', 'Power over Ethernet', 'rack-lab', 'Wire the rack', 'Connect every room socket to a fitting switch port. Watch the power.');
  v('bad-cable', 'Clues of a bad line', 'error-triage', 'Which clue, which cause?', 'Six ports, six complaints. Look at the numbers and decide.');
})();
