#!/usr/bin/env node

/**
 * Entry point for Terminal-JS.
 * Initializes the terminal session, sets up the readline REPL interface,
 * manages autocompletion, handles system signals, and runs the execution loop.
 */

import readline from 'node:readline';
import process from 'node:process';
import { parseCommand } from '../src/core/parser.js';
import { CommandRegistry } from '../src/core/registry.js';
import { TerminalState } from '../src/core/state.js';
import { builtinCommands } from '../src/commands/index.js';
import { style, CLEAR_SCREEN } from '../src/utils/ansi.js';

/**
 * Returns dynamic prompt string based on current terminal state.
 * @param {TerminalState} state
 * @returns {string}
 */
function getPrompt(state) {
  const user = state.getEnv('USER', 'user');
  const host = state.getEnv('HOSTNAME', 'term-js');
  const cwd = state.getCwd();

  const userHost = style.brightGreen(`${user}@${host}`);
  const dir = style.brightCyan(cwd);
  const symbol = style.bold('$');

  return `${userHost}:${dir}${symbol} `;
}

/**
 * Prints welcome banner when terminal starts.
 */
function displayWelcomeBanner() {
  const title = style.bold(style.brightCyan('=================================================='));
  const welcome = style.bold('        Welcome to Terminal-JS (Node.js REPL)    ');
  const sub = style.dim('    Type "help" to list available commands or "exit" to quit.');
  const footer = style.bold(style.brightCyan('=================================================='));

  console.log(`\n${title}\n${welcome}\n${sub}\n${footer}\n`);
}

/**
 * Main application bootstrap.
 */
async function main() {
  const state = new TerminalState();
  const registry = new CommandRegistry();

  // Register all built-in commands
  registry.registerAll(builtinCommands);

  // Autocomplete handler for readline (Tab key)
  const completer = (line) => {
    const trimmed = line.trimStart();
    const available = [];

    for (const cmd of registry.list()) {
      available.push(cmd.name);
      if (Array.isArray(cmd.aliases)) {
        available.push(...cmd.aliases);
      }
    }

    const hits = available.filter((c) => c.startsWith(trimmed));
    return [hits.length ? hits : available, line];
  };

  const isInteractive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: getPrompt(state),
    completer,
    terminal: isInteractive,
  });

  // Terminal context exposed to commands
  const terminalContext = {
    clear: () => {
      process.stdout.write(CLEAR_SCREEN);
    },
    write: (text) => {
      process.stdout.write(text);
    },
    writeln: (text = '') => {
      console.log(text);
    },
    notify: (text) => {
      process.stdout.write(`\n${text}\n`);
      rl.setPrompt(getPrompt(state));
      rl.prompt(true);
    },
  };

  displayWelcomeBanner();
  rl.prompt();

  // Handle Ctrl+C (SIGINT)
  rl.on('SIGINT', () => {
    process.stdout.write('^C\n');
    rl.setPrompt(getPrompt(state));
    rl.prompt();
  });

  // Handle line input sequentially
  for await (const line of rl) {
    const trimmed = line.trim();

    if (!trimmed) {
      rl.setPrompt(getPrompt(state));
      rl.prompt();
      continue;
    }

    // Record into state history
    state.addToHistory(trimmed);

    try {
      const parsed = parseCommand(trimmed);
      const result = await registry.execute(parsed, {
        state,
        terminal: terminalContext,
      });

      if (!result.success) {
        console.error(style.red(result.error || 'Execution failed.'));
      } else if (result.output) {
        console.log(result.output);
      }
    } catch (err) {
      console.error(style.red(`Fatal error: ${err instanceof Error ? err.message : String(err)}`));
    }

    // Check if exit was requested by command (e.g. exit, quit)
    if (state.shouldExit()) {
      rl.close();
      break;
    }

    rl.setPrompt(getPrompt(state));
    rl.prompt();
  }

  state.clearFocusTimer();
  process.exit(state.getExitCode());
}

main().catch((err) => {
  console.error('Fatal initialization error:', err);
  process.exit(1);
});
