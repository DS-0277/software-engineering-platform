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
  ask(4, 'A program listens on <code>127.0.0.1:3000</code>. A colleague on another machine cannot reach it. What do you change?', ['The port number', 'The address it listens on, or put a proxy in front of it', 'The colleague\'s DNS', 'The certificate'], 1, 'Localhost is reachable only from the same machine.');
  ask(4, 'Guests see 502 Bad Gateway. What does the proxy tell you?', ['The guest has no permission', 'The program behind it is too slow', 'The program behind it does not answer at all', 'The page does not exist'], 2, '502: nobody there. 504: too slow.');
  ask(4, 'You plan to move a website to a new address next week. What do you do today?', ['Change the address, to give DNS more time', 'Lower the TTL of the record', 'Delete the old record', 'Ask all visitors to clear their caches'], 1, 'By next week every resolver has the short TTL and follows quickly.');
  ask(5, 'Which branch strategy fits a website with one live version and good automatic tests?', ['A branch per developer, merged once a month', 'Short branches that are merged into main within a day or two', 'A release branch for every customer', 'No branches and no reviews at all'], 1, 'Short branches keep conflicts small and releases frequent.');
  ask(5, 'An API drops an address that customers still use. The current version is 4.7.2. What comes next?', ['4.7.3', '4.8.0', '5.0.0', '4.7.2-new'], 2, 'Something that worked stops working: that is a major version.');
  ask(5, 'Two approved, green pull requests break <code>main</code> when both are merged. What prevents this best?', ['Longer branches', 'A merge queue', 'Fewer tests', 'A second repository'], 1, 'It tests every change on top of the ones that go in before it.');
  ask(6, 'A workflow job needs a file that another job built. How does it get there?', ['Jobs share the same disk', 'The first job uploads it as an artifact, the second downloads it', 'Through a secret', 'It has to be built again by hand'], 1, 'Every job has its own fresh machine.');
  ask(6, 'What is the right key for a cache of npm packages?', ['<code>npm-${{ github.sha }}</code>', '<code>npm-latest</code>', '<code>npm-${{ runner.os }}-${{ hashFiles(\'package-lock.json\') }}</code>', '<code>npm-${{ github.actor }}</code>'], 2, 'It changes exactly when the dependencies change.');
  ask(6, 'How should a pipeline sign in to a cloud today?', ['With the password of the team lead', 'With an access key stored as a secret, valid for five years', 'With a short-lived key through OIDC and a narrow trust rule', 'With a key in the repository'], 2, 'Nothing is stored, so nothing can be stolen from the settings.');
  ask(6, 'A test fails about once in twenty runs, without any change. What is the best reaction?', ['Run it again until it is green, as a rule', 'Take it out of the blocking checks, note an owner, repair it soon', 'Ignore all red runs', 'Buy faster runners'], 1, 'Flaky tests destroy the trust that a pipeline lives from.');
  ask(7, 'Which sentence describes "build once, deploy many"?', ['Every environment builds its own version from the same code', 'The one tested artifact moves unchanged through all environments', 'Only one deployment per month', 'One artifact for all projects'], 1, 'What differs between environments is the configuration.');
  ask(7, 'What is the safest order for renaming a database column in a running system?', ['Rename it, then deploy the new code', 'Deploy the new code, then rename it', 'Add the new column, write both, copy, read the new one, drop the old one', 'Stop the database for a day'], 2, 'Expand and contract: at every moment both versions fit.');
  ask(7, 'A canary with 5 percent of the traffic shows four times as many errors as the old version. What should the pipeline do?', ['Go on to 50 percent to get more data', 'Send an email and wait', 'Send all traffic back to the old version by itself, then tell a person', 'Delete the old version'], 2, 'The brake first, the message second.');
  ask(7, 'Which is a kill switch?', ['The delete button of a database', 'A flag that turns off an unimportant part when the system is under pressure', 'An alarm that wakes somebody', 'A test that stops the pipeline'], 1, 'Orders go on, only the recommendations are missing.');
  ask(8, 'Which kernel feature decides how much memory a container may use?', ['Namespaces', 'Control groups', 'OverlayFS', 'The shim'], 1, 'Namespaces decide what is visible, control groups how much may be used.');
  ask(8, 'An image contains a layer that adds a 400 MB tool folder and a later layer that deletes it. How large is the image, roughly?', ['400 MB smaller than before', 'As if the folder had never existed', 'The 400 MB are still in it', 'Exactly half'], 2, 'The later layer only contains a marker that hides the folder.');
  ask(8, 'Several containers are running and somebody ends <code>runc</code> processes in the list. What is odd about this story?', ['runc must never be ended', 'Containers would stop at once', 'There are none: runc starts a container and leaves, the shim remains', 'runc runs only in Kubernetes'], 2, 'The chain is docker, dockerd, containerd, shim, and runc only for a moment.');
  ask(8, 'What is the most important security difference between a container and a virtual machine?', ['Containers have no passwords', 'Containers share the server\'s kernel, a virtual machine has its own', 'Virtual machines have no network', 'There is none'], 1, 'A hole in the shared kernel is a way from one container to all others.');
  ask(9, 'In which order should these steps stand so that small code changes build quickly?', ['Copy the code, copy the package list, install', 'Install, copy the package list, copy the code', 'Copy the package list, install, copy the code', 'The order does not matter'], 2, 'What changes rarely goes to the top.');
  ask(9, 'A program in a container never receives the signal TERM. Which line is suspicious?', ['<code>USER node</code>', '<code>CMD npm start</code>, without brackets', '<code>EXPOSE 3000</code>', '<code>WORKDIR /app</code>'], 1, 'A shell is process 1 there, and it does not pass on the signal.');
  ask(9, 'What is the best way to give a build a token for private packages?', ['<code>ENV</code> and unset it at the end', '<code>ARG</code>, because it is only there while building', 'A secret mount for the one step that needs it', '<code>COPY</code> and delete it afterwards'], 2, 'The other three leave it readable in a layer or in the history.');
  ask(9, 'Which reference to an image is guaranteed to always mean the same content?', ['<code>api:latest</code>', '<code>api:1.5.0</code>', '<code>api@sha256:9f2c…</code>', '<code>api:stable</code>'], 2, 'Every tag can be moved, unless the registry forbids it. A digest cannot.');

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
