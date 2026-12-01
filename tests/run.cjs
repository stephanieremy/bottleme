const { buildSync } = require("esbuild");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const path = require("node:path");

const outputDir = mkdtempSync(path.join(__dirname, "../node_modules/.bottleme-tests-"));
const outputFile = path.join(outputDir, "bottleDisplay.test.cjs");

try {
  buildSync({
    absWorkingDir: path.join(__dirname, ".."),
    entryPoints: ["tests/bottleDisplay.test.tsx"],
    outfile: outputFile,
    platform: "node",
    format: "cjs",
    bundle: true,
    jsx: "automatic",
    alias: { "react-native": "react-native-web" },
    resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".jsx", ".js", ".json"],
    external: ["react", "react-dom", "@tanstack/react-query"],
    loader: { ".js": "jsx", ".png": "dataurl" },
    sourcemap: "inline",
  });

  const result = spawnSync(process.execPath, ["--enable-source-maps", "--test", outputFile], {
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(outputDir, { recursive: true, force: true });
}
