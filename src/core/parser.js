/**
 * Command line parser.
 * Handles tokenization of raw input strings into command names,
 * positional arguments, and options/flags (both short and long).
 * Supports single and double quotes, and character escaping.
 */

/**
 * Tokenizes a raw command line string into an array of argument strings,
 * respecting quotes and escape sequences.
 *
 * @param {string} input - Raw input string
 * @returns {string[]} Array of string tokens
 * @throws {Error} If quotes are unclosed
 */
export function tokenize(input) {
  if (!input || typeof input !== 'string') {
    return [];
  }

  const tokens = [];
  let current = '';
  let inDoubleQuote = false;
  let inSingleQuote = false;
  let isEscaped = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (isEscaped) {
      current += char;
      isEscaped = false;
      continue;
    }

    if (char === '\\' && !inSingleQuote) {
      isEscaped = true;
      continue;
    }

    if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (/\s/.test(char) && !inDoubleQuote && !inSingleQuote) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += char;
  }

  if (isEscaped) {
    current += '\\';
  }

  if (inDoubleQuote || inSingleQuote) {
    throw new Error('Unterminated quote detected in command line input.');
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Parses raw input into a structured command execution object.
 *
 * @param {string} input - Raw input string from the user
 * @returns {{
 *   command: string,
 *   args: string[],
 *   flags: Record<string, boolean | string>,
 *   raw: string
 * }}
 */
export function parseCommand(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return {
      command: '',
      args: [],
      flags: {},
      raw: input || '',
    };
  }

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) {
    return {
      command: '',
      args: [],
      flags: {},
      raw: trimmed,
    };
  }

  const command = tokens[0].toLowerCase();
  const rawTokens = tokens.slice(1);
  const args = [];
  const flags = {};

  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];

    if (token === '--') {
      // Treat everything following '--' as literal positional arguments
      args.push(...rawTokens.slice(i + 1));
      break;
    }

    if (token.startsWith('--')) {
      // Long option: --name or --name=value
      const longName = token.slice(2);
      if (longName.includes('=')) {
        const [key, ...rest] = longName.split('=');
        flags[key] = rest.join('=');
      } else {
        // Lookahead to see if next token is a non-flag value
        const next = rawTokens[i + 1];
        if (next !== undefined && !next.startsWith('-')) {
          flags[longName] = next;
          i++; // Consume value token
        } else {
          flags[longName] = true;
        }
      }
      continue;
    }

    if (token.startsWith('-') && token.length > 1) {
      // Short options: -a, -abc, or -f value
      const shortFlags = token.slice(1);

      if (shortFlags.length === 1) {
        const next = rawTokens[i + 1];
        if (next !== undefined && !next.startsWith('-')) {
          flags[shortFlags] = next;
          i++; // Consume value token
        } else {
          flags[shortFlags] = true;
        }
      } else {
        // Grouped short flags like -rf -> r: true, f: true
        for (const char of shortFlags) {
          flags[char] = true;
        }
      }
      continue;
    }

    // Positional argument
    args.push(token);
  }

  return {
    command,
    args,
    flags,
    raw: trimmed,
  };
}
