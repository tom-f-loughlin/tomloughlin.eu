// Where the build puts the pages. A test that needs them stops here, with a clear reason, when there is no build.
import fs from 'node:fs';

export const OUT = new URL('../dist/site/browser', import.meta.url).pathname;
if (!fs.existsSync(`${OUT}/sitemap.xml`)) { console.error('This test reads the built pages, and there are none. Run `npm run build` first.'); process.exit(1); }
