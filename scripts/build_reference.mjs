import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { componentDocument } from '../src/component-document.mjs';
const componentShell = await readFile('src/component-shell.html','utf8');
const site = 'https://js-helpers.vercel.app';
const project = 'https://github.com/jp0624/js-helpers';
const socialImage = site + '/images/dev-helpers-share.jpg';
const dist = 'dist';
const examples = (await Promise.all(['examples','catalog-sql','catalog-node','catalog-typescript','catalog-components','catalog-react','catalog-next','catalog-web'].map(async name => JSON.parse(await readFile('src/'+name+'.json','utf8'))))).flat();
if (new Set(examples.map(e=>e.id)).size !== examples.length) throw Error('Duplicate reference ID');
for (const [section, entries] of Map.groupBy(examples,e=>e.language)) {
  if (entries.length < 250 || entries.length > 300) throw Error(section+' is outside the requested range: '+entries.length);
  if(new Set(entries.map(e=>e.code.trim())).size!==entries.length) throw Error('Repeated snippet source in '+section);
  const titles=entries.map(e=>e.title.trim().toLowerCase());
  if(new Set(titles).size!==entries.length) throw Error('Duplicate title in '+section+': '+titles.filter((t,i)=>titles.indexOf(t)!==i).join(', '));
}
const home = await readFile(join(dist, 'index.html'), 'utf8');
const stylesheet = home.match(/<link rel="stylesheet"[^>]+>/)?.[0];
const themeScript = home.match(/<script>try\{document\.documentElement[^<]+<\/script>/)?.[0] ?? '';
if (!stylesheet || !themeScript || !home.includes('<!-- page-head -->')) {
  throw new Error('Could not find the stylesheet, theme initializer or metadata placeholder in the Vite build');
}

const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const slug = text => text.toLowerCase().replaceAll('.', '').replaceAll(' ', '-');
const languagePath = language => '/reference/' + slug(language) + '/';
const examplePath = example => languagePath(example.language) + example.id + '/';
const languages = [...new Set(examples.map(example => example.language))];

function pageHead({ title, description, path, schema, type = 'website' }) {
  const url = site + path;
  const meta = (key, name, value) => '<meta ' + key + '="' + name + '" content="' + escape(value) + '">';
  return [
    '<title>' + escape(title) + '</title>',
    meta('name', 'description', description),
    meta('name', 'robots', 'index,follow,max-image-preview:large'),
    '<link rel="canonical" href="' + url + '">',
    meta('property', 'og:type', type),
    meta('property', 'og:site_name', 'Dev Helpers'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', socialImage),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'Developer working at a copper-lit coding workstation'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', socialImage),
    meta('name', 'twitter:image:alt', 'Developer working at a copper-lit coding workstation'),
    '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', ...schema }).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n');
}

const homepageDescription = 'Search ' + examples.length + ' practical JavaScript, Python, CSS, Tailwind CSS, SQL, Node.js, TypeScript, React, Next.js and responsive UI component examples. Read source code, inspect outputs, and try live layout previews.';
await writeFile(join(dist, 'index.html'), home.replace('<!-- page-head -->', pageHead({
  title: 'Dev Helpers | Code Snippets for Web, Server & SQL',
  description: homepageDescription,
  path: '/',
  schema: { '@type': 'WebSite', name: 'Dev Helpers', url: site + '/', description: homepageDescription, inLanguage: 'en' },
})));

const referenceArt = {
  'UI Components': { logo:'components', image:'developer-console' },
  React: {logo:'react',image:'pair-debugging'},
  'Next.js': {logo:'nextjs',image:'developer-profile'},
  SQL: { logo: 'sqlite', image: 'compute-chamber' },
  'Node.js': { logo: 'nodejs', image: 'rack-terminal' },
  TypeScript: { logo: 'typescript', image: 'developer-console' },
  JavaScript: { logo: 'javascript', image: 'developer-console' },
  Python: { logo: 'python', image: 'server-aisle' },
  CSS: { logo: 'css', image: 'compute-board' },
  'Tailwind CSS': { logo: 'tailwindcss', image: 'patch-panel' },
};

const counts = new Map(languages.map(name=>[name,examples.filter(e=>e.language===name).length]));
const topicsByLanguage = new Map(languages.map(name => [name,[...new Set(examples.filter(e=>e.language===name).map(e=>e.category))]]));
function referenceHero(language, description, example) {
  const { logo, image } = referenceArt[language];
  const title = example ? example.title : language + ' code examples';
  const trail = example
    ? '<a href="' + languagePath(language) + '">' + escape(language) + '</a> / <a href="'+languagePath(language)+'#topic-'+topicsByLanguage.get(language).indexOf(example.category)+'">'+escape(example.category)+'</a> / <span aria-current="page">'+escape(example.title)+'</span>'
    : escape(language);
  const buttons = '<nav class="language-tabs reference-switcher" aria-label="Reference sections">' + languages.map(name =>
    '<a href="'+languagePath(name)+'"'+(name===language ? ' aria-current="'+(example?'location':'page')+'"' : '')+'><b aria-hidden="true"><img width="28" height="28" alt="" src="/images/languages/'+referenceArt[name].logo+'.svg"></b><span>'+escape(name)+'</span><small>'+counts.get(name)+' examples</small></a>'
  ).join('')+'</nav>';
  return '<section class="language-hero' + (example ? ' compact' : '') + '">' +
    '<img class="language-art" alt="" width="1536" height="1024" fetchpriority="high" src="/images/' + image + '.webp" srcset="/images/' + image + '-small.webp 768w, /images/' + image + '.webp 1536w" sizes="100vw">' +
    '<div class="language-hero-inner"><div class="language-copy">'+(example ? '<a class="snippet-back" data-reference-back href="'+languagePath(language)+'#topic-'+topicsByLanguage.get(language).indexOf(example.category)+'">← Back</a>' : '')+'<nav aria-label="Breadcrumb"><a href="/">Dev Helpers</a> / ' + trail + '</nav>' +
    '<h1>' + escape(title) + '</h1><p>' + escape(description) + '</p></div>' +
    '<div class="language-emblem" aria-hidden="true"><img src="/images/languages/' + logo + '-scene.svg" alt="" width="400" height="240"></div></div></section>' + buttons;
}

