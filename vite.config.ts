import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function filesIn(dir: string, base = ''): string[] {
  return readdirSync(join(dir, base), { withFileTypes: true }).flatMap((f) => {
    const path = base ? `${base}/${f.name}` : f.name;
    return f.isDirectory() ? filesIn(dir, path) : [path];
  });
}

/** After the build: lists every file for the offline copy and gives that copy a fresh name. */
function offline(): Plugin {
  return {
    name: 'offline-list',
    apply: 'build',
    closeBundle() {
      const dist = 'dist';
      const files = filesIn(dist).filter((f) => f !== 'sw.js' && f !== 'precache.json');
      writeFileSync(join(dist, 'precache.json'), JSON.stringify(files.map((f) => `./${f}`)));
      const sw = join(dist, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('omer-sparks-dev', `omer-sparks-${Date.now()}`));
    },
  };
}

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 2500 },
  server: { port: 5183 },
  preview: { port: 5184, strictPort: true },
  plugins: [offline()],
});
