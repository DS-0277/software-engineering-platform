package main

import (
	"encoding/json"

	"cel.dev/cel-go/cel"
	"cel.dev/cel-go/ext"
)

// celEval runs one CEL expression, the language of Kubernetes admission policies
func celEval(in []byte) (any, error) {
	var a struct {
		Expr string
		Vars M
	}
	if err := json.Unmarshal(in, &a); err != nil {
		return nil, err
	}
	o := []cel.EnvOption{ext.Strings(), ext.Sets(), cel.OptionalTypes()}
	for k := range a.Vars {
		o = append(o, cel.Variable(k, cel.DynType))
	}
	env, err := cel.NewEnv(o...)
	if err != nil {
		return nil, err
	}
	ast, iss := env.Compile(a.Expr)
	if iss.Err() != nil {
		return nil, iss.Err()
	}
	p, err := env.Program(ast)
	if err != nil {
		return nil, err
	}
	v, _, err := p.Eval(a.Vars)
	if err != nil {
		return nil, err
	}
	return M{"value": v.Value()}, nil
}
