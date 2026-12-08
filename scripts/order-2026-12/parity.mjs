// Звірка структури: ru/en мають збігатися з uk за ключами і довжинами масивів (тексти - різні).
// Запуск: node scripts/order-2026-12/parity.mjs ru
import fs from 'node:fs';
const lang = process.argv[2];
const SAME = new Set(['index', 'slug', 'group', 'status', 'icon', 'boss', 'num', 'drive', 'updated', 'id', 'source', 't', 'href', 'stop', 'accent', 'color', 'submits', 'receives', 'related', 'docs', 'links']);
let bad = 0;
function cmp(a, b, p) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) { console.log('LEN', p, a.length, Array.isArray(b) ? b.length : typeof b); bad++; return; }
    a.forEach((x, i) => cmp(x, b[i], p + '.' + i)); return;
  }
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object') { console.log('TYPE', p); bad++; return; }
    for (const k of Object.keys(a)) { if (!(k in b)) { console.log('MISS', p + '.' + k); bad++; } else cmp(a[k], b[k], p + '.' + k); }
    return;
  }
  const key = p.split('.').pop();
  if (SAME.has(key) && JSON.stringify(a) !== JSON.stringify(b)) { console.log('DIFF', p, a, '≠', b); bad++; }
}
for (const f of ['docs', 'roles', 'calendar', 'processes', 'regulation', 'checklists', 'dict']) {
  cmp(JSON.parse(fs.readFileSync(`src/data/uk/${f}.json`, 'utf8')), JSON.parse(fs.readFileSync(`src/data/${lang}/${f}.json`, 'utf8')), f);
}
const ui = (l) => JSON.parse(fs.readFileSync(`src/i18n/${l}.json`, 'utf8'));
for (const k of ['cycle', 'cycleDetails', 'mindmap']) cmp(ui('uk')[k], ui(lang)[k], 'i18n.' + k);
console.log(bad ? `${bad} problems` : 'parity ok');
