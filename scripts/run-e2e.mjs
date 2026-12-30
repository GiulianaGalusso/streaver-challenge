import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import next from "next";

const directory = mkdtempSync(join(tmpdir(), "streaver-e2e-"));
process.env.DATABASE_URL = `file:${join(directory, "test.db")}`;
process.env.NODE_ENV = "production";
const app = next({ dev: false });
const server = createServer(app.getRequestHandler());
let runner;

try {
  execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    env: { ...process.env, RUST_LOG: "info" },
    stdio: "inherit",
  });
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}`;
  // IDE terminals can force Electron to run as plain Node.
  delete process.env.ELECTRON_RUN_AS_NODE;
  const mode = process.argv[2] === "open" ? "open" : "run";
  runner = spawn(process.execPath, ["node_modules/cypress/bin/cypress", mode, "--e2e"], {
    env: { ...process.env, E2E_URL: url, E2E_DIR: directory },
    stdio: "inherit",
  });
  process.once("SIGINT", () => runner.kill());
  process.once("SIGTERM", () => runner.kill());
  const [code] = await once(runner, "exit");
  process.exitCode = code ?? 1;
} finally {
  server.close();
  server.closeAllConnections();
  await app.close();
  rmSync(directory, { recursive: true, force: true });
}
