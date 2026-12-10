import os from 'node:os';
import process from 'node:process';
import { style } from '../utils/ansi.js';

/**
 * Formats bytes into GB with 2 decimal places.
 * @param {number} bytes
 * @returns {string}
 */
function toGB(bytes) {
  return `${(bytes / (1024 ** 3)).toFixed(2)} GB`;
}

/**
 * Formats seconds into Xd Xh Xm Xs.
 * @param {number} seconds
 * @returns {string}
 */
function formatUptime(seconds) {
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (mins > 0) parts.push(`${mins}m`);
  parts.push(`${secs}s`);
  return parts.join(' ');
}

/**
 * Sysinfo command definition (System & Node.js Runtime Metrics).
 */
export const sysinfoCommand = {
  name: 'sysinfo',
  description: 'Displays system hardware and Node.js runtime metrics',
  usage: 'sysinfo',
  aliases: ['info', 'uname'],
  examples: ['sysinfo'],

  execute: () => {
    const cpus = os.cpus();
    const cpuModel = cpus[0]?.model?.trim() || 'Unknown CPU';
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;

    const rows = [
      ['OS', `${os.type()} ${os.release()} (${os.platform()}/${os.arch()})`],
      ['Hostname', os.hostname()],
      ['CPU', `${cpuModel} (${cpus.length} cores)`],
      ['Memory', `${toGB(usedMem)} used / ${toGB(totalMem)} total (${toGB(freeMem)} free)`],
      ['System Uptime', formatUptime(os.uptime())],
      ['Node.js', `${process.version} (PID ${process.pid})`],
      ['Process Uptime', formatUptime(process.uptime())],
    ];

    const header = style.bold(style.brightCyan('System & Runtime Information'));
    const body = rows
      .map(([label, value]) => `  ${style.yellow(label.padEnd(16))} ${value}`)
      .join('\n');

    return `${header}\n${body}`;
  },
};
