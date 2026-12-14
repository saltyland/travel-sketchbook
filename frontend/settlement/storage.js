import {validLedger} from '../../domain/settlement.js';

export function browserLedger(key, onError) {
  return {
    read() {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (validLedger(data)) return data;
      } catch { /* Blocked or corrupt storage. */ }
      onError('保存した記録を読み込めませんでした。');
      return null;
    },
    write(data) {
      try { localStorage.setItem(key, JSON.stringify(data)); }
      catch { onError('記録はこの画面だけに残ります。端末に保存できませんでした。'); }
    },
    subscribe(listener) {
      window.addEventListener('storage', event => {
        if (event.key === key) listener();
      });
    }
  };
}
