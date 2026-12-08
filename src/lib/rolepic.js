// Чи є ілюстрація ролі (public/img/role-<slug>.webp). Нові ролі наказу Е10 поки без малюнка - тоді показуємо іконку.
import fs from 'node:fs';
import path from 'node:path';
export const hasRolePic = (slug) => fs.existsSync(path.join(process.cwd(), 'public', 'img', `role-${slug}.webp`));
