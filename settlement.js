import { amountForInput, currencies, formatAmount, parseAmount, settledBalances, suggestTransfers, validLedger } from './settlement-core.js?v=34';

const storageKey = window.tripReader.ledgerKey;
const me = 'me'; // Original payer, independent of the active viewer.
const reader = window.tripReader;
const everyone = [me, 'guest-1', 'guest-2'];
const initial = {
  version: 1,
  people: reader.people([]),
  expenses:[
    {id:'tea',title:'お茶とおやつ',currency:'TWD',amount:36000,date:'',status:'paid',payer:'me',members:everyone},
    {id:'ride',title:'タクシー',currency:'TWD',amount:51000,date:'',status:'paid',payer:'guest-1',members:everyone},
    {id:'rooms',title:'青葉ハウス',currency:'JPY',amount:18000,date:'',status:'paid',payer:'guest-2',members:everyone}
  ],
  transfers: [],
};

const app = document.querySelector('#settlement-app');
const totals = app.querySelector('#settlement-totals');
const plan = app.querySelector('#settlement-plan');
const expenses = app.querySelector('#expense-list');
const history = app.querySelector('#transfer-history');
const count = app.querySelector('#history-count');
const storageNote = app.querySelector('#settlement-storage');
const feedback = app.querySelector('#settlement-feedback');
const peopleForm = app.querySelector('#people-form');
const peopleFields = app.querySelector('#people-fields');
const expenseDialog = app.querySelector('#expense-dialog');
const expenseForm = app.querySelector('#expense-form');
const expenseError = app.querySelector('#expense-error');
const membersFields = app.querySelector('#expense-members');
const deleteExpense = app.querySelector('#remove-expense');
const transferDialog = app.querySelector('#transfer-dialog');
const transferForm = app.querySelector('#transfer-form');
const transferError = app.querySelector('#transfer-error');
const copyTransfers = app.querySelector('#copy-transfers');

let ledger = readLedger() ?? initial;
let expenseId;
let activeTransfer;
let messagesTimer;
let suggestions = [];

function readLedger() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return validLedger(parsed) ? parsed : null;
  } catch {
    storageNote.textContent = '保存した記録を読み込めませんでした。';
    return null;
  }
}

function say(message) {
  clearTimeout(messagesTimer);
  feedback.textContent = message;
  messagesTimer = setTimeout(() => { feedback.textContent = ''; }, 3700);
}

function update(change) {
  if (!everyone.includes(reader.id)) return false;
  const latest = readLedger() ?? ledger;
  const next = change(latest);
  if (!next || !validLedger(next)) return false;
  ledger = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(ledger));
    storageNote.textContent = '記録はこのブラウザーに保存されます。';
  } catch {
    storageNote.textContent = 'このブラウザーには保存できません。ファイルに保存してください。';
  }
  render();
  return true;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, click) {
  const control = element('button', text, 'action');
  control.type = 'button';
  control.addEventListener('click', click);
  return control;
}

function personName(id) {
  return ledger.people.find(person => person.id === id)?.name ?? '未確認';
}

function shortDate(date) {
  return date ? date.slice(5).split('-').map(Number).join('/') : '';
}

function localDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  return ['year', 'month', 'day'].map(key => parts.find(part => part.type === key).value).join('-');
}

