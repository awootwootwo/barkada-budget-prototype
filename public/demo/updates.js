(function (root) {
  'use strict';
  const current = Object.freeze({ webVersion: '0.2.1-test', androidCode: 3 });
  function parts(version) {
    if (typeof version !== 'string' || !/^\d{1,5}\.\d{1,5}\.\d{1,5}-test$/.test(version)) throw Error('Invalid version');
    return version.split('-')[0].split('.').map(Number);
  }
  function compare(a, b) {
    const left = parts(a), right = parts(b);
    for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return Math.sign(left[i] - right[i]);
    return 0;
  }
  function validate(value) {
    if (!value || value.schema !== 1 || !value.android || !Number.isSafeInteger(value.android.versionCode) || value.android.versionCode < 1) throw Error('Invalid release');
    parts(value.webVersion); parts(value.android.version);
    return value;
  }
  async function check(fetcher, signal) {
    const response = await fetcher('/release.json', { cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal });
    if (!response.ok) throw Error('Release unavailable');
    const body = await response.text();
    if (body.length > 4096) throw Error('Release too large');
    return validate(JSON.parse(body));
  }
  root.BudgetUpdates = Object.freeze({ current, compare, validate, check });
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BudgetUpdates;
})(typeof globalThis !== 'undefined' ? globalThis : this);
