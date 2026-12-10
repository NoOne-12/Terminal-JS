import path from 'node:path';
import os from 'node:os';

/**
 * Resolves a virtual terminal path or target argument to a real filesystem path.
 * Maps `~/workspace` (the simulated workspace home) to `state.rootDir` (process.cwd() by default),
 * `~` to the user's OS home directory, and preserves absolute/relative semantics.
 *
 * @param {import('../core/state.js').TerminalState} state
 * @param {string} [targetPath='.']
 * @returns {string}
 */
export function resolveRealPath(state, targetPath = '.') {
  const rootDir = state.rootDir || process.cwd();
  const homeDir = os.homedir();
  const currentVirtual = state.getCwd();

  const mapVirtualToReal = (virtualPath) => {
    if (virtualPath === '~/workspace') {
      return rootDir;
    }
    if (virtualPath.startsWith('~/workspace/')) {
      return path.resolve(rootDir, virtualPath.slice('~/workspace/'.length));
    }
    if (virtualPath === '~') {
      return homeDir;
    }
    if (virtualPath.startsWith('~/')) {
      return path.resolve(homeDir, virtualPath.slice(2));
    }
    return path.resolve(virtualPath);
  };

  if (!targetPath || targetPath === '.') {
    return mapVirtualToReal(currentVirtual);
  }

  if (targetPath === '~' || targetPath.startsWith('~/')) {
    return mapVirtualToReal(targetPath);
  }

  if (path.isAbsolute(targetPath) || targetPath.startsWith('/')) {
    return path.resolve(targetPath);
  }

  const baseReal = mapVirtualToReal(currentVirtual);
  return path.resolve(baseReal, targetPath);
}