function renderTotals() {
  const currencyList = Object.keys(currencies).filter(currency =>
    currency === 'JPY' ||
    ledger.expenses.some(expense => expense.status === 'paid' && expense.currency === currency) ||
    ledger.transfers.some(transfer => transfer.currency === currency));
  suggestions = [];
  const panels = currencyList.map(currency => {
    const { total, paidByMe, balances, shares } = settledBalances(ledger, currency, reader.id);
    const ownBalance = balances.get(reader.id);
    suggestions.push(...suggestTransfers(balances).map(transfer => ({ ...transfer, currency })));
    const panel = element('article', '', 'settlement-total');
    panel.append(element('h2', currencies[currency].label), element('p', 'グループの支払済み合計', 'sub'),
      element('p', formatAmount(total, currency), 'settlement-amount'));
    const summary = element('dl');
    summary.append(element('dt', '自分が支払った額'), element('dd', formatAmount(paidByMe, currency)));
    const label = ownBalance > 0 ? '自分が受け取る額' : ownBalance < 0 ? '自分が渡す額' : '自分の残額';
    summary.append(element('dt', label), element('dd', formatAmount(Math.abs(ownBalance), currency)));
    if(everyone.includes(reader.id))panel.append(summary);
    if (total > 0) {
      const details = element('details');
      details.append(element('summary', '割り勘の内訳'));
      const breakdown = element('dl');
      for (const [id, share] of shares) {
        breakdown.append(element('dt', personName(id)), element('dd', formatAmount(share, currency)));
      }
      details.append(breakdown);
      panel.append(details);
    }
    return panel;
  });
  totals.replaceChildren(...panels);
}

const startSettlement = app.querySelector('#start-settlement');
const picker = app.querySelector('#payment-picker');

startSettlement.addEventListener('click', () => {
  if (suggestions.length === 1) return openTransfer(suggestions[0]);
  if (suggestions.length) picker.showModal();
});

function renderPlan() {
  startSettlement.disabled = !suggestions.length;
  startSettlement.querySelector('span').textContent = suggestions.length ? '精算を記録' : '残額なし';
  const options = picker.querySelector('#payment-options');
  options.replaceChildren();
  if (!suggestions.length && picker.open) picker.close();
  copyTransfers.hidden = suggestions.length === 0;
  if (!suggestions.length) {
    plan.replaceChildren(element('p', '精算する残額はありません。', 'sub'));
    return;
  }
  const list = element('ul', '', 'settlement-list');
  for (const suggestion of suggestions) {
    const route = `${personName(suggestion.from)} → ${personName(suggestion.to)}`;
    const row = element('li', '', 'settlement-row');
    const label = element('div');
    label.append(element('strong', route), element('p', formatAmount(suggestion.amount, suggestion.currency), 'settlement-row-amount'));
    const record = button('精算を記録', () => openTransfer(suggestion));
    record.setAttribute('aria-label', `${route}の精算を記録`);
    const controls = element('div', '', 'remit-actions');
    const send = button('相手に送る', () => openTransfer(suggestion, 'share'));
    send.setAttribute('aria-label', route + 'の精算額を相手に送る');
    controls.append(record, send);
    const option = button(route, () => {
      picker.close();
      openTransfer(suggestion);
    });
    option.append(element('strong', formatAmount(suggestion.amount, suggestion.currency)));
    options.append(option);
    row.append(label, controls);
    list.append(row);
  }
  plan.replaceChildren(list);
}

function renderExpenses() {
  if (!ledger.expenses.length) {
    expenses.replaceChildren(element('p', '支出の記録はありません。', 'sub'));
    return;
  }
  const list = element('ul', '', 'settlement-list');
  for (const expense of ledger.expenses) {
    const paid = expense.status === 'paid';
    const row = element('li', '', 'settlement-row');
    const description = element('div');
    const heading = element('p', '', 'settlement-item-title');
    heading.append(element('strong', expense.title), element('span', paid ? '支払済み' : '未確認', paid ? 'expense-status' : 'expense-status pending'));
    const detail = [shortDate(expense.date), paid ? `支払い ${personName(expense.payer)}` : '精算に未計上', `${expense.members.length}人で割り勘`].filter(Boolean);
    description.append(heading, element('p', detail.join(' · '), 'sub'));
    const right = element('div', '', 'settlement-row-end');
    const edit = button('編集', () => openExpense(expense.id));
    edit.setAttribute('aria-label', `${expense.title}を編集`);
    right.append(element('strong', formatAmount(expense.amount, expense.currency)), edit);
    row.append(description, right);
    list.append(row);
  }
  expenses.replaceChildren(list);
}

