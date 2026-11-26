const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(
  __dirname,
  '..',
  'node_modules',
  '@react-native-community',
  'cli-platform-apple',
  'build',
  'commands',
  'runCommand',
  'runOnSimulator.js',
);

if (!fs.existsSync(targetFile)) {
  process.exit(0);
}

const original = fs.readFileSync(targetFile, 'utf8');
const needle =
  "_child_process().default.execFileSync('open', [`${activeDeveloperDir}/Applications/Simulator.app`, '--args', '-CurrentDeviceUDID', simulator.udid]);";

if (!original.includes(needle)) {
  process.exit(0);
}

const replacement = `const _fs = require('fs');
  const _path = require('path');
  const simulatorAppCandidates = [
    \`\${activeDeveloperDir}/Applications/Simulator.app\`,
    _path.resolve(activeDeveloperDir, '..', 'Applications', 'DeviceHub.app'),
  ];
  const simulatorAppPath = simulatorAppCandidates.find((p) => _fs.existsSync(p));
  if (simulatorAppPath) {
    _child_process().default.execFileSync('open', [simulatorAppPath, '--args', '-CurrentDeviceUDID', simulator.udid]);
  }`;

const updated = original.replace(needle, replacement);
fs.writeFileSync(targetFile, updated, 'utf8');
