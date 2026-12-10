import fs from 'node:fs/promises';
import { style } from '../utils/ansi.js';
import { resolveRealPath } from '../utils/pathResolver.js';

/**
 * Mkdir command definition (Make Directory).
 */
export const mkdirCommand = {
  name: 'mkdir',
  description: 'Creates a new directory',
  usage: 'mkdir [-p] <dir>',
  aliases: ['md'],
  examples: ['mkdir logs', 'mkdir -p nested/sub/dir'],

  execute: async ({ args, flags, state }) => {
    const recursive = Boolean(flags.p);
    const dirArg = typeof flags.p === 'string' ? flags.p : args[0];

    if (!dirArg) {
      throw new Error('missing operand. Usage: mkdir [-p] <dir>');
    }

    const dirPath = resolveRealPath(state, dirArg);
    try {
      await fs.mkdir(dirPath, { recursive });
      return style.green(`Created directory: ${dirArg}`);
    } catch (err) {
      if (err.code === 'EEXIST') {
        throw new Error(`cannot create directory '${dirArg}': File or directory already exists`);
      }
      if (err.code === 'ENOENT') {
        throw new Error(`cannot create directory '${dirArg}': Parent directory does not exist (use -p)`);
      }
      throw err;
    }
  },
};
