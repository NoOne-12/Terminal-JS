import { style } from '../utils/ansi.js';

/**
 * Cd command definition (Change Directory).
 */
export const cdCommand = {
  name: 'cd',
  description: 'Changes the current working directory',
  usage: 'cd [path]',
  aliases: [],

  execute: ({ args, state }) => {
    const target = args[0] || '~';
    const newPath = state.setCwd(target);
    return '';
  },
};
