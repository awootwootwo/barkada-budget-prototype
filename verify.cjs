const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.join(__dirname, 'public');
const expected = ['release.json', 'demo/updates.js', 'downloads/barkada-budget-0.2.1-test.apk', 'demo/app.js', 'demo/ledger.js', 'demo/index.html', 'demo/styles.css', 'downloads/SHA256SUMS.txt', 'downloads/barkada-budget-0.1.0-test.apk', 'downloads/barkada-budget-0.2.0-test.apk', 'index.html', 'logo.png', 'styles.css'].sort();
function list(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    assert(!item.isSymbolicLink(), 'No symlinks permitted');
    return item.isDirectory() ? list(path.join(dir, item.name), prefix + item.name + '/') : [prefix + item.name];
  }).sort();
}
assert.deepEqual(list(root), expected, 'Only approved public files may be deployed');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
assert.deepEqual(manifest.map(item => item.path).sort(), expected);
for (const item of manifest) {
  const data = fs.readFileSync(path.join(root, item.path));
  assert.equal(data.length, item.bytes);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'), item.sha256);
}
const release = JSON.parse(fs.readFileSync(path.join(__dirname,'release.json'),'utf8'));
assert.equal(release.version,'0.2.1-test'); assert.equal(release.versionCode,3);
const publicRelease = JSON.parse(fs.readFileSync(path.join(root,'release.json'),'utf8'));
assert.deepEqual(publicRelease,{schema:1,webVersion:'0.2.1-test',android:{version:release.version,versionCode:release.versionCode}});
const apk = manifest.find(item => item.path.endsWith('0.2.1-test.apk'));
const prior = manifest.find(item => item.path.endsWith('0.2.0-test.apk'));
assert.equal(prior.sha256,'67632c6ba3e1baa4b576794b10b0c6ce8903cb968e845efff24ef2003ee57321');
assert.equal(apk.sha256, release.sha256);
assert.equal(apk.bytes, release.bytes);
const previous = manifest.find(item => item.path.endsWith('0.1.0-test.apk'));
assert.equal(previous.sha256, '64f679a659e211d046ac9ea282a99b7e8b8a9cbf771d7bd3a2bdf76f1e445058');
const sums = fs.readFileSync(path.join(root,'downloads/SHA256SUMS.txt'),'utf8');
assert(sums.includes(apk.sha256+'  barkada-budget-0.2.1-test.apk'));
assert(sums.includes(previous.sha256+'  barkada-budget-0.1.0-test.apk'));
for (const filename of ['index.html', 'demo/index.html']) {
  const html = fs.readFileSync(path.join(root, filename), 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const link = new URL(match[1], 'https://example.invalid/' + filename);
    assert.equal(link.origin, 'https://example.invalid', 'No unexpected third-party resource');
    let target = link.pathname.slice(1);
    if (!target || target.endsWith('/')) target += 'index.html';
    assert(expected.includes(target), `Broken link: ${filename} -> ${match[1]}`);
  }
}
const landing = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(!/localhost|127\.0\.0\.1|AVAILABLE LOCALLY/.test(landing));
assert(landing.includes('Phone installation and compatibility are not yet verified.'));
assert(landing.includes(apk.sha256));
assert(landing.includes('0.2.1-test') && !landing.includes('__APK_'));
const blueprint = JSON.parse(fs.readFileSync(path.join(__dirname, 'render.yaml'), 'utf8'));
assert.equal(blueprint.services.length, 1);
const service = blueprint.services[0];
assert.equal(service.runtime, 'static');
assert.equal(service.staticPublishPath, './public');
assert.equal(service.autoDeployTrigger, 'off');
assert.equal(service.buildCommand, 'node verify.cjs');
assert(!service.plan && !service.disk && !service.domains && !service.startCommand);
assert(service.headers.some(h => h.path === '/downloads/barkada-budget-0.2.1-test.apk' && h.name === 'Content-Disposition' && h.value.includes('0.2.1-test.apk')));
console.log(`PASS: ${expected.length} public files, checksums, APK identity, HTML links, test labels, and static-only publish configuration. Not a Render API or live HTTPS validation.`);
