import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const packageJson = JSON.parse(read('package.json'));
const tauriConfig = JSON.parse(read('src-tauri/tauri.conf.json'));
const cargoToml = read('src-tauri/Cargo.toml');
const cargoLock = read('src-tauri/Cargo.lock');
const cargoVersion = cargoToml.match(/^version\s*=\s*"([^"]+)"/m)?.[1];
const cargoLockVersion = cargoLock.match(/\[\[package\]\]\s*\nname = "app"\s*\nversion = "([^"]+)"/)?.[1];
const appVersion = packageJson.version;
const releaseTag = process.env.RELEASE_TAG ?? process.argv[2] ?? '';
const changelog = read('CHANGELOG.md');

const versions = [
  ['package.json', appVersion],
  ['src-tauri/tauri.conf.json', tauriConfig.version],
  ['src-tauri/Cargo.toml', cargoVersion],
  ['src-tauri/Cargo.lock', cargoLockVersion],
];

for (const [file, version] of versions) {
  if (!version) {
    console.error(`Could not read a version from ${file}.`);
    process.exitCode = 1;
  } else if (version !== appVersion) {
    console.error(`Version mismatch: package.json is ${appVersion}, but ${file} is ${version}.`);
    process.exitCode = 1;
  }
}

if (releaseTag.startsWith('v') && releaseTag !== `v${appVersion}`) {
  console.error(`Tag ${releaseTag} does not match app version ${appVersion}; expected v${appVersion}.`);
  process.exitCode = 1;
}

const escapedVersion = appVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const changelogHeading = changelog.match(new RegExp(`^## \\[${escapedVersion}\\](?: - (.+))?$`, 'm'));
if (!changelogHeading) {
  console.error(`CHANGELOG.md needs a heading for version ${appVersion}.`);
  process.exitCode = 1;
}

if (releaseTag.startsWith('v') && !/^\d{4}-\d{2}-\d{2}$/.test(changelogHeading?.[1] ?? '')) {
  console.error(`Before tagging ${releaseTag}, change the ${appVersion} changelog heading to a release date (YYYY-MM-DD).`);
  process.exitCode = 1;
}

if (process.exitCode) process.exit();
console.log(`Fold version ${appVersion} is consistent${releaseTag.startsWith('v') ? ` with tag ${releaseTag}` : ''}.`);
