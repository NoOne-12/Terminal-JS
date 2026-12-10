import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { CommandRegistry } from '../src/core/registry.js';
import { TerminalState } from '../src/core/state.js';
import { parseCommand } from '../src/core/parser.js';
import { builtinCommands } from '../src/commands/index.js';

async function withTempWorkspace(fn) {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'terminal-js-test-'));
  try {
    const registry = new CommandRegistry();
    registry.registerAll(builtinCommands);
    const state = new TerminalState({ rootDir: tmpDir });
    const notifications = [];

    const terminal = {
      clear: () => {},
      write: () => {},
      writeln: (t = '') => notifications.push(t),
      notify: (t) => notifications.push(t),
    };

    const run = (input) => registry.execute(parseCommand(input), { state, terminal });

    await fn({ tmpDir, registry, state, terminal, notifications, run });
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

describe('File System Commands', () => {
  test('mkdir, touch, ls, ls -l, and cat work together', async () => {
    await withTempWorkspace(async ({ tmpDir, run }) => {
      const mk = await run('mkdir docs');
      assert.equal(mk.success, true);

      const mkNested = await run('mkdir -p a/b/c');
      assert.equal(mkNested.success, true);

      const tch = await run('touch hello.txt');
      assert.equal(tch.success, true);
      await fs.writeFile(path.join(tmpDir, 'hello.txt'), 'Hello FS!', 'utf8');

      const lsRes = await run('ls');
      assert.equal(lsRes.success, true);
      assert.match(lsRes.output, /a\//);
      assert.match(lsRes.output, /docs\//);
      assert.match(lsRes.output, /hello\.txt/);

      const lsLong = await run('ls -l');
      assert.equal(lsLong.success, true);
      assert.match(lsLong.output, /DIR/);
      assert.match(lsLong.output, /FILE/);
      assert.match(lsLong.output, /9 B/);

      const catRes = await run('cat hello.txt');
      assert.equal(catRes.success, true);
      assert.equal(catRes.output, 'Hello FS!');
    });
  });

  test('fs commands return clean errors for invalid paths', async () => {
    await withTempWorkspace(async ({ run }) => {
      const catMissing = await run('cat missing.txt');
      assert.equal(catMissing.success, false);
      assert.match(catMissing.error, /No such file or directory/);

      await run('mkdir folder');
      const catDir = await run('cat folder');
      assert.equal(catDir.success, false);
      assert.match(catDir.error, /Is a directory/);

      const lsMissing = await run('ls does-not-exist');
      assert.equal(lsMissing.success, false);
      assert.match(lsMissing.error, /No such file or directory/);

      const mkDup = await run('mkdir folder');
      assert.equal(mkDup.success, false);
      assert.match(mkDup.error, /already exists/);

      const touchMissingParent = await run('touch nope/file.txt');
      assert.equal(touchMissingParent.success, false);
      assert.match(touchMissingParent.error, /Parent directory does not exist/);
    });
  });
});

describe('Persistent & Session-Aware Features', () => {
  test('note add, list, remove, clear persist across sessions', async () => {
    await withTempWorkspace(async ({ tmpDir, registry, terminal }) => {
      const notesFile = path.join(tmpDir, 'notes.json');
      const state1 = new TerminalState({ env: { NOTES_FILE: notesFile } });

      const add1 = await registry.execute(parseCommand('note add Buy milk'), { state: state1, terminal });
      assert.equal(add1.success, true);

      const add2 = await registry.execute(parseCommand('note add "Write docs"'), { state: state1, terminal });
      assert.equal(add2.success, true);

      // Simulate a brand new session reading the same file
      const state2 = new TerminalState({ env: { NOTES_FILE: notesFile } });
      const listed = await registry.execute(parseCommand('note list'), { state: state2, terminal });
      assert.equal(listed.success, true);
      assert.match(listed.output, /Buy milk/);
      assert.match(listed.output, /Write docs/);

      const removed = await registry.execute(parseCommand('note remove 1'), { state: state2, terminal });
      assert.equal(removed.success, true);

      const afterRemove = await registry.execute(parseCommand('note list'), { state: state2, terminal });
      assert.doesNotMatch(afterRemove.output, /Buy milk/);
      assert.match(afterRemove.output, /Write docs/);

      const cleared = await registry.execute(parseCommand('note clear'), { state: state2, terminal });
      assert.equal(cleared.success, true);

      const empty = await registry.execute(parseCommand('note list'), { state: state2, terminal });
      assert.match(empty.output, /No notes saved/);
    });
  });

  test('focus starts non-blocking timer, reports status, stops, and notifies on completion', async () => {
    await withTempWorkspace(async ({ run, notifications }) => {
      const started = await run('focus 1');
      assert.equal(started.success, true);
      assert.match(started.output, /Focus timer started/);

      const status = await run('focus status');
      assert.equal(status.success, true);
      assert.match(status.output, /Focus timer active/);

      const stopped = await run('focus stop');
      assert.equal(stopped.success, true);
      assert.match(stopped.output, /Focus timer stopped/);

      // Very short timer to verify async completion notification
      const quick = await run('focus 0.001');
      assert.equal(quick.success, true);

      await new Promise((resolve) => setTimeout(resolve, 120));
      assert.ok(notifications.some((n) => /Focus session complete!/.test(n)));
    });
  });

  test('macro save, list, and run execute chained commands', async () => {
    await withTempWorkspace(async ({ run }) => {
      const saved = await run('macro save check "pwd && mkdir demo && ls"');
      assert.equal(saved.success, true);

      const listed = await run('macro list');
      assert.equal(listed.success, true);
      assert.match(listed.output, /check/);

      const executed = await run('macro run check');
      assert.equal(executed.success, true);
      assert.match(executed.output, /~\/workspace/);
      assert.match(executed.output, /demo\//);
    });
  });

  test('sysinfo and uuid return system metrics and valid v4 UUIDs', async () => {
    await withTempWorkspace(async ({ run }) => {
      const sys = await run('sysinfo');
      assert.equal(sys.success, true);
      assert.match(sys.output, /OS/);
      assert.match(sys.output, /CPU/);
      assert.match(sys.output, /Memory/);
      assert.match(sys.output, /Node\.js/);

      const oneUuid = await run('uuid');
      assert.equal(oneUuid.success, true);
      assert.match(
        oneUuid.output.trim(),
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );

      const threeUuids = await run('uuid 3');
      assert.equal(threeUuids.success, true);
      assert.equal(threeUuids.output.split('\n').length, 3);
    });
  });
});

describe('Developer Experience Polish', () => {
  test('suggests closest command on typos and displays help examples', async () => {
    await withTempWorkspace(async ({ run }) => {
      const typo1 = await run('histoy');
      assert.equal(typo1.success, false);
      assert.match(typo1.error, /Did you mean 'history'\?/);

      const typo2 = await run('sysinf');
      assert.equal(typo2.success, false);
      assert.match(typo2.error, /Did you mean 'sysinfo'\?/);

      const helpDetail = await run('help macro');
      assert.equal(helpDetail.success, true);
      assert.match(helpDetail.output, /Examples:/);
      assert.match(helpDetail.output, /macro save check/);
    });
  });
});
