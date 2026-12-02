const { build } = require("esbuild");
const { spawnSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const path = require("node:path");

const nativeInterop = {
  name: "native-css-interop",
  setup(builder) {
    // Exercise the same style resolver as Android while rendering through React Native Web.
    builder.onResolve({ filter: /^\.\/api$/ }, ({ resolveDir }) => {
      if (resolveDir.endsWith(path.join("react-native-css-interop", "dist", "runtime"))) {
        return { path: path.join(resolveDir, "api.native.js") };
      }
    });
  },
};

async function run() {
  const outputDir = mkdtempSync(path.join(__dirname, "../node_modules/.bottleme-tests-"));
  const outputFile = path.join(outputDir, "bottleDisplay.test.cjs");

  try {
    await build({
      absWorkingDir: path.join(__dirname, ".."),
      entryPoints: ["tests/bottleDisplay.test.tsx"],
      outfile: outputFile,
      platform: "node",
      format: "cjs",
      bundle: true,
      jsx: "automatic",
      jsxImportSource: "nativewind",
      alias: { "react-native": "react-native-web" },
      resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".jsx", ".js", ".json"],
      plugins: [nativeInterop],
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
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
