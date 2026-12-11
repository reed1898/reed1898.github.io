import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { validate } from './contract.mjs';

const path = new URL('./issues.json', import.meta.url);
const readJson = async file => JSON.parse(await readFile(file, 'utf8'));

async function run() {
  const [command, file, ...extra] = process.argv.slice(2);
  if (extra.length || !((command === 'check' && !file) || (command === 'upsert' && file))) {
    throw new Error('用法：node ai-weekly/update.mjs check | upsert /path/to/issue.json');
  }

  const data = validate(await readJson(path));
  if (command === 'check') {
    console.log('校验通过，共 ' + data.issues.length + ' 期');
    return;
  }

  const issue = await readJson(file);
  validate({ version: 1, issues: [issue] });
  const exists = data.issues.some(previous => previous.end === issue.end);
  data.issues = [...data.issues.filter(previous => previous.end !== issue.end), issue]
    .sort((a, b) => b.end.localeCompare(a.end));
  const output = JSON.stringify(validate(data), null, 2) + '\n';
  const temp = new URL('./issues.' + randomUUID() + '.tmp', path);
  try {
    await writeFile(temp, output, { flag: 'wx' });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true });
  }
  console.log((exists ? '已替换 ' : '已追加 ') + issue.end + '，共 ' + data.issues.length + ' 期');
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