function renderHistory() {
  count.textContent = `${ledger.transfers.length}件`;
  if (!ledger.transfers.length) {
    history.replaceChildren(element('p', '記録した精算はありません。', 'sub'));
    return;
  }
  const list = element('ul', '', 'settlement-list');
  for (const transfer of [...ledger.transfers].reverse()) {
    const row = element('li', '', 'settlement-row');
    const description = element('div');
    const route = `${personName(transfer.from)} → ${personName(transfer.to)}`;
    description.append(element('strong', route), element('p', [shortDate(transfer.date), formatAmount(transfer.amount, transfer.currency)].filter(Boolean).join(' · '), 'sub'));
    const undo = button('取り消す', () => {
      if (!confirm('この精算の記録を取り消しますか？')) return;
      if (update(state => ({ ...state, transfers: state.transfers.filter(item => item.id !== transfer.id) }))) say('精算の記録を取り消しました。');
    });
    undo.setAttribute('aria-label', `${route}の精算を取り消す`);
    const controls = element('div', '', 'remit-actions');
    controls.append(button('相手に送る', () => openTransfer(transfer, 'receipt')), undo);
    row.append(description, controls);
    list.append(row);
  }
  history.replaceChildren(list);
}

function renderPeople() {
  const fields = ledger.people.map((person, index) => {
    const label = element('label', person.id === reader.id ? '自分' : '同行者');
    const input = element('input');
    input.name = person.id;
    input.value = person.name;
    input.required = true;
    input.maxLength = 24;
    label.append(input);
    return label;
  });
  peopleFields.replaceChildren(...fields);
}

function render() {
  ledger.people=reader.people(ledger.people);
  reader.title(ledger.people);
  if(reader.demo)storageNote.textContent='体験版の記録はこのブラウザーだけに保存されます。';
  renderTotals();
  renderPlan();
  renderExpenses();
  renderHistory();
  renderPeople();
}

function openExpense(id) {
  const expense = ledger.expenses.find(record => record.id === id);
  expenseId = expense?.id;
  expenseError.textContent = '';
  expenseForm.reset();
  const fields = expenseForm.elements;
  const payerOptions = ledger.people.map(person => new Option(person.name, person.id));
  fields.payer.replaceChildren(new Option('未確認', ''), ...payerOptions);
  fields.payer.value = expense ? expense.payer : reader.id;
  fields.title.value = expense?.title ?? '';
  fields.currency.value = expense?.currency ?? 'JPY';
  fields.amount.value = expense ? amountForInput(expense.amount, expense.currency) : '';
  fields.status.value = expense?.status ?? 'paid';
  fields.date.value = expense ? expense.date : localDate();
  membersFields.replaceChildren(...ledger.people.map(person => {
    const label = element('label');
    const input = element('input');
    input.type = 'checkbox';
    input.name = 'members';
    input.value = person.id;
    input.checked = !expense || expense.members.includes(person.id);
    label.append(input, person.name);
    return label;
  }));
  app.querySelector('#expense-dialog-title').textContent = expense ? '支出を編集' : '支出を追加';
  deleteExpense.hidden = !expense;
  expenseDialog.showModal();
  fields.title.focus();
}

const amountField = transferForm.elements.amount;
const quick = element('div', '', 'remit-actions');
const remaining = element('p', '', 'remit-left');
remaining.setAttribute('aria-live', 'polite');
const preview = element('p', '', 'remit-preview');
const note = element('p', '', 'sub');
const submit = transferForm.querySelector('[type=submit]');
const copy = button('文面をコピー', () => shareText(preview.textContent, true));
const label = amountField.closest('label');
const direction = app.querySelector('#transfer-direction');
label.after(quick, remaining, preview, note);
submit.after(copy);
amountField.placeholder = '0';
let sharing = false;

