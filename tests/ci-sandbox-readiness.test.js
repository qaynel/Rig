'use strict';

// CI must execute Rig's real isolation proof, not accept a namespace-only probe
// and later turn unavailable sandbox exercises into skipped tests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const workflows = {
  'test.yml': 2, 'health.yml': 1, 'release-eligibility.yml': 1,
  'ai-sdlc.yml': 1, 'e2e.yml': 2,
};

function preparations(file) {
  const source = fs.readFileSync(path.join(root, '.github/workflows', file), 'utf8');
  const jobs = [...source.matchAll(/^  ([\w-]+):\s*$/gm)]
    .filter(match => match.index > source.indexOf('\njobs:'));
  return jobs.flatMap((job, index) => {
    const body = source.slice(job.index, jobs[index + 1]?.index);
    const lines = body.split('\n');
    const start = lines.findIndex(line => /- name: Prepare .*sandbox/.test(line));
    if (start < 0) return [];
    const indent = lines[start].match(/^ */)[0].length;
    let end = start + 1;
    while (end < lines.length && !(lines[end].trim()
      && lines[end].match(/^ */)[0].length <= indent)) end += 1;
    const setup = lines.slice(start, end).join('\n');
    return [{ job: job[1], body, setup,
      command: setup.split('\n').map(line => line.trim()).find(line => line.startsWith('node -e ')) }];
  });
}

for (const [file, count] of Object.entries(workflows)) {
  test(`${file} sandbox jobs pin the reference runner and prove isolation after preparation`, () => {
    const steps = preparations(file);
    assert.equal(steps.length, count, 'every sandbox-dependent job remains covered');
    for (const { job, body, setup, command } of steps) {
      assert.match(body, /\bubuntu-24\.04\b/, `${job} must use the declared Linux reference runner`);
      assert.doesNotMatch(body, /\bubuntu-latest\b/, `${job} must not silently move Linux environments`);
      assert.ok(command, `${job} must run the sandbox readiness command`);
      assert.ok(setup.indexOf('unshare --user --map-root-user --net -- true') < setup.indexOf(command),
        `${job} must prepare namespaces before testing actual isolation`);
    }
  });
}

function readiness(env) {
  const commands = new Set(Object.keys(workflows).flatMap(file => preparations(file).map(step => step.command)));
  assert.equal(commands.has(undefined), false, 'every setup must invoke the real readiness command');
  assert.equal(commands.size, 1, 'all entrypoints reuse the same existing detector invocation');
  return spawnSync('sh', ['-c', [...commands][0]], { cwd: root, env, encoding: 'utf8', timeout: 20000 });
}

test('CI readiness refuses an actually unavailable sandbox with a named non-pass', () => {
  const result = readiness({ ...process.env, RIG_SANDBOX_DISABLE: '1' });
  assert.equal(result.status, 1, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout.trim());
  assert.equal(report.available, false);
  assert.equal(report.code, 'sandbox-disabled');
});

test('CI readiness accepts only an actually verified sandbox', () => {
  const env = { ...process.env };
  delete env.RIG_SANDBOX_DISABLE;
  const result = readiness(env);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(JSON.parse(result.stdout.trim()).available, true);
});
