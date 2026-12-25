// optools: real DevOps tools, compiled to WebAssembly for the DevOps course.
// Every tool takes JSON and returns JSON: OPTOOLS("name", json) -> json.
package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"path"
	"reflect"
	"sort"
	"strconv"
	"strings"
	"syscall/js"
	"time"

	"optools/helmengine"

	"github.com/moby/buildkit/frontend/dockerfile/instructions"
	"github.com/moby/buildkit/frontend/dockerfile/linter"
	"github.com/moby/buildkit/frontend/dockerfile/parser"
	"github.com/prometheus/prometheus/model/histogram"
	"github.com/prometheus/prometheus/model/labels"
	"github.com/prometheus/prometheus/promql"
	pparser "github.com/prometheus/prometheus/promql/parser"
	"github.com/prometheus/prometheus/storage"
	"github.com/prometheus/prometheus/tsdb/chunks"
	"github.com/prometheus/prometheus/util/annotations"
	"github.com/rhysd/actionlint"
	"helm.sh/helm/v4/pkg/chart/common"
	"helm.sh/helm/v4/pkg/chart/common/util"
	"helm.sh/helm/v4/pkg/chart/loader/archive"
	"helm.sh/helm/v4/pkg/chart/v2/loader"
	chartutil "helm.sh/helm/v4/pkg/chart/v2/util"
	admissionv1 "k8s.io/api/admissionregistration/v1"
	appsv1 "k8s.io/api/apps/v1"
	autoscalingv2 "k8s.io/api/autoscaling/v2"
	batchv1 "k8s.io/api/batch/v1"
	corev1 "k8s.io/api/core/v1"
	networkingv1 "k8s.io/api/networking/v1"
	policyv1 "k8s.io/api/policy/v1"
	rbacv1 "k8s.io/api/rbac/v1"
	schedulingv1 "k8s.io/api/scheduling/v1"
	storagev1 "k8s.io/api/storage/v1"
	"k8s.io/apimachinery/pkg/api/validation"
	"k8s.io/apimachinery/pkg/runtime"
	"k8s.io/apimachinery/pkg/runtime/schema"
	kjson "k8s.io/apimachinery/pkg/runtime/serializer/json"
	gatewayv1 "sigs.k8s.io/gateway-api/apis/v1"
	"sigs.k8s.io/kustomize/api/krusty"
	"sigs.k8s.io/kustomize/kyaml/filesys"
	"sigs.k8s.io/yaml"
)

type M = map[string]any

var tools = map[string]func([]byte) (any, error){
	"k8s.decode": k8sDecode, "k8s.explain": k8sExplain, "helm.render": helmRender, "kustomize.build": kustomizeBuild,
	"dockerfile.parse": dockerfileParse, "actions.lint": actionsLint, "promql.query": promQuery, "promql.format": promFormat, "tofu.plan": tofuPlan, "cel.eval": celEval,
}

func main() {
	js.Global().Set("OPTOOLS", js.FuncOf(func(_ js.Value, a []js.Value) (out any) {
		defer func() {
			if r := recover(); r != nil {
				b, _ := json.Marshal(M{"error": fmt.Sprint("internal: ", r)})
				out = string(b)
			}
		}()
		f := tools[a[0].String()]
		if f == nil {
			return `{"error":"no such tool"}`
		}
		v, err := f([]byte(a[1].String()))
		if err != nil {
			v = M{"error": err.Error()}
		}
		b, err := json.Marshal(v)
		if err != nil {
			return `{"error":` + strconv.Quote(err.Error()) + `}`
		}
		return string(b)
	}))
	select {}
}

/* ---------------------------------------------------------------- Kubernetes */

var scheme = func() *runtime.Scheme {
	s := runtime.NewScheme()
	for _, add := range []func(*runtime.Scheme) error{corev1.AddToScheme, appsv1.AddToScheme, batchv1.AddToScheme, networkingv1.AddToScheme, rbacv1.AddToScheme, policyv1.AddToScheme, autoscalingv2.AddToScheme, storagev1.AddToScheme, schedulingv1.AddToScheme, admissionv1.AddToScheme, gatewayv1.Install} {
		if err := add(s); err != nil {
			panic(err)
		}
	}
	return s
}()

