// Starts `next dev` with this Node's own bin dir on PATH
// (Turbopack spawns `node` workers by name, which fails when Node isn't on PATH).
import { spawn } from "node:child_process";
import path from "node:path";

const bin = path.dirname(process.execPath);
const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}`, NEXT_DIST_DIR: ".next-preview" };
const port = process.env.PORT ?? "3100";
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--webpack", "-p", port], { stdio: "inherit", env });
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
