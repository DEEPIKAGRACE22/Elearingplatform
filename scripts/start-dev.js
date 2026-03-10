const { spawn } = require('node:child_process');
const net = require('node:net');

const npmCliPath = process.env.npm_execpath;
if (!npmCliPath) {
  console.error('Unable to locate npm executable path (npm_execpath is undefined).');
  process.exit(1);
}

const children = [];
let shuttingDown = false;

function isPortInUseForHost(port, host) {
  return new Promise((resolve) => {
    const socket = new net.Socket();

    const cleanup = () => {
      socket.removeAllListeners();
      socket.destroy();
    };

    socket.setTimeout(700);

    socket.once('connect', () => {
      cleanup();
      resolve(true);
    });

    socket.once('timeout', () => {
      cleanup();
      resolve(false);
    });

    socket.once('error', (error) => {
      cleanup();
      if (error && error.code === 'ECONNREFUSED') {
        resolve(false);
        return;
      }

      resolve(true);
    });

    socket.connect(port, host);
  });
}

async function isPortInUse(port) {
  const hosts = ['127.0.0.1', '::1', 'localhost'];
  for (const host of hosts) {
    // eslint-disable-next-line no-await-in-loop
    const inUse = await isPortInUseForHost(port, host);
    if (inUse) {
      return true;
    }
  }

  return false;
}

function startProcess(name, args) {
  const child = spawn(process.execPath, [npmCliPath, ...args], {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: false
  });

  child.on('error', (error) => {
    console.error(`[${name}] failed to start:`, error.message);
    shutdown(1);
  });

  child.on('exit', (code) => {
    if (shuttingDown) {
      return;
    }

    console.log(`[${name}] exited with code ${code ?? 0}`);
    shutdown(code ?? 0);
  });

  children.push(child);
}

function shutdown(exitCode) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }

  setTimeout(() => process.exit(exitCode), 100);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function start() {
  const apiPort = 3000;
  const appPort = 4200;
  const apiAlreadyRunning = await isPortInUse(apiPort);
  const appAlreadyRunning = await isPortInUse(appPort);

  if (apiAlreadyRunning) {
    console.log(`[API] port ${apiPort} is already in use. Reusing existing API process.`);
  } else {
    startProcess('API', ['run', 'api']);
  }

  if (appAlreadyRunning) {
    console.log(`[APP] port ${appPort} is already in use. Reusing existing app process.`);
    console.log(`[APP] open http://localhost:${appPort}/`);
    return;
  }

  startProcess('APP', ['run', 'start:app']);
}

start();
