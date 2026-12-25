window.LESSONS.push({
  id: 'overlay',
  title: 'Layered file systems',
  summary: 'OverlayFS stacks read-only layers like sheets of glass, copies a file only when it is changed, and never really deletes.',
  sections: [
    {
      heading: 'Sheets of glass',
      html: `
<p>A container needs a whole tree of files: programs, libraries, your code. If every container got its own copy, ten containers would mean ten times the space, and starting would take a while.</p>
<p>Instead, an image consists of <b>layers</b>, and each layer contains only what was added or changed. <b>OverlayFS</b>, a part of the Linux kernel, lays them on top of each other like sheets of glass. You look from above and see one picture.</p>
`
    },
    {
      heading: 'Three rules',
      html: `
<ol><li><b>Reading</b> goes from top to bottom. The first layer that has the file wins.</li><li><b>Changing</b> a file of a lower layer first copies it to the top. That is called <b>copy-on-write</b>. The original stays as it was.</li><li><b>Deleting</b> a file of a lower layer is not possible, because lower layers are read-only. Instead, the top layer gets a marker, a <b>whiteout</b>, that says "pretend it is not there".</li></ol>
<p>The layers of the image are read-only and shared by all containers. Each container gets only one thin layer of its own that it may write to. <b>When the container is removed, that layer is gone</b>, with all files in it.</p>
`
    },
    {
      heading: 'Two expensive consequences',
      html: `
<p><b>Secrets.</b> Copy a key into an image and delete it in the next step: the key is invisible, but still inside. Everybody with the image can take the layers apart.</p>
<p><b>Size.</b> Install 300 MB of tools and delete them in the next step: the image stays 300 MB larger. Deleting helps only in the <b>same step</b> that created the files.</p>
`,
      examples: [
        { caption: 'The same work, a very different size', noRun: true, lang: 'dockerfile', code: `# 310 MB: the files stay in the first layer
RUN apt-get update && apt-get install -y build-essential
RUN rm -rf /var/lib/apt/lists/*

# better: one step, one layer, nothing left behind
RUN apt-get update && apt-get install -y --no-install-recommends curl \\
 && rm -rf /var/lib/apt/lists/*` }
      ],
      tip: '<code>docker history IMAGE</code> shows each layer with its size. The program <code>dive</code> goes further and shows which files each layer has added and hidden.'
    }
  ],
  exercises: [
    {
      id: 'overlay-1',
      title: 'Stack the glass yourself',
      instructions: `<p>In <code>/srv/layers</code> there is a read-only layer <code>base</code> with a menu. Mount an overlay and work with it:</p>
<ol><li>Create the folders <code>top</code>, <code>work</code> and <code>all</code> in <code>/srv/layers</code>.</li><li>Mount an overlay at <code>/srv/layers/all</code>, with <code>lowerdir=base</code>, <code>upperdir=top</code> and <code>workdir=work</code> (full paths).</li><li>In <code>all</code>, change the price in <code>menu.txt</code> to <code>3.40</code>, and delete <code>old-menu.txt</code>.</li><li>Compare the folders <code>base</code>, <code>top</code> and <code>all</code>.</li></ol>`,
      kind: 'linux',
      setup: `mkdir -p /srv/layers/base
echo "bun 3.20" > /srv/layers/base/menu.txt
echo "bun 2.90" > /srv/layers/base/old-menu.txt
echo "opens at 7" > /srv/layers/base/hours.txt
chown -R learner:learner /srv/layers`,
      goals: [
      { t: 'The overlay is mounted', sh: 'mount | grep -q \'on /srv/layers/all type overlay\'' },
      { t: 'The new price is in the upper layer, the old one still in base', sh: 'grep -q 3.40 /srv/layers/top/menu.txt && grep -q 3.20 /srv/layers/base/menu.txt' },
      { t: 'The deleted file is hidden by a marker, but not gone', sh: '[ -c /srv/layers/top/old-menu.txt ] && [ -f /srv/layers/base/old-menu.txt ] && [ ! -e /srv/layers/all/old-menu.txt ]' }
    ],
      hint: '<code>sudo mount -t overlay overlay -o lowerdir=/srv/layers/base,upperdir=/srv/layers/top,workdir=/srv/layers/work /srv/layers/all</code>. Then <code>ls -la /srv/layers/top</code> shows the marker: a <code>c</code> at the start of the line.',
      solution: { run: `cd /srv/layers
mkdir top work all
sudo mount -t overlay overlay -o lowerdir=/srv/layers/base,upperdir=/srv/layers/top,workdir=/srv/layers/work /srv/layers/all
sed -i 's/3.20/3.40/' all/menu.txt
rm -f all/old-menu.txt
ls -la base top all` }
    }
  ],
  quiz: [
    { q: 'A Dockerfile copies <code>id_rsa</code> and removes it in the next step. Is the key safe?', options: ['Yes, it is deleted', 'Yes, if the image is private', 'No, it is still in the earlier layer', 'Only if the image is large'], answer: 2, explain: 'A later layer can only hide a file. Secrets never belong in a layer.' },
    { q: 'What is copy-on-write?', options: ['Every container gets a full copy of the image', 'A file is copied to the writable layer only at the moment it is changed', 'Files are copied back to the image', 'Writing is forbidden'], answer: 1, explain: 'That is why ten containers of one image need hardly more space than one.' },
    { q: 'Where do the files go that a program writes in its container?', options: ['Into the image', 'Into the uppermost layer of the image', 'Into the container\'s own thin layer, which disappears with the container', 'Into the home folder of the user'], answer: 2, explain: 'What must survive belongs in a volume, see lesson 10.2.' }
  ],
  project:
  {
    id: 'overlay-p',
    title: 'What the image still knows',
    instructions: `<p>In <code>/srv/image</code> there are the three layers of a published image: <code>layer1</code> is the lowest, <code>layer3</code> the uppermost. The developer says: "I deleted the password file before publishing."</p>
<ol><li>Mount the three layers <b>together</b> at <code>/srv/view</code>, read-only, in the right order. Check that <code>secret.env</code> is not visible there.</li><li>Find the file anyway and copy it to <code>~/found.env</code>.</li><li>Write the sum of the bytes of all files that are hidden in the view into <code>~/wasted.txt</code>. A hidden file is one that a layer above has deleted.</li></ol>`,
    kind: 'linux',
    setup: `mkdir -p /srv/image/layer1/app /srv/image/layer2/app /srv/image/layer3/app /srv/view
echo 'DB_PASSWORD=harbour-in-winter' > /srv/image/layer1/app/secret.env
head -c 300000 /dev/zero | tr '\\0' x > /srv/image/layer1/app/toolbox.tar
echo 'console.log("cafe")' > /srv/image/layer2/app/server.js
mknod /srv/image/layer3/app/secret.env c 0 0
mknod /srv/image/layer3/app/toolbox.tar c 0 0`,
    goals: [
    { t: 'The view shows the finished image', sh: 'mount | grep -q \'on /srv/view type overlay\' && [ -f /srv/view/app/server.js ] && [ ! -e /srv/view/app/secret.env ]' },
    { t: 'You have found the password file', sh: 'grep -q \'^DB_PASSWORD=harbour-in-winter\' /home/learner/found.env' },
    { t: 'You know how many bytes are wasted', sh: '[ "$(tr -dc 0-9 < /home/learner/wasted.txt)" = 300030 ]' }
  ],
    hint: 'Several lower layers are separated by colons, the uppermost first: <code>lowerdir=/srv/image/layer3:/srv/image/layer2:/srv/image/layer1</code>. Without <code>upperdir</code>, the overlay is read-only. <code>stat -c %s FILE</code> prints a size.',
    solution: { run: `sudo mount -t overlay overlay -o lowerdir=/srv/image/layer3:/srv/image/layer2:/srv/image/layer1 /srv/view
ls -la /srv/view/app
find /srv/image -name 'secret.env' -type f
cp /srv/image/layer1/app/secret.env ~/found.env
echo $(( $(stat -c %s /srv/image/layer1/app/secret.env) + $(stat -c %s /srv/image/layer1/app/toolbox.tar) )) > ~/wasted.txt
cat ~/wasted.txt` }
  }
});
