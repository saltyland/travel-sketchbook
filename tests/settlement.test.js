import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, settledBalances, suggestTransfers, validLedger } from '../domain/settlement.js';
import { sample } from '../backend/settlement/sample.js';

test('amount parsing uses integer minor units', () => {
  assert.equal(parseAmount(' １２３ ', 'JPY'), 123);
  assert.equal(parseAmount('0.01', 'TWD'), 1);
  assert.equal(parseAmount('12.3', 'TWD'), 1230);
  for (const value of ['1.1','0','-1','1e5','', '1000000001']) assert.equal(parseAmount(value,'JPY'),null);
  assert.equal(parseAmount('1.234','TWD'), null);
});

test('unconfirmed expenses and other currencies do not affect the total', () => {
  const ledger = structuredClone(sample);
  ledger.expenses.push({...ledger.expenses[2], id:'later', status:'pending'});
  const result = settledBalances(ledger,'JPY','guest-2');
  assert.equal(result.total,18000);
  assert.equal(result.paidByMe,18000);
  assert.deepEqual([...result.balances.values()],[-6000,-6000,12000]);
});

test('splitting remainders and applying suggestions preserves every minor unit', () => {
  for (const amount of [1,2,3,7,101,1000000000]) {
    const ledger = structuredClone(sample);
    ledger.expenses[2].amount = amount;
    const {balances,shares} = settledBalances(ledger,'JPY');
    assert.equal([...shares.values()].reduce((a,b)=>a+b),amount);
    assert.equal(Math.max(...shares.values())-Math.min(...shares.values())<=1,true);
    ledger.transfers = suggestTransfers(balances).map(t=>({...t,currency:'JPY'}));
    assert.deepEqual([...settledBalances(ledger,'JPY').balances.values()],[0,0,0]);
  }
});

test('ledger validation rejects corrupt data', () => {
  assert.ok(validLedger(sample));
  for (const change of [
    l=>l.people.pop(), l=>l.expenses.push(l.expenses[0]),
    l=>l.expenses[0].members=['me','me'], l=>l.expenses[0].date='2027-02-29',
    l=>l.expenses[0].currency='USD', l=>l.expenses[0].amount=0.1,
    l=>l.transfers.push({from:'me',to:'me',id:'t',amount:1,currency:'JPY',date:''})
  ]) {
    const ledger = structuredClone(sample);
    change(ledger);
    assert.equal(validLedger(ledger),false);
  }
});
