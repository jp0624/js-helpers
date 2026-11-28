export function componentDocument(shell, example) {
  const match = example.code.match(/^<style>([\s\S]*?)<\/style>\s*/);
  const title = example.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return shell.replace('{{title}}', () => title)
    .replace('{{style}}', () => match ? match[0].trim() : '')
    .replace('{{markup}}', () => match ? example.code.slice(match[0].length) : example.code);
}
