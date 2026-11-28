import { writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import records from './examples/components.mjs';

const examples = [];
for (const { category, title, markup, css } of records) {
  const id = 'ui-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  const snippet = (css ? '<style>'+css+'</style>\n' : '') + markup;
  examples.push({
    id, title, category, language:'UI Components',
    description: title + ' in responsive HTML and CSS. Try the preview at phone, tablet, and desktop widths.',
    code: (await format(snippet,{parser:'html',printWidth:84})).trim(),
    output:'', source:'Dev Helpers'
  });
}
if (examples.length !== 250 || new Set(examples.map(e=>e.id)).size !== examples.length) throw Error('Expected 250 distinct UI components.');
await writeFile('src/catalog-components.json',JSON.stringify(examples)+'\n');
