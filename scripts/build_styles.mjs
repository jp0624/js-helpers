import { readFile } from 'node:fs/promises';
import { __unstable__loadDesignSystem as loadDesignSystem, compile } from '@tailwindcss/node';
import { format } from 'prettier';

const input = '@import "tailwindcss/theme.css" layer(theme); @import "tailwindcss/utilities.css" layer(utilities);';
const options = { base: process.cwd(), onDependency() {} };
const designSystem = await loadDesignSystem(input, options);

const artwork = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><path fill="#93c5fd" d="M0 0h200v100H0z"/><circle cx="40" cy="35" r="18" fill="#fbbf24"/><path d="m0 100 55-55 48 47 37-65 60 73" fill="#0f766e"/></svg>';
const image = '<img @ width="200" height="100" alt="Illustrated hills beneath a yellow sun" src="data:image/svg+xml,' + encodeURIComponent(artwork) + '">';
const samples = {
  items: '<div @><span class="tile">One</span><span class="tile">Two</span><span class="tile">Three</span></div>',
  button: '<button @ type="button">Try this button</button>',
  prose: '<div @>A good reference makes it easy to find a pattern, see it in a browser, and adapt it to your own work. This sample text is long enough to show how content flows between columns.</div>',
  table: '<table @><caption>Weekly totals</caption><tbody><tr><td>Monday</td><td>14</td></tr><tr><td>Tuesday</td><td>7</td></tr></tbody></table>',
  image,
};

const previewStyles = [
  '* { box-sizing: border-box; border: 0 solid; }',
  'body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui, sans-serif; color: #182936; background: #fff; }',
  ':where(.demo) { background-color: #edf4f8; padding: .5rem; }',
  ':where(.tile) { display: inline-block; padding: .25rem .5rem; background-color: #c7e4f2; }',
  ':where(h2, h3, p) { margin-block: 0; }',
  ':where(button, input, textarea) { font: inherit; border: 1px solid #64748b; border-radius: .25rem; }',
].join('\n');

function styleDocument(title, markup, css) {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + title.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</title>',
    '<style>',
    '@layer theme, base, utilities;',
    '@layer base {',
    previewStyles,
    '}',
    css,
    '</style>',
    '<body>',
    markup.trim(),
    '</body>',
    '</html>',
  ].join('\n');
}

const filename = process.argv[2] ?? 'styles.txt';
const lines = (await readFile(new URL('./examples/'+filename, import.meta.url), 'utf8')).trim().split('\n');
const examples = [];
let category;
for (const line of lines) {
  if (line.startsWith('[')) {
    category = line.slice(1, -1);
    continue;
  }

  const [title, css, utilities, sample] = line.split(' | ');
  if (!category || !title || !css || !utilities) throw new Error('Incomplete example: ' + line);

  const template = (samples[sample] ?? sample ?? '<div @>' + title + '</div>').replaceAll('{{image}}', image);
  const markedUp = template.replaceAll(/ @(?![\w-])/g, ' class="demo|' + utilities + '"');
  const cssMarkup = markedUp.replaceAll(/ class="([^"|]*)\|[^"]*"/g, (_, classes) => classes ? ' class="' + classes + '"' : '');
  const tailwindMarkup = markedUp.replaceAll(/class="([^"|]*)\|([^"]*)"/g, (_, base, classes) => 'class="' + [base, classes].filter(Boolean).join(' ') + '"');

  const candidates = [...new Set([...tailwindMarkup.matchAll(/class="([^"]*)"/g)].flatMap(match => match[1].split(/\s+/)))];
  const utilityCandidates = candidates.filter(candidate => !['demo', 'tile', 'details', 'frame', 'group', 'peer'].includes(candidate));
  const invalid = designSystem.candidatesToCss(utilityCandidates).flatMap((rule, index) => rule === null ? [utilityCandidates[index]] : []);
  if (invalid.length) throw new Error(title + ': unrecognized utilities ' + invalid.join(', '));

  const compiler = await compile(input, options);
  const compiled = compiler.build(utilityCandidates);
  const id = title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  const source = 'scripts/examples/'+filename;

  const cssCode = await format('<style>\n' + css + '\n</style>\n' + cssMarkup, { parser: 'html' });
  const tailwindCode = await format(tailwindMarkup, { parser: 'html' });
  examples.push({
    id: 'css-' + id, language: 'CSS', category, title,
    description: title + ' with native CSS. The preview includes a small shared demo stylesheet.',
    code: cssCode.trimEnd(), output: '', source,
    preview: styleDocument(title, cssMarkup, css),
  }, {
    id: 'tailwind-' + id, language: 'Tailwind CSS', category, title,
    description: title + ' with Tailwind CSS 4 utilities. The preview uses precompiled styles.',
    code: tailwindCode.trimEnd(), output: '', source,
    preview: styleDocument(title, tailwindMarkup, compiled),
  });
}
console.log(JSON.stringify(examples));
