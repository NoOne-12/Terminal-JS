import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliPath = path.resolve(__dirname, '../bin/cli.js');

function runCli(inputLines) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cliPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code, stdout, stderr });
    });

    child.stdin.write(inputLines.join('\n') + '\n');
    child.stdin.end();
  });
}

describe('CLI Integration', () => {
  test('executes sequential commands and exits cleanly with exit code', async () => {
    const { code, stdout, stderr } = await runCli([
      'pwd',
      'cd /tmp',
      'pwd',
      'env CUSTOM=42',
      'echo "val=$CUSTOM"',
      'unknowncmd',
      'exit 3',
    ]);

    assert.equal(code, 3);
    assert.match(stdout, /Welcome to Terminal-JS/);
    assert.match(stdout, /~\/workspace/);
    assert.match(stdout, /\/tmp/);
    assert.match(stdout, /CUSTOM=42/);
    assert.match(stdout, /val=42/);
    assert.match(stdout, /Goodbye!/);
    assert.match(stderr, /command not found: unknowncmd/);
  });
});
