import { style } from '../utils/ansi.js';

/**
 * Formats milliseconds into MM:SS.
 * @param {number} ms
 * @returns {string}
 */
function formatRemaining(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Focus command definition (Non-blocking Background Countdown Timer).
 */
export const focusCommand = {
  name: 'focus',
  description: 'Starts or manages a non-blocking background focus countdown timer',
  usage: 'focus <minutes | status | stop>',
  aliases: ['timer'],
  examples: ['focus 25', 'focus status', 'focus stop'],

  execute: ({ args, state, terminal }) => {
    const action = (args[0] || 'status').toLowerCase();

    if (action === 'status') {
      const active = state.getFocusTimer();
      if (!active) {
        return style.dim('No active focus timer.');
      }
      const remaining = active.endTime - Date.now();
      return `${style.brightCyan('Focus timer active:')} ${formatRemaining(remaining)} remaining (of ${active.minutes} min).`;
    }

    if (action === 'stop') {
      const active = state.getFocusTimer();
      if (!active) {
        return style.dim('No active focus timer to stop.');
      }
      const remaining = active.endTime - Date.now();
      state.clearFocusTimer();
      return style.yellow(`Focus timer stopped (${formatRemaining(remaining)} remaining).`);
    }

    const minutes = Number.parseFloat(action);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      throw new Error(`invalid argument "${args[0]}". Usage: focus <minutes|status|stop>`);
    }

    // Replace any existing timer cleanly
    if (state.getFocusTimer()) {
      state.clearFocusTimer();
    }

    const durationMs = Math.round(minutes * 60 * 1000);
    const endTime = Date.now() + durationMs;

    const timeoutId = setTimeout(() => {
      state.clearFocusTimer();
      const alert = `\x07${style.bold(style.brightGreen(`Focus session complete! (${minutes} min)`))}`;
      if (terminal && typeof terminal.notify === 'function') {
        terminal.notify(alert);
      } else if (terminal && typeof terminal.writeln === 'function') {
        terminal.writeln(`\n${alert}`);
      } else {
        console.log(`\n${alert}`);
      }
    }, durationMs);

    if (typeof timeoutId.unref === 'function') {
      timeoutId.unref();
    }

    state.setFocusTimer({
      timeoutId,
      endTime,
      durationMs,
      minutes,
    });

    return style.green(`Focus timer started for ${minutes} min (${formatRemaining(durationMs)}). You can continue running commands.`);
  },
};
