/**
 * Pwd command definition (Print Working Directory).
 */
export const pwdCommand = {
  name: 'pwd',
  description: 'Prints current working directory',
  usage: 'pwd',
  aliases: [],

  execute: ({ state }) => {
    return state.getCwd();
  },
};
