# Pyodide (packed for offline use)

These files are Pyodide 0.29.5 (CPython 3.13 compiled to WebAssembly), from the
`pyodide` npm package, licensed under the Mozilla Public License 2.0
(https://github.com/pyodide/pyodide/blob/main/LICENSE). CPython itself is under
the Python Software Foundation License.

Each `py-*.js` file holds one file of the npm package as a string (text files)
or as base64 (the `.wasm` and the standard-library `.zip`), so the course can
run from a folder on disk with no web server and no internet.

To update: `npm pack pyodide@<version>`, unpack it, then run
`node tools/build-pyodide.js <unpacked>/package`.
