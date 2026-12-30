#!/usr/bin/env node
/**
 * Cross-platform launcher for Lyvo Portfolio.
 * Works on Windows, Linux, macOS and Android (Termux).
 *
 * Usage:
 *   node start.mjs           (default port 3000)
 *   node start.mjs 4000      (custom port)
 *   PORT=4000 node start.mjs
 *
 * Environment flags:
 *   LYVO_NO_BROWSER=1        don't open the browser automatically
 */

import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const isWindows = process.platform === 'win32';
const isMac = process.platform === 'darwin';
const isAndroid =
  process.platform === 'android' ||
  Boolean(process.env.TERMUX_VERSION) ||
  (process.env.PREFIX ?? '').includes('com.termux');

const port = String(process.env.PORT || process.argv[2] || 3000);
const noBrowser = Boolean(process.env.LYVO_NO_BROWSER);

const prismaBin = path.join(root, 'node_modules', 'prisma', 'build', 'index.js');
const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');

const portfolioUrl = `http://localhost:${port}/ar`;
const adminUrl = `http://localhost:${port}/ar/admin`;

function log(message = '') {
  console.log(message);
}

function fail(message) {
  console.error(`\n[ERROR] ${message}`);
  process.exit(1);
}

function run(command, args, label) {
  return new Promise((resolve, reject) => {
    log(label);
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      env: process.env,
      shell: isWindows,
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label.replace(/\.+$/, '')} failed with exit code ${code}`));
    });
  });
}

function runNode(script, args, label) {
  return new Promise((resolve, reject) => {
    log(label);
    const child = spawn(process.execPath, [script, ...args], {
      cwd: root,
      stdio: 'inherit',
      env: process.env,
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label.replace(/\.+$/, '')} failed with exit code ${code}`));
    });
  });
}

function commandExists(command) {
  if (isWindows) {
    const res = spawnSync('where', [command], { stdio: 'ignore' });
    return res.status === 0;
  }
  const res = spawnSync('sh', ['-c', `command -v ${JSON.stringify(command)}`], { stdio: 'ignore' });
  return res.status === 0;
}

function openUrl(url) {
  const attempts = [];

  if (isWindows) {
    attempts.push(['cmd', ['/c', 'start', '', url]]);
  } else if (isMac) {
    attempts.push(['open', [url]]);
  } else if (isAndroid) {
    attempts.push(['termux-open-url', [url]]);
    attempts.push(['am', ['start', '-a', 'android.intent.action.VIEW', '-d', url]]);
    attempts.push(['xdg-open', [url]]);
  } else {
    attempts.push(['xdg-open', [url]]);
    attempts.push(['gio', ['open', url]]);
  }

  for (const [command, args] of attempts) {
    if (!isWindows && !isAndroid && !isMac && command === 'xdg-open' && !commandExists('xdg-open')) {
      continue;
    }
    try {
      const child = spawn(command, args, {
        cwd: root,
        stdio: 'ignore',
        detached: true,
        windowsHide: true,
      });
      child.on('error', () => {});
      child.unref();
      return true;
    } catch {
      // try next method
    }
  }

  log(`Could not open the browser automatically. Open this link manually: ${url}`);
  return false;
}

function waitForServer(url, child, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    let finished = false;

    const done = (ok) => {
      if (finished) return;
      finished = true;
      if (ok) resolve();
      else reject(new Error(`Server did not start within ${timeoutMs / 1000}s`));
    };

    const onExit = (code) => {
      if (!finished) {
        finished = true;
        reject(new Error(`Server exited before becoming ready (code ${code ?? 'unknown'})`));
      }
    };
    child.once('exit', onExit);

    const attempt = () => {
      if (finished) return;
      if (Date.now() - startedAt > timeoutMs) return done(false);

      const req = http.get(
        { host: '127.0.0.1', port: Number(port), path: '/ar', timeout: 2000 },
        (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) {
            child.off('exit', onExit);
            done(true);
          } else {
            setTimeout(attempt, 500);
          }
        }
      );
      req.on('error', () => setTimeout(attempt, 500));
      req.on('timeout', () => {
        req.destroy();
        setTimeout(attempt, 500);
      });
    };

    attempt();
  });
}

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (Number.isFinite(major) && major < 20) {
    fail(`Node.js 20 or newer is required (found ${process.version}). Please upgrade Node.js.`);
  }

  log('==========================================');
  log('  Lyvo Portfolio - Starting project');
  log('==========================================');
  log();

  if (!existsSync(path.join(root, 'node_modules'))) {
    if (!commandExists('npm')) {
      fail('Node.js / npm was not found. Please install Node.js first.');
    }
    await run('npm', ['install'], '[1/4] Installing dependencies...');
  } else {
    log('[1/4] Dependencies already installed.');
  }

  if (!existsSync(prismaBin) || !existsSync(nextBin)) {
    fail('Dependencies are incomplete. Delete the node_modules folder and run the launcher again.');
  }

  log('[2/4] Preparing database...');
  await runNode(prismaBin, ['migrate', 'deploy'], 'Applying database migrations...');
  try {
    await runNode(prismaBin, ['generate'], 'Generating Prisma client...');
  } catch (error) {
    // On Windows the Prisma engine DLL can be locked by an already running server.
    // The existing generated client is still usable, so continue with a warning.
    log(`[WARN] ${error instanceof Error ? error.message : 'Prisma generate failed'}`);
    log('[WARN] Using the existing generated Prisma client. Stop any running server and run again to regenerate.');
  }

  if (process.env.LYVO_SKIP_BUILD === '1') {
    log('[3/4] Skipping build (LYVO_SKIP_BUILD=1).');
  } else {
    try {
      log('[3/4] Building project...');
      await runNode(nextBin, ['build'], 'Building Next.js app...');
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Build failed');
    }
  }

  log(`[4/4] Starting server at http://localhost:${port} ...`);
  log(`Portfolio:   ${portfolioUrl}`);
  log(`Admin panel: ${adminUrl}`);
  log();

  const server = spawn(process.execPath, [nextBin, 'start', '-p', port], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PORT: port },
  });

  let shuttingDown = false;
  const forwardSignal = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (!server.killed) server.kill(signal);
  };
  process.on('SIGINT', () => forwardSignal('SIGINT'));
  process.on('SIGTERM', () => forwardSignal('SIGTERM'));

  server.on('error', (error) => {
    fail(`Could not start the server: ${error.message}`);
  });

  server.on('exit', (code) => {
    process.exit(code ?? (shuttingDown ? 0 : 1));
  });

  if (!noBrowser) {
    waitForServer(portfolioUrl, server)
      .then(() => {
        openUrl(portfolioUrl);
        openUrl(adminUrl);
      })
      .catch((error) => {
        log(`\n[WARN] ${error.message}. Open the links above manually.`);
      });
  }
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
