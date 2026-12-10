/**
 * ANSI escape code utilities for terminal formatting and colors.
 * Zero-dependency helper module.
 */

export const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  italic: '\x1b[3m',
  underline: '\x1b[4m',

  // Foreground colors
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',

  // Bright Foreground colors
  brightRed: '\x1b[91m',
  brightGreen: '\x1b[92m',
  brightYellow: '\x1b[93m',
  brightBlue: '\x1b[94m',
  brightMagenta: '\x1b[95m',
  brightCyan: '\x1b[96m',
  brightWhite: '\x1b[97m',

  // Background colors
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',
};

/**
 * Wraps text with ANSI color codes.
 * @param {string} text
 * @param {keyof typeof colors} colorKey
 * @returns {string}
 */
export const colorize = (text, colorKey) => {
  const code = colors[colorKey];
  return code ? `${code}${text}${colors.reset}` : text;
};

export const style = {
  bold: (t) => colorize(t, 'bold'),
  dim: (t) => colorize(t, 'dim'),
  red: (t) => colorize(t, 'red'),
  green: (t) => colorize(t, 'green'),
  yellow: (t) => colorize(t, 'yellow'),
  blue: (t) => colorize(t, 'blue'),
  magenta: (t) => colorize(t, 'magenta'),
  cyan: (t) => colorize(t, 'cyan'),
  gray: (t) => colorize(t, 'gray'),
  brightCyan: (t) => colorize(t, 'brightCyan'),
  brightGreen: (t) => colorize(t, 'brightGreen'),
  brightYellow: (t) => colorize(t, 'brightYellow'),
  brightRed: (t) => colorize(t, 'brightRed'),
};

/**
 * Clear screen and return cursor to home.
 */
export const CLEAR_SCREEN = '\x1b[2J\x1b[0;0H';
