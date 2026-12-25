package main

// A small, faithful model of OpenTofu's plan and apply. The configuration language is the real one
// (HashiCorp's HCL and cty libraries, so every expression, function and syntax error behaves as in the tool);
// the graph walk, the diff and the printed plan are written for this course.

import (
	"encoding/json"
	"fmt"
	"net/netip"
	"path"
	"regexp"
	"sort"
	"strings"

	"github.com/agext/levenshtein"
	"github.com/hashicorp/hcl/v2"
	"github.com/hashicorp/hcl/v2/ext/tryfunc"
	"github.com/hashicorp/hcl/v2/hclsyntax"
	"github.com/hashicorp/hcl/v2/ext/typeexpr"
	"github.com/hashicorp/hcl/v2/hclwrite"
	ctyyaml "github.com/zclconf/go-cty-yaml"
	"github.com/zclconf/go-cty/cty"
	"github.com/zclconf/go-cty/cty/convert"
	"github.com/zclconf/go-cty/cty/function"
	"github.com/zclconf/go-cty/cty/function/stdlib"
	ctyjson "github.com/zclconf/go-cty/cty/json"
)

type attrSchema struct {
	Type      string // HCL type expression
	Required  bool
	Computed  bool
	ForceNew  bool
	Sensitive bool
	Default   any
	Values    []string // allowed values
	Block     map[string]*attrSchema
}
type resSchema struct {
	Attrs  map[string]*attrSchema
	Prefix string // of generated ids
	Secs   int
}
type inst struct {
	Addr, Module, Mode, Type, Name string
	Key                            any
	Attrs                          M
	Deps                           []string
	Tainted                        bool
}
type change struct {
	Addr      string   `json:"addr"`
	Module    string   `json:"module"`
	Type      string   `json:"type"`
	Name      string   `json:"name"`
	Key       any      `json:"key"`
	Action    string   `json:"action"`
	Before    M        `json:"before"`
	After     M        `json:"after"`
	Unknown   []string `json:"unknown"`
	Sensitive []string `json:"sensitive"`
	Forces    []string `json:"forces"`
	Reason    string   `json:"reason,omitempty"`
	Moved     string   `json:"moved,omitempty"`
	Import    string   `json:"import,omitempty"`
	CBD       bool     `json:"cbd"`
	Deps      []string `json:"deps"`
	ID        string   `json:"id"`
}
type tofuIn struct {
	Files     map[string]string
	Vars      map[string]any
	State     []*inst
	Outputs   map[string]any
	Schemas   map[string]*resSchema
	Data      map[string]M // data source results by type
	Cloud     map[string]M // real objects by id, for imports
	Fail      map[string]string
	Destroy   bool
	Apply     bool
	Targets   []string
	Replace   []string
	Workspace string
	Seq       int
	Validate  bool
	Test      bool
	Fmt       bool
	Eval      string
	Policy    []M
}

const unk = "\x00unknown"

type module struct {
	path    string // "" or module.net
	dir     string
	vars    map[string]*hclsyntax.Block
	locals  map[string]hclsyntax.Expression
	outs    map[string]*hclsyntax.Block
	res     map[string]*hclsyntax.Block // type.name or data.type.name
	order   []string
	calls   map[string]*hclsyntax.Block
	callOrd []string
	moved   [][2]string
	imports [][2]string
	removed map[string]bool
	checks  []*hclsyntax.Block
	args    map[string]cty.Value
	blocked bool
	memo    map[string]cty.Value
	busy    map[string]bool
	kids    map[string][]*module
	kidKeys map[string][]any
	each    map[string]cty.Value
	reqProv map[string]bool
}
type run struct {
	in      *tofuIn
	parser  map[string]*hcl.File
	diags   hcl.Diagnostics
	where   map[*hcl.Diagnostic]string
	root    *module
	mods    []*module
	state   map[string]*inst
	changes []*change
	newst   []*inst
	events  []M
	failed  bool
	depsOf  map[string]map[string]bool
	stack   []string
	outputs map[string]cty.Value
	seq     int
	seen    map[string]bool
}

func (r *run) err(sum, det string, rng *hcl.Range) {
	r.diags = append(r.diags, &hcl.Diagnostic{Severity: hcl.DiagError, Summary: sum, Detail: det, Subject: rng})
}
func (r *run) add(d hcl.Diagnostics) bool {
	for _, x := range d {
		dup := false
		for _, y := range r.diags {
			if y.Summary == x.Summary && y.Detail == x.Detail && y.Subject != nil && x.Subject != nil && *y.Subject == *x.Subject {
				dup = true
			}
		}
		if !dup {
			r.diags = append(r.diags, x)
		}
	}
	return d.HasErrors()
}

/* ---- functions ---- */
func strf(f func(string) string) function.Function {
	return function.New(&function.Spec{Params: []function.Parameter{{Name: "s", Type: cty.String}}, Type: function.StaticReturnType(cty.String), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) { return cty.StringVal(f(a[0].AsString())), nil }})
}
func boolf(f func(a, b string) bool) function.Function {
	return function.New(&function.Spec{Params: []function.Parameter{{Name: "a", Type: cty.String}, {Name: "b", Type: cty.String}}, Type: function.StaticReturnType(cty.Bool), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) { return cty.BoolVal(f(a[0].AsString(), a[1].AsString())), nil }})
}
func conv(t func(cty.Type) cty.Type) function.Function {
	return function.New(&function.Spec{Params: []function.Parameter{{Name: "v", Type: cty.DynamicPseudoType, AllowNull: true, AllowMarked: true, AllowDynamicType: true}},
		Type: func(a []cty.Value) (cty.Type, error) {
			w := t(a[0].Type())
			v, _ := a[0].UnmarkDeep()
			x, e := convert.Convert(v, w)
			if e != nil {
				return cty.NilType, function.NewArgErrorf(0, "cannot convert %s to %s", a[0].Type().FriendlyName(), w.FriendlyNameForConstraint())
			}
			return x.Type(), nil
		},
		Impl: func(a []cty.Value, w cty.Type) (cty.Value, error) { return convert.Convert(a[0], w) }})
}
func all(want bool) function.Function {
	return function.New(&function.Spec{Params: []function.Parameter{{Name: "list", Type: cty.List(cty.Bool)}}, Type: function.StaticReturnType(cty.Bool), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
		for it := a[0].ElementIterator(); it.Next(); {
			_, v := it.Element()
			if !v.IsKnown() {
				return cty.UnknownVal(cty.Bool), nil
			}
			if v.True() != want {
				return cty.BoolVal(!want), nil
			}
		}
		return cty.BoolVal(want), nil
	}})
}

var netf = map[string]function.Function{
	"cidrsubnet": function.New(&function.Spec{Params: []function.Parameter{{Name: "prefix", Type: cty.String}, {Name: "newbits", Type: cty.Number}, {Name: "netnum", Type: cty.Number}}, Type: function.StaticReturnType(cty.String), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
		p, e := netip.ParsePrefix(a[0].AsString())
		if e != nil {
			return cty.NilVal, function.NewArgErrorf(0, "invalid CIDR expression: %s", e)
		}
		nb, _ := a[1].AsBigFloat().Int64()
		nn, _ := a[2].AsBigFloat().Int64()
		l := p.Bits() + int(nb)
		if l > 32 {
			return cty.NilVal, fmt.Errorf("insufficient address space to extend prefix of %d by %d", p.Bits(), nb)
		}
		if nn >= 1<<nb {
			return cty.NilVal, fmt.Errorf("prefix extension of %d does not accommodate a subnet numbered %d", nb, nn)
		}
		b := p.Masked().Addr().As4()
		v := uint32(b[0])<<24 | uint32(b[1])<<16 | uint32(b[2])<<8 | uint32(b[3])
		v |= uint32(nn) << (32 - l)
		return cty.StringVal(fmt.Sprintf("%d.%d.%d.%d/%d", v>>24, v>>16&255, v>>8&255, v&255, l)), nil
	}}),
	"cidrhost": function.New(&function.Spec{Params: []function.Parameter{{Name: "prefix", Type: cty.String}, {Name: "hostnum", Type: cty.Number}}, Type: function.StaticReturnType(cty.String), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
		p, e := netip.ParsePrefix(a[0].AsString())
		if e != nil {
			return cty.NilVal, function.NewArgErrorf(0, "invalid CIDR expression: %s", e)
		}
		n, _ := a[1].AsBigFloat().Int64()
		b := p.Masked().Addr().As4()
		v := (uint32(b[0])<<24 | uint32(b[1])<<16 | uint32(b[2])<<8 | uint32(b[3])) + uint32(n)
		return cty.StringVal(fmt.Sprintf("%d.%d.%d.%d", v>>24, v>>16&255, v>>8&255, v&255)), nil
	}}),
}

