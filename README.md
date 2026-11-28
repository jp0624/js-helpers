# Dev Helpers

A searchable reference with 922 examples across four sections.

| Section | Examples | How to use them |
| --- | ---: | --- |
| JavaScript | 224 | 200 runnable Node.js examples and 24 original guide snippets |
| Python | 250 | Runnable examples using the standard library |
| CSS | 224 | Native CSS and HTML with browser previews |
| Tailwind CSS | 224 | Tailwind CSS 4 markup with browser previews |

Search by keyword, browse by category, save favorites, copy code, or download examples. CSS and Tailwind examples cover the same patterns, so you can compare approaches across the two sections. Switch the preview viewport width to see how responsive examples behave.

## Development

Use Node.js 24 and Python 3.11 or later.

\`\`\`sh
npm ci
npm run dev
npm run validate:examples
npm run build
\`\`\`

\`npm run validate:examples\` executes the 450 runnable examples, captures their output, compiles the Tailwind utilities, and rebuilds \`src/examples.json\`. Edit the current collections in \`scripts/examples\`. Original library entries remain in \`scripts/build_examples.py\` and \`src/_db\`.

JavaScript downloads use the ES module format. CSS and Tailwind downloads are standalone HTML files with the styles included. The styling previews use sandboxed iframes. Bookmarks and theme settings stay in localStorage.

Original guide source and data remain in \`src/_db\` and are published under \`/data\` for reference. The GitHub repository is named \`js-helpers\`.
