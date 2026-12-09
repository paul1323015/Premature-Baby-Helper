const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'integrity-manifest.json');
const updateMode = process.argv[2] === '--update';

if (process.argv.length > 2 && !updateMode) {
  throw new Error('Usage: node scripts/verify-integrity.js [--update]');
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

if (manifest.algorithm !== 'sha256') {
  throw new Error('Integrity manifest algorithm must be sha256.');
}

if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
  throw new Error('Integrity manifest files must be an object of file paths and SHA-256 hashes.');
}

const fileEntries = Object.entries(manifest.files);

if (fileEntries.length === 0) {
  throw new Error('Integrity manifest must contain at least one file.');
}

const hashFile = relativePath => {
  if (typeof relativePath !== 'string' || relativePath.length === 0 || path.isAbsolute(relativePath)) {
    throw new Error(`Invalid integrity manifest path: ${relativePath}`);
  }

  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Integrity manifest path is outside the repository: ${relativePath}`);
  }

  const content = fs.readFileSync(filePath);
  if (!fs.statSync(filePath).isFile()) {
    throw new Error(`Integrity manifest path is not a file: ${relativePath}`);
  }
  const textContent = content.toString('utf8');
  const lineEndings = textContent.match(/\r\n|\n/g) || [];
  const normalizedContent = lineEndings.length > 0 && lineEndings.every(lineEnding => lineEnding === '\r\n')
    ? textContent.replace(/\r\n/g, '\n')
    : textContent;
  return crypto.createHash('sha256').update(normalizedContent, 'utf8').digest('hex');
};

if (updateMode) {
  manifest.files = Object.fromEntries(fileEntries.map(([relativePath]) => [
    relativePath,
    hashFile(relativePath)
  ]));
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Updated SHA-256 hashes for ${fileEntries.length} core files.`);
  process.exit(0);
}

const mismatches = [];
for (const [relativePath, expectedHash] of fileEntries) {
  if (typeof expectedHash !== 'string' || !/^[a-f0-9]{64}$/.test(expectedHash)) {
    throw new Error(`Invalid SHA-256 hash in integrity manifest: ${relativePath}`);
  }

  const actualHash = hashFile(relativePath);
  if (actualHash !== expectedHash) {
    mismatches.push(`${relativePath}: expected ${expectedHash}, received ${actualHash}`);
  }
}

if (mismatches.length > 0) {
  console.error('Core file integrity check failed:');
  mismatches.forEach(mismatch => console.error(`- ${mismatch}`));
  process.exit(1);
}

console.log(`Core file integrity check passed for ${fileEntries.length} files.`);
