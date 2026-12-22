// Dev-only build script: bundles src/*.ts (real ES modules) into the single
// committed js/game.js — plain, global-scope, dependency-free JS that
// index.html loads directly. Never run at play time; see README.md.
const esbuild = require("esbuild");
const fs = require("fs");

const watch = process.argv.includes("--watch");

// Rewrites index.html's <script src="js/game.js..."> with a fresh cache-
// busting version on every build (shrink-dock-and-fix-script-caching) — a
// browser that already cached game.js under its unversioned URL would keep
// running that exact cached copy indefinitely, since an ordinary page
// refresh doesn't reliably force a re-fetch of an already-cached script
// resource. This mirrors assets.ts's ASSET_VERSION approach for images, one
// file up: automatic on every build, nothing to remember to bump by hand.
function bustScriptCache() {
  const html = fs.readFileSync("index.html", "utf8");
  const busted = html.replace(
    /src="js\/game\.js(?:\?v=\d+)?"/,
    'src="js/game.js?v=' + Date.now() + '"'
  );
  fs.writeFileSync("index.html", busted);
}

/** @type {import('esbuild').BuildOptions} */
const options = {
  entryPoints: ["src/boot.ts"],
  bundle: true,
  outfile: "js/game.js",
  format: "iife",       // no ES module syntax in the output — file:// safe
  target: "es2020",
  platform: "browser",
  sourcemap: false,
  minify: true,          // three.js is most of the bundle
  legalComments: "eof",  // keeps three.js's MIT notice in the shipped file
  logLevel: "info",
  plugins: [
    {
      name: "bust-script-cache",
      setup(build) {
        // onEnd fires after every build in both one-shot and --watch mode,
        // so this one hook covers the initial build and every rebuild.
        build.onEnd(() => bustScriptCache());
      },
    },
  ],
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
