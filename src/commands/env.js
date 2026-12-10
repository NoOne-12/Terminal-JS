import { style } from '../utils/ansi.js';

/**
 * Env command definition.
 */
export const envCommand = {
  name: 'env',
  description: 'Displays or modifies environment variables',
  usage: 'env [KEY=VALUE...]',
  aliases: ['printenv'],

  execute: ({ args, state }) => {
    // If setting new variables: env FOO=bar
    if (args.length > 0) {
      const output = [];
      for (const arg of args) {
        const eqIdx = arg.indexOf('=');
        if (eqIdx !== -1) {
          const key = arg.slice(0, eqIdx);
          const value = arg.slice(eqIdx + 1);
          state.setEnv(key, value);
          output.push(`${key}=${value}`);
        } else {
          const val = state.getEnv(arg);
          if (val) {
            output.push(`${arg}=${val}`);
          }
        }
      }
      return output.join('\n');
    }

    // List all environment variables
    const all = state.getAllEnv();
    return Object.entries(all)
      .map(([k, v]) => `${style.cyan(k)}=${v}`)
      .join('\n');
  },
};
