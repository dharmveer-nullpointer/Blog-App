import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [mode, ...args] = process.argv.slice(2);
process.env.NODE_ENV ??= mode === "start" ? "production" : "development";
const require = createRequire(import.meta.url);
function startNext(api) {
  const child = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), mode, ...args],
    {
      stdio: "inherit",
      cwd: fileURLToPath(new URL("../", import.meta.url)),
      env: process.env,
    },
  );
  const stop = () => child.kill("SIGTERM");
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  child.on("exit", (code) => {
    api?.close();
    api?.closeAllConnections();
    process.exitCode = code ?? 0;
  });
}

if (process.env.BLOG_API_ORIGIN?.trim()) {
  startNext();
} else {
  const { startApi } = await import("../../backend/main.js");
  const api = startApi(undefined, () => startNext(api));
  api.on("error", (error) => {
    console.error("Could not start the journal API.", error.message);
    process.exitCode = 1;
  });
}