func (r *run) funcs(dir string) map[string]function.Function {
	readf := func(p string) (string, error) {
		q := strings.TrimPrefix(path.Clean(p), "./")
		if s, ok := r.in.Files[q]; ok {
			return s, nil
		}
		return "", fmt.Errorf("no file exists at %q; this function works only with files that are distributed as part of the configuration source code", p)
	}
	f := map[string]function.Function{
		"abs": stdlib.AbsoluteFunc, "ceil": stdlib.CeilFunc, "floor": stdlib.FloorFunc, "max": stdlib.MaxFunc, "min": stdlib.MinFunc, "parseint": stdlib.ParseIntFunc, "pow": stdlib.PowFunc,
		"chomp": stdlib.ChompFunc, "format": stdlib.FormatFunc, "formatlist": stdlib.FormatListFunc, "indent": stdlib.IndentFunc, "join": stdlib.JoinFunc, "lower": stdlib.LowerFunc, "upper": stdlib.UpperFunc, "title": stdlib.TitleFunc, "regex": stdlib.RegexFunc, "regexall": stdlib.RegexAllFunc, "replace": stdlib.ReplaceFunc, "split": stdlib.SplitFunc, "strrev": stdlib.ReverseFunc, "substr": stdlib.SubstrFunc, "trim": stdlib.TrimFunc, "trimprefix": stdlib.TrimPrefixFunc, "trimsuffix": stdlib.TrimSuffixFunc, "trimspace": stdlib.TrimSpaceFunc,
		"chunklist": stdlib.ChunklistFunc, "coalesce": stdlib.CoalesceFunc, "coalescelist": stdlib.CoalesceListFunc, "compact": stdlib.CompactFunc, "concat": stdlib.ConcatFunc, "contains": stdlib.ContainsFunc, "distinct": stdlib.DistinctFunc, "element": stdlib.ElementFunc, "flatten": stdlib.FlattenFunc, "index": stdlib.IndexFunc, "keys": stdlib.KeysFunc, "length": stdlib.LengthFunc, "lookup": stdlib.LookupFunc, "merge": stdlib.MergeFunc, "range": stdlib.RangeFunc, "reverse": stdlib.ReverseListFunc, "setintersection": stdlib.SetIntersectionFunc, "setproduct": stdlib.SetProductFunc, "setsubtract": stdlib.SetSubtractFunc, "setunion": stdlib.SetUnionFunc, "slice": stdlib.SliceFunc, "sort": stdlib.SortFunc, "values": stdlib.ValuesFunc, "zipmap": stdlib.ZipmapFunc,
		"csvdecode": stdlib.CSVDecodeFunc, "jsondecode": stdlib.JSONDecodeFunc, "jsonencode": stdlib.JSONEncodeFunc, "yamldecode": ctyyaml.YAMLDecodeFunc, "yamlencode": ctyyaml.YAMLEncodeFunc, "formatdate": stdlib.FormatDateFunc, "timeadd": stdlib.TimeAddFunc,
		"try": tryfunc.TryFunc, "can": tryfunc.CanFunc,
		"tostring": conv(func(cty.Type) cty.Type { return cty.String }), "tonumber": conv(func(cty.Type) cty.Type { return cty.Number }), "tobool": conv(func(cty.Type) cty.Type { return cty.Bool }),
		"toset": conv(func(cty.Type) cty.Type { return cty.Set(cty.DynamicPseudoType) }), "tolist": conv(func(cty.Type) cty.Type { return cty.List(cty.DynamicPseudoType) }), "tomap": conv(func(cty.Type) cty.Type { return cty.Map(cty.DynamicPseudoType) }),
		"startswith": boolf(strings.HasPrefix), "endswith": boolf(strings.HasSuffix), "strcontains": boolf(strings.Contains),
		"basename": strf(path.Base), "dirname": strf(path.Dir), "alltrue": all(true), "anytrue": all(false),
		"timestamp": function.New(&function.Spec{Type: function.StaticReturnType(cty.String), Impl: func([]cty.Value, cty.Type) (cty.Value, error) { return cty.UnknownVal(cty.String), nil }}),
		"file": function.New(&function.Spec{Params: []function.Parameter{{Name: "path", Type: cty.String}}, Type: function.StaticReturnType(cty.String), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
			s, e := readf(a[0].AsString())
			return cty.StringVal(s), e
		}}),
		"sensitive": function.New(&function.Spec{Params: []function.Parameter{{Name: "v", Type: cty.DynamicPseudoType, AllowUnknown: true, AllowNull: true, AllowMarked: true, AllowDynamicType: true}}, Type: func(a []cty.Value) (cty.Type, error) { return a[0].Type(), nil }, Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) { return a[0].Mark("s"), nil }}),
		"nonsensitive": function.New(&function.Spec{Params: []function.Parameter{{Name: "v", Type: cty.DynamicPseudoType, AllowUnknown: true, AllowNull: true, AllowMarked: true, AllowDynamicType: true}}, Type: func(a []cty.Value) (cty.Type, error) { return a[0].Type(), nil }, Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) { v, _ := a[0].Unmark(); return v, nil }}),
		"one": function.New(&function.Spec{Params: []function.Parameter{{Name: "list", Type: cty.DynamicPseudoType}}, Type: func(a []cty.Value) (cty.Type, error) {
			if a[0].LengthInt() == 0 {
				return cty.DynamicPseudoType, nil
			}
			return a[0].AsValueSlice()[0].Type(), nil
		}, Impl: func(a []cty.Value, t cty.Type) (cty.Value, error) {
			l := a[0].AsValueSlice()
			if len(l) == 0 {
				return cty.NullVal(t), nil
			}
			if len(l) > 1 {
				return cty.NilVal, fmt.Errorf("must be a list, set, or tuple value with either zero or one elements")
			}
			return l[0], nil
		}}),
		"sum": function.New(&function.Spec{Params: []function.Parameter{{Name: "list", Type: cty.List(cty.Number)}}, Type: function.StaticReturnType(cty.Number), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
			t := cty.Zero
			for _, v := range a[0].AsValueSlice() {
				t = t.Add(v)
			}
			return t, nil
		}}),
	}
	for k, v := range netf {
		f[k] = v
	}
	f["templatefile"] = function.New(&function.Spec{Params: []function.Parameter{{Name: "path", Type: cty.String}, {Name: "vars", Type: cty.DynamicPseudoType}}, Type: function.StaticReturnType(cty.String), Impl: func(a []cty.Value, _ cty.Type) (cty.Value, error) {
		s, e := readf(a[0].AsString())
		if e != nil {
			return cty.NilVal, e
		}
		x, d := hclsyntax.ParseTemplate([]byte(s), a[0].AsString(), hcl.InitialPos)
		if d.HasErrors() {
			return cty.NilVal, d
		}
		v, d := x.Value(&hcl.EvalContext{Variables: a[1].AsValueMap(), Functions: f})
		if d.HasErrors() {
			return cty.NilVal, d
		}
		return convert.Convert(v, cty.String)
	}})
	return f
}

/* ---- loading ---- */
func (r *run) load(dir, mpath string) *module {
	m := &module{path: mpath, dir: dir, vars: map[string]*hclsyntax.Block{}, locals: map[string]hclsyntax.Expression{}, outs: map[string]*hclsyntax.Block{}, res: map[string]*hclsyntax.Block{}, calls: map[string]*hclsyntax.Block{}, removed: map[string]bool{}, args: map[string]cty.Value{}, memo: map[string]cty.Value{}, busy: map[string]bool{}, kids: map[string][]*module{}, kidKeys: map[string][]any{}, reqProv: map[string]bool{}}
	names := []string{}
	for n := range r.in.Files {
		d := path.Dir(n)
		if d == "." {
			d = ""
		}
		if d == dir && (strings.HasSuffix(n, ".tf") || strings.HasSuffix(n, ".tofu")) {
			names = append(names, n)
		}
	}
	sort.Strings(names)
	if len(names) == 0 && mpath != "" {
		return nil
	}
	dup := func(what, name string, b *hclsyntax.Block) {
		r.err("Duplicate "+what, fmt.Sprintf("A %s named %q was already declared. Names must be unique.", what, name), b.DefRange().Ptr())
	}
	for _, n := range names {
		f, d := hclsyntax.ParseConfig([]byte(r.in.Files[n]), n, hcl.InitialPos)
		r.parser[n] = f
		if r.add(d) {
			continue
		}
		body := f.Body.(*hclsyntax.Body)
		for _, a := range body.Attributes {
			r.err("Unsupported argument", fmt.Sprintf("An argument named %q is not expected here.", a.Name), a.NameRange.Ptr())
		}
		want := map[string]int{"variable": 1, "output": 1, "module": 1, "provider": 1, "resource": 2, "data": 2, "locals": 0, "terraform": 0, "moved": 0, "import": 0, "removed": 0, "check": 1}
		for _, b := range body.Blocks {
			w, ok := want[b.Type]
			if !ok {
				s := ""
				if g := near(b.Type, []string{"variable", "output", "module", "provider", "resource", "data", "locals", "terraform", "moved", "import", "removed", "check"}); g != "" {
					s = fmt.Sprintf(" Did you mean %q?", g)
				}
				r.err("Unsupported block type", fmt.Sprintf("Blocks of type %q are not expected here.%s", b.Type, s), b.TypeRange.Ptr())
				continue
			}
			if len(b.Labels) != w {
				r.err("Missing name for "+b.Type, fmt.Sprintf("All %s blocks must have %d labels.", b.Type, w), b.DefRange().Ptr())
				continue
			}
			switch b.Type {
			case "variable":
				if m.vars[b.Labels[0]] != nil {
					dup("variable", b.Labels[0], b)
				}
				m.vars[b.Labels[0]] = b
			case "output":
				if m.outs[b.Labels[0]] != nil {
					dup("output", b.Labels[0], b)
				}
				m.outs[b.Labels[0]] = b
			case "locals":
				for k, a := range b.Body.Attributes {
					if _, x := m.locals[k]; x {
						r.err("Duplicate local value definition", fmt.Sprintf("A local value named %q was already defined. Local value names must be unique within a module.", k), a.NameRange.Ptr())
					}
					m.locals[k] = a.Expr
				}
			case "resource", "data":
				k := strings.Join(b.Labels, ".")
				if b.Type == "data" {
					k = "data." + k
				}
				if m.res[k] != nil {
					r.err(fmt.Sprintf("Duplicate %s %q configuration", b.Type, b.Labels[0]), fmt.Sprintf("A %s %s named %q was already declared at %s. Resource names must be unique per type in each module.", b.Labels[0], b.Type, b.Labels[1], m.res[k].DefRange()), b.DefRange().Ptr())
				}
				m.res[k] = b
				m.order = append(m.order, k)
			case "module":
				m.calls[b.Labels[0]] = b
				m.callOrd = append(m.callOrd, b.Labels[0])
			case "moved", "import", "removed":
				get := func(n string) string {
					a := b.Body.Attributes[n]
					if a == nil {
						return ""
					}
					s := string(a.Expr.Range().SliceBytes([]byte(r.in.Files[a.Expr.Range().Filename])))
					if n == "id" {
						v, _ := a.Expr.Value(nil)
						if v.Type() == cty.String && v.IsKnown() && !v.IsNull() {
							s = v.AsString()
						}
					}
					return s
				}
				if b.Type == "moved" {
					m.moved = append(m.moved, [2]string{get("from"), get("to")})
				} else if b.Type == "import" {
					m.imports = append(m.imports, [2]string{get("to"), get("id")})
				} else {
					destroy := true
					for _, x := range b.Body.Blocks {
						if a := x.Body.Attributes["destroy"]; x.Type == "lifecycle" && a != nil {
							v, _ := a.Expr.Value(nil)
							destroy = v.True()
						}
					}
					m.removed[get("from")] = !destroy
				}
			case "check":
				m.checks = append(m.checks, b)
			}
		}
	}
	r.mods = append(r.mods, m)
	return m
}

func near(s string, of []string) string {
	sort.Strings(of)
	for _, o := range of {
		if d := levenshtein.Distance(s, o, nil); d < 3 && d < len(s) {
			return o
		}
	}
	return ""
}

