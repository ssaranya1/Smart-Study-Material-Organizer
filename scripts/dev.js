import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const command = process.platform === "win32" ? (process.env.ComSpec || "cmd.exe") : "npm";
const args = process.platform === "win32" ? ["/d", "/s", "/c", "npm run dev"] : ["run", "dev"];
const children = [
  ["backend", spawn(command, args, { cwd: path.join(root, "backend"), stdio: "inherit" })],
  ["frontend", spawn(command, args, { cwd: path.join(root, "frontend"), stdio: "inherit" })],
];

let stopping = false;

function stopAll(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const [, child] of children) {
    if (!child.killed) child.kill();
  }
  process.exitCode = exitCode;
}

for (const [name, child] of children) {
  child.on("error", (error) => {
    console.error(`Could not start ${name}: ${error.message}`);
    stopAll(1);
  });
  child.on("exit", (code) => {
    if (!stopping && code !== 0) {
      console.error(`${name} stopped with exit code ${code}.`);
      stopAll(code || 1);
    }
  });
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
