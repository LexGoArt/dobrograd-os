// Спільні помічники для правок під наказ Е10 (усі мови).
export function at(o, path) {
  return path.split('.').reduce((x, k) => {
    if (x == null || !(k in Object(x))) throw new Error(`path not found: ${path} (at ${k})`);
    return x[k];
  }, o);
}
// Записати значення за шляхом; якщо задано was - старе значення має містити цей фрагмент (захист від промаху).
export function set(o, path, value, was) {
  const keys = path.split('.');
  const parent = at(o, keys.slice(0, -1).join('.'));
  const last = keys[keys.length - 1];
  if (was != null) mustHave(parent[last], was, path);
  parent[last] = value;
}
export function mustHave(s, frag, where = '') {
  if (typeof s !== 'string' || !s.includes(frag)) throw new Error(`expected «${frag}» in ${where}: ${String(s).slice(0, 120)}`);
}
// Наскрізна нумерація пунктів календаря по всіх розділах.
export function renumber(sections) {
  let n = 0;
  sections.forEach((s) => s.items.forEach((it) => { it.num = String(++n); }));
}
// Документ А (Календар звітності) - дзеркало календаря: перебудувати його таблиці з calendar.json.
export function calendarToDocA(cal, docA) {
  const blocks = docA.sections[0].blocks;
  const tables = blocks.filter((b) => b.t === 'table');
  const heads = blocks.filter((b) => b.t === 'h');
  if (tables.length !== cal.sections.length || heads.length !== cal.sections.length) throw new Error('doc А: structure differs from calendar');
  cal.sections.forEach((s, i) => {
    heads[i].text = s.rhythm;
    tables[i].rows = s.items.map((it) => [it.num, it.what, it.from, it.to, it.term, it.form, it.sanction]);
    const after = blocks[blocks.indexOf(tables[i]) + 1];
    if (s.note && after && after.t === 'p') after.text = s.note;
  });
}
