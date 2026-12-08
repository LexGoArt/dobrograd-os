// У зоні відповідальності ГД з дампу Excel потрапили три чужі рядки (пакет у ВТВ до 5, «ТЕХНІЧНИЙ НАГЛЯД», контроль якості).
// Замінюємо їх на власний підпис ролі. Усі мови.
import fs from 'node:fs';
for (const lang of ['uk', 'ru', 'en']) {
  const f = `src/data/${lang}/roles.json`;
  const roles = JSON.parse(fs.readFileSync(f, 'utf8'));
  const gd = roles.find((r) => r.slug === 'gd');
  const zone = gd.sections[0].items;
  if (!/^(До 5|By the 5th)/.test(zone[0])) { console.log(lang, 'already fixed'); continue; }
  zone.splice(0, 3, gd.tagline);
  fs.writeFileSync(f, JSON.stringify(roles, null, 1));
  console.log(lang, zone);
}
