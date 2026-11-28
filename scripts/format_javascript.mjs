import { readFileSync } from 'node:fs';
import { format } from 'prettier';

const snippets = JSON.parse(readFileSync(0, 'utf8'));
const formatted = await Promise.all(
  snippets.map(snippet => format(snippet, { parser: 'babel', printWidth: 75 })),
);
console.log(JSON.stringify(formatted));
