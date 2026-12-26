(function (root) {
  'use strict';
  const STORAGE_KEY = 'barkada-budget.personal.v1';
  const LOCK_KEY = 'barkada-budget.personal.write';
  const categories = ['Food', 'Transpo', 'Gala', 'Bills'];
  const fail = (message, code = 'VALIDATION') => { const error = new Error(message); error.code = code; throw error; };
  const copy = value => value === null ? null : JSON.parse(JSON.stringify(value));
  const integer = value => Number.isSafeInteger(value) && value >= 0;
  function amount(value, zero = false) {
    if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value.trim())) fail('Enter a peso amount with no more than two decimal places.');
    const [whole, fraction = ''] = value.trim().split('.');
    const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
    if (cents > BigInt(Number.MAX_SAFE_INTEGER) || (!zero && cents === 0n)) fail('Enter a valid amount within the supported range.');
    return Number(cents);
  }
  function text(value, limit, label, optional = false) {
    if (typeof value !== 'string' || value.length > limit) fail(`${label} must be at most ${limit} characters.`);
    const result = value.trim();
    if ((!optional && !result) || /[\u0000-\u001f\u007f]/.test(result)) fail(`Enter a valid ${label.toLowerCase()}.`);
    return result;
  }
  function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail('Choose a valid date.');
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(0); parsed.setUTCFullYear(year, month - 1, day); parsed.setUTCHours(0, 0, 0, 0);
    if (year < 1 || parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) fail('Choose a valid date.');
    return value;
  }
  function total(accounts) {
    return accounts.reduce((sum, account) => {
      if (!integer(account.balance) || !integer(sum + account.balance)) fail('The total balance exceeds the supported range.');
      return sum + account.balance;
    }, 0);
  }
  function validate(state) {
    try {
      if (!state || state.version !== 1 || !integer(state.revision) || state.revision < 1 || !Array.isArray(state.accounts) || state.accounts.length < 3 || !Array.isArray(state.expenses) || !Array.isArray(state.income)) fail('Invalid record.');
      const ids = new Set(), names = new Set();
      function id(value) { if (typeof value !== 'string' || !value || value.length > 100 || ids.has(value)) fail('Invalid record identifier.'); ids.add(value); }
      for (const account of state.accounts) {
        if (!account || typeof account !== 'object') fail('Invalid account.');
        id(account.id);
        if (text(account.name, 40, 'Account name') !== account.name || names.has(account.name.toLowerCase()) || !integer(account.balance)) fail('Invalid account.');
        names.add(account.name.toLowerCase());
      }
      for (const name of ['cash', 'gcash', 'bank']) if (!names.has(name)) fail('Missing initial account.');
      total(state.accounts);
      for (const [records, key] of [[state.expenses, 'totalCost'], [state.income, 'totalAmount']]) {
        for (const record of records) {
          if (!record || typeof record !== 'object') fail('Invalid transaction.');
          id(record.id); date(record.date);
          if (text(record.particular, 100, 'Particular') !== record.particular || !integer(record[key]) || record[key] === 0 || !state.accounts.some(a => a.name === record.account)) fail('Invalid transaction.');
          if (key === 'totalCost' && (!categories.includes(record.category) || text(record.remarks, 200, 'Remarks', true) !== record.remarks)) fail('Invalid expense.');
        }
      }
      return state;
    } catch { fail('Saved personal data is incompatible or damaged. It has not been changed. Keep this browser data and seek recovery before continuing.', 'CORRUPT'); }
  }
  function createStore(storage, locks) {
    let state = null, baseline, loaded = false, blocked = false;
    function read() { try { return storage.getItem(STORAGE_KEY); } catch { blocked = true; fail('Personal storage is unavailable. Nothing has been saved. Restore storage access and reload.', 'STORAGE'); } }
    function decode(raw) {
      if (raw === null) return null;
      try { return validate(JSON.parse(raw)); }
      catch { blocked = true; fail('Saved personal data is incompatible or damaged. It has not been changed. Keep this browser data and seek recovery before continuing.', 'CORRUPT'); }
    }
    function load() { const raw = read(); const next = decode(raw); baseline = raw; state = next; loaded = true; blocked = false; return copy(state); }
    function uid() {
      if (!root.crypto || typeof root.crypto.randomUUID !== 'function') fail('Update your browser or Android System WebView to save safely.', 'UNSUPPORTED');
      return root.crypto.randomUUID();
    }
    async function mutate(change) {
      if (!loaded || blocked) fail('Personal changes are blocked. Resolve the storage issue and reload.', 'STORAGE');
      if (!locks || typeof locks.request !== 'function') { blocked = true; fail('This browser cannot safely coordinate saved changes. Update your browser or Android System WebView and reload.', 'UNSUPPORTED'); }
      try {
        return await locks.request(LOCK_KEY, { mode: 'exclusive' }, () => {
          const current = read(); decode(current);
          if (current !== baseline) { blocked = true; fail('Personal data changed in another tab. Reload before adding more records.', 'STALE'); }
          const next = change(copy(state));
          next.revision = (state ? state.revision : 0) + 1;
          validate(next);
          const raw = JSON.stringify(next);
          try { storage.setItem(STORAGE_KEY, raw); } catch { blocked = true; fail('Could not save personal data. No change was applied. Free storage or restore access, then reload.', 'STORAGE'); }
          baseline = raw; state = next;
          return copy(state);
        });
      } catch (error) {
        if (error.code) { if (['CORRUPT','STORAGE','STALE','UNSUPPORTED'].includes(error.code)) blocked = true; throw error; }
        blocked = true; fail('Safe storage access failed. Reload before trying again.', 'STORAGE');
      }
    }
    return {
      load, snapshot: () => copy(state), get blocked() { return blocked; },
      setup(entries) { return mutate(existing => {
        if (existing) fail('Accounts are already set up.');
        if (!Array.isArray(entries) || entries.length !== 3 || entries.some((item, i) => item.name !== ['Cash','GCash','Bank'][i])) fail('Enter opening balances for Cash, GCash, and Bank.');
        const accounts = entries.map(item => ({ id: uid(), name: item.name, balance: amount(item.balance, true) }));
        total(accounts); return { version: 1, revision: 1, accounts, expenses: [], income: [] };
      }); },
      addAccount(name, balance) { return mutate(next => {
        if (!next) fail('Set up your accounts first.');
        name = text(name, 40, 'Account name');
        if (next.accounts.some(a => a.name.toLowerCase() === name.toLowerCase())) fail('An account with that name already exists.');
        next.accounts.push({ id: uid(), name, balance: amount(balance, true) }); total(next.accounts); return next;
      }); },
      addTransaction(input) { return mutate(next => {
        if (!next) fail('Set up your accounts first.');
        if (!input || !['expense','income'].includes(input.type)) fail('Choose Expense or Money Recieved.');
        const account = next.accounts.find(a => a.name === input.account);
        if (!account) fail('Choose an account.');
        const cents = amount(input.amount), when = date(input.date), particular = text(input.particular, 100, 'Particular');
        const record = { id: uid(), date: when, particular, account: account.name };
        if (input.type === 'expense') {
          if (cents > account.balance) fail('The expense exceeds this account’s available balance.');
          if (!categories.includes(input.category)) fail('Choose a category.');
          record.totalCost = cents; record.category = input.category; record.remarks = text(input.remarks ?? '', 200, 'Remarks', true);
          account.balance -= cents; next.expenses.push(record);
        } else {
          if (!integer(account.balance + cents)) fail('The account balance exceeds the supported range.');
          account.balance += cents; record.totalAmount = cents; next.income.push(record);
        }
        total(next.accounts); return next;
      }); }
    };
  }
  const api = { STORAGE_KEY, createStore, amount, total, validate, categories: Object.freeze(categories) };
  root.BudgetLedger = Object.freeze(api);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
