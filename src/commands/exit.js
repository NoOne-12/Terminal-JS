import { style } from '../utils/ansi.js';

/**
 * Exit command definition.
 */
export const exitCommand = {
  name: 'exit',
  description: 'Exits the terminal session',
  usage: 'exit [code]',
  aliases: ['quit', 'q'],

  execute: ({ args, state }) => {
    let code = 0;
    if (args.length > 0) {
      const parsed = parseInt(args[0], 10);
      if (!isNaN(parsed)) {
        code = parsed;
      }
    }

    state.requestExit(code);
    return style.dim('Goodbye!');
  },
};
