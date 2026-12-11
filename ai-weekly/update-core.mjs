import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
const readJson = async file => JSON.parse(await readFile(file, 'utf8'));

export async function update({ filename, collection, key, validate, usage }) {
  const path = new URL(filename, import.meta.url);
  const [command, file, ...extra] = process.argv.slice(2);
  if (extra.length || !((command === 'check' && !file) || (command === 'upsert' && file))) {
    throw new Error('用法：node ' + usage + ' check | upsert /path/to/issue.json');
  }

  const data = validate(await readJson(path));
  if (command === 'check') {
    console.log('校验通过，共 ' + data[collection].length + ' 期');
    return;
  }

  const issue = await readJson(file);
  validate({ version: 1, [collection]: [issue] });
  const exists = data[collection].some(previous => previous[key] === issue[key]);
  data[collection] = [...data[collection].filter(previous => previous[key] !== issue[key]), issue]
    .sort((a, b) => b[key].localeCompare(a[key]));
  const output = JSON.stringify(validate(data), null, 2) + '\n';
  const temp = new URL(filename + '.' + randomUUID() + '.tmp', path);
  try {
    await writeFile(temp, output, { flag: 'wx' });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true });
  }
  console.log((exists ? '已替换 ' : '已追加 ') + issue[key] + '，共 ' + data[collection].length + ' 期');
}

export function reportError(error) {
  console.error(error.message);
  process.exitCode = 1;
}
