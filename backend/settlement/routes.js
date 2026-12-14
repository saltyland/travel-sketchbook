import { currencies, settledBalances, suggestTransfers, validLedger } from '../../domain/settlement.js';
import { sample } from './sample.js';

export const sampleJSON = JSON.stringify(sample, null, 2) + '\n';
export const samplePath = 'api/v1/settlement/sample.json';

export async function settlementRoutes(req, path, send) {
  if (path === samplePath) {
    if (req.method !== 'GET') return send(405);
    return send(200, sampleJSON);
  }
  if (path !== 'api/v1/settlement/preview') return send(404);
  if (req.method !== 'POST') return send(405);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 512 * 1024) return send(413);
    chunks.push(chunk);
  }
  let ledger;
  try { ledger = JSON.parse(Buffer.concat(chunks).toString()); }
  catch { return send(400); }
  if (!validLedger(ledger)) return send(422);
  const result = {};
  for (const currency of Object.keys(currencies)) {
    const {total, balances} = settledBalances(ledger, currency);
    result[currency] = {total, transfers: suggestTransfers(balances)};
  }
  return send(200, JSON.stringify(result));
}
