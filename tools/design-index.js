/*
 * Rewrites the lesson and visuals <script> lists in the design courses' index.html
 * (software-architecture/, system-design/) from the files in their lessons/ and visuals/ folders.
 *   Run: node tools/design-index.js
 */
const fs = require('fs');
const path = require('path');

function walk(dir, d) {
  let out = [];
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(walk(dir, full));
    else if (e.name.endsWith('.js')) out.push(path.relative(dir, full).split(path.sep).join('/'));
  }
  return out;
}
for (const name of ['software-architecture', 'system-design', 'ai-engineering', 'computer-fundamentals', 'cloud-computing', 'data-engineering', 'frameworks-libraries-tools']) {
  const dir = path.join(__dirname, '..', name);
  if (!fs.existsSync(path.join(dir, 'index.html'))) continue;
  const lessons = walk(dir, path.join(dir, 'lessons')).filter((f) => !/chapters\.js$|final-quiz\.js$/.test(f));
  const tail = ['lessons/chapters.js', 'lessons/final-quiz.js'].filter((f) => fs.existsSync(path.join(dir, f)));
  // a course in two languages (languages.js): python/ has the Python version of each lesson
  const twins = walk(dir, path.join(dir, 'python'));
  const visuals = walk(dir, path.join(dir, 'visuals'));
  const order = visuals.filter((f) => f !== 'visuals/visuals.js').concat(visuals.includes('visuals/visuals.js') ? ['visuals/visuals.js'] : []);
  const tags = (list) => list.map((f) => '  <script src="' + f + '"></script>').join('\n');
  let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  html = html.replace(/<!-- lessons:start -->[\s\S]*?<!-- lessons:end -->/, '<!-- lessons:start -->\n' + tags(lessons.concat(tail, twins)) + '\n  <!-- lessons:end -->');
  html = html.replace(/<!-- visuals:start -->[\s\S]*?<!-- visuals:end -->/, '<!-- visuals:start -->\n' + tags(order) + '\n  <!-- visuals:end -->');
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(name + '/index.html: ' + (lessons.length + tail.length + twins.length) + ' lesson files, ' + order.length + ' visuals files');
}