/* ---- evaluation ---- */
func (r *run) ctx(m *module, extra map[string]cty.Value, trav []hcl.Traversal) (*hcl.EvalContext, bool) {
	vars, locals, mods, data := map[string]cty.Value{}, map[string]cty.Value{}, map[string]cty.Value{}, map[string]map[string]cty.Value{}
	res := map[string]map[string]cty.Value{}
	c := &hcl.EvalContext{Variables: map[string]cty.Value{}, Functions: r.funcs(m.dir)}
	ok := true
	name := func(t hcl.Traversal, i int) string {
		if i < len(t) {
			switch x := t[i].(type) {
			case hcl.TraverseAttr:
				return x.Name
			case hcl.TraverseIndex:
				if x.Key.Type() == cty.String {
					return x.Key.AsString()
				}
			}
		}
		return ""
	}
	for _, t := range trav {
		root := t.RootName()
		n := name(t, 1)
		rng := t.SourceRange()
		get := func(k string, f func() (cty.Value, bool)) cty.Value {
			v, e := r.memo(m, k, f, &rng)
			ok = ok && e
			return v
		}
		if _, x := extra[root]; x {
			continue
		}
		switch root {
		case "var":
			if m.vars[n] == nil {
				s := fmt.Sprintf("An input variable with the name %q has not been declared.", n)
				ks := keysOf(m.vars)
				if g := near(n, ks); g != "" {
					s += fmt.Sprintf(" Did you mean %q?", g)
				} else {
					s += fmt.Sprintf(" This variable can be declared with a variable %q {} block.", n)
				}
				r.err("Reference to undeclared input variable", s, &rng)
				ok = false
				continue
			}
			vars[n] = get("var."+n, func() (cty.Value, bool) { return r.variable(m, n) })
		case "local":
			if m.locals[n] == nil {
				s := fmt.Sprintf("A local value with the name %q has not been declared.", n)
				if g := near(n, keysOf(m.locals)); g != "" {
					s += fmt.Sprintf(" Did you mean %q?", g)
				}
				r.err("Reference to undeclared local value", s, &rng)
				ok = false
				continue
			}
			locals[n] = get("local."+n, func() (cty.Value, bool) { return r.eval(m, m.locals[n], nil) })
		case "module":
			if m.calls[n] == nil {
				r.err("Reference to undeclared module", fmt.Sprintf("No module call named %q is declared in %s.", n, r.modName(m)), &rng)
				ok = false
				continue
			}
			mods[n] = get("module."+n, func() (cty.Value, bool) { return r.call(m, n) })
		case "path":
			d := m.dir
			if d == "" {
				d = "."
			}
			c.Variables["path"] = cty.ObjectVal(M2{"module": cty.StringVal(d), "root": cty.StringVal("."), "cwd": cty.StringVal(".")})
		case "terraform", "tofu":
			c.Variables[root] = cty.ObjectVal(M2{"workspace": cty.StringVal(r.in.Workspace)})
		case "each", "count", "self":
			what := map[string]string{"each": "The \"each\" object can be used only in \"module\" or \"resource\" blocks, and only when the \"for_each\" argument is set.", "count": "The \"count\" object can only be used in \"module\", \"resource\", and \"data\" blocks, and only when the \"count\" argument is set.", "self": "The \"self\" object is not available in this context."}
			r.err("Reference to \""+root+"\" in context without "+map[string]string{"each": "for_each", "count": "count", "self": "self"}[root], what[root], &rng)
			ok = false
		default:
			ty, nm, k := root, n, root+"."+n
			if root == "data" {
				ty, nm = n, name(t, 2)
				k = "data." + ty + "." + nm
			}
			if m.res[k] == nil {
				kind, decl := "managed resource", ty
				if root == "data" {
					kind = "data resource"
				}
				if n == "" {
					r.err("Invalid reference", "A reference to a resource type must be followed by at least one attribute access, specifying the resource name.", &rng)
				} else {
					r.err("Reference to undeclared resource", fmt.Sprintf("A %s %q %q has not been declared in %s.", kind, decl, nm, r.modName(m)), &rng)
				}
				ok = false
				continue
			}
			v := get(k, func() (cty.Value, bool) { return r.resource(m, k) })
			if len(r.stack) > 0 {
				for a := range r.depsOf {
					_ = a
				}
			}
			if root == "data" {
				if data[ty] == nil {
					data[ty] = map[string]cty.Value{}
				}
				data[ty][nm] = v
			} else {
				if res[ty] == nil {
					res[ty] = map[string]cty.Value{}
				}
				res[ty][nm] = v
			}
		}
	}
	put := func(k string, v map[string]cty.Value) {
		if len(v) > 0 {
			c.Variables[k] = cty.ObjectVal(v)
		}
	}
	put("var", vars)
	put("local", locals)
	put("module", mods)
	for t, v := range res {
		put(t, v)
	}
	if len(data) > 0 {
		d := map[string]cty.Value{}
		for t, v := range data {
			d[t] = cty.ObjectVal(v)
		}
		put("data", d)
	}
	for k, v := range extra {
		c.Variables[k] = v
	}
	return c, ok
}

type M2 = map[string]cty.Value

func keysOf[T any](m map[string]T) []string {
	o := []string{}
	for k := range m {
		o = append(o, k)
	}
	sort.Strings(o)
	return o
}
func (r *run) modName(m *module) string {
	if m.path == "" {
		return "the root module"
	}
	return m.path
}

// memo evaluates every object once and finds circular references
func (r *run) memo(m *module, k string, f func() (cty.Value, bool), rng *hcl.Range) (cty.Value, bool) {
	full := k
	if m.path != "" {
		full = m.path + "." + k
	}
	if len(r.stack) > 0 {
		top := r.stack[len(r.stack)-1]
		if r.depsOf[top] == nil {
			r.depsOf[top] = map[string]bool{}
		}
		r.depsOf[top][full] = true
	}
	if v, ok := m.memo[k]; ok {
		return v, v != cty.NilVal
	}
	if m.busy[k] {
		var c []string
		on := false
		for _, s := range r.stack {
			on = on || s == full
			if on {
				c = append(c, s)
			}
		}
		if !r.seen["cycle"] {
			r.seen["cycle"] = true
			sort.Strings(c)
			r.diags = append(r.diags, &hcl.Diagnostic{Severity: hcl.DiagError, Summary: "Cycle: " + strings.Join(c, ", ")})
		}
		return cty.DynamicVal, false
	}
	m.busy[k] = true
	r.stack = append(r.stack, full)
	v, ok := f()
	r.stack = r.stack[:len(r.stack)-1]
	m.busy[k] = false
	if !ok {
		v = cty.NilVal
	}
	m.memo[k] = v
	if !ok {
		return cty.DynamicVal, false
	}
	return v, true
}
func (r *run) eval(m *module, e hcl.Expression, extra map[string]cty.Value) (cty.Value, bool) {
	c, ok := r.ctx(m, extra, e.Variables())
	if !ok {
		return cty.DynamicVal, false
	}
	v, d := e.Value(c)
	if r.add(d) {
		return cty.DynamicVal, false
	}
	return v, true
}
func attr(b *hclsyntax.Block, n string) *hclsyntax.Attribute { return b.Body.Attributes[n] }
func lit(a *hclsyntax.Attribute) string {
	if a == nil {
		return ""
	}
	v, _ := a.Expr.Value(nil)
	if v == cty.NilVal || !v.IsKnown() || v.IsNull() {
		return ""
	}
	v, e := convert.Convert(v, cty.String)
	if e != nil {
		return ""
	}
	return v.AsString()
}

func (r *run) variable(m *module, n string) (cty.Value, bool) {
	b := m.vars[n]
	ty := cty.DynamicPseudoType
	var defs *typeexpr.Defaults
	if a := attr(b, "type"); a != nil {
		t, df, d := typeexpr.TypeConstraintWithDefaults(a.Expr)
		if r.add(d) {
			return cty.DynamicVal, false
		}
		ty, defs = t, df
	}
	for k, a := range b.Body.Attributes {
		if !in(k, "type", "default", "description", "sensitive", "nullable", "ephemeral", "deprecated") {
			r.err("Unsupported argument", fmt.Sprintf("An argument named %q is not expected here.", k), a.NameRange.Ptr())
		}
	}
	v, have := m.args[n]
	if !have {
		a := attr(b, "default")
		if a == nil {
			if m.path == "" {
				r.err("No value for required variable", fmt.Sprintf("The root module input variable %q is not set, and has no default value. Use a -var or -var-file command line argument to provide a value for this variable.", n), b.DefRange().Ptr())
			}
			return cty.UnknownVal(ty), m.path != ""
		}
		var d hcl.Diagnostics
		v, d = a.Expr.Value(nil)
		if r.add(d) {
			return v, false
		}
	}
	if defs != nil && !v.IsNull() && v.IsWhollyKnown() {
		v = defs.Apply(v)
	}
	c, e := convert.Convert(v, ty)
	if e != nil {
		r.err("Invalid value for input variable", fmt.Sprintf("The given value is not suitable for var.%s declared at %s: %s.", n, b.DefRange(), e), b.DefRange().Ptr())
		return v, false
	}
	if lit(attr(b, "sensitive")) == "true" {
		c = c.Mark("s")
	}
	ok := true
	for _, x := range b.Body.Blocks {
		if x.Type != "validation" {
			continue
		}
		cond := attr(x, "condition")
		if cond == nil {
			continue
		}
		cx, k := r.ctx(m, map[string]cty.Value{"var": cty.ObjectVal(M2{n: c})}, cond.Expr.Variables())
		if !k {
			return c, false
		}
		z, d := cond.Expr.Value(cx)
		if r.add(d) {
			return c, false
		}
		z, _ = z.Unmark()
		if z.IsKnown() && !z.IsNull() && z.Type() == cty.Bool && z.False() {
			msg, _ := attr(x, "error_message").Expr.Value(cx)
			msg, _ = msg.Unmark()
			s := "Validation failed."
			if msg.IsKnown() && msg.Type() == cty.String {
				s = msg.AsString()
			}
			r.err("Invalid value for variable", s+"\n\nThis was checked by the validation rule at "+cond.Expr.Range().String()+".", b.DefRange().Ptr())
			ok = false
		}
	}
	return c, ok
}
func in(s string, l ...string) bool {
	for _, x := range l {
		if x == s {
			return true
		}
	}
	return false
}

type each struct {
	key   any
	suf   string
	extra map[string]cty.Value
}

// instances works out count and for_each
func (r *run) instances(m *module, b *hclsyntax.Block) ([]each, string, bool) {
	c, f := attr(b, "count"), attr(b, "for_each")
	if c != nil && f != nil {
		r.err("Invalid combination of \"count\" and \"for_each\"", "The \"count\" and \"for_each\" meta-arguments are mutually-exclusive, only one should be used to be explicit about the number of resources to be created.", f.NameRange.Ptr())
		return nil, "", false
	}
	base := map[string]cty.Value{}
	for k, v := range m.each {
		_ = k
		_ = v
	}
	if c != nil {
		v, ok := r.eval(m, c.Expr, nil)
		if !ok {
			return nil, "", false
		}
		v, _ = v.Unmark()
		if !v.IsKnown() {
			r.err("Invalid count argument", "The \"count\" value depends on resource attributes that cannot be determined until apply, so OpenTofu cannot predict how many instances will be created.\n\nTo work around this, use the -target option to first apply only the resources that the count depends on.", c.Expr.Range().Ptr())
			return nil, "", false
		}
		v, e := convert.Convert(v, cty.Number)
		if e != nil || v.IsNull() {
			r.err("Invalid count argument", "The given \"count\" argument value is unsuitable: a number is required.", c.Expr.Range().Ptr())
			return nil, "", false
		}
		n, _ := v.AsBigFloat().Int64()
		out := []each{}
		for i := int64(0); i < n; i++ {
			out = append(out, each{float64(i), fmt.Sprintf("[%d]", i), map[string]cty.Value{"count": cty.ObjectVal(M2{"index": cty.NumberIntVal(i)})}})
		}
		return out, "count", true
	}
	if f != nil {
		v, ok := r.eval(m, f.Expr, nil)
		if !ok {
			return nil, "", false
		}
		v, _ = v.Unmark()
		t := v.Type()
		if !(t.IsMapType() || t.IsObjectType() || t.IsSetType()) || v.IsNull() {
			r.err("Invalid for_each argument", fmt.Sprintf("The given \"for_each\" argument value is unsuitable: the \"for_each\" argument must be a map, or set of strings, and you have provided a value of type %s.", t.FriendlyName()), f.Expr.Range().Ptr())
			return nil, "", false
		}
		if !v.IsKnown() || (t.IsSetType() && !v.IsWhollyKnown()) {
			r.err("Invalid for_each argument", "The \"for_each\" set includes values derived from resource attributes that cannot be determined until apply, and so OpenTofu cannot determine the full set of keys that will identify the instances of this resource.", f.Expr.Range().Ptr())
			return nil, "", false
		}
		out := []each{}
		for it := v.ElementIterator(); it.Next(); {
			k, x := it.Element()
			if t.IsSetType() {
				k = x
			}
			s := k.AsString()
			out = append(out, each{s, fmt.Sprintf("[%q]", s), map[string]cty.Value{"each": cty.ObjectVal(M2{"key": k, "value": x})}})
		}
		sort.Slice(out, func(i, j int) bool { return out[i].suf < out[j].suf })
		return out, "for_each", true
	}
	return []each{{nil, "", base}}, "", true
}

