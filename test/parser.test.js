import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, parseCommand } from '../src/core/parser.js';

describe('Parser - tokenize()', () => {
  test('tokenizes simple space-separated arguments', () => {
    const tokens = tokenize('echo hello world');
    assert.deepEqual(tokens, ['echo', 'hello', 'world']);
  });

  test('handles double-quoted strings with spaces', () => {
    const tokens = tokenize('echo "hello world" "foo bar"');
    assert.deepEqual(tokens, ['echo', 'hello world', 'foo bar']);
  });

  test('handles single-quoted strings with spaces', () => {
    const tokens = tokenize("echo 'single quoted phrase'");
    assert.deepEqual(tokens, ['echo', 'single quoted phrase']);
  });

  test('handles escaped quotes inside quotes', () => {
    const tokens = tokenize('echo "say \\"hello\\""');
    assert.deepEqual(tokens, ['echo', 'say "hello"']);
  });

  test('throws an error on unterminated double quote', () => {
    assert.throws(() => {
      tokenize('echo "incomplete string');
    }, /Unterminated quote/);
  });

  test('throws an error on unterminated single quote', () => {
    assert.throws(() => {
      tokenize("echo 'incomplete string");
    }, /Unterminated quote/);
  });
});

describe('Parser - parseCommand()', () => {
  test('parses empty or whitespace input', () => {
    const result = parseCommand('   ');
    assert.equal(result.command, '');
    assert.deepEqual(result.args, []);
    assert.deepEqual(result.flags, {});
  });

  test('parses command and positional arguments', () => {
    const result = parseCommand('echo foo bar');
    assert.equal(result.command, 'echo');
    assert.deepEqual(result.args, ['foo', 'bar']);
  });

  test('parses short boolean and valued flags', () => {
    const result = parseCommand('node -v -e "code"');
    assert.equal(result.command, 'node');
    assert.equal(result.flags.v, true);
    assert.equal(result.flags.e, 'code');
  });

  test('parses grouped short boolean flags', () => {
    const result = parseCommand('ls -la /tmp');
    assert.equal(result.command, 'ls');
    assert.equal(result.flags.l, true);
    assert.equal(result.flags.a, true);
    assert.deepEqual(result.args, ['/tmp']);
  });

  test('parses long flags with value', () => {
    const result = parseCommand('test --format=json --verbose --output out.txt');
    assert.equal(result.command, 'test');
    assert.equal(result.flags.format, 'json');
    assert.equal(result.flags.verbose, true);
    assert.equal(result.flags.output, 'out.txt');
  });
});
