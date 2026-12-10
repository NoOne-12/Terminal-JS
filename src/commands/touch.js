import fs from 'node:fs/promises';
import { style } from '../utils/ansi.js';
import { resolveRealPath } from '../utils/pathResolver.js';

/**
 * Touch command definition (Create Empty File or Update Timestamp).
 */
export const touchCommand = {
  name: 'touch',
  description: 'Creates an empty file or updates its modification timestamp',
  usage: 'touch <file>',
  aliases: [],
  examples: ['touch notes.txt', 'touch src/new-file.js'],

  execute: async ({ args, state }) => {
    const fileArg = args[0];
    if (!fileArg) {
      throw new Error('missing file operand. Usage: touch <file>');
    }

    const filePath = resolveRealPath(state, fileArg);

    try {
      const now = new Date();
      await fs.utimes(filePath, now, now);
      return style.dim(`Updated timestamp: ${fileArg}`);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        throw err;
      }
    }

    try {
      const handle = await fs.open(filePath, 'a');
      await handle.close();
      return style.green(`Created file: ${fileArg}`);
    } catch (err) {
      if (err.code === 'ENOENT') {
        throw new Error(`cannot touch '${fileArg}': Parent directory does not exist`);
      }
      throw err;
    }
  },
};
