/**
 * Local MongoDB for development.
 *
 * Starts a real mongod on 127.0.0.1:27017 as a single-node replica set
 * (Prisma needs a replica set for transactions) and keeps the data in
 * ./.mongodb-data between runs.
 *
 * The mongod binary is the one mongodb-memory-server downloaded, so no
 * system-wide MongoDB install is needed.
 *
 *   npm run db:local
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { MongoClient } from "mongodb";

process.env.MONGOMS_VERSION ||= "6.0.19";

// 27017 is already taken on this machine (a WSL relay forwards it).
const PORT = Number(process.env.LOCAL_DB_PORT ?? 27018);
const dbPath = path.join(process.cwd(), ".mongodb-data");
const cacheDirs = [
  path.join(process.cwd(), "node_modules", ".cache", "mongodb-memory-server"),
  path.join(homedir(), ".cache", "mongodb-binaries"),
];
const uri = `mongodb://127.0.0.1:${PORT}/ibsam`;

mkdirSync(dbPath, { recursive: true });

function findBinary() {
  const candidates = [];
  for (const dir of cacheDirs) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (name.startsWith("mongod") && name.endsWith(".exe")) {
        candidates.push(path.join(dir, name));
      }
    }
  }
  if (candidates.length === 0) return null;

  const version = process.env.MONGOMS_VERSION;
  return candidates.find((file) => file.includes(version)) ?? candidates[0];
}

async function ensureBinary() {
  const found = findBinary();
  if (found) return found;

  console.log("[local-db] mongod is not cached yet — downloading it once…");
  const { MongoBinary } = await import("mongodb-memory-server");
  await MongoBinary.getPath({ version: process.env.MONGOMS_VERSION });

  const downloaded = findBinary();
  if (!downloaded) throw new Error("Could not download the mongod binary.");
  return downloaded;
}

const binary = await ensureBinary();

const mongod = spawn(
  binary,
  [
    "--port",
    String(PORT),
    "--dbpath",
    dbPath,
    "--bind_ip",
    "127.0.0.1",
    "--replSet",
    "rs0",
    "--logpath",
    path.join(dbPath, "mongod.log"),
    "--logappend",
  ],
  { stdio: "ignore", windowsHide: true },
);

mongod.on("exit", (code) => {
  if (code !== 0) {
    console.error(`[local-db] mongod stopped with code ${code}.`);
    console.error(`[local-db] See ${path.join(dbPath, "mongod.log")}`);
    process.exit(1);
  }
});

const client = new MongoClient(`mongodb://127.0.0.1:${PORT}/?directConnection=true`);

let connected = false;
for (let attempt = 0; attempt < 60; attempt += 1) {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    connected = true;
    break;
  } catch {
    await wait(500);
  }
}

if (!connected) {
  console.error("[local-db] mongod did not answer on port 27017.");
  mongod.kill();
  process.exit(1);
}

try {
  await client.db("admin").command({
    replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: `127.0.0.1:${PORT}` }] },
  });
} catch (error) {
  const message = String(error?.message ?? error);
  if (!message.includes("already initialized")) throw error;
}

let primary = false;
for (let attempt = 0; attempt < 40; attempt += 1) {
  const hello = await client.db("admin").command({ hello: 1 });
  if (hello.isWritablePrimary) {
    primary = true;
    break;
  }
  await wait(500);
}

await client.close();

if (!primary) {
  console.error("[local-db] The replica set did not become primary.");
  mongod.kill();
  process.exit(1);
}

console.log(`[local-db] MongoDB ready at ${uri}`);
console.log(`[local-db] Data directory: ${dbPath}`);
console.log("[local-db] Leave this process running. Press Ctrl+C to stop.");

function shutdown() {
  mongod.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
