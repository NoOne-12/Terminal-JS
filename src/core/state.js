/**
 * Terminal session state manager.
 * Stores and manages simulated working directory, environment variables,
 * execution history, and session lifecycle flags.
 */

export class TerminalState {
  /**
   * @param {Object} [initialOptions]
   * @param {string} [initialOptions.cwd='~/workspace']
   * @param {Record<string, string>} [initialOptions.env]
   */
  constructor(initialOptions = {}) {
    this.homeDir = '~/workspace';
    this.rootDir = initialOptions.rootDir || process.cwd();
    this.cwd = initialOptions.cwd || this.homeDir;

    this.env = new Map([
      ['USER', 'developer'],
      ['HOSTNAME', 'nodebox'],
      ['SHELL', '/bin/terminal-js'],
      ['TERM', 'xterm-256color'],
      ['HOME', this.homeDir],
      ['PATH', '/bin:/usr/bin:/usr/local/bin'],
      ...Object.entries(initialOptions.env || {}),
    ]);

    /** @type {string[]} */
    this.history = [];
    /** @type {Map<string, string>} */
    this.macros = new Map();
    /** @type {{ timeoutId: NodeJS.Timeout, endTime: number, durationMs: number, minutes: number } | null} */
    this.focusTimer = null;
    this.exitRequested = false;
    this.exitCode = 0;
  }

  /**
   * Returns the current working directory string.
   * @returns {string}
   */
  getCwd() {
    return this.cwd;
  }

  /**
   * Sets the current working directory, resolving relative paths.
   * @param {string} targetPath
   * @returns {string} The newly set normalized cwd
   */
  setCwd(targetPath) {
    if (!targetPath || targetPath === '~') {
      this.cwd = this.homeDir;
      return this.cwd;
    }

    let resolved;
    if (targetPath.startsWith('~/')) {
      resolved = `${this.homeDir}/${targetPath.slice(2)}`;
    } else if (targetPath.startsWith('/')) {
      resolved = targetPath;
    } else {
      resolved = `${this.cwd}/${targetPath}`;
    }

    // Normalize path segments (handling . and ..)
    const segments = resolved.split('/').filter(Boolean);
    const normalized = [];

    for (const segment of segments) {
      if (segment === '.') {
        continue;
      }
      if (segment === '..') {
        // Do not pop past root or home if at root
        if (normalized.length > 0 && normalized[normalized.length - 1] !== '~') {
          normalized.pop();
        }
      } else {
        normalized.push(segment);
      }
    }

    let result;
    if (resolved.startsWith('/')) {
      result = '/' + normalized.join('/');
    } else {
      result = normalized.join('/');
    }

    this.cwd = result.replace(/\/+$/, '') || '/';
    return this.cwd;
  }

  /**
   * Returns an environment variable value.
   * @param {string} key
   * @param {string} [defaultValue='']
   * @returns {string}
   */
  getEnv(key, defaultValue = '') {
    return this.env.has(key) ? this.env.get(key) : defaultValue;
  }

  /**
   * Sets an environment variable.
   * @param {string} key
   * @param {string} value
   */
  setEnv(key, value) {
    this.env.set(key, String(value));
  }

  /**
   * Removes an environment variable.
   * @param {string} key
   * @returns {boolean}
   */
  deleteEnv(key) {
    return this.env.delete(key);
  }

  /**
   * Returns all environment variables as an object.
   * @returns {Record<string, string>}
   */
  getAllEnv() {
    return Object.fromEntries(this.env.entries());
  }

  /**
   * Adds a command to history (skipping empty or duplicates of immediate predecessor).
   * @param {string} cmd
   */
  addToHistory(cmd) {
    const trimmed = (cmd || '').trim();
    if (!trimmed) return;

    // Avoid duplicates of the last command
    if (this.history[this.history.length - 1] === trimmed) {
      return;
    }

    this.history.push(trimmed);
  }

  /**
   * Returns a copy of the command history.
   * @returns {string[]}
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * Clears the command history.
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * Requests terminal process termination.
   * @param {number} [code=0]
   */
  requestExit(code = 0) {
    this.exitRequested = true;
    this.exitCode = code;
  }

  /**
   * Checks if an exit was requested.
   * @returns {boolean}
   */
  shouldExit() {
    return this.exitRequested;
  }

  /**
   * Gets the terminal exit code.
   * @returns {number}
   */
  getExitCode() {
    return this.exitCode;
  }

  /**
   * Saves a named macro command sequence.
   * @param {string} name
   * @param {string} sequence
   */
  setMacro(name, sequence) {
    this.macros.set(name, sequence);
  }

  /**
   * Retrieves a macro command sequence by name.
   * @param {string} name
   * @returns {string|undefined}
   */
  getMacro(name) {
    return this.macros.get(name);
  }

  /**
   * Lists all saved macros as [name, sequence] pairs.
   * @returns {Array<[string, string]>}
   */
  listMacros() {
    return Array.from(this.macros.entries());
  }

  /**
   * Returns the active focus timer metadata, if any.
   */
  getFocusTimer() {
    return this.focusTimer;
  }

  /**
   * Sets the active focus timer metadata.
   * @param {{ timeoutId: NodeJS.Timeout, endTime: number, durationMs: number, minutes: number } | null} timer
   */
  setFocusTimer(timer) {
    this.focusTimer = timer;
  }

  /**
   * Clears any active focus timer.
   */
  clearFocusTimer() {
    if (this.focusTimer && this.focusTimer.timeoutId) {
      clearTimeout(this.focusTimer.timeoutId);
    }
    this.focusTimer = null;
  }
}