func (r *run) call(m *module, n string) (cty.Value, bool) {
	b := m.calls[n]
	src := lit(attr(b, "source"))
	if src == "" {
		r.err("Missing required argument", "The argument \"source\" is required, but no definition was found.", b.DefRange().Ptr())
		return cty.DynamicVal, false
	}
	dir := ""
	if strings.HasPrefix(src, "./") || strings.HasPrefix(src, "../") {
		dir = path.Join(m.dir, src)
	} else {
		dir = "registry/" + strings.TrimSuffix(src, "/")
	}
	ins, kind, ok := r.instances(m, b)
	if !ok {
		return cty.DynamicVal, false
	}
	vals := []cty.Value{}
	obj := map[string]cty.Value{}
	for _, in1 := range ins {
		p := "module." + n + in1.suf
		if m.path != "" {
			p = m.path + "." + p
		}
		k := r.load(dir, p)
		if k == nil {
			r.err("Module not found", fmt.Sprintf("The module address %q could not be resolved. No files with that module were found.", src), attr(b, "source").Expr.Range().Ptr())
			return cty.DynamicVal, false
		}
		m.kids[n] = append(m.kids[n], k)
		m.kidKeys[n] = append(m.kidKeys[n], in1.key)
		for an, a := range b.Body.Attributes {
			if in2(an, "source", "version", "count", "for_each", "providers", "depends_on") {
				continue
			}
			if k.vars[an] == nil {
				s := fmt.Sprintf("An argument named %q is not expected here.", an)
				if g := near(an, keysOf(k.vars)); g != "" {
					s += fmt.Sprintf(" Did you mean %q?", g)
				}
				r.err("Unsupported argument", s, a.NameRange.Ptr())
				ok = false
				continue
			}
			v, e := r.eval(m, a.Expr, in1.extra)
			ok = ok && e
			k.args[an] = v
		}
		for vn, vb := range k.vars {
			if _, x := k.args[vn]; !x && attr(vb, "default") == nil {
				r.err("Missing required argument", fmt.Sprintf("The argument %q is required, but no definition was found.", vn), b.DefRange().Ptr())
				ok = false
			}
		}
		if !ok {
			return cty.DynamicVal, false
		}
		out := r.walk(k)
		vals = append(vals, out)
		if s, y := in1.key.(string); y {
			obj[s] = out
		}
	}
	switch kind {
	case "count":
		return cty.TupleVal(vals), true
	case "for_each":
		return cty.ObjectVal(obj), true
	}
	return vals[0], true
}
func in2(s string, l ...string) bool { return in(s, l...) }

// walk evaluates everything in a module and returns the object of its outputs
func (r *run) walk(m *module) cty.Value {
	for _, n := range keysOf(m.vars) {
		r.memo(m, "var."+n, func() (cty.Value, bool) { return r.variable(m, n) }, nil)
	}
	for _, n := range keysOf(m.locals) {
		r.memo(m, "local."+n, func() (cty.Value, bool) { return r.eval(m, m.locals[n], nil) }, nil)
	}
	for _, k := range m.order {
		r.memo(m, k, func() (cty.Value, bool) { return r.resource(m, k) }, nil)
	}
	for _, n := range m.callOrd {
		r.memo(m, "module."+n, func() (cty.Value, bool) { return r.call(m, n) }, nil)
	}
	out := map[string]cty.Value{}
	for _, n := range keysOf(m.outs) {
		b := m.outs[n]
		a := attr(b, "value")
		if a == nil {
			r.err("Missing required argument", "The argument \"value\" is required, but no definition was found.", b.DefRange().Ptr())
			continue
		}
		v, ok := r.memo(m, "output."+n, func() (cty.Value, bool) { return r.eval(m, a.Expr, nil) }, nil)
		if !ok {
			continue
		}
		sens := lit(attr(b, "sensitive")) == "true"
		if _, mk := v.UnmarkDeep(); len(mk) > 0 && !sens && m.path == "" {
			r.err("Output refers to sensitive values", "To reduce the risk of accidentally exporting sensitive data that was intended to be only internal, OpenTofu requires that any root module output containing sensitive data be explicitly marked as sensitive, to confirm your intent.\n\nIf you do intend to export this data, annotate the output value as sensitive by adding the following argument:\n    sensitive = true", b.DefRange().Ptr())
			continue
		}
		if sens {
			v = v.Mark("s")
		}
		out[n] = v
	}
	for _, c := range m.checks {
		for _, x := range c.Body.Blocks {
			if x.Type == "assert" {
				r.assert(m, x, "Check block assertion failed", hcl.DiagWarning, nil)
			}
		}
	}
	if m.path == "" {
		r.outputs = out
	}
	return cty.ObjectVal(out)
}
func (r *run) assert(m *module, x *hclsyntax.Block, sum string, sev hcl.DiagnosticSeverity, extra map[string]cty.Value) bool {
	c := attr(x, "condition")
	if c == nil {
		return true
	}
	v, ok := r.eval(m, c.Expr, extra)
	if !ok {
		return false
	}
	v, _ = v.Unmark()
	if !v.IsKnown() || v.IsNull() || v.Type() != cty.Bool || v.True() {
		return true
	}
	msg, _ := r.eval(m, attr(x, "error_message").Expr, extra)
	msg, _ = msg.Unmark()
	s := ""
	if msg.IsKnown() && msg.Type() == cty.String {
		s = msg.AsString()
	}
	r.diags = append(r.diags, &hcl.Diagnostic{Severity: sev, Summary: sum, Detail: s, Subject: c.Expr.Range().Ptr()})
	return false
}

/* ---- resources ---- */
func (r *run) ctyType(s *attrSchema) cty.Type {
	if s.Block != nil {
		return cty.List(cty.DynamicPseudoType)
	}
	x, d := hclsyntax.ParseExpression([]byte(s.Type), "schema", hcl.InitialPos)
	if d.HasErrors() {
		panic(d)
	}
	t, d := typeexpr.TypeConstraint(x)
	if d.HasErrors() {
		panic(d)
	}
	return t
}
func bodySchema(s map[string]*attrSchema, meta bool) *hcl.BodySchema {
	o := &hcl.BodySchema{}
	for _, k := range keysOf(s) {
		a := s[k]
		if a.Block != nil {
			o.Blocks = append(o.Blocks, hcl.BlockHeaderSchema{Type: k})
		} else {
			o.Attributes = append(o.Attributes, hcl.AttributeSchema{Name: k, Required: a.Required})
		}
	}
	if meta {
		for _, k := range []string{"count", "for_each", "depends_on", "provider"} {
			o.Attributes = append(o.Attributes, hcl.AttributeSchema{Name: k})
		}
		o.Blocks = append(o.Blocks, hcl.BlockHeaderSchema{Type: "lifecycle"})
	}
	o.Blocks = append(o.Blocks, hcl.BlockHeaderSchema{Type: "dynamic", LabelNames: []string{"type"}})
	return o
}

// decode reads a body against a schema. The values may contain unknowns and marks.
func (r *run) decode(m *module, body hcl.Body, s map[string]*attrSchema, extra map[string]cty.Value, meta bool, what string) (map[string]cty.Value, bool) {
	ct, d := body.Content(bodySchema(s, meta))
	ok := !r.add(d)
	out := map[string]cty.Value{}
	for k, a := range s {
		if a.Block != nil {
			out[k] = cty.ListValEmpty(cty.DynamicPseudoType)
		} else {
			out[k] = cty.NullVal(r.ctyType(a))
		}
	}
	for _, k := range keysOf(ct.Attributes) {
		a := ct.Attributes[k]
		sc := s[k]
		if sc == nil {
			continue
		}
		if sc.Computed && !sc.Required && sc.Default == nil && sc.Type != "" && sc.Values == nil && in(k, "id") {
			r.err("Value for unconfigurable attribute", fmt.Sprintf("Can't configure a value for %q: its value will be decided automatically based on the result of applying this configuration.", k), a.Expr.Range().Ptr())
			ok = false
			continue
		}
		v, e := r.eval(m, a.Expr, extra)
		if !e {
			ok = false
			continue
		}
		c, err := convert.Convert(v, r.ctyType(sc))
		if err != nil {
			r.err("Incorrect attribute value type", fmt.Sprintf("Inappropriate value for attribute %q: %s.", k, err), a.Expr.Range().Ptr())
			ok = false
			continue
		}
		if len(sc.Values) > 0 {
			u, _ := c.Unmark()
			if u.IsKnown() && !u.IsNull() && !in(u.AsString(), sc.Values...) {
				r.err(fmt.Sprintf("expected %s to be one of [%q], got %s", k, sc.Values, u.AsString()), "", a.Expr.Range().Ptr())
				r.diags[len(r.diags)-1].Summary = fmt.Sprintf("expected %s to be one of [\"%s\"], got %s", k, strings.Join(sc.Values, "\", \""), u.AsString())
				ok = false
			}
		}
		if c.IsNull() && sc.Required {
			r.err("Missing required argument", fmt.Sprintf("The argument %q is required, but no definition was found.", k), a.Expr.Range().Ptr())
			ok = false
		}
		out[k] = c
	}
	blocks := map[string][]cty.Value{}
	for _, b := range ct.Blocks {
		if b.Type == "lifecycle" {
			continue
		}
		if b.Type == "dynamic" {
			t := b.Labels[0]
			sc := s[t]
			if sc == nil || sc.Block == nil {
				r.err("Unsupported block type", fmt.Sprintf("Blocks of type %q are not expected here.", t), b.DefRange.Ptr())
				ok = false
				continue
			}
			bb := b.Body.(*hclsyntax.Body)
			fe := bb.Attributes["for_each"]
			it := t
			if a := bb.Attributes["iterator"]; a != nil {
				it = hcl.ExprAsKeyword(a.Expr)
			}
			if fe == nil {
				r.err("Missing required argument", "The argument \"for_each\" is required, but no definition was found.", b.DefRange.Ptr())
				ok = false
				continue
			}
			l, e := r.eval(m, fe.Expr, extra)
			if !e {
				ok = false
				continue
			}
			l, _ = l.Unmark()
			if !l.IsKnown() || l.IsNull() {
				continue
			}
			for ei := l.ElementIterator(); ei.Next(); {
				k, v := ei.Element()
				if l.Type().IsSetType() {
					k = v
				}
				ex := map[string]cty.Value{it: cty.ObjectVal(M2{"key": k, "value": v})}
				for a, b := range extra {
					ex[a] = b
				}
				for _, cb := range bb.Blocks {
					if cb.Type == "content" {
						o, e := r.decode(m, cb.Body, sc.Block, ex, false, what)
						ok = ok && e
						blocks[t] = append(blocks[t], cty.ObjectVal(o))
					}
				}
			}
			continue
		}
		o, e := r.decode(m, b.Body, s[b.Type].Block, extra, false, what)
		ok = ok && e
		blocks[b.Type] = append(blocks[b.Type], cty.ObjectVal(o))
	}
	for k, v := range blocks {
		out[k] = cty.TupleVal(v)
	}
	for k, a := range s {
		if a.Default != nil && out[k].IsKnown() {
			if u, _ := out[k].Unmark(); u.IsNull() {
				out[k] = toCty(a.Default, r.ctyType(a))
			}
		}
	}
	return out, ok
}
func toCty(v any, t cty.Type) cty.Value {
	b, _ := json.Marshal(v)
	if t == cty.DynamicPseudoType || t.HasDynamicTypes() {
		it, e := ctyjson.ImpliedType(b)
		if e != nil {
			return cty.NullVal(cty.DynamicPseudoType)
		}
		x, _ := ctyjson.Unmarshal(b, it)
		return x
	}
	x, e := ctyjson.Unmarshal(b, t)
	if e != nil {
		it, e := ctyjson.ImpliedType(b)
		if e != nil {
			return cty.NullVal(t)
		}
		y, _ := ctyjson.Unmarshal(b, it)
		if z, e := convert.Convert(y, t); e == nil {
			return z
		}
		return y
	}
	return x
}

