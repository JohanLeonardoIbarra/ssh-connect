const { spawn } = require('child_process');

function detectTerminal() {
  if (process.env.TERM_PROGRAM === 'iTerm.app') return 'iterm';
  if (process.env.TERM_PROGRAM === 'Apple_Terminal') return 'terminal';
  if (process.env.TERM === 'xterm-256color' || process.env.TERM === 'xterm') return 'xterm';
  if (process.env.TERM === 'rxvt-unicode-256color' || process.env.TERM === 'rxvt-unicode') return 'urxvt';
  if (process.env.KONSOLE_VERSION) return 'konsole';
  if (process.env.TERMINATOR_UUID) return 'terminator';
  if (process.env.TILIX_ID) return 'tilix';
  if (process.env.TERM_PROGRAM === 'vscode') return 'vscode';
  return null;
}

function connectSSH(host, user, keyPath) {
  return new Promise((resolve, reject) => {
    const terminal = detectTerminal();
    const sshCommand = `ssh -i "${keyPath}" ${user}@${host}`;

    let child;
    switch (terminal) {
      case 'iterm':
        child = spawn('osascript', ['-e', `tell application "iTerm" to create window with default profile`, '-e', `tell application "iTerm" to tell current session of current window to write text "${sshCommand}"`], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'terminal':
        child = spawn('osascript', ['-e', `tell application "Terminal" to do script "${sshCommand}"`, '-e', `tell application "Terminal" to activate`], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'konsole':
        child = spawn('konsole', ['-e', 'bash', '-c', sshCommand], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'urxvt':
        child = spawn('urxvt', ['-e', 'bash', '-c', sshCommand], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'terminator':
        child = spawn('terminator', ['-e', sshCommand], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'tilix':
        child = spawn('tilix', ['-e', 'bash', '-c', sshCommand], { detached: true, stdio: 'ignore' });
        resolve();
        break;
      case 'xterm':
      case 'vscode':
      default:
        // En la misma terminal: hereda stdio y espera a que termine
        child = spawn('bash', ['-c', sshCommand], { stdio: 'inherit' });
        child.on('error', reject);
        child.on('exit', (code) => {
          if (code !== 0 && code !== null) {
            resolve();
          } else {
            resolve();
          }
        });
        break;
    }
  });
}

module.exports = { connectSSH };