func splitDocs(s string) []string {
	var out []string
	var cur []string
	for _, l := range strings.Split(s, "\n") {
		if strings.HasPrefix(l, "---") && strings.TrimSpace(strings.TrimPrefix(l, "---")) == "" {
			out = append(out, strings.Join(cur, "\n"))
			cur = nil
			continue
		}
		cur = append(cur, l)
	}
	return append(out, strings.Join(cur, "\n"))
}

func k8sDecode(in []byte) (any, error) {
	var a struct{ Yaml string }
	json.Unmarshal(in, &a)
	ser := kjson.NewSerializerWithOptions(kjson.DefaultMetaFactory, scheme, scheme, kjson.SerializerOptions{Yaml: true, Strict: true})
	docs := []M{}
	for _, d := range splitDocs(a.Yaml) {
		var raw M
		if err := yaml.Unmarshal([]byte(d), &raw); err != nil {
			docs = append(docs, M{"error": strings.TrimPrefix(err.Error(), "error converting YAML to JSON: "), "kind": "yaml"})
			continue
		}
		if len(raw) == 0 {
			continue
		}
		r := M{"raw": raw}
		av, _ := raw["apiVersion"].(string)
		kind, _ := raw["kind"].(string)
		gvk := schema.FromAPIVersionAndKind(av, kind)
		if av == "" || kind == "" || !scheme.Recognizes(gvk) {
			r["unknown"] = true
			docs = append(docs, r)
			continue
		}
		obj, _, err := ser.Decode([]byte(d), nil, nil)
		if err != nil {
			r["strict"] = err.Error()
		}
		if obj != nil {
			b, _ := json.Marshal(obj)
			var m M
			json.Unmarshal(b, &m)
			delete(m, "status")
			r["obj"] = m
		}
		if md, ok := raw["metadata"].(M); ok {
			if n, ok := md["name"].(string); ok && kind != "Role" && kind != "ClusterRole" && kind != "RoleBinding" && kind != "ClusterRoleBinding" {
				if e := validation.NameIsDNSSubdomain(n, false); len(e) > 0 {
					r["name"] = e[0]
				}
			}
		}
		docs = append(docs, r)
	}
	return M{"docs": docs}, nil
}

type swaggered interface{ SwaggerDoc() map[string]string }

