import fs from 'node:fs/promises';
import path from 'node:path';
import { style } from '../utils/ansi.js';
import { resolveRealPath } from '../utils/pathResolver.js';

/**
 * Formats byte size into a compact human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Formats a Date as YYYY-MM-DD HH:MM.
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Ls command definition (List Directory Contents).
 */
export const lsCommand = {
  name: 'ls',
  description: 'Lists files and directories in the current or specified directory',
  usage: 'ls [-l] [path]',
  aliases: ['dir'],
  examples: ['ls', 'ls -l', 'ls src/commands'],

  execute: async ({ args, flags, state }) => {
    const targetArg = typeof flags.l === 'string' ? flags.l : args[0] || '.';
    const targetPath = resolveRealPath(state, targetArg);

    let targetStat;
    try {
      targetStat = await fs.stat(targetPath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        throw new Error(`cannot access '${targetArg}': No such file or directory`);
      }
      throw err;
    }

    if (!targetStat.isDirectory()) {
      const name = path.basename(targetPath);
      if (flags.l) {
        return `${style.dim('FILE')}  ${formatSize(targetStat.size).padStart(8)}  ${style.dim(formatDate(targetStat.mtime))}  ${name}`;
      }
      return name;
    }

    const entries = await fs.readdir(targetPath, { withFileTypes: true });
    if (entries.length === 0) {
      return style.dim('(empty directory)');
    }

    // Sort directories first, then alphabetically
    entries.sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) {
        return a.isDirectory() ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });

    if (!flags.l) {
      return entries
        .map((entry) =>
          entry.isDirectory()
            ? style.bold(style.brightCyan(`${entry.name}/`))
            : entry.name
        )
        .join('  ');
    }

    const lines = [];
    for (const entry of entries) {
      const fullPath = path.join(targetPath, entry.name);
      const stats = await fs.stat(fullPath);
      const isDir = entry.isDirectory();
      const typeLabel = isDir ? style.brightCyan('DIR ') : style.dim('FILE');
      const sizeStr = (isDir ? '-' : formatSize(stats.size)).padStart(8);
      const dateStr = style.dim(formatDate(stats.mtime));
      const displayName = isDir
        ? style.bold(style.brightCyan(`${entry.name}/`))
        : entry.name;

      lines.push(`${typeLabel}  ${sizeStr}  ${dateStr}  ${displayName}`);
    }

    return lines.join('\n');
  },
};
