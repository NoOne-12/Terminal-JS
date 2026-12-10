import fs from 'node:fs/promises';
import { resolveRealPath } from '../utils/pathResolver.js';

/**
 * Cat command definition (Read File Contents).
 */
export const catCommand = {
  name: 'cat',
  description: 'Reads and prints the contents of a file',
  usage: 'cat <file>',
  aliases: ['type'],
  examples: ['cat package.json', 'cat README.md'],

  execute: async ({ args, state }) => {
    const fileArg = args[0];
    if (!fileArg) {
      throw new Error('missing file operand. Usage: cat <file>');
    }

    const filePath = resolveRealPath(state, fileArg);
    let stats;
    try {
      stats = await fs.stat(filePath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        throw new Error(`${fileArg}: No such file or directory`);
      }
      throw err;
    }

    if (stats.isDirectory()) {
      throw new Error(`${fileArg}: Is a directory`);
    }

    return await fs.readFile(filePath, 'utf8');
  },
};
