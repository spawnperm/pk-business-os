const { execSync, spawn } = require('child_process');
const path = require('path');

const portalDir = path.join(__dirname, 'packages', 'portal');
console.log('Starting portal from:', portalDir);

const child = spawn('npx.cmd', ['next', 'start', '-p', '3000'], {
  cwd: portalDir,
  stdio: 'inherit',
  detached: false,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
});

child.on('error', (err) => console.error('Failed:', err.message));
child.on('exit', (code) => console.log('Exited:', code));

setTimeout(() => {
  const http = require('http');
  http.get('http://127.0.0.1:3000', (res) => {
    console.log('Status:', res.statusCode);
  }).on('error', (e) => console.log('Error:', e.code));
}, 12000);
