import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { CommandRegistry } from '../src/core/registry.js';
import { TerminalState } from '../src/core/state.js';
import { parseCommand } from '../src/core/parser.js';

describe('CommandRegistry', () => {
  test('registers and retrieves a command', () => {
    const registry = new CommandRegistry();
    registry.register({
      name: 'ping',
      description: 'Responds with pong',
      execute: () => 'pong',
    });

    assert.ok(registry.has('ping'));
    const cmd = registry.get('ping');
    assert.equal(cmd?.description, 'Responds with pong');
  });

  test('resolves aliases correctly', () => {
    const registry = new CommandRegistry();
    registry.register({
      name: 'list',
      aliases: ['ls', 'dir'],
      description: 'List items',
      execute: () => 'item1',
    });

    assert.ok(registry.has('ls'));
    assert.ok(registry.has('dir'));
    assert.equal(registry.get('ls')?.name, 'list');
  });

  test('executes command successfully', async () => {
    const registry = new CommandRegistry();
    const state = new TerminalState();

    registry.register({
      name: 'greet',
      execute: ({ args }) => `Hello, ${args[0] || 'stranger'}!`,
    });

    const parsed = parseCommand('greet Alice');
    const result = await registry.execute(parsed, { state, terminal: {} });

    assert.equal(result.success, true);
    assert.equal(result.output, 'Hello, Alice!');
  });

  test('handles unknown command with informative error', async () => {
    const registry = new CommandRegistry();
    const state = new TerminalState();

    const parsed = parseCommand('nonexistent');
    const result = await registry.execute(parsed, { state, terminal: {} });

    assert.equal(result.success, false);
    assert.match(result.error, /command not found: nonexistent/);
    assert.match(result.error, /Type 'help' for available commands/);
  });

  test('catches runtime errors inside command execution', async () => {
    const registry = new CommandRegistry();
    const state = new TerminalState();

    registry.register({
      name: 'crash',
      execute: () => {
        throw new Error('Something went wrong');
      },
    });

    const parsed = parseCommand('crash');
    const result = await registry.execute(parsed, { state, terminal: {} });

    assert.equal(result.success, false);
    assert.match(result.error, /Something went wrong/);
  });
});

describe('TerminalState', () => {
  test('manages cwd navigation', () => {
    const state = new TerminalState();
    assert.equal(state.getCwd(), '~/workspace');

    state.setCwd('src');
    assert.equal(state.getCwd(), '~/workspace/src');

    state.setCwd('..');
    assert.equal(state.getCwd(), '~/workspace');

    state.setCwd('~');
    assert.equal(state.getCwd(), '~/workspace');

    state.setCwd('/var/log');
    assert.equal(state.getCwd(), '/var/log');
  });

  test('manages environment variables', () => {
    const state = new TerminalState();
    assert.equal(state.getEnv('USER'), 'developer');

    state.setEnv('FOO', 'BAR');
    assert.equal(state.getEnv('FOO'), 'BAR');

    state.deleteEnv('FOO');
    assert.equal(state.getEnv('FOO'), '');
  });

  test('records and retrieves command history', () => {
    const state = new TerminalState();
    state.addToHistory('help');
    state.addToHistory('echo "test"');
    state.addToHistory('echo "test"'); // Consecutive duplicate ignored

    const hist = state.getHistory();
    assert.equal(hist.length, 2);
    assert.equal(hist[0], 'help');
    assert.equal(hist[1], 'echo "test"');

    state.clearHistory();
    assert.equal(state.getHistory().length, 0);
  });

  test('manages exit flags', () => {
    const state = new TerminalState();
    assert.equal(state.shouldExit(), false);

    state.requestExit(42);
    assert.equal(state.shouldExit(), true);
    assert.equal(state.getExitCode(), 42);
  });
});
