import { CLEAR_SCREEN } from '../utils/ansi.js';

/**
 * Clear command definition.
 */
export const clearCommand = {
  name: 'clear',
  description: 'Clears the terminal screen',
  usage: 'clear',
  aliases: ['cls'],

  execute: ({ terminal }) => {
    if (terminal && typeof terminal.clear === 'function') {
      terminal.clear();
      return '';
    }
    return CLEAR_SCREEN;
  },
};
