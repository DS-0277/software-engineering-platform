# Vendored libraries (Frameworks, Libraries & Tools course)

These let React and Vue code run live in lesson previews with no install and no network, from file:// and from GitHub Pages.

| File | What | Version | Licence |
| --- | --- | --- | --- |
| `react-src.js` | React + ReactDOM (client, flushSync, createPortal), bundled with esbuild as one script, stored as a text string | react 19.3.1, react-dom 19.3.1 | MIT (`LICENSE-react.txt`) |
| `vue-src.js` | Vue global build with the in-browser template compiler (`vue.global.prod.js`), plus `vue-router.global.prod.js` and `pinia.iife.prod.js`, stored as one text string | vue 3.5.48, vue-router 4.6.5, pinia 3.0.4 | MIT (`LICENSE-vue.txt`, `LICENSE-vue-router.txt`, `LICENSE-pinia.txt`) |
| `sucrase.js` | Sucrase `transform` (JSX, TypeScript and import syntax to plain JavaScript), bundled with esbuild | sucrase 3.35.1 | MIT (`LICENSE-sucrase.txt`) |

The React and Vue files are stored as strings (`window.FW_VENDOR.react`, `window.FW_VENDOR.vue`) because each preview runs in a sandboxed frame that cannot load local files; `fwengine.js` pastes the source into the frame.

To rebuild: `npm i react react-dom vue sucrase esbuild`, bundle an entry that sets `window.React` / `window.ReactDOM` (and `window.Sucrase = { transform }`) with `esbuild --bundle --minify --format=iife --define:process.env.NODE_ENV='"production"'`, then wrap the output with `JSON.stringify`.
