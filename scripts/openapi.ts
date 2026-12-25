import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { openapi } from '@cv-ai/contracts/openapi';
const path = 'docs/openapi.json';
const current = JSON.stringify(openapi(), null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== current)
    throw new Error('Atualiza o contrato com pnpm api:export.');
} else {
  mkdirSync('docs', { recursive: true });
  writeFileSync(path, current);
}
