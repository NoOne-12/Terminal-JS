/**
 * Echo command definition.
 */
export const echoCommand = {
  name: 'echo',
  description: 'Prints input arguments or variable values to standard output',
  usage: 'echo [-n] [-e] [text...]',
  aliases: [],

  execute: ({ args, flags, state, terminal }) => {
    const parts = [];
    if (typeof flags.n === 'string') {
      parts.push(flags.n);
    }
    if (typeof flags.e === 'string') {
      parts.push(flags.e);
    }
    parts.push(...args);

    let text = parts.join(' ');

    // Environment variable expansion ($VAR or ${VAR})
    text = text.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (_, varName) => {
      return state.getEnv(varName, '');
    });

    // Handle escape sequences if -e flag is present
    if (flags.e) {
      const escapes = { n: '\n', t: '\t', r: '\r', '\\': '\\' };
      text = text.replace(/\\([ntr\\])/g, (_, ch) => escapes[ch]);
    }

    if (flags.n && terminal && typeof terminal.write === 'function') {
      terminal.write(text);
      return '';
    }

    return text;
  },
};
