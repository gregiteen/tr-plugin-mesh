#!/usr/bin/env node
/**
 * Mesh CLI Handler
 * Executed via: npx total-recall mesh <subcommand>
 */
// Scaffold: report honestly what exists. Add each real subcommand to
// IMPLEMENTED and to plugin.json "cli.subcommands" as it is built.
import { spawnSync } from "node:child_process";

// The service API key lives in the Total Recall secrets store, never argv or logs.
const TOKEN_KEY = "HEADSCALE_API_KEY";
const TR = process.env.TOTAL_RECALL_BIN || "total-recall";

function tokenValue() {
  if (process.env[TOKEN_KEY]) return process.env[TOKEN_KEY].trim();
  const run = spawnSync(TR, ["secret", "get", TOKEN_KEY], { encoding: "utf8" });
  if (run.status !== 0) return "";
  const lines = String(run.stdout || "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("{"));
  return lines.length ? lines[lines.length - 1] : "";
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").trim();
}

// TODO(plugin author): call a cheap authenticated endpoint here and return
// { valid: true } or { valid: false, message }. Never save a key that fails it.
async function verifyToken(_value) {
  return { valid: false, message: "Credential verification must be implemented for this service." };
}

async function tokenCommand(args) {
  const [action = "status"] = args;
  const json = args.includes("--json");
  if (action === "status") {
    const status = { present: Boolean(tokenValue()), secretKey: TOKEN_KEY };
    console.log(json ? JSON.stringify(status) : `API key: ${status.present ? "present" : "missing"} (${TOKEN_KEY})`);
    if (!status.present) process.exitCode = 1;
    return;
  }
  if (action === "set" && args.includes("--stdin")) {
    const value = await readStdin();
    if (!value) { console.error("No key received on stdin."); process.exitCode = 2; return; }
    const check = await verifyToken(value);
    if (!check.valid) { console.error(`Key rejected, not saved: ${check.message || "verification failed"}`); process.exitCode = 1; return; }
    const saved = spawnSync(TR, ["secret", "set", TOKEN_KEY, "--stdin"], { input: value, encoding: "utf8" });
    if (saved.status !== 0) { console.error("Could not save the key to the secrets store."); process.exitCode = 1; return; }
    console.log(json ? JSON.stringify({ saved: true, valid: true }) : "API key verified and saved.");
    return;
  }
  console.error("usage: token <status|set --stdin>");
  process.exitCode = 2;
}


async function probeCommand(args) {
  const json = args.includes("--json");
  const host = process.env.TOTAL_RECALL_URL || "http://localhost:3000";
  const start = Date.now();
  try {
    const res = await fetch(`${host}/api/health`, { signal: AbortSignal.timeout(3000) });
    const latency_ms = Date.now() - start;
    const ok = res.ok;
    const status = res.status;
    const result = { status, ok, latency_ms, endpoint: "/api/health" };
    if (json) console.log(JSON.stringify(result));
    else console.log(`Mesh probe: HTTP ${status} (${latency_ms}ms)`);
  } catch (err) {
    const latency_ms = Date.now() - start;
    const result = { status: 503, ok: false, latency_ms, error: err.message };
    if (json) console.log(JSON.stringify(result));
    else console.error(`Mesh probe failure: ${err.message} (${latency_ms}ms)`);
    process.exitCode = 1;
  }
}

async function nodesCommand(args) {
  const json = args.includes("--json");
  const run = spawnSync(TR, ["mesh", "nodes", ...(json ? ["--json"] : [])], { encoding: "utf8" });
  if (run.stdout) process.stdout.write(run.stdout);
  if (run.stderr) process.stderr.write(run.stderr);
  process.exitCode = run.status || 0;
}

async function enrollCommand(args) {
  const json = args.includes("--json");
  const run = spawnSync(TR, ["mesh", "enroll", ...(json ? ["--json"] : [])], { encoding: "utf8" });
  if (run.stdout) process.stdout.write(run.stdout);
  if (run.stderr) process.stderr.write(run.stderr);
  process.exitCode = run.status || 0;
}

const IMPLEMENTED = {};
IMPLEMENTED.probe = probeCommand;
IMPLEMENTED.nodes = nodesCommand;
IMPLEMENTED.enroll = enrollCommand;
IMPLEMENTED.token = tokenCommand;

export async function run(argv = []) {
  const args = Array.isArray(argv) ? argv.slice(3) : [];
  const sub = args[0] || "status";
  const json = args.includes("--json");

  if (sub === "status") {
    const status = { plugin: "mesh", implemented: Object.keys(IMPLEMENTED) };
    if (json) console.log(JSON.stringify(status));
    else console.log(status.implemented.length
      ? `Mesh: implemented subcommands: ${status.implemented.join(", ")}`
      : `Mesh: scaffold only — no subcommands implemented yet.`);
    return;
  }

  if (IMPLEMENTED[sub]) return IMPLEMENTED[sub](args.slice(1));

  console.error(`Mesh: "${sub}" is not implemented.`);
  process.exitCode = 2;
}
export default run;
