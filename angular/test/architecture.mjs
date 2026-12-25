// Keeps the layers clean. Each layer may use only the ones named here. A feature never reaches into another feature.
import fs from 'node:fs';
import path from 'node:path';

const APP = path.join(import.meta.dirname, '../src/app');
const MAY_USE = { content: [], core: ['content'], shared: ['content', 'core'], features: ['content', 'core', 'shared'] };
const wrong = [];
for (const file of fs.readdirSync(APP, { recursive: true }).map(String).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))) {
  const [layer, feature] = file.split(path.sep);
  if (!(layer in MAY_USE)) continue; // app.*.ts puts the layers together
  for (const [, from] of fs.readFileSync(path.join(APP, file), 'utf8').matchAll(/(?:from |import\()'([^']+)'/g)) {
    const to = from.startsWith('.') ? path.relative(APP, path.resolve(APP, path.dirname(file), from)) : from.replace(/^@(?=(?:content|core|shared)\/)/, '');
    const [target, targetFeature] = to.split(path.sep);
    if (layer === 'content' && /^@angular/.test(from)) wrong.push(`${file}: content is plain data and may not use Angular`);
    if (!(target in MAY_USE)) continue;
    if (target !== layer && !MAY_USE[layer].includes(target)) wrong.push(`${file}: ${layer} may not use ${target}`);
    if (target !== layer && from.startsWith('.')) wrong.push(`${file}: use @${target}/ instead of ${from}`);
    if (layer === 'features' && target === 'features' && targetFeature !== feature) wrong.push(`${file}: ${feature} may not use ${targetFeature}`);
  }
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log('The layers are clean.');