func k8sExplain(in []byte) (any, error) {
	var a struct {
		Kind string
		Path []string
	}
	json.Unmarshal(in, &a)
	var t reflect.Type
	var g schema.GroupVersionKind
	for gvk, ty := range scheme.AllKnownTypes() {
		if gvk.Kind == a.Kind && gvk.Version != runtime.APIVersionInternal {
			t, g = ty, gvk
		}
	}
	if t == nil {
		return nil, fmt.Errorf("couldn't find resource for %q", a.Kind)
	}
	base := func(t reflect.Type) (reflect.Type, string) {
		p := ""
		for {
			switch t.Kind() {
			case reflect.Pointer:
				t = t.Elem()
				continue
			case reflect.Slice:
				if t.Elem().Kind() == reflect.Uint8 {
					return t, p + "string"
				}
				p += "[]"
				t = t.Elem()
				continue
			case reflect.Map:
				if t.Elem().Kind() == reflect.Slice {
					return t, p + "map[string]string"
				}
				_, n := func() (reflect.Type, string) { return nil, t.Elem().Name() }()
				return t, p + "map[string]" + n
			}
			break
		}
		n := t.Name()
		switch t.Kind() {
		case reflect.Struct:
			if n == "Quantity" || n == "IntOrString" || n == "Time" {
				return t, p + n
			}
			return t, p + n
		case reflect.Bool:
			n = "boolean"
		case reflect.Int32, reflect.Int64, reflect.Int:
			n = "integer"
		case reflect.String:
			n = "string"
		}
		return t, p + n
	}
	doc := func(t reflect.Type) map[string]string {
		if s, ok := reflect.New(t).Interface().(swaggered); ok {
			return s.SwaggerDoc()
		}
		return map[string]string{}
	}
	desc := doc(t)[""]
	ftype := ""
	var fields func(t reflect.Type) []M
	fields = func(t reflect.Type) []M {
		out := []M{}
		if t.Kind() != reflect.Struct {
			return out
		}
		d := doc(t)
		for i := 0; i < t.NumField(); i++ {
			f := t.Field(i)
			tag := strings.Split(f.Tag.Get("json"), ",")
			if tag[0] == "" {
				ft, _ := base(f.Type)
				out = append(out, fields(ft)...)
				continue
			}
			if tag[0] == "-" {
				continue
			}
			_, n := base(f.Type)
			req := len(tag) < 2
			out = append(out, M{"name": tag[0], "type": n, "required": req && tag[0] != "status", "doc": d[tag[0]], "i": i})
		}
		return out
	}
	var find func(t reflect.Type, name string) (reflect.Type, string, bool)
	find = func(t reflect.Type, name string) (reflect.Type, string, bool) {
		if t.Kind() != reflect.Struct {
			return nil, "", false
		}
		for i := 0; i < t.NumField(); i++ {
			f := t.Field(i)
			tag := strings.Split(f.Tag.Get("json"), ",")[0]
			if tag == name {
				return f.Type, doc(t)[name], true
			}
			if tag == "" {
				ft, _ := base(f.Type)
				if a, b, ok := find(ft, name); ok {
					return a, b, ok
				}
			}
		}
		return nil, "", false
	}
	for _, p := range a.Path {
		ft, d, ok := find(t, p)
		if !ok {
			return nil, fmt.Errorf("field %q does not exist", p)
		}
		t, ftype = base(ft)
		desc = d
	}
	return M{"kind": g.Kind, "group": g.Group, "version": g.Version, "type": ftype, "doc": desc, "fields": fields(t)}, nil
}

/* ---------------------------------------------------------------- Helm, Kustomize */

func helmRender(in []byte) (any, error) {
	var a struct {
		Files   map[string]string
		Values  []M
		Name    string
		NS      string `json:"namespace"`
		Rev     int    `json:"revision"`
		Upgrade bool
		Lint    bool
	}
	if err := json.Unmarshal(in, &a); err != nil {
		return nil, err
	}
	var bf []*archive.BufferedFile
	names := []string{}
	for n := range a.Files {
		names = append(names, n)
	}
	sort.Strings(names)
	for _, n := range names {
		bf = append(bf, &archive.BufferedFile{Name: n, Data: []byte(a.Files[n])})
	}
	c, err := loader.LoadFiles(bf)
	if err != nil {
		return nil, err
	}
	if err := c.Validate(); err != nil {
		return nil, err
	}
	vals := M{}
	for i := len(a.Values) - 1; i >= 0; i-- { // the last one given wins
		vals = util.CoalesceTables(vals, a.Values[i])
	}
	if err := chartutil.ProcessDependencies(c, vals); err != nil {
		return nil, err
	}
	caps := common.DefaultCapabilities.Copy()
	caps.KubeVersion = common.KubeVersion{Version: "v1.38.0", Major: "1", Minor: "38"}
	if a.Rev == 0 {
		a.Rev = 1
	}
	rv, err := util.ToRenderValues(c, vals, common.ReleaseOptions{Name: a.Name, Namespace: a.NS, Revision: a.Rev, IsInstall: !a.Upgrade, IsUpgrade: a.Upgrade}, caps)
	if err != nil {
		return nil, err
	}
	out, err := helmengine.Engine{LintMode: a.Lint}.Render(c, rv)
	if err != nil {
		return nil, err
	}
	notes := ""
	files := []M{}
	keys := []string{}
	for k := range out {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		if strings.HasSuffix(k, "NOTES.txt") {
			if k == c.Metadata.Name+"/templates/NOTES.txt" {
				notes = out[k]
			}
			continue
		}
		if strings.HasPrefix(path.Base(k), "_") || strings.TrimSpace(out[k]) == "" {
			continue
		}
		files = append(files, M{"name": k, "text": out[k]})
	}
	all, _ := rv["Values"].(common.Values)
	return M{"files": files, "notes": notes, "chart": c.Metadata.Name, "version": c.Metadata.Version, "appVersion": c.Metadata.AppVersion, "values": all}, nil
}

