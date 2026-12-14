export const currencies = {
  JPY: { label: '日本円', fraction: 0, scale: 1 },
  TWD: { label: '台湾ドル', fraction: 2, scale: 100 },
};

const maxMinorAmount = 1_000_000_000;
const maxRecords = 5000;

export function parseAmount(value, currency) {
  const unit = currencies[currency];
  if (!unit) return null;
  const normalized = value.normalize('NFKC').trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, fraction = ''] = normalized.split('.');
  if (fraction.length > unit.fraction) return null;
  const minor = Number(whole) * unit.scale + Number(fraction.padEnd(unit.fraction, '0'));
  return validAmount(minor) ? minor : null;
}

function validAmount(amount) {
  return Number.isSafeInteger(amount) && amount > 0 && amount <= maxMinorAmount;
}

export function amountForInput(value, currency) {
  const unit = currencies[currency];
  return String(value / unit.scale);
}

export function formatAmount(value, currency) {
  const unit = currencies[currency];
  const amount = new Intl.NumberFormat('ja-JP', {
    maximumFractionDigits: unit.fraction,
    minimumFractionDigits: value % unit.scale ? unit.fraction : 0,
  }).format(Math.abs(value) / unit.scale);
  const sign = value < 0 ? '−' : '';
  return currency === 'JPY' ? `${sign}${amount}円` : `${sign}NT$${amount}`;
}

export function settledBalances(ledger, currency, viewer = 'me') {
  const balances = new Map(ledger.people.map(person => [person.id, 0]));
  const shares = new Map(balances);
  let total = 0;
  let paidByMe = 0;
  for (const expense of ledger.expenses) {
    if (expense.currency !== currency || expense.status !== 'paid') continue;
    total += expense.amount;
    if (expense.payer === viewer) paidByMe += expense.amount;
    balances.set(expense.payer, balances.get(expense.payer) + expense.amount);
    const members = ledger.people.filter(person => expense.members.includes(person.id));
    const base = Math.floor(expense.amount / members.length);
    const extra = expense.amount % members.length;
    members.forEach((person, index) => {
      const share = base + Number(index < extra);
      shares.set(person.id, shares.get(person.id) + share);
      balances.set(person.id, balances.get(person.id) - share);
    });
  }

  for (const transfer of ledger.transfers) {
    if (transfer.currency !== currency) continue;
    balances.set(transfer.from, balances.get(transfer.from) + transfer.amount);
    balances.set(transfer.to, balances.get(transfer.to) - transfer.amount);
  }
  return { total, paidByMe, balances, shares };
}

export function suggestTransfers(balances) {
  const debtors = [];
  const creditors = [];
  for (const [person, amount] of balances) {
    if (amount < 0) debtors.push({ person, amount: -amount });
    if (amount > 0) creditors.push({ person, amount });
  }
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);
  const suggestions = [];
  let from = 0;
  let to = 0;
  while (from < debtors.length && to < creditors.length) {
    const debtor = debtors[from];
    const creditor = creditors[to];
    const amount = Math.min(debtor.amount, creditor.amount);
    suggestions.push({ from: debtor.person, to: creditor.person, amount });
    debtor.amount -= amount;
    creditor.amount -= amount;
    if (debtor.amount === 0) from++;
    if (creditor.amount === 0) to++;
  }
  return suggestions;
}

export function validLedger(value) {
  if (value?.version !== 1 || !Array.isArray(value.people) || !Array.isArray(value.expenses) || !Array.isArray(value.transfers)) return false;
  if (value.people.length !== 3 || value.expenses.length + value.transfers.length > maxRecords) return false;
  const ids = new Set(['me', 'guest-1', 'guest-2']);
  const cleanName = (name, limit) => typeof name === 'string' && name.trim() && name.length <= limit;
  const validDate = date => typeof date === 'string' && (date === '' ||
    (/^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date + 'T00:00:00Z').toJSON()?.startsWith(date)));
  const validRecord = record => record && cleanName(record.id, 70) && Object.hasOwn(currencies, record.currency) &&
    validAmount(record.amount) && validDate(record.date);
  const uniqueIds = records => new Set(records.map(record => record.id)).size === records.length;
  return value.people.every(person => person && ids.has(person.id) && cleanName(person.name, 24)) &&
    uniqueIds(value.people) &&
    value.expenses.every(record => validRecord(record) && cleanName(record.title, 80) &&
      ['paid', 'pending'].includes(record.status) && (ids.has(record.payer) || (record.status === 'pending' && record.payer === '')) &&
      Array.isArray(record.members) && record.members.length > 0 && record.members.every(id => ids.has(id)) &&
      new Set(record.members).size === record.members.length) && uniqueIds(value.expenses) &&
    value.transfers.every(record => validRecord(record) && ids.has(record.from) && ids.has(record.to) && record.from !== record.to) &&
    uniqueIds(value.transfers);
}
