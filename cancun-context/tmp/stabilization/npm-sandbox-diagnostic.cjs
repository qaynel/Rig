const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sandbox = require(path.join(process.cwd(), 'rig/lib/sandbox'));
const target = fs.mkdtempSync(path.join(os.tmpdir(), 'rig-npm-launch-'));
try {
  console.log(JSON.stringify({ node: process.version, node_path: process.execPath,
    result: sandbox.runTaskSandboxed({ target, cwd: target, argv: ['npm', '--version'], timeoutMs: 10000 }) }));
} finally { fs.rmSync(target, { recursive: true, force: true }); }
