import { validLedger } from '../../domain/settlement.js';

export async function loadSample(request = fetch) {
  try {
    const res = await request('./api/v1/settlement/sample.json', {
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return null;
    const sample = await res.json();
    return validLedger(sample) ? sample : null;
  } catch {
    return null;
  }
}
