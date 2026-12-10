import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { colors, colorize, style, CLEAR_SCREEN } from '../src/utils/ansi.js';

describe('ANSI Utilities', () => {
  test('colorize wraps text with ANSI code and reset', () => {
    const out = colorize('hello', 'green');
    assert.equal(out, `${colors.green}hello${colors.reset}`);
  });

  test('colorize returns original text for unknown color key', () => {
    const out = colorize('hello', 'nonexistent');
    assert.equal(out, 'hello');
  });

  test('style helpers apply expected ANSI codes', () => {
    assert.equal(style.bold('x'), `${colors.bold}x${colors.reset}`);
    assert.equal(style.red('err'), `${colors.red}err${colors.reset}`);
    assert.equal(style.brightCyan('info'), `${colors.brightCyan}info${colors.reset}`);
  });

  test('CLEAR_SCREEN contains clear and home escape sequence', () => {
    assert.equal(CLEAR_SCREEN, '\x1b[2J\x1b[0;0H');
  });
});
