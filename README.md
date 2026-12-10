# Terminal-JS

A modular, interactive command-line terminal environment built with pure JavaScript on Node.js (zero external runtime dependencies).

## Features

- **Interactive REPL** (`bin/cli.js`) with dynamic `USER@HOSTNAME:cwd$` prompt, Tab autocompletion, and `SIGINT` (`Ctrl+C`) handling.
- **Shell-style Parser** (`src/core/parser.js`) supporting single/double quotes, escape sequences, positional arguments, short/grouped/long flags, and `--` literal separator.
- **Command Registry** (`src/core/registry.js`) with alias resolution and isolated execution error handling.
- **Session State** (`src/core/state.js`) managing simulated working directory (`cwd`), environment variables, command history, and exit codes.
- **Zero-Dependency ANSI Styling** (`src/utils/ansi.js`).

## Getting Started

Requires Node.js >= 18.

```bash
# Start the interactive terminal
npm start

# Run the test suite
npm test
```

## Built-in Commands

| Command | Aliases | Description |
| --- | --- | --- |
| `help` | `?` | Lists available commands or shows details for a specific command |
| `echo` | — | Prints text with `$VAR` / `${VAR}` expansion, `-e` escapes, and `-n` no-newline |
| `clear` | `cls` | Clears the terminal screen |
| `history` | `hist` | Displays command history or clears it with `-c` / `--clear` |
| `date` | `time` | Displays current date/time (supports `-u`/`--utc` and `-i`/`--iso`) |
| `pwd` | — | Prints the current working directory |
| `cd` | — | Changes the current working directory |
| `env` | `printenv` | Displays or sets (`KEY=VALUE`) environment variables |
| `exit` | `quit`, `q` | Exits the terminal session with an optional exit code |

## Project Structure

```text
bin/
  cli.js               # REPL entry point
src/
  commands/            # Built-in command modules + index.js registry list
  core/
    parser.js          # Tokenizer and command/flag parser
    registry.js        # CommandRegistry class
    state.js           # TerminalState class
  utils/
    ansi.js            # ANSI color/style helpers
test/
  ansi.test.js
  cli.test.js
  commands.test.js
  parser.test.js
  registry.test.js
```
