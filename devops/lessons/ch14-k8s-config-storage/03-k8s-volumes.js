window.LESSONS.push({
  id: 'k8s-volumes',
  title: 'Volumes, claims and storage classes',
  summary: 'How a pod asks for a disk without knowing where it comes from, and what happens to it in the end.',
  sections: [
    {
      heading: 'A cloakroom for data',
      html: `
<p>What a container writes into its own file system is gone when the container is new. For some things that is fine. For the others, there are volumes:</p>
<ul><li><b><code>emptyDir</code></b>: a folder that lives as long as the pod. For caches, and for exchange between two containers.</li><li><b>PersistentVolumeClaim</b> (<b>PVC</b>): a wish, "I need 10 GB, fast, for one node". It outlives the pod.</li><li><b>PersistentVolume</b> (<b>PV</b>): the real disk that fulfils the wish.</li><li><b>StorageClass</b>: the catalogue. "<code>standard</code> is a normal disk, <code>fast</code> an SSD." It says which program (<b>CSI driver</b>) creates the disk.</li></ul>
<p>It works like a cloakroom: you hand in the ticket (PVC), and get your coat (PV). Which hook it was hanging on does not interest you.</p>
`,
      examples: [
        { caption: 'A wish, and a pod that uses it', noRun: true, lang: 'yaml', code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads
spec:
  storageClassName: standard
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 10Gi
---
# in the pod
volumes:
  - name: uploads
    persistentVolumeClaim:
      claimName: uploads` }
      ]
    },
    {
      heading: 'Who may use it at the same time?',
      html: `
<div class="tbl"><table><tr><th>Access mode</th><th>Meaning</th><th>Typical</th></tr><tr><td><b>ReadWriteOnce</b> (RWO)</td><td>One <b>node</b> may write</td><td>Normal cloud disks</td></tr><tr><td><b>ReadWriteOncePod</b> (RWOP)</td><td>Exactly one <b>pod</b> may write</td><td>Databases, the safest choice</td></tr><tr><td><b>ReadOnlyMany</b> (ROX)</td><td>Many may read</td><td>Shared data</td></tr><tr><td><b>ReadWriteMany</b> (RWX)</td><td>Many may write</td><td>Network file systems such as NFS, EFS, CephFS</td></tr></table></div>
<p>Three copies of a website with one RWO disk do not work if they stand on different nodes. For uploads from guests, an object store (S3) is almost always the better solution than a shared disk.</p>
`
    },
    {
      heading: 'And in the end?',
      html: `
<p>The <b>reclaim policy</b> of the StorageClass decides what happens to the disk when the claim is deleted:</p>
<ul><li><b><code>Delete</code></b> (default): the disk is deleted too. Convenient, and dangerous for data that matters.</li><li><b><code>Retain</code></b>: the disk stays, and somebody has to clean up by hand.</li></ul>
<p>A disk can be <b>enlarged</b> if the class allows it (<code>allowVolumeExpansion: true</code>): simply increase the number in the claim. It can <b>never</b> be made smaller.</p>
`,
      tip: '<code>volumeBindingMode: WaitForFirstConsumer</code> makes the disk wait until it is clear where the pod will run. Otherwise it may be created in data centre A while the pod only fits in B.'
    }
  ],
  exercises: [
    {
      id: 'k8s-volumes-1',
      title: 'Hand in the coat',
      instructions: `<p>The photos of the guests are gone after every restart of <code>photos</code>. Change that:</p>
<ol><li>Write a claim <code>photos</code> with <code>1Gi</code> and <code>ReadWriteOnce</code> into <code>photos.yaml</code>, and mount it at <code>/photos</code>.</li><li>Apply it, and store a photo: <code>kubectl exec deploy/photos -- sh -c 'echo sunset &gt; /photos/1.jpg'</code>.</li><li>Delete the pod, and check that the photo is still there.</li><li>The space is running out: enlarge the claim to <code>5Gi</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'photos.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: photos
spec:
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: photos
  template:
    metadata:
      labels:
        app: photos
    spec:
      containers:
        - name: photos
          image: busybox:1.37
          command: ["sleep", "infinity"]
`
    },
      open: ["photos.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['photos.yaml'], settle: 8}; },
      goals: [
      { t: 'The claim is fulfilled and in use', f: function (w, h) { return (h.obj('PersistentVolumeClaim', 'photos').status.phase === 'Bound' && h.box('photos').volumeMounts.some(function (m) { return m.mountPath === '/photos'; })); } },
      { t: 'The photo survived a new pod', f: function (w, h) { return (h.ran(/kubectl (delete pod|rollout restart)/) && h.sh('kubectl exec deploy/photos -- ls /photos').out.indexOf('.jpg') > 0); } },
      { t: 'The disk has grown to 5Gi', f: function (w, h) { return (h.obj('PersistentVolumeClaim', 'photos').status.capacity === '5Gi'); } }
    ],
      hint: 'To enlarge, change <code>storage</code> in the file and apply. It takes a few seconds until CAPACITY shows it.',
      solution: { files: {
      'photos.yaml': `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: photos
spec:
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: photos
spec:
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: photos
  template:
    metadata:
      labels:
        app: photos
    spec:
      containers:
        - name: photos
          image: busybox:1.37
          command: ["sleep", "infinity"]
          volumeMounts:
            - name: photos
              mountPath: /photos
      volumes:
        - name: photos
          persistentVolumeClaim:
            claimName: photos
`
    }, run: `kubectl apply -f photos.yaml
sleep 40
kubectl exec deploy/photos -- sh -c 'echo sunset > /photos/1.jpg'
kubectl delete pod -l app=photos
sleep 40
kubectl exec deploy/photos -- ls /photos
sed -i 's/storage: 1Gi/storage: 5Gi/' photos.yaml
kubectl apply -f photos.yaml
sleep 10
kubectl get pvc` }
    }
  ],
  quiz: [
    { q: 'Who creates the actual disk in the cloud?', options: ['You, by hand, for each pod', 'The CSI driver of the StorageClass, as soon as a claim needs one', 'The scheduler', 'The container'], answer: 1, explain: 'You only write the wish.' },
    { q: 'Four copies of a program on four nodes should write into the same folder. Which access mode do they need?', options: ['ReadWriteOnce', 'ReadWriteOncePod', 'ReadWriteMany, or better: an object store', 'ReadOnlyMany'], answer: 2, explain: 'Normal cloud disks cannot do that. A network file system can, but it is slower.' },
    { q: 'A claim with the default policy is deleted. What happens to the data?', options: ['The disk and the data are deleted', 'They stay for 30 days', 'They move to etcd', 'Kubernetes makes a backup'], answer: 0, explain: 'For precious data, choose a class with <code>Retain</code>, and make backups in any case.' }
  ],
  project:
  {
    id: 'k8s-volumes-p',
    title: 'Precious things',
    instructions: `<p>The café's order book must not disappear, even if somebody deletes the claim.</p>
<ol><li>Write a StorageClass <code>precious</code> into <code>storage.yaml</code>: provisioner <code>csi.harbour.example</code>, <code>reclaimPolicy: Retain</code>, <code>allowVolumeExpansion: true</code>, <code>volumeBindingMode: WaitForFirstConsumer</code>.</li><li>Add a claim <code>orderbook</code> with this class, <code>ReadWriteOncePod</code>, 2Gi, and a pod <code>writer</code> (image <code>busybox:1.37</code>, command <code>sleep infinity</code>) that mounts it at <code>/book</code>.</li><li>Test the emergency: delete the pod and then the claim. <code>kubectl get pv</code> must still show the disk, with the status <code>Released</code>.</li></ol>`,
    kind: 'ops',
    files: {
    'storage.yaml': `
`
  },
    open: ["storage.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'The class keeps disks', f: function (w, h) { return (h.obj('StorageClass', 'precious').reclaimPolicy === 'Retain' && h.obj('StorageClass', 'precious').allowVolumeExpansion === true && h.obj('StorageClass', 'precious').volumeBindingMode === 'WaitForFirstConsumer'); } },
    { t: 'The claim was deleted', f: function (w, h) { return (h.ran(/delete (pvc|persistentvolumeclaim)/) && !h.obj('PersistentVolumeClaim', 'orderbook') && !!h.obj('StorageClass', 'precious')); } },
    { t: 'The disk is still there', f: function (w, h) { return (w.k8s.all('PersistentVolume').some(function (p) { return p.status.phase === 'Released' && p.spec.storageClassName === 'precious'; })); } }
  ],
    hint: 'A StorageClass has no <code>spec</code>. The fields stand directly at the top, beside <code>metadata</code>.',
    solution: { files: {
    'storage.yaml': `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: precious
provisioner: csi.harbour.example
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: orderbook
spec:
  storageClassName: precious
  accessModes: [ReadWriteOncePod]
  resources:
    requests:
      storage: 2Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: writer
spec:
  containers:
    - name: writer
      image: busybox:1.37
      command: ["sleep", "infinity"]
      volumeMounts:
        - name: book
          mountPath: /book
  volumes:
    - name: book
      persistentVolumeClaim:
        claimName: orderbook
`
  }, run: `kubectl apply -f storage.yaml
sleep 10
kubectl get pvc,pv
kubectl delete pod writer
sleep 35
kubectl delete pvc orderbook
sleep 2
kubectl get pv` }
  }
});
