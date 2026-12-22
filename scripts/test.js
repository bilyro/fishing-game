// Bundles test/*.test.ts with esbuild and runs them under node:test.
const esbuild = require("esbuild");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "dockside-test-"));
const files = fs.readdirSync(path.join(root, "test")).filter((f) => f.endsWith(".test.ts"));
esbuild.buildSync({
  entryPoints: files.map((f) => path.join(root, "test", f)),
  bundle: true, platform: "node", format: "cjs", outdir: out, outExtension: { ".js": ".cjs" }, logLevel: "warning"
});
const run = spawnSync(process.execPath,
  ["--test", ...files.map((f) => path.join(out, f.replace(/\.ts$/, ".cjs")))],
  { stdio: "inherit", cwd: root });
fs.rmSync(out, { recursive: true, force: true });
process.exit(run.status === null ? 1 : run.status);