func kustomizeBuild(in []byte) (any, error) {
	var a struct {
		Files map[string]string
		Dir   string
	}
	json.Unmarshal(in, &a)
	fs := filesys.MakeFsInMemory()
	for n, t := range a.Files {
		p := "/" + strings.TrimPrefix(n, "/")
		fs.MkdirAll(path.Dir(p))
		if err := fs.WriteFile(p, []byte(t)); err != nil {
			return nil, err
		}
	}
	o := krusty.MakeDefaultOptions()
	m, err := krusty.MakeKustomizer(o).Run(fs, "/"+strings.Trim(a.Dir, "/"))
	if err != nil {
		return nil, err
	}
	y, err := m.AsYaml()
	return M{"yaml": string(y)}, err
}

/* ---------------------------------------------------------------- Dockerfile, GitHub Actions */

func dockerfileParse(in []byte) (any, error) {
	var a struct{ Text string }
	json.Unmarshal(in, &a)
	ast, err := parser.Parse(strings.NewReader(a.Text))
	if err != nil {
		return M{"error": err.Error()}, nil
	}
	warns := []M{}
	for _, w := range ast.Warnings {
		warns = append(warns, M{"rule": "Parser", "msg": w.Short, "line": w.Location.Start.Line})
	}
	lint := linter.New(&linter.Config{Warn: func(rule, desc, url, msg string, loc []parser.Range) {
		l := 0
		if len(loc) > 0 {
			l = loc[0].Start.Line
		}
		warns = append(warns, M{"rule": rule, "msg": msg, "line": l})
	}})
	stages, meta, err := instructions.Parse(ast.AST, lint)
	if err != nil {
		var pe *instructions.UnknownInstructionError
		_ = pe
		return M{"error": err.Error(), "warnings": warns}, nil
	}
	margs := []M{}
	for _, m := range meta {
		for _, kv := range m.Args {
			v := ""
			if kv.Value != nil {
				v = *kv.Value
			}
			margs = append(margs, M{"name": kv.Key, "value": v})
		}
	}
	st := []M{}
	for _, s := range stages {
		cmds := []M{}
		for _, c := range s.Commands {
			m := M{"name": c.Name(), "text": fmt.Sprint(c)}
			if l := c.Location(); len(l) > 0 {
				m["line"] = l[0].Start.Line
				m["end"] = l[len(l)-1].End.Line
			}
			b, _ := json.Marshal(c)
			var d any
			json.Unmarshal(b, &d)
			m["d"] = d
			switch x := c.(type) {
			case *instructions.RunCommand:
				m["mounts"] = x.FlagsUsed
				mt := []M{}
				for _, k := range instructions.GetMounts(x) {
					mt = append(mt, M{"type": string(k.Type), "target": k.Target, "id": k.CacheID, "from": k.From})
				}
				m["mounts"] = mt
				m["shell"] = x.PrependShell
				m["cmd"] = strings.Join(x.CmdLine, " ")
				if len(x.Files) > 0 {
					m["cmd"] = x.Files[0].Data
				}
			case *instructions.CopyCommand:
				m["from"], m["src"], m["dst"], m["chown"], m["chmod"] = x.From, x.SourcePaths, x.DestPath, x.Chown, x.Chmod
			case *instructions.AddCommand:
				m["src"], m["dst"], m["chown"] = x.SourcePaths, x.DestPath, x.Chown
			case *instructions.EnvCommand:
				e := [][2]string{}
				for _, k := range x.Env {
					e = append(e, [2]string{k.Key, k.Value})
				}
				m["env"] = e
			case *instructions.CmdCommand:
				m["argv"], m["shell"] = x.CmdLine, x.PrependShell
			case *instructions.EntrypointCommand:
				m["argv"], m["shell"] = x.CmdLine, x.PrependShell
			case *instructions.WorkdirCommand:
				m["path"] = x.Path
			case *instructions.UserCommand:
				m["user"] = x.User
			case *instructions.ExposeCommand:
				m["ports"] = x.Ports
			case *instructions.VolumeCommand:
				m["volumes"] = x.Volumes
			case *instructions.HealthCheckCommand:
				if x.Health != nil {
					m["test"], m["interval"], m["timeout"], m["retries"], m["startPeriod"] = x.Health.Test, x.Health.Interval.Seconds(), x.Health.Timeout.Seconds(), x.Health.Retries, x.Health.StartPeriod.Seconds()
				}
			case *instructions.StopSignalCommand:
				m["signal"] = x.Signal
			case *instructions.ArgCommand:
				ar := []M{}
				for _, k := range x.Args {
					v := any(nil)
					if k.Value != nil {
						v = *k.Value
					}
					ar = append(ar, M{"name": k.Key, "value": v})
				}
				m["args"] = ar
			case *instructions.LabelCommand:
				e := [][2]string{}
				for _, k := range x.Labels {
					e = append(e, [2]string{k.Key, k.Value})
				}
				m["labels"] = e
			}
			delete(m, "d")
			cmds = append(cmds, m)
		}
		line := 0
		if len(s.Location) > 0 {
			line = s.Location[0].Start.Line
		}
		st = append(st, M{"name": s.Name, "base": s.BaseName, "platform": s.Platform, "commands": cmds, "line": line, "text": s.SourceCode})
	}
	return M{"stages": st, "args": margs, "warnings": warns}, nil
}

