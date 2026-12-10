import { parseCommand } from '../core/parser.js';
import { style } from '../utils/ansi.js';

/**
 * Macro command definition (Named Multi-Command Shortcuts).
 */
export const macroCommand = {
  name: 'macro',
  description: 'Saves and executes named multi-command shortcuts',
  usage: 'macro <save <name> "<cmd1 && cmd2>" | run <name> | list>',
  aliases: [],
  examples: [
    'macro save check "pwd && ls"',
    'macro run check',
    'macro list',
  ],

  execute: async ({ args, state, terminal, registry }) => {
    const subcommand = (args[0] || 'list').toLowerCase();

    if (subcommand === 'list') {
      const macros = state.listMacros();
      if (macros.length === 0) {
        return style.dim('(No macros saved)');
      }
      return macros
        .map(([name, seq]) => `  ${style.cyan(name.padEnd(14))} ${seq}`)
        .join('\n');
    }

    if (subcommand === 'save') {
      const name = args[1];
      const sequence = args.slice(2).join(' ').trim();
      if (!name || !sequence) {
        throw new Error('Usage: macro save <name> "<commands>"');
      }
      state.setMacro(name, sequence);
      return style.green(`Saved macro "${name}": ${sequence}`);
    }

    if (subcommand === 'run') {
      const name = args[1];
      if (!name) {
        throw new Error('Usage: macro run <name>');
      }
      const sequence = state.getMacro(name);
      if (!sequence) {
        throw new Error(`macro "${name}" not found. Use "macro list" to see saved macros.`);
      }

      // Split on && while preserving order
      const steps = sequence
        .split(/\s*&&\s*/)
        .map((s) => s.trim())
        .filter(Boolean);

      const outputs = [];
      for (const step of steps) {
        const parsed = parseCommand(step);
        const result = await registry.execute(parsed, { state, terminal });
        if (!result.success) {
          const prefix = outputs.length > 0 ? `${outputs.join('\n')}\n` : '';
          throw new Error(`${prefix}macro "${name}" failed at "${step}": ${result.error}`);
        }
        if (result.output) {
          outputs.push(result.output);
        }
        if (state.shouldExit()) {
          break;
        }
      }

      return outputs.join('\n');
    }

    throw new Error(`unknown subcommand "${subcommand}". Usage: macro <save|run|list>`);
  },
};