// fromCty turns a value into plain JSON data; unknown values become a marker
func fromCty(v cty.Value) any {
	v, _ = v.Unmark()
	if !v.IsKnown() {
		return unk
	}
	if v.IsNull() {
		return nil
	}
	t := v.Type()
	switch {
	case t == cty.String:
		return v.AsString()
	case t == cty.Bool:
		return v.True()
	case t == cty.Number:
		f, _ := v.AsBigFloat().Float64()
		return f
	case t.IsMapType() || t.IsObjectType():
		o := M{}
		for it := v.ElementIterator(); it.Next(); {
			k, x := it.Element()
			o[k.AsString()] = fromCty(x)
		}
		return o
	case t.IsListType() || t.IsSetType() || t.IsTupleType():
		o := []any{}
		for it := v.ElementIterator(); it.Next(); {
			_, x := it.Element()
			o = append(o, fromCty(x))
		}
		return o
	}
	return nil
}
func hasUnk(v any) bool {
	switch x := v.(type) {
	case string:
		return x == unk
	case []any:
		for _, y := range x {
			if hasUnk(y) {
				return true
			}
		}
	case M:
		for _, y := range x {
			if hasUnk(y) {
				return true
			}
		}
	}
	return false
}
func same(a, b any) bool {
	x, _ := json.Marshal(a)
	y, _ := json.Marshal(b)
	return string(x) == string(y)
}
func empty(v any) bool {
	switch x := v.(type) {
	case nil:
		return true
	case []any:
		return len(x) == 0
	case M:
		return len(x) == 0
	}
	return false
}
func life(b *hclsyntax.Block, r *run) (pd, cbd bool, ign map[string]bool, conds []*hclsyntax.Block) {
	ign = map[string]bool{}
	for _, x := range b.Body.Blocks {
		if x.Type != "lifecycle" {
			continue
		}
		pd = lit(attr(x, "prevent_destroy")) == "true"
		cbd = lit(attr(x, "create_before_destroy")) == "true"
		if a := attr(x, "ignore_changes"); a != nil {
			if hcl.ExprAsKeyword(a.Expr) == "all" {
				ign["*"] = true
			}
			l, _ := hcl.ExprList(a.Expr)
			for _, e := range l {
				if t, d := hcl.AbsTraversalForExpr(e); !d.HasErrors() {
					ign[t.RootName()] = true
				}
			}
		}
		for _, c := range x.Body.Blocks {
			conds = append(conds, c)
		}
	}
	return
}

func (r *run) resource(m *module, k string) (cty.Value, bool) {
	b := m.res[k]
	ty, name := b.Labels[0], b.Labels[1]
	isData := b.Type == "data"
	sc := r.in.Schemas[ty]
	if isData {
		sc = r.in.Schemas["data."+ty]
	}
	if sc == nil {
		w := "resource"
		if isData {
			w = "data source"
		}
		s := fmt.Sprintf("The provider hashicorp/%s does not support %s type %q.", strings.SplitN(ty, "_", 2)[0], w, ty)
		if p := strings.SplitN(ty, "_", 2)[0]; p == "harbour" {
			s = fmt.Sprintf("The provider harbour-cloud/harbour does not support %s type %q.", w, ty)
		}
		if g := near(ty, keysOf(r.in.Schemas)); g != "" {
			s += fmt.Sprintf(" Did you mean %q?", g)
		}
		r.err("Invalid "+w+" type", s, b.LabelRanges[0].Ptr())
		return cty.DynamicVal, false
	}
	if a := attr(b, "depends_on"); a != nil {
		l, _ := hcl.ExprList(a.Expr)
		var tr []hcl.Traversal
		for _, e := range l {
			if t, d := hcl.AbsTraversalForExpr(e); !d.HasErrors() {
				tr = append(tr, t)
			}
		}
		if _, ok := r.ctx(m, nil, tr); !ok {
			return cty.DynamicVal, false
		}
	}
	ins, kind, ok := r.instances(m, b)
	if !ok {
		return cty.DynamicVal, false
	}
	pd, cbd, ign, conds := life(b, r)
	vals, obj := []cty.Value{}, map[string]cty.Value{}
	for _, in1 := range ins {
		addr := k + in1.suf
		if m.path != "" {
			addr = m.path + "." + addr
		}
		v, e := r.decode(m, b.Body, sc.Attrs, in1.extra, true, k)
		if !e {
			ok = false
			continue
		}
		var res cty.Value
		if isData {
			res = r.readData(m, ty, v, sc)
		} else {
			for _, c := range conds {
				if c.Type == "precondition" && !r.assert(m, c, "Resource precondition failed", hcl.DiagError, in1.extra) {
					ok = false
				}
			}
			if !ok {
				continue
			}
			res, e = r.plan1(m, b, ty, name, addr, in1.key, v, sc, pd, cbd, ign)
			if !e {
				ok = false
				continue
			}
			ex := map[string]cty.Value{"self": res}
			for a, b := range in1.extra {
				ex[a] = b
			}
			for _, c := range conds {
				if c.Type == "postcondition" && !r.assert(m, c, "Resource postcondition failed", hcl.DiagError, ex) {
					ok = false
				}
			}
		}
		vals = append(vals, res)
		if s, y := in1.key.(string); y {
			obj[s] = res
		}
	}
	if !ok {
		return cty.DynamicVal, false
	}
	switch kind {
	case "count":
		return cty.TupleVal(vals), true
	case "for_each":
		return cty.ObjectVal(obj), true
	}
	return vals[0], true
}
func (r *run) readData(m *module, ty string, v map[string]cty.Value, sc *resSchema) cty.Value {
	o := map[string]cty.Value{}
	unknown := false
	for _, x := range v {
		unknown = unknown || !x.IsWhollyKnown()
	}
	for k, a := range sc.Attrs {
		o[k] = v[k]
		if a.Computed {
			if unknown {
				o[k] = cty.UnknownVal(r.ctyType(a))
			} else if d, ok := r.in.Data[ty][k]; ok {
				o[k] = toCty(d, r.ctyType(a))
			}
		}
	}
	return cty.ObjectVal(o)
}

// resources that this one depends on, through locals, variables and outputs too
func (r *run) resDeps(from string) []string {
	out, seen := map[string]bool{}, map[string]bool{}
	var go1 func(k string)
	go1 = func(k string) {
		for d := range r.depsOf[k] {
			if seen[d] {
				continue
			}
			seen[d] = true
			base := d[strings.LastIndex(d, "module.")+1:]
			_ = base
			tail := regexp.MustCompile(`^(module\.[^.]+\.)*`).ReplaceAllString(d, "")
			if !regexp.MustCompile(`^(var|local|output|module|data)\.`).MatchString(tail) {
				out[d] = true
			} else {
				go1(d)
			}
		}
	}
	go1(from)
	return keysOf(out)
}

var ipSeq = 0

func (r *run) gen(k string, sc *resSchema, addr string, v map[string]cty.Value) any {
	h := uint32(2166136261)
	for _, c := range []byte(addr + k + fmt.Sprint(r.seq)) {
		h = (h ^ uint32(c)) * 16777619
	}
	nm := ""
	if n, ok := v["name"]; ok {
		u, _ := n.Unmark()
		if u.IsKnown() && !u.IsNull() && u.Type() == cty.String {
			nm = u.AsString()
		}
	}
	switch k {
	case "id":
		return fmt.Sprintf("%s-%06x", sc.Prefix, h&0xffffff)
	case "private_ip":
		return fmt.Sprintf("10.20.%d.%d", h>>8&3+1, h%200+10)
	case "public_ip", "ip", "address":
		return fmt.Sprintf("203.0.113.%d", h%200+10)
	case "endpoint", "hostname":
		return fmt.Sprintf("%s.%s.harbour.example", nm, sc.Prefix)
	case "url":
		return fmt.Sprintf("https://%s.%s.harbour.example", nm, sc.Prefix)
	case "password":
		return fmt.Sprintf("%08x%08x", h, h*2654435761)
	case "created_at":
		return "2026-12-25T06:00:00Z"
	case "port":
		return 5432
	}
	return fmt.Sprintf("%s-%x", k, h&0xffff)
}

