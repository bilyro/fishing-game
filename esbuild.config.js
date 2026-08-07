// Dev-only build script: bundles src/*.ts (real ES modules) into the single
// committed js/game.js — plain, global-scope, dependency-free JS that
// index.html loads directly. Never run at play time; see README.md.
const esbuild = require("esbuild");

const watch = process.argv.includes("--watch");

/** @type {import('esbuild').BuildOptions} */
const options = {
  entryPoints: ["src/boot.ts"],
  bundle: true,
  outfile: "js/game.js",
  format: "iife",       // no ES module syntax in the output — file:// safe
  target: "es2020",
  platform: "browser",
  sourcemap: false,
  legalComments: "none",
  logLevel: "info",
};

async function run() {
  if (watch) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
    console.log("watching for changes...");
  } else {
    await esbuild.build(options);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