async function shareText(text, copyOnly = false) {
  if (!copyOnly && navigator.share) {
    try {
      await navigator.share({text});
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
      transferError.textContent = '共有できませんでした。文面をコピーして送ってください。';
      return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    transferError.textContent = '文面をコピーしました。送る相手を確認して貼り付けてください。';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    transferError.textContent = '上の文面を選択してコピーしてください。';
  }
}

function refreshTransfer() {
  const {currency, amount: due, from, to, receipt} = activeTransfer;
  const value = parseAmount(amountField.value, currency);
  const valid = value !== null && value <= due;
  transferError.textContent = !valid && amountField.value
    ? '0より大きく、' + formatAmount(due, currency) + '以下の金額を入力してください。' : '';
  submit.disabled = copy.disabled = !valid;
  preview.hidden = !sharing || !valid;
  remaining.hidden = sharing || !valid;
  remaining.textContent = receipt || !valid ? '' : '精算後の残り　' + formatAmount(due - value, currency);
  const action = receipt ? '精算済み' : '今回の精算額';
  preview.textContent = preview.hidden ? '' : [
    '台湾旅行の精算', personName(from) + ' → ' + personName(to),
    action + '　' + formatAmount(value, currency),
    ...(receipt ? [activeTransfer.date] : [remaining.textContent])
  ].join('\n');
  submit.textContent = sharing ? (navigator.share ? '共有先を選ぶ' : '文面をコピー')
    : (valid ? formatAmount(value, currency) + 'を記録' : '金額を入力してください');
}

function openTransfer(suggestion, mode = 'record') {
  const receipt = mode === 'receipt';
  activeTransfer = {...suggestion, receipt};
  sharing = mode !== 'record';
  const {amount, currency, from, to} = suggestion;
  app.querySelector('#record-title').textContent = sharing ? '相手に送る' : '精算を記録';
  direction.textContent = personName(from) + ' → ' + personName(to) + (receipt ? '' : '　残り ' + formatAmount(amount, currency));
  label.firstChild.textContent = (sharing ? '伝える金額' : '実際に渡した金額') + '（' + currencies[currency].label + '）';
  label.hidden = quick.hidden = receipt;
  amountField.inputMode = currency === 'JPY' ? 'numeric' : 'decimal';
  amountField.value = receipt ? amountForInput(amount, currency) : '';
  function choose(n) {
    amountField.value = amountForInput(n, currency);
    refreshTransfer();
  }
  quick.replaceChildren();
  if (amount >= 2) quick.append(button('半分', () => choose(Math.floor(amount / 2))));
  quick.append(button('全額', () => choose(amount)));
  copy.hidden = !sharing || !navigator.share;
  note.textContent = sharing ? '文面だけを共有します。送金や残額の変更は行いません。'
    : '一部だけでも記録できます。記録はこのブラウザーに保存されます。';
  refreshTransfer();
  transferDialog.showModal();
  if (!receipt) amountField.focus();
}
amountField.addEventListener('input', refreshTransfer);
app.querySelector('#add-expense').addEventListener('click', () => openExpense());


for (const close of app.querySelectorAll('[data-dismiss]')) {
  close.addEventListener('click', () => close.closest('dialog').close());
}

expenseForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(expenseForm);
  const title = data.get('title').trim();
  const currency = data.get('currency');
  const amount = parseAmount(data.get('amount'), currency);
  const members = data.getAll('members');
  const payer = data.get('payer');
  const status = data.get('status');
  if (!title || amount === null || !members.length || (status === 'paid' && !payer)) {
    expenseError.textContent = '内訳、金額、割り勘に入る人を確認してください。支払済みにする場合は支払った人も選んでください。';
    return;
  }
  const item = { id: expenseId ?? crypto.randomUUID(), title, currency, amount, members, payer, status, date: data.get('date') };
  if (!update(state => {
    if (expenseId && !state.expenses.some(record => record.id === expenseId)) return null;
    const expenses = expenseId ? state.expenses.map(record => record.id === expenseId ? item : record) : [...state.expenses, item];
    return { ...state, expenses };
  })) {
    expenseError.textContent = '記録を保存できませんでした。入力内容を確認してください。';
    return;
  }
  expenseDialog.close();
  say('支出を保存しました。');
});

