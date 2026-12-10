import { helpCommand } from './help.js';
import { echoCommand } from './echo.js';
import { clearCommand } from './clear.js';
import { historyCommand } from './history.js';
import { dateCommand } from './date.js';
import { exitCommand } from './exit.js';
import { pwdCommand } from './pwd.js';
import { cdCommand } from './cd.js';
import { envCommand } from './env.js';
import { lsCommand } from './ls.js';
import { catCommand } from './cat.js';
import { touchCommand } from './touch.js';
import { mkdirCommand } from './mkdir.js';
import { noteCommand } from './note.js';
import { focusCommand } from './focus.js';
import { macroCommand } from './macro.js';
import { sysinfoCommand } from './sysinfo.js';
import { uuidCommand } from './uuid.js';

export const builtinCommands = [
  helpCommand,
  echoCommand,
  clearCommand,
  historyCommand,
  dateCommand,
  exitCommand,
  pwdCommand,
  cdCommand,
  envCommand,
  lsCommand,
  catCommand,
  touchCommand,
  mkdirCommand,
  noteCommand,
  focusCommand,
  macroCommand,
  sysinfoCommand,
  uuidCommand,
];