func actionsLint(in []byte) (any, error) {
	var a struct{ Text, Name string }
	json.Unmarshal(in, &a)
	if a.Name == "" {
		a.Name = ".github/workflows/ci.yml"
	}
	l, err := actionlint.NewLinter(io.Discard, &actionlint.LinterOptions{Shellcheck: "", Pyflakes: "", WorkingDir: "/"})
	if err != nil {
		return nil, err
	}
	es, err := l.Lint(a.Name, []byte(a.Text), nil)
	if err != nil {
		return nil, err
	}
	out := []M{}
	for _, e := range es {
		out = append(out, M{"line": e.Line, "col": e.Column, "msg": e.Message, "kind": e.Kind})
	}
	return M{"errors": out}, nil
}

/* ---------------------------------------------------------------- PromQL */

type sample struct {
	t int64
	v float64
}

func (s sample) T() int64                      { return s.t }
func (s sample) ST() int64                     { return 0 }
func (s sample) F() float64                    { return s.v }
func (s sample) H() *histogram.Histogram       { return nil }
func (s sample) FH() *histogram.FloatHistogram { return nil }
func (s sample) Type() chunkencType            { return chunkencFloat }
func (s sample) Copy() chunks.Sample           { return s }

type memDB struct{ series []storage.Series }
type memQ struct{ d *memDB }

func (d *memDB) Querier(_, _ int64) (storage.Querier, error) { return memQ{d}, nil }
func (q memQ) Select(_ context.Context, _ bool, _ *storage.SelectHints, ms ...*labels.Matcher) storage.SeriesSet {
	var out []storage.Series
	for _, s := range q.d.series {
		ok := true
		for _, m := range ms {
			if !m.Matches(s.Labels().Get(m.Name)) {
				ok = false
				break
			}
		}
		if ok {
			out = append(out, s)
		}
	}
	return &set{out, -1}
}
func (memQ) LabelValues(context.Context, string, *storage.LabelHints, ...*labels.Matcher) ([]string, annotations.Annotations, error) {
	return nil, nil, nil
}
func (memQ) LabelNames(context.Context, *storage.LabelHints, ...*labels.Matcher) ([]string, annotations.Annotations, error) {
	return nil, nil, nil
}
func (memQ) Close() error { return nil }

