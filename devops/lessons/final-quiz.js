/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'Which change to a team\'s way of working makes a failed release easiest to repair?', ['Releasing at night', 'Releasing small batches of changes often', 'Adding a second approval meeting', 'Releasing once a quarter after long manual tests'], 1, 'A small release has few suspects and is easy to undo.');
  ask(1, 'Which of these is one of DORA\'s five delivery metrics?', ['Lines of code per week', 'Server CPU usage', 'Failed deployment recovery time', 'Number of open tickets'], 2, 'The five are change lead time, deployment frequency, failed deployment recovery time, change fail rate and deployment rework rate.');
  ask(1, 'A change needs 5 hours of work and reaches users after 100 hours. Where should the team look first?', ['At faster laptops', 'At the 95 hours in which the change waited', 'At the programming language', 'At the size of the team'], 1, 'Flow efficiency is 5 percent. The waiting is the opportunity.');
  ask(2, 'A program answers a polite stop by ignoring it. In which order do you act?', ['SIGKILL, then SIGTERM', 'SIGTERM, wait, then SIGKILL', 'Restart the server, then SIGTERM', 'Delete the program file'], 1, 'Ask first, force later. Docker and Kubernetes do exactly the same.');
  ask(2, 'A file has the mode <code>-rw-r-----</code> and belongs to <code>cafe:adm</code>. Who can read it?', ['Everybody', 'Only cafe', 'cafe and the members of the group adm', 'Only root'], 2, 'And root, who can always read everything.');
  ask(2, 'Which setting in <code>sshd_config</code> stops robots that guess passwords?', ['<code>Port 2222</code>', '<code>PasswordAuthentication no</code>', '<code>X11Forwarding no</code>', '<code>MaxAuthTries 100</code>'], 1, 'Without passwords there is nothing to guess. Another port only makes the log quieter.');
  ask(2, 'A service exists, runs, but is gone after a reboot. What was forgotten?', ['<code>systemctl status</code>', '<code>chmod +x</code>', '<code>systemctl enable</code>', '<code>journalctl -f</code>'], 2, 'Start is for now, enable is for every boot.');
  ask(3, 'A script contains <code>set -euo pipefail</code>. What happens at <code>false | true</code>?', ['Nothing, the last command succeeded', 'The script stops, because one part of the pipe failed', 'The script restarts', '<code>true</code> is skipped'], 1, '<code>pipefail</code> makes the pipe fail, and <code>-e</code> stops the script.');
  ask(3, 'What does "idempotent" mean?', ['The script runs faster the second time', 'Running it again leads to the same result', 'The script needs no input', 'Only one person may run it'], 1, 'It is what makes automation safe to repeat.');
  ask(3, 'Which YAML line is the safest for the version 1.20?', ['<code>version: 1.20</code>', '<code>version: "1.20"</code>', '<code>version:1.20</code>', '<code>version: v 1.20</code>'], 1, 'Without quotes it becomes the number 1.2.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
