import { reader } from '../shared/reader.js';
import { validLedger } from '../../domain/settlement.js';

export async function loadSample() {
  try {
    const res = await fetch('./api/v1/settlement/sample.json');
    if (res.ok) {
      const sample = await res.json();
      if (validLedger(sample)) return sample;
    }
  } catch { /* Keep the local wallet usable during connection failures. */ }
  document.querySelector('#settlement-storage').dataset.error = 'true';
  document.querySelector('#settlement-storage').textContent = 'サンプルを読み込めませんでした。';
  return {version:1, people:reader.people([]), expenses:[], transfers:[]};
}
