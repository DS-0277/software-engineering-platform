/* Python version of lessons/ch05-vectors/03-vector-indexes.js: the code, and the words that differ. */
window.PY_LESSON('vector-indexes', {
  text: [
    ["efConstruction", "ef_construction"],
    ["efSearch", "ef_search"]
  ],
  tasks: {
    'vi-greedy': {
      instructions: `<p>Write <code>greedy_search(graph, vectors, entry, query)</code>. <code>graph</code> maps each node id to a list of neighbour ids; <code>vectors</code> maps each id to its vector. Start at <code>entry</code>. At each step look at all neighbours of the current node and move to the one with the <b>highest cosine similarity</b> to <code>query</code>, but only if it is higher than the current node's. Stop when no neighbour is better.</p>
          <p>Return <code>{"node": ..., "path": ...}</code>: the node you stopped at, and every node visited in order (starting with <code>entry</code>).</p>`,
      hint: "Loop: find the best neighbour with max(..., key=...); if it is not better than the current node, stop.",
      starter: py`
def greedy_search(graph, vectors, entry, query):
    pass
`,
      solution: py`
def greedy_search(graph, vectors, entry, query):
    def score(node):
        return AI.cosine(vectors[node], query)
    node, path = entry, [entry]
    while graph[node]:
        best = max(graph[node], key=score)
        if score(best) <= score(node):
            break
        node = best
        path.append(node)
    return {"node": node, "path": path}
`,
      demo: py`
vectors = {"a": [1, 0], "b": [0.8, 0.6], "c": [0.3, 0.95], "d": [0, 1], "e": [-1, 0]}
graph = {"a": ["b", "e"], "b": ["a", "c"], "c": ["b", "d"], "d": ["c"], "e": ["a"]}
print(greedy_search(graph, vectors, "a", [0.1, 1]))
`,
      tests: py`
V = {"a": [1, 0], "b": [0.8, 0.6], "c": [0.3, 0.95], "d": [0, 1], "e": [-1, 0]}
G = {"a": ["b", "e"], "b": ["a", "c"], "c": ["b", "d"], "d": ["c"], "e": ["a"]}
@test("walks to the closest node")
def _(): assert_equal(greedy_search(G, V, "a", [0.1, 1]), {"node": "d", "path": ["a", "b", "c", "d"]})
@test("stops at once when the entry is best")
def _(): assert_equal(greedy_search(G, V, "a", [1, 0.05]), {"node": "a", "path": ["a"]})
@test("can get stuck in a local best")
def _(): assert_equal(greedy_search({"a": ["e"], "e": ["a"], "d": []}, V, "a", [0, 1])["node"], "a")
@test("picks the best neighbour, not the first better one")
def _(): assert_equal(greedy_search({"a": ["b", "c"], "b": [], "c": []}, V, "a", [0.3, 0.95])["path"], ["a", "c"])
`
    },
    'vi-project': {
      instructions: `<p>Build an IVF index with fixed centroids.</p>
        <ul>
          <li><code>build_ivf(items, centroids)</code>: <code>items</code> is <code>[{"id": ..., "vector": ...}]</code>, <code>centroids</code> is a list of vectors. File each item under the centroid with the highest cosine similarity (ties: the lower index). Return <code>{"centroids": ..., "lists": ...}</code>, where <code>lists[i]</code> is the list of items filed under centroid <code>i</code>.</li>
          <li><code>search_ivf(index, query, nprobe=1, k=3)</code>: rank the centroids by cosine to the query, take the best <code>nprobe</code>, flat-search only their items, and return the top <code>k</code> as <code>{"id": ..., "score": ...}</code> (score rounded to 3 decimals, highest first, ties by id). Also return how many items were checked: <code>{"results": ..., "checked": ...}</code>.</li>
        </ul>`,
      hint: "Building: for each item, find the closest centroid. Searching: sort the centroid numbers, take nprobe, collect their items, flat-search them.",
      starter: py`
def build_ivf(items, centroids):
    pass

def search_ivf(index, query, nprobe=1, k=3):
    pass
`,
      solution: py`
def build_ivf(items, centroids):
    lists = [[] for _ in centroids]
    for it in items:
        best = max(range(len(centroids)), key=lambda i: AI.cosine(centroids[i], it["vector"]))
        lists[best].append(it)
    return {"centroids": centroids, "lists": lists}

def search_ivf(index, query, nprobe=1, k=3):
    order = sorted(range(len(index["centroids"])), key=lambda i: AI.cosine(index["centroids"][i], query), reverse=True)
    pool = [it for i in order[:nprobe] for it in index["lists"][i]]
    scored = [{"id": it["id"], "score": round(AI.cosine(query, it["vector"]), 3)} for it in pool]
    return {"results": sorted(scored, key=lambda r: (-r["score"], r["id"]))[:k], "checked": len(pool)}
`,
      demo: py`
items = [{"id": d["id"], "vector": AI.embed_text(d["title"] + " " + d["text"])} for d in AI.docs]
topics = ["returns refund", "delivery parcel", "payment card", "account password", "sofa table care", "broken warranty"]
index = build_ivf(items, [AI.embed_text(t) for t in topics])
print(search_ivf(index, AI.embed_text("my parcel is late"), nprobe=1, k=3))
`,
      tests: py`
ITEMS = [{"id": d["id"], "vector": AI.embed_text(d["title"] + " " + d["text"])} for d in AI.docs]
IX = build_ivf(ITEMS, [AI.embed_text(t) for t in ["returns refund", "delivery parcel", "payment card", "account password", "sofa table care", "broken warranty"]])
@test("every item is filed exactly once")
def _(): assert_equal(sorted(it["id"] for l in IX["lists"] for it in l), sorted(it["id"] for it in ITEMS))
@test("password articles share a cluster")
def _(): ids = [x["id"] for x in IX["lists"][3]]; assert_true("ACC-01" in ids and "ACC-02" in ids, f"got {ids}")
@test("nprobe 1 checks only one cluster")
def _(): r = search_ivf(IX, AI.embed_text("my parcel is late"), nprobe=1, k=3); assert_true(r["checked"] < len(ITEMS), "checked everything"); assert_equal(r["results"][0]["id"][:3], "SHP")
@test("nprobe = all clusters equals flat search")
def _():
    q = AI.embed_text("stain on my linen sofa"); r = search_ivf(IX, q, nprobe=6, k=3); assert_equal(r["checked"], len(ITEMS))
    flat = sorted(({"id": it["id"], "score": round(AI.cosine(q, it["vector"]), 3)} for it in ITEMS), key=lambda x: (-x["score"], x["id"]))[:3]
    assert_equal(r["results"], flat)
`
    }
  }
});
