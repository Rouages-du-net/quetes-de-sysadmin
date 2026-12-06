import { defineConfig } from 'vite';
import { qdsTexts } from './src/texts/plugin.mjs';
import { versionDefine } from './src/version.mjs';

// The game to embed in other sites: quetes-de-sysadmin.js, without
// dependencies, defines the <quetes-de-sysadmin> element; the rest of the
// game (interface and engine, each story, each group of texts) is in
// chunks/, files with a hash in their name that the element imports
// relative to its own address (so from the game's site, whatever page embeds
// it). Published with the site in dist/integration/.
// The licence notice at the top of the embeddable file (and of each chunk):
// the GPL asks whoever distributes the code to say where its source is.
// `/*!` keeps it through minification. tests/budget.mjs checks it.
export const BANNER = `/*! Sysadmin Quests (Quetes de Sysadmin): https://sysadmin.rouages.net
 * Code: GPL-3.0-or-later. Texts: CC BY-SA 4.0.
 * Source code: https://github.com/Rouages-du-net/quetes-de-sysadmin
 * Third-party notices: https://github.com/Rouages-du-net/quetes-de-sysadmin/blob/main/THIRD-PARTY.md
 * Inspired by Terminus, created at MIT by Shawn Conrad and Michele Pratusevich. */
`;

export default defineConfig({
  publicDir: false,
  plugins: [qdsTexts()],
  // __QDS_EMBED__: the element counts on the embeds' statistics counter
  // (src/stats.ts); PUBLIC_*: the statistics server, as Astro reads them.
  define: { ...versionDefine(), __QDS_EMBED__: 'true' },
  envPrefix: 'PUBLIC_',
  build: {
    outDir: 'dist/integration',
    emptyOutDir: true,
    lib: {
      entry: 'src/element.ts',
      formats: ['es'],
      fileName: () => 'quetes-de-sysadmin.js',
    },
    rollupOptions: { output: { chunkFileNames: 'chunks/[name]-[hash].js', banner: BANNER } },
  },
});
