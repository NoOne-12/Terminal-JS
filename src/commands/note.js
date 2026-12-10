import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { style } from '../utils/ansi.js';

/**
 * Resolves the notes storage file path.
 * Uses NOTES_FILE env var if set (useful for testing), otherwise ~/.terminal-js-notes.json.
 * @param {import('../core/state.js').TerminalState} state
 * @returns {string}
 */
function getNotesPath(state) {
  const override = state?.getEnv?.('NOTES_FILE');
  if (override) return override;
  return path.join(os.homedir(), '.terminal-js-notes.json');
}

/**
 * Reads saved notes from disk.
 * @param {string} filePath
 * @returns {Promise<Array<{ text: string, createdAt: string }>>}
 */
async function loadNotes(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw new Error(`failed to read notes file: ${err.message}`);
  }
}

/**
 * Writes notes array to disk.
 * @param {string} filePath
 * @param {Array<{ text: string, createdAt: string }>} notes
 */
async function saveNotes(filePath, notes) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(notes, null, 2), 'utf8');
}

/**
 * Note command definition (Persistent Scratchpad).
 */
export const noteCommand = {
  name: 'note',
  description: 'Persistent scratchpad saved to ~/.terminal-js-notes.json',
  usage: 'note <add <text> | list | remove <index> | clear>',
  aliases: ['notes'],
  examples: [
    'note add "Finish unit tests"',
    'note list',
    'note remove 1',
    'note clear',
  ],

  execute: async ({ args, state }) => {
    const subcommand = (args[0] || 'list').toLowerCase();
    const notesPath = getNotesPath(state);

    if (subcommand === 'add') {
      const text = args.slice(1).join(' ').trim();
      if (!text) {
        throw new Error('missing note text. Usage: note add <text>');
      }
      const notes = await loadNotes(notesPath);
      notes.push({ text, createdAt: new Date().toISOString() });
      await saveNotes(notesPath, notes);
      return style.green(`Added note #${notes.length}: "${text}"`);
    }

    if (subcommand === 'list') {
      const notes = await loadNotes(notesPath);
      if (notes.length === 0) {
        return style.dim('(No notes saved)');
      }
      return notes
        .map((n, idx) => {
          const num = style.cyan(`[${idx + 1}]`);
          const date = style.dim(n.createdAt ? n.createdAt.slice(0, 10) : '');
          return `${num} ${n.text} ${date}`;
        })
        .join('\n');
    }

    if (subcommand === 'remove' || subcommand === 'rm' || subcommand === 'delete') {
      const index = Number.parseInt(args[1], 10);
      const notes = await loadNotes(notesPath);

      if (Number.isNaN(index) || index < 1 || index > notes.length) {
        throw new Error(`invalid note index "${args[1] || ''}". Use "note list" to see valid indices.`);
      }

      const [removed] = notes.splice(index - 1, 1);
      await saveNotes(notesPath, notes);
      return style.yellow(`Removed note #${index}: "${removed.text}"`);
    }

    if (subcommand === 'clear') {
      await saveNotes(notesPath, []);
      return style.dim('All notes cleared.');
    }

    throw new Error(`unknown subcommand "${subcommand}". Usage: note <add|list|remove|clear>`);
  },
};
