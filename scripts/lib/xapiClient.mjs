import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const execFileAsync = promisify(execFile);

function resolvePackageBin(packageName, keyFallback) {
  const pkgPath = require.resolve('xapi-to/package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const binRelative = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin[keyFallback] || Object.values(pkg.bin)[0];
  return {
    packageRoot: path.dirname(pkgPath),
    binPath: path.resolve(path.dirname(pkgPath), binRelative),
  };
}

function resolveTsxCli() {
  const pkgPath = require.resolve('tsx/package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const binRelative = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin.tsx || Object.values(pkg.bin)[0];
  return path.resolve(path.dirname(pkgPath), binRelative);
}

const { binPath: xapiBin } = resolvePackageBin('xapi-to', 'xapi');
const tsxCli = resolveTsxCli();

async function runXapi(args) {
  const { stdout } = await execFileAsync(process.execPath, [tsxCli, xapiBin, ...args], {
    env: process.env,
    maxBuffer: 1024 * 1024 * 12,
  });
  return JSON.parse(stdout);
}

export async function getSchema(actionId) {
  return runXapi(['get', actionId]);
}

export async function callAction(actionId, input) {
  return runXapi(['call', actionId, '--input', JSON.stringify(input)]);
}
