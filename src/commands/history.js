import { style } from '../utils/ansi.js';

/**
 * History command definition.
 */
export const historyCommand = {
  name: 'history',
  description: 'Displays previously executed commands or clears history',
  usage: 'history [-c | --clear]',
  aliases: ['hist'],

  execute: ({ flags, state }) => {
    if (flags.c || flags.clear) {
      state.clearHistory();
      return style.dim('History cleared.');
    }

    const history = state.getHistory();
    if (history.length === 0) {
      return style.dim('(No history recorded)');
    }

    const padSize = String(history.length).length + 2;
    return history
      .map((entry, index) => {
        const num = String(index + 1).padStart(padSize, ' ');
        return `${style.dim(num)}  ${entry}`;
      })
      .join('\n');
  },
};