deleteExpense.addEventListener('click', () => {
  if (!expenseId || !confirm('この支出を削除しますか？')) return;
  if (update(state => ({ ...state, expenses: state.expenses.filter(record => record.id !== expenseId) }))) {
    expenseDialog.close();
    say('支出を削除しました。');
  }
});

transferForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!transferDialog.open || !activeTransfer) return;
  const { currency, from, to } = activeTransfer;
  const amount = parseAmount(transferForm.elements.amount.value, currency);
  if (amount === null || amount > activeTransfer.amount) {
    transferError.textContent = `${formatAmount(activeTransfer.amount, currency)}以下の金額を入力してください。`;
    return;
  }
  if (sharing) {
    shareText(preview.textContent);
    return;
  }
  const ok = update(state => {
    const { balances } = settledBalances(state, currency);
    const remaining = Math.min(-(balances.get(from) ?? 0), balances.get(to) ?? 0);
    if (remaining !== activeTransfer.amount || remaining < amount) return null;
    return { ...state, transfers: [...state.transfers, { id: crypto.randomUUID(), from, to, currency, amount, date: localDate() }] };
  });
  if (!ok) {
    transferError.textContent = '精算の残額が変わりました。閉じて金額を確認してください。';
    return;
  }
  transferDialog.close();
  say(formatAmount(amount, currency) + 'を記録しました。残りは' + formatAmount(activeTransfer.amount - amount, currency) + 'です。');
});

peopleForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(peopleForm);
  if (update(state => ({ ...state, people: state.people.map(person => ({ ...person, name: data.get(person.id).trim() })) }))) {
    say('名前を保存しました。');
  } else {
    say('名前を入力してください。');
  }
});

copyTransfers.addEventListener('click', async () => {
  const text = ['台湾旅行の精算', ...suggestions.map(item =>
    `${personName(item.from)} → ${personName(item.to)}  ${formatAmount(item.amount, item.currency)}`)].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    say('精算する金額をコピーしました。');
  } catch {
    say('コピーできませんでした。');
  }
});

app.querySelector('#download-ledger').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], { type: 'application/json' }));
  const link = element('a');
  link.href = url;
  link.download = reader.demo ? 'sample-wallet.json' : 'taiwan-trip-settlement.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

app.querySelector('#import-ledger').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 2_000_000) throw new Error('large file');
    const imported = JSON.parse(await file.text());
    if (!validLedger(imported)) throw new Error('invalid ledger');
    if (!confirm('この端末の記録を、選んだファイルの内容に置き換えますか？')) return;
    if (update(() => imported)) say('ファイルを読み込みました。');
  } catch {
    say('精算ページで保存したファイルを選んでください。');
  }
});

window.addEventListener('travelerchange',()=>{
  expenseDialog.close();transferDialog.close();
  storageNote.textContent='記録はこのブラウザーに保存されます。';
  render();
});
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  if (transferDialog.open) {
    transferDialog.close();
    say('別の画面で精算が変わりました。金額をご確認ください。');
  }
  ledger = readLedger() ?? ledger;
  render();
});

render();

if(reader.demo){
 const restore=button('サンプルに戻す',()=>{
   if(!confirm('体験版の支出と精算を初期状態に戻しますか？'))return;
   update(()=>({...initial,people:reader.people([])}));
 });
 document.querySelector('.settlement-top').append(restore);
 document.querySelector('.settlement-section:has(#import-ledger)')?.remove();
}
