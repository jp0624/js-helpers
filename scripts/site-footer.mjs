import { readFile } from 'node:fs/promises';

const catalogs = ['examples', 'catalog-sql', 'catalog-node', 'catalog-typescript', 'catalog-components', 'catalog-react', 'catalog-next', 'catalog-web'];

export async function readCatalog() {
  const parts = await Promise.all(catalogs.map(async name =>
    JSON.parse(await readFile(new URL('../src/' + name + '.json', import.meta.url), 'utf8'))
  ));
  return parts.flat();
}

export function siteFooter(examples) {
  const sections = [...new Set(examples.map(example => example.language))];
  const links = sections.map(name => {
    const slug = name.toLowerCase().replaceAll('.', '').replaceAll(' ', '-');
    return '<li><a href="/reference/' + slug + '/">' + name + '</a></li>';
  }).join('');
  const archiveCount = examples.filter(example => example.legacy).length;
  return `<footer class="site-footer">
    <div class="site-footer-inner">
      <div class="site-footer-brand">
        <a href="/" aria-label="Dev Helpers home"><img src="/favicon.svg" alt="" width="34" height="34">Dev Helpers</a>
        <p>${examples.length.toLocaleString('en-CA')} examples across ${sections.length} reference sections, including ${archiveCount} from the original JavaScript Field Guide.</p>
        <a class="footer-library" href="/#library">Open the library</a>
      </div>
      <nav aria-label="Footer reference sections"><h2>Code reference</h2><ul>${links}</ul></nav>
      <div class="site-footer-base"><small>© ${new Date().getUTCFullYear()} Dev Helpers</small><a href="https://github.com/jp0624/js-helpers">GitHub repository</a><a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
    </div>
  </footer>`;
}