const paths = ['/'];
async function writePage(metadata, hero, article) {
  const directory = join(dist, metadata.path.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), [
    '<!doctype html>',
    '<html lang="en" data-theme="dark"><head>',
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    themeScript,
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    stylesheet,
    pageHead(metadata),
    '<script defer src="/reference-history.js"></script></head><body>',
    '<header><a class="brand" href="/">Dev <span class="brand-light">Helpers</span></a><a href="/#library">Open library</a></header>',
    '<main class="reference-layout">' + hero + '<div class="reference-page">' + article + '</div></main>',
    '</body></html>',
  ].join('\n'));
  paths.push(metadata.path);
}

function breadcrumbs(language, example) {
  const path = [
    ['Dev Helpers', '/'],
    [language, languagePath(language)],
    ...(example ? [[example.title, examplePath(example)]] : []),
  ];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: path.map(([name, href], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: site + href,
    })),
  };
}

for (const language of languages) {
  const entries = examples.filter(example => example.language === language);
  const categories = Map.groupBy(entries, example => example.category);
  const description = 'Browse ' + entries.length + ' ' + language + ' code examples across ' + categories.size + ' topics, including ' + [...categories.keys()].slice(0, 3).map(category => category.toLowerCase()).join(', ') + '.';
  const topicIndex = [...categories.keys()].map((category, index) => '<a href="#topic-' + index + '">' + escape(category) + '</a>').join('');
  const groups = [...categories].map(([category, items], index) =>
    '<section class="topic-group" id="topic-' + index + '"><h2>' + escape(category) + '</h2><ul>' +
    items.map(example => '<li><a href="' + examplePath(example) + '">' + escape(example.title) + '</a></li>').join('\n') +
    '</ul></section>',
  ).join('\n');
  await writePage({
    title: language + ' Code Examples | Dev Helpers', description, path: languagePath(language),
    schema: { '@graph': [
      { '@type': 'CollectionPage', name: language + ' Code Examples', url: site + languagePath(language), description, inLanguage: 'en' },
      breadcrumbs(language),
    ] },
  }, referenceHero(language, description),
    '<details class="topic-index"><summary>Jump to a topic</summary><nav aria-label="Topics">' + topicIndex + '</nav></details>' + groups);

  for (const example of entries) {
    const path = examplePath(example);
    const description = example.title + ' — a ' + language + ' example from the ' + example.category + ' reference' +
      (example.output ? ', with source code and sample output.' : ', with source code.');
    await writePage({
      title: example.title + ' | ' + language + ' | Dev Helpers', description, path, type: 'article',
      schema: { '@graph': [
        { '@type': 'TechArticle', headline: example.title, description, url: site + path, mainEntityOfPage: site + path, articleSection: example.category, inLanguage: 'en', isPartOf: { '@type': 'CollectionPage', url: site + languagePath(language) } },
        breadcrumbs(language, example),
      ] },
    }, referenceHero(language, example.description, example), '<article>' +
      '<p><a href="/?example=' + encodeURIComponent(example.id) + '#library">Open this example in the interactive library</a></p>' +
      (language==='UI Components' ? '<h2>Live preview</h2><iframe class="reference-preview" loading="lazy" title="'+escape(example.title)+' preview" sandbox="allow-scripts allow-modals allow-downloads" srcdoc="'+escape(componentDocument(componentShell,example))+'"></iframe>' : '') +
      (language==='React' ? '<h2>Live preview</h2><iframe class="reference-preview" loading="lazy" title="'+escape(example.title)+' preview" sandbox="allow-scripts allow-modals allow-downloads" src="/react-preview/#'+example.id+'"></iframe>' : '') +
      '<h2>Source code</h2><pre class="code" tabindex="0"><code>' + escape(example.language==='UI Components' ? componentDocument(componentShell,example) : example.code) + '</code></pre>' +
      (example.output ? '<h2>Sample output</h2><pre class="code" tabindex="0">' + escape(example.output) + '</pre>' : '') +
      '</article>');
  }
}

await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(path => '  <url><loc>' + site + path + '</loc></url>').join('\n') + '\n</urlset>\n');
await writeFile(join(dist, '404.html'), '<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Dev Helpers</title>' +
  themeScript + stylesheet + '</head><body><main class="reference-page"><h1>Page not found</h1><p><a href="/#library">Return to the Dev Helpers library</a></p></main></body></html>');
console.log('Generated ' + paths.length + ' canonical URLs and sitemap entries.');