func (r *run) plan1(m *module, b *hclsyntax.Block, ty, name, addr string, key any, v map[string]cty.Value, sc *resSchema, pd, cbd bool, ign map[string]bool) (cty.Value, bool) {
	c := &change{Addr: addr, Module: m.path, Type: ty, Name: name, Key: key, CBD: cbd, Unknown: []string{}, Sensitive: []string{}, Forces: []string{}}
	c.Deps = r.resDeps(r.stack[len(r.stack)-1])
	st := r.state[addr]
	for _, mv := range r.allMoved() {
		if to := mv[1]; st == nil && (addr == to || strings.HasPrefix(addr, to+"[") || strings.HasPrefix(addr, to+".")) {
			from := mv[0] + strings.TrimPrefix(addr, to)
			if o := r.state[from]; o != nil {
				st = o
				c.Moved = from
				delete(r.state, from)
				st.Addr = addr
				r.state[addr] = st
			}
		}
	}
	for _, im := range r.allImports() {
		if st == nil && im[0] == addr {
			cl := r.in.Cloud[im[1]]
			if cl == nil {
				r.err("Cannot import non-existent remote object", fmt.Sprintf("While attempting to import an existing object to %q, the provider detected that no object exists with the given id. Only pre-existing objects can be imported; check that the id is correct and that it is associated with the provider's configured region or endpoint, or use \"tofu apply\" to create a new remote object for this resource.", addr), nil)
				return cty.DynamicVal, false
			}
			at := M{}
			for k, x := range cl {
				if sc.Attrs[k] != nil {
					at[k] = x
				}
			}
			st = &inst{Addr: addr, Module: m.path, Mode: "managed", Type: ty, Name: name, Key: key, Attrs: at}
			c.Import = im[1]
			r.state[addr] = st
		}
	}
	after := M{}
	for k, x := range v {
		if _, mk := x.UnmarkDeep(); len(mk) > 0 || sc.Attrs[k].Sensitive {
			c.Sensitive = append(c.Sensitive, k)
		}
		u, _ := x.UnmarkDeep()
		after[k] = fromCty(u)
	}
	sort.Strings(c.Sensitive)
	c.Action = "create"
	if r.in.Destroy {
		if st == nil {
			return cty.DynamicVal, true
		}
		o := map[string]cty.Value{}
		for k, a := range sc.Attrs {
			o[k] = toCty(st.Attrs[k], r.ctyType(a))
		}
		return cty.ObjectVal(o), true
	}
	if st != nil {
		c.Before = st.Attrs
		c.Action = "no-op"
		for _, k := range keysOf(sc.Attrs) {
			a := sc.Attrs[k]
			if a.Computed && empty(after[k]) {
				after[k] = st.Attrs[k]
				continue
			}
			if ign[k] || ign["*"] {
				after[k] = st.Attrs[k]
				continue
			}
			if empty(after[k]) && empty(st.Attrs[k]) {
				after[k] = st.Attrs[k]
				continue
			}
			if !same(normal(after[k]), normal(st.Attrs[k])) {
				if c.Action == "no-op" {
					c.Action = "update"
				}
				if a.ForceNew {
					c.Action = "replace"
					c.Forces = append(c.Forces, k)
				}
			}
		}
		if st.Tainted {
			c.Action, c.Reason = "replace", "tainted"
		}
		for _, x := range r.in.Replace {
			if x == addr {
				c.Action, c.Reason = "replace", "requested"
			}
		}
	}
	tgt := len(r.in.Targets) == 0
	for _, t := range r.in.Targets {
		if addr == t || strings.HasPrefix(addr, t+"[") || strings.HasPrefix(addr, t+".") {
			tgt = true
		}
	}
	if !tgt {
		if st == nil {
			o := map[string]cty.Value{}
			for k, a := range sc.Attrs {
				o[k] = cty.UnknownVal(r.ctyType(a))
			}
			return cty.ObjectVal(o), true
		}
		c.Action = "no-op"
		after = st.Attrs
	}
	if pd && c.Action == "replace" {
		r.err("Instance cannot be destroyed", fmt.Sprintf("Resource %s has lifecycle.prevent_destroy set, but the plan calls for this resource to be destroyed. To avoid this error and continue with the plan, either disable lifecycle.prevent_destroy or reduce the scope of the plan using the -target option.", addr), b.DefRange().Ptr())
		return cty.DynamicVal, false
	}
	if c.Action == "create" || c.Action == "replace" {
		for _, k := range keysOf(sc.Attrs) {
			a := sc.Attrs[k]
			if a.Computed && a.Block == nil {
				if u, _ := v[k].Unmark(); u.IsKnown() && u.IsNull() {
					after[k] = unk
				}
			}
		}
	}
	if r.in.Apply && c.Action != "no-op" {
		if r.failed {
			return cty.DynamicVal, false
		}
		for _, d := range c.Deps {
			_ = d
		}
		if msg := r.in.Fail[addr]; msg != "" {
			r.failed = true
			r.err(msg, "", b.DefRange().Ptr())
			r.events = append(r.events, M{"addr": addr, "action": c.Action, "failed": true, "secs": sc.Secs})
			return cty.DynamicVal, false
		}
		old := ""
		if st != nil {
			old, _ = st.Attrs["id"].(string)
		}
		for _, k := range keysOf(after) {
			if after[k] == unk {
				r.seq++
				after[k] = r.gen(k, sc, addr, v)
			}
		}
		id, _ := after["id"].(string)
		c.ID = id
		r.events = append(r.events, M{"addr": addr, "action": c.Action, "id": id, "old": old, "secs": sc.Secs, "cbd": cbd, "attrs": after, "type": ty})
	}
	for _, k := range keysOf(after) {
		if hasUnk(after[k]) {
			c.Unknown = append(c.Unknown, k)
		}
	}
	c.After = after
	r.changes = append(r.changes, c)
	if r.in.Apply {
		r.newst = append(r.newst, &inst{Addr: addr, Module: m.path, Mode: "managed", Type: ty, Name: name, Key: key, Attrs: after, Deps: c.Deps})
	}
	r.seen["keep:"+addr] = true
	o := map[string]cty.Value{}
	for k, a := range sc.Attrs {
		x := v[k]
		if a.Block != nil {
			o[k] = x
			continue
		}
		if after[k] == unk {
			x = cty.UnknownVal(r.ctyType(a))
		} else if !hasUnk(after[k]) {
			x = toCty(after[k], r.ctyType(a))
			if _, mk := v[k].Unmark(); len(mk) > 0 {
				x = x.WithMarks(mk)
			}
		}
		if a.Sensitive {
			x = x.Mark("s")
		}
		o[k] = x
	}
	return cty.ObjectVal(o), true
}
func normal(v any) any { // null and missing are the same inside blocks
	switch x := v.(type) {
	case M:
		o := M{}
		for k, y := range x {
			if !empty(y) {
				o[k] = normal(y)
			}
		}
		return o
	case []any:
		o := []any{}
		for _, y := range x {
			o = append(o, normal(y))
		}
		return o
	case int:
		return float64(x)
	}
	return v
}
func (r *run) allMoved() [][2]string {
	o := [][2]string{}
	for _, m := range r.mods {
		for _, x := range m.moved {
			if m.path != "" {
				x = [2]string{m.path + "." + x[0], m.path + "." + x[1]}
			}
			o = append(o, x)
		}
	}
	return o
}
func (r *run) allImports() [][2]string { return r.root.imports }

/* ---- the run ---- */
func parseVal(s string) cty.Value {
	x, d := hclsyntax.ParseExpression([]byte(s), "var", hcl.InitialPos)
	if !d.HasErrors() {
		if v, d := x.Value(nil); !d.HasErrors() {
			return v
		}
	}
	return cty.StringVal(s)
}
func newRun(a *tofuIn) *run {
	r := &run{in: a, parser: map[string]*hcl.File{}, state: map[string]*inst{}, depsOf: map[string]map[string]bool{}, seen: map[string]bool{}, seq: a.Seq, outputs: map[string]cty.Value{}}
	if a.Workspace == "" {
		a.Workspace = "default"
	}
	for _, s := range a.State {
		c := *s
		r.state[s.Addr] = &c
	}
	return r
}
func (r *run) setup() {
	a := r.in
	r.root = r.load("", "")
	set := func(k string, v cty.Value, file string) {
		if r.root.vars[k] == nil {
			r.diags = append(r.diags, &hcl.Diagnostic{Severity: hcl.DiagWarning, Summary: "Value for undeclared variable", Detail: fmt.Sprintf("The root module does not declare a variable named %q but a value was found in file %q. If you meant to use this value, add a \"variable\" block to the configuration.", k, file)})
			return
		}
		r.root.args[k] = v
	}
	tv := []string{}
	for n := range a.Files {
		if n == "terraform.tfvars" || (strings.HasSuffix(n, ".auto.tfvars") && !strings.Contains(n, "/")) {
			tv = append(tv, n)
		}
	}
	sort.Slice(tv, func(i, j int) bool { return tv[i] == "terraform.tfvars" || (tv[j] != "terraform.tfvars" && tv[i] < tv[j]) })
	load := func(n string) {
		f, d := hclsyntax.ParseConfig([]byte(a.Files[n]), n, hcl.InitialPos)
		r.parser[n] = f
		if r.add(d) {
			return
		}
		at, _ := f.Body.JustAttributes()
		for k, x := range at {
			v, d := x.Expr.Value(nil)
			if !r.add(d) {
				set(k, v, n)
			}
		}
	}
	for _, n := range tv {
		load(n)
	}
	if fl, ok := a.Vars["\x00files"].([]any); ok {
		for _, n := range fl {
			load(n.(string))
		}
	}
	for k, v := range a.Vars {
		if k[0] == 0 {
			continue
		}
		if s, ok := v.(string); ok {
			x := cty.StringVal(s)
			if b := r.root.vars[k]; b != nil {
				if t := attr(b, "type"); t != nil && hcl.ExprAsKeyword(t.Expr) != "string" {
					x = parseVal(s)
				}
			}
			r.root.args[k] = x
		} else {
			r.root.args[k] = toCty(v, cty.DynamicPseudoType)
		}
	}
}

func (r *run) diagOut() []M {
	out := []M{}
	for _, d := range r.diags {
		m := M{"summary": d.Summary, "detail": d.Detail, "severity": "error"}
		if d.Severity == hcl.DiagWarning {
			m["severity"] = "warning"
		}
		if d.Subject != nil {
			m["file"], m["line"] = d.Subject.Filename, d.Subject.Start.Line
			lines := strings.Split(r.in.Files[d.Subject.Filename], "\n")
			if l := d.Subject.Start.Line; l >= 1 && l <= len(lines) {
				m["code"] = lines[l-1]
			}
			if f := r.parser[d.Subject.Filename]; f != nil {
				if b, ok := f.Body.(*hclsyntax.Body); ok {
					for _, x := range b.Blocks {
						if x.Range().ContainsPos(d.Subject.Start) || x.Range().Start == d.Subject.Start {
							s := x.Type
							for _, l := range x.Labels {
								s += fmt.Sprintf(" %q", l)
							}
							m["in"] = s
						}
					}
				}
			}
			if d.Expression != nil && d.EvalContext != nil {
				vals := []string{}
				for _, t := range d.Expression.Variables() {
					v, x := t.TraverseAbs(d.EvalContext)
					if !x.HasErrors() {
						src := string(t.SourceRange().SliceBytes([]byte(r.in.Files[d.Subject.Filename])))
						w := ""
						u, mk := v.Unmark()
						switch {
						case len(mk) > 0:
							w = "has a sensitive value"
						case !u.IsKnown():
							w = "will be known only after apply"
						case u.IsNull():
							w = "is null"
						case u.Type().IsPrimitiveType():
							j, _ := json.Marshal(fromCty(u))
							w = "is " + string(j)
						default:
							w = "is " + u.Type().FriendlyName()
							if u.CanIterateElements() {
								w += fmt.Sprintf(" with %d elements", u.LengthInt())
							}
						}
						vals = append(vals, src+" "+w)
					}
				}
				m["vals"] = vals
			}
		}
		out = append(out, m)
	}
	return out
}

