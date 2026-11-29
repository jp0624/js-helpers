# Dev Helpers

A searchable reference with 2,572 examples across ten sections.

| Section | Examples | How to use them |
| --- | ---: | --- |
| JavaScript | 275 | 258 runnable Node.js examples and 17 original guide snippets |
| SQL | 251 | Self-contained SQLite queries and database exercises |
| Node.js | 252 | Server runtime APIs using native ES modules |
| TypeScript | 253 | Strictly type-checked examples with executable output |
| React | 255 | Typed components with runnable browser previews |
| Next.js | 258 | App Router components with file placement and TSX downloads |
| UI Components | 254 | Responsive, standalone website patterns with live previews |
| Python | 250 | Runnable examples using the standard library |
| CSS | 260 | Native CSS and HTML with browser previews |
| Tailwind CSS | 264 | Tailwind CSS 4 markup with browser previews |

Search by keyword, browse by category, save favorites, copy code, or download examples. CSS and Tailwind examples share a core set of patterns, so you can compare approaches across the two sections. Switch the preview viewport width to see how responsive examples behave.

## Development

Use Node.js 24 and Python 3.11 or later.

\`\`\`sh
npm ci
npm run dev
npm run validate:examples
npm run build
\`\`\`

\`npm run validate:examples\` executes the 1,264 runnable language examples, captures their output, compiles the Tailwind utilities, and rebuilds \`src/examples.json\`. Edit the current collections in \`scripts/examples\`. Original library entries remain in \`scripts/build_examples.py\` and \`src/_db\`.

JavaScript downloads use the ES module format. CSS and Tailwind downloads are standalone HTML files with the styles included. The styling previews use sandboxed iframes. Bookmarks and theme settings stay in localStorage.

Original guide source and data remain in \`src/_db\` and are published under \`/data\` for reference. The GitHub repository is named \`js-helpers\`.