type set struct {
	s []storage.Series
	i int
}

func (s *set) Next() bool                        { s.i++; return s.i < len(s.s) }
func (s *set) At() storage.Series                { return s.s[s.i] }
func (s *set) Err() error                        { return nil }
func (s *set) Warnings() annotations.Annotations { return nil }

var (
	pp     = pparser.NewParser(pparser.Options{EnableExperimentalFunctions: true})
	eng    = promql.NewEngine(promql.EngineOpts{MaxSamples: 5e6, Timeout: 20 * time.Second, Parser: pp, EnableAtModifier: true, EnableNegativeOffset: true})
	lastDB = struct {
		id string
		db *memDB
	}{}
)

func num(f float64) any {
	if math.IsNaN(f) || math.IsInf(f, 0) {
		return strconv.FormatFloat(f, 'g', -1, 64)
	}
	return f
}

func promQuery(in []byte) (any, error) {
	var a struct {
		ID               string
		Series           []struct {
			L map[string]string
			T0, Step int64
			V        []*float64
		}
		Query            string
		Start, End, Step float64
	}
	if err := json.Unmarshal(in, &a); err != nil {
		return nil, err
	}
	db := lastDB.db
	if len(a.Series) > 0 || a.ID != lastDB.id || db == nil {
		db = &memDB{}
		for _, s := range a.Series {
			sm := []chunks.Sample{}
			for i, v := range s.V {
				if v != nil {
					sm = append(sm, sample{(s.T0 + int64(i)*s.Step) * 1000, *v})
				}
			}
			db.series = append(db.series, storage.NewListSeries(labels.FromMap(s.L), sm))
		}
		sort.Slice(db.series, func(i, j int) bool { return labels.Compare(db.series[i].Labels(), db.series[j].Labels()) < 0 })
		lastDB.id, lastDB.db = a.ID, db
	}
	if a.Query == "" {
		return M{"loaded": len(db.series)}, nil
	}
	sec := func(f float64) time.Time { return time.UnixMilli(int64(f * 1000)) }
	var q promql.Query
	var err error
	if a.Step > 0 {
		q, err = eng.NewRangeQuery(context.Background(), db, nil, a.Query, sec(a.Start), sec(a.End), time.Duration(a.Step*float64(time.Second)))
	} else {
		q, err = eng.NewInstantQuery(context.Background(), db, nil, a.Query, sec(a.End))
	}
	if err != nil {
		return nil, err
	}
	defer q.Close()
	r := q.Exec(context.Background())
	if r.Err != nil {
		return nil, r.Err
	}
	w := []string{}
	for _, x := range r.Warnings {
		w = append(w, x.Error())
	}
	sort.Strings(w)
	res := []M{}
	ty := ""
	switch v := r.Value.(type) {
	case promql.Vector:
		ty = "vector"
		for _, s := range v {
			res = append(res, M{"m": s.Metric.Map(), "v": num(s.F)})
		}
	case promql.Scalar:
		ty = "scalar"
		res = append(res, M{"m": M{}, "v": num(v.V)})
	case promql.String:
		ty = "string"
		res = append(res, M{"m": M{}, "v": v.V})
	case promql.Matrix:
		ty = "matrix"
		for _, s := range v {
			p := [][2]any{}
			for _, f := range s.Floats {
				p = append(p, [2]any{float64(f.T) / 1000, num(f.F)})
			}
			res = append(res, M{"m": s.Metric.Map(), "p": p})
		}
	}
	return M{"type": ty, "result": res, "warnings": w}, nil
}

func promFormat(in []byte) (any, error) {
	var a struct{ Query string }
	json.Unmarshal(in, &a)
	e, err := pp.ParseExpr(a.Query)
	if err != nil {
		return nil, err
	}
	return M{"text": e.Pretty(0), "type": string(e.Type())}, nil
}

var _ = bytes.NewReader
