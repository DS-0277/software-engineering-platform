/* Packs the big binaries of the DevOps course into .js files, so they load from file:// too.
   node tools/devops-pack.js name=path[,name=path...]  → devops/vendor/<name>-N.js, 8 MB parts */
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '../devops/vendor');
const PART = 6 * 1024 * 1024;
process.argv.slice(2).forEach(a => {
  const [name, file] = a.split('=');
  const b = fs.readFileSync(file);
  fs.readdirSync(out).filter(f => f.startsWith(name + '-') && /-\d+\.js$/.test(f)).forEach(f => fs.unlinkSync(path.join(out, f)));
  const n = Math.ceil(b.length / PART);
  for (let i = 0; i < n; i++) {
    fs.writeFileSync(path.join(out, name + '-' + (i + 1) + '.js'),
      '(window.OPSBIN=window.OPSBIN||{})["' + name + '-' + (i + 1) + '"]="' + b.subarray(i * PART, (i + 1) * PART).toString('base64') + '";\n');
  }
  console.log(name, b.length, 'bytes in', n, 'parts');
});
