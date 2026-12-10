/**
 * Date command definition.
 */
export const dateCommand = {
  name: 'date',
  description: 'Displays current system date and time',
  usage: 'date [-u | --utc] [-i | --iso]',
  aliases: ['time'],

  execute: ({ flags }) => {
    const now = new Date();

    if (flags.i || flags.iso) {
      return now.toISOString();
    }

    if (flags.u || flags.utc) {
      return now.toUTCString();
    }

    return now.toString();
  },
};
