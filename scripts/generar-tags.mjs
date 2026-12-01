import fs from 'node:fs';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
  const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
  if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://tap.chronoslabsai.org').replace(/\/$/, '');

const rows = [];
const seen = new Set();
while (rows.length < 100) {
  const slug = crypto.randomBytes(3).toString('hex');
  if (seen.has(slug)) continue;
  seen.add(slug);
  rows.push({ slug, pin_code: String(crypto.randomInt(100000, 999999)), url_nfc: `${baseUrl}/r/${slug}` });
}

const { error } = await db.from('tags').insert(rows.map(({ slug, pin_code }) => ({ slug, pin_code })));
if (error) { console.error(error); process.exit(1); }

fs.writeFileSync('tags-100.csv', ['numero,slug,pin_code,url_nfc', ...rows.map((r, i) => `${i + 1},${r.slug},${r.pin_code},${r.url_nfc}`)].join('\n'));
console.log('Listo: 100 tags insertados y tags-100.csv generado.');

