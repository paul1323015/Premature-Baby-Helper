const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const indexPath = path.join(__dirname, '..', 'index.html');
const appPath = path.join(__dirname, '..', 'js', 'app.jsx');
const appBundlePath = path.join(__dirname, '..', 'js', 'app.bundle.js');
const babelCliPath = path.join(__dirname, '..', 'node_modules', '@babel', 'cli', 'bin', 'babel.js');
const indexHtml = fs.readFileSync(indexPath, 'utf8');
const appSource = fs.readFileSync(appPath, 'utf8');
const appBundleTimestampPattern = /(\.\/js\/app\.bundle\.js\?v=)\d+(?=["'])/g;
const chartScaleTimestampPattern = /(\.\/js\/chart-scale\.js\?v=)\d+(?=["'])/g;
const appBundleMatches = [...indexHtml.matchAll(appBundleTimestampPattern)];
const chartScaleMatches = [...appSource.matchAll(chartScaleTimestampPattern)];

if (appBundleMatches.length !== 1) {
  throw new Error(`Expected exactly one app bundle timestamp in index.html, found ${appBundleMatches.length}.`);
}

if (chartScaleMatches.length !== 1) {
  throw new Error(`Expected exactly one chart-scale timestamp in app.jsx, found ${chartScaleMatches.length}.`);
}

const now = new Date();
const timestamp = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
  String(now.getHours()).padStart(2, '0'),
  String(now.getMinutes()).padStart(2, '0'),
  String(now.getSeconds()).padStart(2, '0')
].join('');
const updatedHtml = indexHtml
  .replace(appBundleTimestampPattern, `$1${timestamp}`);
const updatedAppSource = appSource
  .replace(chartScaleTimestampPattern, `$1${timestamp}`);

fs.writeFileSync(indexPath, updatedHtml);
fs.writeFileSync(appPath, updatedAppSource);
execFileSync(process.execPath, [babelCliPath, appPath, '--out-file', appBundlePath], { stdio: 'inherit' });
console.log(`Updated app bundle and chart-scale timestamps to ${timestamp}.`);
