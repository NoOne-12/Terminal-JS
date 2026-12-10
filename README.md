# Terminal-JS

A modular, interactive command-line terminal environment built with pure JavaScript on Node.js (zero external runtime dependencies).

## Features

- **Interactive REPL** (`bin/cli.js`) with dynamic `USER@HOSTNAME:cwd$` prompt, Tab autocompletion, background notifications, and `SIGINT` (`Ctrl+C`) handling.
- **Shell-style Parser** (`src/core/parser.js`) supporting single/double quotes, escape sequences, positional arguments, short/grouped/long flags, and `--` literal separator.
- **Command Registry** (`src/core/registry.js`) with alias resolution, Levenshtein typo suggestions (`Did you mean ...?`), and isolated execution error handling.
- **Session State** (`src/core/state.js`) managing simulated working directory (`cwd`), environment variables, command history, session macros, focus timer state, and exit codes.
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
| `help` | `?` | Lists available commands or shows details and examples for a specific command |
| `echo` | — | Prints text with `$VAR` / `${VAR}` expansion, `-e` escapes, and `-n` no-newline |
| `clear` | `cls` | Clears the terminal screen |
| `history` | `hist` | Displays command history or clears it with `-c` / `--clear` |
| `date` | `time` | Displays current date/time (supports `-u`/`--utc` and `-i`/`--iso`) |
| `pwd` | — | Prints the current working directory |
| `cd` | — | Changes the current working directory |
| `env` | `printenv` | Displays or sets (`KEY=VALUE`) environment variables |
| `ls` | `dir` | Lists files and directories (supports `-l` long format) |
| `cat` | `type` | Reads and prints file contents |
| `touch` | — | Creates an empty file or updates its timestamp |
| `mkdir` | `md` | Creates a directory (supports `-p` for nested directories) |
| `note` | `notes` | Persistent scratchpad saved to `~/.terminal-js-notes.json` (`add`, `list`, `remove`, `clear`) |
| `focus` | `timer` | Non-blocking background countdown timer (`<minutes>`, `status`, `stop`) |
| `macro` | — | Save and run named multi-command shortcuts (`save`, `run`, `list`) |
| `sysinfo` | `info`, `uname` | Displays OS hardware and Node.js runtime metrics |
| `uuid` | `guid` | Generates random v4 UUIDs (`uuid [count]`) |
| `exit` | `quit`, `q` | Exits the terminal session with an optional exit code |

## Project Structure

```text
bin/
  cli.js               # REPL entry point
src/
  commands/            # Modular command definitions + index.js
  core/
    parser.js          # Tokenizer and command/flag parser
    registry.js        # CommandRegistry class + typo suggestions
    state.js           # TerminalState class
  utils/
    ansi.js            # ANSI color/style helpers
    pathResolver.js    # Maps virtual cwd to real filesystem paths
    similarity.js      # Levenshtein distance for typo detection
test/
  ansi.test.js
  cli.test.js
  commands.test.js
  features.test.js
  parser.test.js
  registry.test.js
```