func tofuPlan(in []byte) (any, error) {
	a := &tofuIn{}
	if err := json.Unmarshal(in, a); err != nil {
		return nil, err
	}
	if a.Fmt {
		o := M{}
		for n, s := range a.Files {
			if strings.HasSuffix(n, ".tf") || strings.HasSuffix(n, ".tfvars") || strings.HasSuffix(n, ".hcl") {
				if _, d := hclsyntax.ParseConfig([]byte(s), n, hcl.InitialPos); d.HasErrors() {
					r := newRun(a)
					r.diags = d
					return M{"diags": r.diagOut()}, nil
				}
				if f := string(hclwrite.Format([]byte(s))); f != s {
					o[n] = f
				}
			}
		}
		return M{"changed": o}, nil
	}
	if a.Test {
		return tofuTest(a), nil
	}
	r := newRun(a)
	r.setup()
	if a.Eval != "" {
		x, d := hclsyntax.ParseExpression([]byte(a.Eval), "<console-input>", hcl.InitialPos)
		a.Files["<console-input>"] = a.Eval
		if r.add(d) {
			return M{"diags": r.diagOut()}, nil
		}
		r.diags = nil
		v, ok := r.eval(r.root, x, nil)
		if !ok {
			return M{"diags": r.diagOut()}, nil
		}
		if _, mk := v.UnmarkDeep(); len(mk) > 0 {
			return M{"text": "(sensitive value)"}, nil
		}
		return M{"text": show(fromCty(v), 0, v.Type())}, nil
	}
	if !r.diags.HasErrors() {
		if a.Validate { // values that only exist at plan time are unknown here
			for n, b := range r.root.vars {
				if _, ok := r.root.args[n]; !ok && attr(b, "default") == nil {
					t := cty.DynamicPseudoType
					if x := attr(b, "type"); x != nil {
						t, _ = typeexpr.TypeConstraint(x.Expr)
						t = t.WithoutOptionalAttributesDeep()
					}
					r.root.args[n] = cty.UnknownVal(t)
				}
			}
		}
		r.walk(r.root)
	}
	// what is in the state but no longer in the configuration
	forget := map[string]bool{}
	for k, f := range r.root.removed {
		forget[k] = f
	}
	dels := []*change{}
	if !r.diags.HasErrors() || a.Apply {
		for _, k := range keysOf(r.state) {
			s := r.state[k]
			if r.seen["keep:"+k] && !a.Destroy {
				continue
			}
			tgt := len(a.Targets) == 0
			for _, t := range a.Targets {
				tgt = tgt || k == t || strings.HasPrefix(k, t+"[") || strings.HasPrefix(k, t+".")
			}
			base := s.Type + "." + s.Name
			if !tgt || (a.Apply && r.diags.HasErrors()) {
				if a.Apply {
					r.newst = append(r.newst, s)
				}
				continue
			}
			c := &change{Addr: k, Module: s.Module, Type: s.Type, Name: s.Name, Key: s.Key, Action: "delete", Before: s.Attrs, Unknown: []string{}, Sensitive: []string{}, Forces: []string{}, Deps: s.Deps}
			if sc := a.Schemas[s.Type]; sc != nil {
				for n, x := range sc.Attrs {
					if x.Sensitive {
						c.Sensitive = append(c.Sensitive, n)
					}
				}
			}
			var cfg *module
			for _, m := range r.mods {
				if m.path == s.Module {
					cfg = m
				}
			}
			if f, ok := forget[k]; ok && f {
				c.Action = "forget"
			} else if a.Destroy {
				c.Reason = ""
			} else if cfg == nil {
				c.Reason = fmt.Sprintf("because %s is not in configuration", s.Module)
			} else if cfg.res[base] == nil {
				c.Reason = fmt.Sprintf("because %s is not in configuration", base)
			} else if s.Key != nil {
				if _, n := s.Key.(float64); n {
					c.Reason = fmt.Sprintf("because index [%v] is out of range for count", s.Key)
				} else {
					c.Reason = fmt.Sprintf("because key [%q] is not in for_each map", s.Key)
				}
			} else {
				c.Reason = "because resource uses count or for_each"
			}
			if cfg != nil && cfg.res[base] != nil {
				if pd, _, _, _ := life(cfg.res[base], r); pd {
					r.err("Instance cannot be destroyed", fmt.Sprintf("Resource %s has lifecycle.prevent_destroy set, but the plan calls for this resource to be destroyed. To avoid this error and continue with the plan, either disable lifecycle.prevent_destroy or reduce the scope of the plan using the -target option.", k), cfg.res[base].DefRange().Ptr())
				}
			}
			dels = append(dels, c)
		}
	}
	// a thing goes before the things it depends on
	ord := []*change{}
	done := map[string]bool{}
	var visit func(c *change)
	visit = func(c *change) {
		if done[c.Addr] {
			return
		}
		done[c.Addr] = true
		for _, d := range dels {
			for _, x := range d.Deps {
				if x == c.Addr || strings.HasPrefix(c.Addr, x+"[") {
					visit(d)
				}
			}
		}
		ord = append(ord, c)
	}
	for _, c := range dels {
		visit(c)
	}
	if a.Apply && !r.diags.HasErrors() {
		ev := []M{}
		for _, c := range ord {
			if c.Action == "delete" {
				sc := 1
				if x := a.Schemas[c.Type]; x != nil {
					sc = x.Secs
				}
				ev = append(ev, M{"addr": c.Addr, "action": "delete", "id": c.Before["id"], "secs": sc, "type": c.Type})
			}
		}
		r.events = append(ev, r.events...)
	}
	r.changes = append(r.changes, ord...)
	outs := M{}
	for k, v := range r.outputs {
		_, mk := v.UnmarkDeep()
		u, _ := v.UnmarkDeep()
		outs[k] = M{"value": fromCty(u), "sensitive": len(mk) > 0}
	}
	res := M{"diags": r.diagOut(), "changes": r.changes, "outputs": outs, "ok": !r.diags.HasErrors(), "unk": unk}
	if a.Apply {
		if r.diags.HasErrors() { // keep what is not touched
			have := map[string]bool{}
			for _, s := range r.newst {
				have[s.Addr] = true
			}
			for _, k := range keysOf(r.state) {
				if !have[k] {
					r.newst = append(r.newst, r.state[k])
				}
			}
		}
		if r.newst == nil {
			r.newst = []*inst{}
		}
		if r.events == nil {
			r.events = []M{}
		}
		res["state"], res["events"], res["seq"] = r.newst, r.events, r.seq
	}
	res["text"] = planText(r, a)
	return res, nil
}

func tofuTest(a *tofuIn) any {
	out := []M{}
	names := []string{}
	for n := range a.Files {
		if strings.HasSuffix(n, ".tftest.hcl") {
			names = append(names, n)
		}
	}
	sort.Strings(names)
	for _, n := range names {
		f, d := hclsyntax.ParseConfig([]byte(a.Files[n]), n, hcl.InitialPos)
		fr := M{"file": n, "runs": []M{}}
		if d.HasErrors() {
			r := newRun(a)
			r.diags = d
			fr["diags"] = r.diagOut()
			out = append(out, fr)
			continue
		}
		body := f.Body.(*hclsyntax.Body)
		common := map[string]cty.Value{}
		vb := func(b *hclsyntax.Block, into map[string]cty.Value) {
			for k, x := range b.Body.Attributes {
				v, _ := x.Expr.Value(nil)
				into[k] = v
			}
		}
		for _, b := range body.Blocks {
			if b.Type == "variables" {
				vb(b, common)
			}
		}
		runs := []M{}
		var st []*inst
		for _, b := range body.Blocks {
			if b.Type != "run" {
				continue
			}
			c := *a
			c.State, c.Test, c.Vars = st, false, map[string]any{}
			cmd := "apply"
			if x := attr(b, "command"); x != nil {
				cmd = hcl.ExprAsKeyword(x.Expr)
			}
			c.Apply = cmd == "apply"
			r := newRun(&c)
			r.setup()
			r.parser[n] = f
			for k, v := range common {
				r.root.args[k] = v
			}
			expect := map[string]bool{}
			if x := attr(b, "expect_failures"); x != nil {
				l, _ := hcl.ExprList(x.Expr)
				for _, e := range l {
					t, _ := hcl.AbsTraversalForExpr(e)
					expect[string(t.SourceRange().SliceBytes([]byte(a.Files[n])))] = true
				}
			}
			for _, x := range b.Body.Blocks {
				if x.Type == "variables" {
					vb(x, r.root.args)
				}
			}
			r.walk(r.root)
			pass := !r.diags.HasErrors()
			if len(expect) > 0 {
				hit := false
				for _, d := range r.diags {
					hit = hit || d.Summary == "Invalid value for variable"
				}
				pass = hit
				if hit {
					r.diags = nil
				} else {
					r.diags = append(r.diags, &hcl.Diagnostic{Severity: hcl.DiagError, Summary: "Missing expected failure", Detail: fmt.Sprintf("The checkable object, %s, was expected to report an error but did not.", keysOf(expect)[0]), Subject: attr(b, "expect_failures").Expr.Range().Ptr()})
				}
			} else if pass {
				oo := map[string]cty.Value{}
				for k, v := range r.outputs {
					oo[k], _ = v.UnmarkDeep()
				}
				for _, x := range b.Body.Blocks {
					if x.Type == "assert" && !r.assert(r.root, x, "Test assertion failed", hcl.DiagError, map[string]cty.Value{"output": cty.ObjectVal(oo)}) {
						pass = false
					}
				}
				st = r.newst
			}
			runs = append(runs, M{"name": b.Labels[0], "pass": pass, "diags": r.diagOut()})
		}
		fr["runs"] = runs
		out = append(out, fr)
	}
	return M{"tests": out}
}

/* ---- printing ---- */
func show(v any, ind int, t cty.Type) string {
	pad := strings.Repeat(" ", ind)
	switch x := v.(type) {
	case nil:
		return "null"
	case string:
		if x == unk {
			return "(known after apply)"
		}
		if strings.Contains(x, "\n") {
			s := "<<-EOT\n"
			for _, l := range strings.Split(strings.TrimSuffix(x, "\n"), "\n") {
				s += pad + "    " + l + "\n"
			}
			return s + pad + "EOT"
		}
		return fmt.Sprintf("%q", x)
	case bool:
		return fmt.Sprint(x)
	case float64, int:
		b, _ := json.Marshal(x)
		return string(b)
	case []any:
		o, c := "[", "]"
		if t != cty.NilType && t.IsSetType() {
			o, c = "toset([", "])"
		} else if t != cty.NilType && t.IsListType() {
			o, c = "tolist([", "])"
		}
		if len(x) == 0 {
			return o + c
		}
		s := o + "\n"
		for _, y := range x {
			s += pad + "  " + show(y, ind+2, cty.NilType) + ",\n"
		}
		return s + pad + c
	case M:
		if len(x) == 0 {
			return "{}"
		}
		o, c := "{", "}"
		if t != cty.NilType && t.IsMapType() {
			o, c = "tomap({", "})"
		}
		s := o + "\n"
		w := 0
		for k := range x {
			if len(quoteKey(k)) > w {
				w = len(quoteKey(k))
			}
		}
		for _, k := range keysOf(x) {
			s += fmt.Sprintf("%s  %q = %s\n", pad, k, show(x[k], ind+2, cty.NilType))
		}
		return s + pad + c
	}
	return fmt.Sprint(v)
}

var plain = regexp.MustCompile(`^[A-Za-z_][\w-]*$`)

func quoteKey(k string) string {
	if plain.MatchString(k) {
		return k
	}
	return fmt.Sprintf("%q", k)
}

func block(b *strings.Builder, ind int, sign string, v any, open string) {
	pad := strings.Repeat(" ", ind)
	switch x := v.(type) {
	case []any:
		if len(x) == 0 {
			b.WriteString("[]")
			return
		}
		b.WriteString("[\n")
		for _, y := range x {
			b.WriteString(pad + "  " + sign + " ")
			block(b, ind+4, sign, y, "")
			b.WriteString(",\n")
		}
		b.WriteString(pad + "]")
	case M:
		if len(x) == 0 {
			b.WriteString("{}")
			return
		}
		b.WriteString("{\n")
		w := 0
		for k := range x {
			if len(fmt.Sprintf("%q", k)) > w {
				w = len(fmt.Sprintf("%q", k))
			}
		}
		for _, k := range keysOf(x) {
			fmt.Fprintf(b, "%s  %s %-*s = ", pad, sign, w, fmt.Sprintf("%q", k))
			block(b, ind+4, sign, x[k], "")
			b.WriteString("\n")
		}
		b.WriteString(pad + "}")
	default:
		b.WriteString(show(v, ind, cty.NilType))
	}
}

