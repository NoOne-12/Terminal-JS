import { style } from '../utils/ansi.js';

/**
 * Help command definition.
 */
export const helpCommand = {
  name: 'help',
  description: 'Displays list of available commands or details about a specific command',
  usage: 'help [command]',
  aliases: ['?'],

  execute: ({ args, registry }) => {
    // If a specific command is requested
    if (args.length > 0) {
      const target = args[0].toLowerCase();
      const cmd = registry.get(target);

      if (!cmd) {
        return style.red(`help: no help entry found for "${target}".`);
      }

      const lines = [
        `${style.bold(style.cyan(cmd.name.toUpperCase()))} - ${cmd.description}`,
        '',
        `  ${style.yellow('Usage:')}   ${cmd.usage}`,
      ];

      if (cmd.aliases && cmd.aliases.length > 0) {
        lines.push(`  ${style.yellow('Aliases:')} ${cmd.aliases.join(', ')}`);
      }

      if (cmd.examples && cmd.examples.length > 0) {
        lines.push(`  ${style.yellow('Examples:')}`);
        for (const example of cmd.examples) {
          lines.push(`    ${style.dim(example)}`);
        }
      }

      return lines.join('\n');
    }

    // List all commands
    const commands = registry.list();
    const lines = [
      style.bold(style.brightCyan('Terminal-JS - Available Commands:')),
      style.dim('Type "help <command>" for detailed information.\n'),
    ];

    // Find maximum command name length for alignment
    const maxLen = Math.max(...commands.map((c) => c.name.length), 8);

    for (const cmd of commands) {
      const paddedName = cmd.name.padEnd(maxLen + 4, ' ');
      lines.push(`  ${style.green(paddedName)} ${cmd.description}`);
    }

    return lines.join('\n');
  },
};
