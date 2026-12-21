// Zabalí runtime sandboxu (lib/sandbox/runtime) do jedného IIFE skriptu public/vendor/sandbox-runtime.js.
import { build } from "esbuild"

await build({
  entryPoints: ["lib/sandbox/runtime/index.ts"],
  outfile: "public/vendor/sandbox-runtime.js",
  bundle: true,
  format: "iife",
  target: "es2020",
  minify: true,
})
console.log("vendor: sandbox-runtime.js zbalený")
