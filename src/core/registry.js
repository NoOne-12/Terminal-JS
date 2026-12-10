import { findClosestCommand } from '../utils/similarity.js';

/**
 * Command registry and dynamic execution engine.
 * Stores command definitions and aliases, routes parsed input,
 * and handles execution errors within a resilient boundary.
 */

export class CommandRegistry {
  constructor() {
    /** @type {Map<string, Object>} */
    this.commands = new Map();
    /** @type {Map<string, string>} */
    this.aliases = new Map();
  }

  /**
   * Registers a command definition.
   *
   * @param {Object} definition
   * @param {string} definition.name - Primary name of the command
   * @param {string} definition.description - Short description of purpose
   * @param {string} [definition.usage] - Usage example/signature
   * @param {string[]} [definition.aliases=[]] - Alternate names
   * @param {(ctx: {
   *   args: string[],
   *   flags: Record<string, boolean | string>,
   *   state: import('./state.js').TerminalState,
   *   terminal: any
   * }) => Promise<string | void> | string | void} definition.execute - Command implementation
   */
  register(definition) {
    if (!definition || typeof definition.name !== 'string') {
      throw new Error('Invalid command registration: missing required "name" property.');
    }
    if (typeof definition.execute !== 'function') {
      throw new Error(`Invalid command registration for "${definition.name}": "execute" must be a function.`);
    }

    const primaryName = definition.name.toLowerCase();
    this.commands.set(primaryName, {
      name: primaryName,
      description: definition.description || 'No description provided.',
      usage: definition.usage || primaryName,
      aliases: definition.aliases || [],
      examples: definition.examples || [],
      execute: definition.execute,
    });

    if (Array.isArray(definition.aliases)) {
      for (const alias of definition.aliases) {
        this.aliases.set(alias.toLowerCase(), primaryName);
      }
    }
  }

  /**
   * Registers multiple command definitions.
   * @param {Object[]} definitions
   */
  registerAll(definitions) {
    for (const def of definitions) {
      this.register(def);
    }
  }

  /**
   * Resolves a command definition by primary name or alias.
   * @param {string} name
   * @returns {Object|undefined}
   */
  get(name) {
    if (!name) return undefined;
    const key = name.toLowerCase();
    if (this.commands.has(key)) {
      return this.commands.get(key);
    }
    const resolved = this.aliases.get(key);
    return resolved ? this.commands.get(resolved) : undefined;
  }

  /**
   * Checks if a command or alias exists.
   * @param {string} name
   * @returns {boolean}
   */
  has(name) {
    return Boolean(this.get(name));
  }

  /**
   * Returns a list of all registered command definitions (excluding duplicate aliases).
   * @returns {Object[]}
   */
  list() {
    return Array.from(this.commands.values());
  }

  /**
   * Executes a parsed command with given context.
   *
   * @param {import('./parser.js').parseCommand extends (...args: any[]) => infer R ? R : any} parsed
   * @param {{
   *   state: import('./state.js').TerminalState,
   *   terminal: any
   * }} context
   * @returns {Promise<{
   *   success: boolean,
   *   output?: string,
   *   error?: string
   * }>}
   */
  async execute(parsed, context) {
    const { command, args, flags } = parsed;

    if (!command) {
      return { success: true, output: '' };
    }

    const cmdDef = this.get(command);
    if (!cmdDef) {
      const candidates = [...this.commands.keys(), ...this.aliases.keys()];
      const suggestion = findClosestCommand(command, candidates);
      const hint = suggestion ? `\nDid you mean '${suggestion}'?` : '';
      return {
        success: false,
        error: `command not found: ${command}. Type 'help' for available commands.${hint}`,
      };
    }

    try {
      const output = await cmdDef.execute({
        args,
        flags,
        state: context.state,
        terminal: context.terminal,
        registry: this,
      });

      return {
        success: true,
        output: output !== undefined && output !== null ? String(output) : '',
      };
    } catch (err) {
      return {
        success: false,
        error: `${command}: error: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}
