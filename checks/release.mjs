import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const files = root => readdirSync(root).flatMap(name => {
  const path = root + '/' + name;
  return statSync(path).isDirectory() ? files(path) : [path];
});
const patterns = [
  /sb_secret_[A-Za-z0-9_-]{12,}/, /-----BEGIN (?:RSA |EC )?PRIVATE KEY/,
  /postgres(?:ql)?:\/\/[^\s:]+:[^\s]+@/, /mongodb(?:\+srv)?:\/\//,
  /\b(?:RAZORPAY_KEY_SECRET|RAZORPAY_WEBHOOK_SECRET|SUPABASE_SERVICE_ROLE_KEY)\b/,
  /\bAKIA[A-Z0-9]{16}\b/, /\bAIza[\w-]{35}\b/
];
for (const path of [...files('build'), ...files('src'), ...readdirSync('.').filter(name => name.startsWith('.env'))]) {
  const data = readFileSync(path);
  const text = data.toString();
  for (const pattern of patterns) assert(!pattern.test(text), 'Review credential pattern in '+path);
  for (const match of text.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g)) {
    assert(!Buffer.from(match[1], 'base64url').toString().includes('service_role'), 'Privileged JWT in '+path);
  }
  if (/main\.[a-z0-9]+\.(js|css)$/.test(path)) console.log(path, gzipSync(data).length, 'gzip bytes');
}
const manifest = JSON.parse(readFileSync('build/asset-manifest.json','utf8'));
for (const path of manifest.entrypoints) assert(statSync('build/'+path).size>0);
console.log('PASS entrypoints and common frontend secret patterns');
