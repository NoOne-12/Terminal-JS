import crypto from 'node:crypto';

/**
 * Uuid command definition (Cryptographic UUID v4 Generator).
 */
export const uuidCommand = {
  name: 'uuid',
  description: 'Generates one or more random v4 UUIDs using node:crypto',
  usage: 'uuid [count]',
  aliases: ['guid'],
  examples: ['uuid', 'uuid 3'],

  execute: ({ args }) => {
    let count = 1;
    if (args.length > 0) {
      const parsed = Number.parseInt(args[0], 10);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > 50) {
        throw new Error(`invalid count "${args[0]}". Provide a number between 1 and 50.`);
      }
      count = parsed;
    }

    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(crypto.randomUUID());
    }
    return list.join('\n');
  },
};
