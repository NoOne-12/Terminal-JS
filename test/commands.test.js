import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { CommandRegistry } from '../src/core/registry.js';
import { TerminalState } from '../src/core/state.js';
import { parseCommand } from '../src/core/parser.js';
import { builtinCommands } from '../src/commands/index.js';
import { CLEAR_SCREEN } from '../src/utils/ansi.js';

function createContext() {
  const registry = new CommandRegistry();
  registry.registerAll(builtinCommands);
  const state = new TerminalState();
  const written = [];
  let cleared = false;

  const terminal = {
    clear: () => {
      cleared = true;
    },
    write: (text) => {
      written.push(text);
    },
    writeln: (text = '') => {
      written.push(`${text}\n`);
    },
  };

  return {
    registry,
    state,
    terminal,
    getWritten: () => written.join(''),
    wasCleared: () => cleared,
    run: (input) => registry.execute(parseCommand(input), { state, terminal }),
  };
}

describe('Built-in Commands', () => {
  test('help lists all commands and shows command details', async () => {
    const ctx = createContext();

    const listRes = await ctx.run('help');
    assert.equal(listRes.success, true);
    assert.match(listRes.output, /Available Commands/);
    assert.match(listRes.output, /echo/);
    assert.match(listRes.output, /history/);

    const detailRes = await ctx.run('? env');
    assert.equal(detailRes.success, true);
    assert.match(detailRes.output, /ENV/);
    assert.match(detailRes.output, /Usage:/);
    assert.match(detailRes.output, /printenv/);

    const missingRes = await ctx.run('help unknowncmd');
    assert.equal(missingRes.success, true);
    assert.match(missingRes.output, /no help entry found/);
  });

  test('echo prints text, expands env vars, and handles -e and -n', async () => {
    const ctx = createContext();

    const basic = await ctx.run('echo hello world');
    assert.equal(basic.success, true);
    assert.equal(basic.output, 'hello world');

    const envExpanded = await ctx.run('echo "User: $USER on ${HOSTNAME}"');
    assert.equal(envExpanded.success, true);
    assert.equal(envExpanded.output, 'User: developer on nodebox');

    const escaped = await ctx.run("echo -e 'line1\\nline2\\tindented\\\\slash'");
    assert.equal(escaped.success, true);
    assert.equal(escaped.output, 'line1\nline2\tindented\\slash');

    const noNewline = await ctx.run('echo -n inline');
    assert.equal(noNewline.success, true);
    assert.equal(noNewline.output, '');
    assert.equal(ctx.getWritten(), 'inline');
  });

  test('pwd and cd navigate and report working directory', async () => {
    const ctx = createContext();

    const initial = await ctx.run('pwd');
    assert.equal(initial.output, '~/workspace');

    await ctx.run('cd src/commands');
    assert.equal((await ctx.run('pwd')).output, '~/workspace/src/commands');

    await ctx.run('cd ..');
    assert.equal((await ctx.run('pwd')).output, '~/workspace/src');

    await ctx.run('cd');
    assert.equal((await ctx.run('pwd')).output, '~/workspace');

    await ctx.run('cd /var/log');
    assert.equal((await ctx.run('pwd')).output, '/var/log');
  });

  test('env lists, reads, and sets environment variables', async () => {
    const ctx = createContext();

    const all = await ctx.run('env');
    assert.equal(all.success, true);
    assert.match(all.output, /USER/);
    assert.match(all.output, /developer/);

    const setRes = await ctx.run('printenv API_MODE=test DEBUG=1');
    assert.equal(setRes.success, true);
    assert.equal(setRes.output, 'API_MODE=test\nDEBUG=1');

    const getRes = await ctx.run('env API_MODE');
    assert.equal(getRes.output, 'API_MODE=test');
  });

  test('history displays entries and clears with -c / --clear', async () => {
    const ctx = createContext();

    const empty = await ctx.run('history');
    assert.match(empty.output, /No history recorded/);

    ctx.state.addToHistory('pwd');
    ctx.state.addToHistory('echo hi');

    const listed = await ctx.run('hist');
    assert.match(listed.output, /1.*pwd/);
    assert.match(listed.output, /2.*echo hi/);

    const cleared = await ctx.run('history --clear');
    assert.match(cleared.output, /History cleared/);
    assert.equal(ctx.state.getHistory().length, 0);
  });

  test('date supports default, --utc, and --iso formats', async () => {
    const ctx = createContext();

    const def = await ctx.run('date');
    assert.equal(def.success, true);
    assert.ok(def.output.length > 0);

    const iso = await ctx.run('time --iso');
    assert.match(iso.output, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    const utc = await ctx.run('date -u');
    assert.match(utc.output, /GMT$/);
  });

  test('clear calls terminal.clear or returns CLEAR_SCREEN fallback', async () => {
    const ctx = createContext();
    const res = await ctx.run('cls');
    assert.equal(res.success, true);
    assert.equal(res.output, '');
    assert.equal(ctx.wasCleared(), true);

    const fallback = await ctx.registry.execute(parseCommand('clear'), {
      state: ctx.state,
      terminal: {},
    });
    assert.equal(fallback.output, CLEAR_SCREEN);
  });

  test('exit requests termination with optional exit code', async () => {
    const ctx = createContext();

    const res = await ctx.run('quit 5');
    assert.equal(res.success, true);
    assert.match(res.output, /Goodbye!/);
    assert.equal(ctx.state.shouldExit(), true);
    assert.equal(ctx.state.getExitCode(), 5);
  });
});