func attrsText(b *strings.Builder, ind int, sc map[string]*attrSchema, c *change, before, after M, sens []string, top bool) {
	pad := strings.Repeat(" ", ind)
	names, blocks := []string{}, []string{}
	for _, k := range keysOf(sc) {
		if sc[k].Block != nil {
			blocks = append(blocks, k)
		} else {
			names = append(names, k)
		}
	}
	type row struct{ sign, k string }
	rows, hidden, w := []row{}, 0, 0
	for _, k := range names {
		x, y := before[k], after[k]
		s := " "
		switch {
		case before == nil:
			if empty(y) {
				continue
			}
			s = "+"
		case after == nil:
			if empty(x) {
				continue
			}
			s = "-"
		case same(normal(x), normal(y)) || (empty(x) && empty(y)):
			if !empty(x) && !(top && in(k, "id", "name")) {
				hidden++
			}
			if empty(x) || !(top && in(k, "id", "name")) {
				continue
			}
		case empty(x):
			s = "+"
		case empty(y):
			s = "-"
		default:
			s = "~"
		}
		rows = append(rows, row{s, k})
		if len(k) > w {
			w = len(k)
		}
	}
	for _, r := range rows {
		x, y := before[r.k], after[r.k]
		fmt.Fprintf(b, "%s%s %-*s = ", pad, r.sign, w, r.k)
		if in(r.k, sens...) {
			b.WriteString("(sensitive value)")
		} else {
			switch r.sign {
			case "+":
				block(b, ind+2, "+", y, "")
			case " ":
				b.WriteString(show(x, ind+2, cty.NilType))
			case "-":
				block(b, ind+2, "-", x, "")
				b.WriteString(" -> null")
			default:
				diff(b, ind+2, x, y)
			}
		}
		if in(r.k, c.Forces...) && top {
			b.WriteString(" # forces replacement")
		}
		b.WriteString("\n")
	}
	if hidden > 0 {
		s := "s"
		if hidden == 1 {
			s = ""
		}
		fmt.Fprintf(b, "%s  # (%d unchanged attribute%s hidden)\n", pad, hidden, s)
	}
	for _, k := range blocks {
		bl, _ := before[k].([]any)
		al, _ := after[k].([]any)
		un := 0
		if len(bl)+len(al) == 0 {
			continue
		}
		hb := 0
		matched := map[int]bool{}
		out := func(sign string, x, y any, f string) {
			if hb == 0 {
				b.WriteString("\n")
			}
			hb++
			fmt.Fprintf(b, "%s%s %s {", pad, sign, k)
			if f != "" {
				b.WriteString(" # forces replacement")
			}
			b.WriteString("\n")
			xm, _ := x.(M)
			ym, _ := y.(M)
			attrsText(b, ind+4, sc[k].Block, c, xm, ym, nil, false)
			fmt.Fprintf(b, "%s  }\n", pad)
		}
		force := ""
		if in(k, c.Forces...) {
			force = "x"
		}
		rest := []any{}
		for _, y := range al {
			hit := false
			for i, x := range bl {
				if !matched[i] && same(normal(x), normal(y)) {
					matched[i], hit = true, true
					un++
					break
				}
			}
			if !hit {
				rest = append(rest, y)
			}
		}
		for i, x := range bl {
			if !matched[i] {
				if len(bl) == 1 && len(al) == 1 {
					out("~", x, al[0], force)
					rest = nil
				} else {
					out("-", x, nil, force)
				}
			}
		}
		for _, y := range rest {
			out("+", nil, y, force)
		}
		if un > 0 {
			s := "s"
			if un == 1 {
				s = ""
			}
			fmt.Fprintf(b, "\n%s  # (%d unchanged block%s hidden)\n", pad, un, s)
		}
	}
}
func diff(b *strings.Builder, ind int, x, y any) {
	pad := strings.Repeat(" ", ind)
	xm, ok1 := x.(M)
	ym, ok2 := y.(M)
	if ok1 && ok2 {
		b.WriteString("{\n")
		all := M{}
		w := 0
		for k := range xm {
			all[k] = 1
		}
		for k := range ym {
			all[k] = 1
		}
		for k := range all {
			if len(k)+2 > w {
				w = len(k) + 2
			}
		}
		hid := 0
		for _, k := range keysOf(all) {
			p, ph := xm[k]
			q, qh := ym[k]
			if ph && qh && same(p, q) {
				hid++
				continue
			}
			s, t := "~", show(p, ind+4, cty.NilType)+" -> "+show(q, ind+4, cty.NilType)
			if !ph {
				s, t = "+", show(q, ind+4, cty.NilType)
			} else if !qh {
				s, t = "-", show(p, ind+4, cty.NilType)+" -> null"
			}
			fmt.Fprintf(b, "%s  %s %-*s = %s\n", pad, s, w, fmt.Sprintf("%q", k), t)
		}
		if hid > 0 {
			s := "s"
			if hid == 1 {
				s = ""
			}
			fmt.Fprintf(b, "%s    # (%d unchanged element%s hidden)\n", pad, hid, s)
		}
		b.WriteString(pad + "}")
		return
	}
	xl, ok1 := x.([]any)
	yl, ok2 := y.([]any)
	if ok1 && ok2 {
		b.WriteString("[\n")
		has := func(l []any, v any) bool {
			for _, z := range l {
				if same(z, v) {
					return true
				}
			}
			return false
		}
		for _, v := range xl {
			if !has(yl, v) {
				fmt.Fprintf(b, "%s  - %s,\n", pad, show(v, ind+4, cty.NilType))
			} else {
				fmt.Fprintf(b, "%s    %s,\n", pad, show(v, ind+4, cty.NilType))
			}
		}
		for _, v := range yl {
			if !has(xl, v) {
				fmt.Fprintf(b, "%s  + %s,\n", pad, show(v, ind+4, cty.NilType))
			}
		}
		b.WriteString(pad + "]")
		return
	}
	b.WriteString(show(x, ind, cty.NilType) + " -> " + show(y, ind, cty.NilType))
}

func planText(r *run, a *tofuIn) string {
	var b strings.Builder
	cnt := map[string]int{}
	list := append([]*change{}, r.changes...)
	sort.SliceStable(list, func(i, j int) bool {
		if (list[i].Module == "") != (list[j].Module == "") {
			return list[i].Module == ""
		}
		return list[i].Addr < list[j].Addr
	})
	imp := 0
	legend := map[string]bool{}
	for _, c := range list {
		cnt[c.Action]++
		if c.Import != "" {
			imp++
		}
		legend[c.Action] = true
		if c.Action == "replace" && c.CBD {
			legend["cbd"] = true
		} else if c.Action == "replace" {
			legend["dbc"] = true
		}
	}
	vis := false
	for _, c := range list {
		if c.Action != "no-op" || c.Moved != "" || c.Import != "" {
			vis = true
		}
	}
	if vis {
		if cnt["create"]+cnt["update"]+cnt["replace"]+cnt["delete"] > 0 {
			b.WriteString("OpenTofu used the selected providers to generate the following execution\nplan. Resource actions are indicated with the following symbols:\n")
			for _, l := range [][2]string{{"create", "  + create"}, {"update", "  ~ update in-place"}, {"delete", "  - destroy"}, {"dbc", "-/+ destroy and then create replacement"}, {"cbd", "+/- create replacement and then destroy"}} {
				if legend[l[0]] {
					b.WriteString(l[1] + "\n")
				}
			}
			b.WriteString("\n")
		}
		b.WriteString("OpenTofu will perform the following actions:\n")
	}
	for _, c := range list {
		if c.Action == "no-op" && c.Moved == "" && c.Import == "" {
			continue
		}
		sc := a.Schemas[c.Type]
		sign, what := "", ""
		switch c.Action {
		case "create":
			sign, what = "  + ", "will be created"
		case "update":
			sign, what = "  ~ ", "will be updated in-place"
		case "delete":
			sign, what = "  - ", "will be destroyed"
		case "forget":
			sign, what = "  . ", "will be removed from the OpenTofu state but will not be destroyed"
		case "replace":
			sign, what = "-/+ ", "must be replaced"
			if c.CBD {
				sign = "+/- "
			}
			if c.Reason == "tainted" {
				what = "is tainted, so it must be replaced"
			} else if c.Reason == "requested" {
				what = "will be replaced, as requested"
			}
		default:
			sign, what = "    ", "has moved to "+c.Addr
			if c.Import != "" {
				what = "will be imported"
			}
		}
		b.WriteString("\n")
		if c.Moved != "" && c.Action == "no-op" {
			fmt.Fprintf(&b, "  # %s %s\n", c.Moved, what)
		} else {
			fmt.Fprintf(&b, "  # %s %s\n", c.Addr, what)
			if c.Moved != "" {
				fmt.Fprintf(&b, "  # (moved from %s)\n", c.Moved)
			}
			if c.Import != "" && c.Action != "no-op" {
				fmt.Fprintf(&b, "  # (imported from %q)\n", c.Import)
			}
		}
		if c.Action == "delete" && c.Reason != "" {
			fmt.Fprintf(&b, "  # (%s)\n", c.Reason)
		}
		fmt.Fprintf(&b, "%sresource %q %q {\n", sign, c.Type, c.Name)
		be, af := c.Before, c.After
		if c.Action == "delete" {
			af = nil
		}
		if c.Action == "forget" {
			af = be
		}
		if c.Action == "create" {
			be = nil
		}
		if sc != nil {
			attrsText(&b, 6, sc.Attrs, c, be, af, c.Sensitive, true)
		}
		b.WriteString("    }\n")
	}
	add, chg, del := cnt["create"]+cnt["replace"], cnt["update"], cnt["delete"]+cnt["replace"]
	ol := outText(r, a)
	if !vis && ol == "" {
		return "No changes. Your infrastructure matches the configuration.\n\nOpenTofu has compared your real infrastructure against your configuration and\nfound no differences, so no changes are needed.\n"
	}
	if vis {
		s := ""
		if imp > 0 {
			s = fmt.Sprintf("%d to import, ", imp)
		}
		fmt.Fprintf(&b, "\nPlan: %s%d to add, %d to change, %d to destroy.", s, add, chg, del)
		if cnt["forget"] > 0 {
			fmt.Fprintf(&b, " %d to forget.", cnt["forget"])
		}
		b.WriteString("\n")
	}
	if ol != "" {
		b.WriteString("\nChanges to Outputs:\n" + ol)
		if !vis {
			b.WriteString("\nYou can apply this plan to save these new output values to the OpenTofu\nstate, without changing any real infrastructure.\n")
		}
	}
	return b.String()
}
var outKey = regexp.MustCompile(`^"([A-Za-z_][\w-]*)" =`)

func outText(r *run, a *tofuIn) string {
	var b strings.Builder
	w := 0
	all := M{}
	for k := range r.outputs {
		all[k] = 1
	}
	for k := range a.Outputs {
		all[k] = 1
	}
	for k := range all {
		if len(k) > w {
			w = len(k)
		}
	}
	for _, k := range keysOf(all) {
		old, had := a.Outputs[k]
		if m, ok := old.(M); ok {
			old = m["value"]
		}
		v, has := r.outputs[k]
		if a.Destroy {
			has = false
		}
		var nv any
		sens := false
		if has {
			_, mk := v.UnmarkDeep()
			sens = len(mk) > 0
			u, _ := v.UnmarkDeep()
			nv = fromCty(u)
		}
		if had && has && same(old, nv) {
			continue
		}
		s := "~"
		t := show(old, 4, cty.NilType) + " -> " + show(nv, 4, cty.NilType)
		if !had {
			s, t = "+", show(nv, 4, cty.NilType)
		} else if !has {
			s, t = "-", show(old, 4, cty.NilType)+" -> null"
		}
		if sens {
			t = "(sensitive value)"
		}
		if s != "~" {
			ls := strings.Split(t, "\n")
			for i := 1; i < len(ls); i++ {
				l := strings.TrimLeft(ls[i], " ")
				if l != "" && !strings.ContainsAny(l[:1], "}]") {
					l = outKey.ReplaceAllString(l, "$1 =")
					ls[i] = strings.Repeat(" ", len(ls[i])-len(strings.TrimLeft(ls[i], " "))) + s + " " + l
				}
			}
			t = strings.Join(ls, "\n")
		}
		if had || has {
			fmt.Fprintf(&b, "  %s %-*s = %s\n", s, w, k, t)
		}
	}
	return b.String()
}
