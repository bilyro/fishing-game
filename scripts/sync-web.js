// Populates www/ — the folder Capacitor's `cap sync` copies into the native
// iOS/Android projects — from the real build output. Not a build step itself:
// run `npm run build` first so js/game.js is current, then this just copies
// the three things a native shell needs (index.html, js/, assets/) into a
// dedicated directory, instead of pointing Capacitor at the repo root (which
// would bundle node_modules/, .git/, openspec/, and every .ts source file
// into the shipped app).
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const wwwDir = path.join(root, "www");

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });
fs.copyFileSync(path.join(root, "index.html"), path.join(wwwDir, "index.html"));
copyDir(path.join(root, "js"), path.join(wwwDir, "js"));
copyDir(path.join(root, "assets"), path.join(wwwDir, "assets"));

console.log("www/ synced from index.html, js/, assets/");
