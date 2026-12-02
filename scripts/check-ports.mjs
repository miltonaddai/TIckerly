import { existsSync, readFileSync } from "node:fs";
import net from "node:net";

function apiPortFromEnvFile() {
  const path = new URL("../backend/.env", import.meta.url);
  if (!existsSync(path)) return undefined;
  const match = readFileSync(path, "utf8").match(/^\s*PORT\s*=\s*["']?(\d+)/m);
  return match ? Number(match[1]) : undefined;
}

const API_PORT = Number(process.env.PORT ?? apiPortFromEnvFile() ?? 3101);
const WEB_PORT = 5173;

function isListening(port, host) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });
}

async function inUse(port) {
  const results = await Promise.all([isListening(port, "127.0.0.1"), isListening(port, "::1")]);
  return results.some(Boolean);
}

const checks = [
  { port: API_PORT, label: "API" },
  { port: WEB_PORT, label: "web app" },
];

const busy = [];
for (const check of checks) {
  if (await inUse(check.port)) busy.push(check);
}

if (busy.length > 0) {
  console.error("\nTickerly can't start because these ports are already in use:\n");
  for (const { port, label } of busy) console.error(`  ${port}  (${label})`);
  console.error("\nStop whatever is using them, then run the command again.");
  console.error(
    process.platform === "win32"
      ? "Find the process with:  netstat -ano | findstr :<port>"
      : "Find the process with:  lsof -i :<port>",
  );
  console.error("The API port can also be changed with PORT in backend/.env.\n");
  process.exit(1);
}
