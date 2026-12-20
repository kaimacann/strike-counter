/**
 * config/astro.config.mjs
 * Configures Astro integrations and the application build.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { terraErrBoundaryIntegration as __terraErrBoundaryIntegration } from '@terra-symposium/boundaries/astro-integration';
import react from '@astrojs/react';
import netlify from '@astrojs/netlify';
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src/', import.meta.url));

export default defineConfig({
	outDir: fileURLToPath(new URL('../dist/site/', import.meta.url)),
	cacheDir: fileURLToPath(new URL('../dist/cache/astro/', import.meta.url)),
	server: { port: 4030, strictPort: true },
	output: 'server',
	adapter: netlify(),
	integrations: [__terraErrBoundaryIntegration(), react()],
	vite: {
		cacheDir: fileURLToPath(new URL('../dist/cache/vite/', import.meta.url)),
		css: { postcss: fileURLToPath(new URL('./', import.meta.url)) },
		ssr: { noExternal: ['@astrojs/react'] },
		environments: { ssr: { resolve: { noExternal: ['@astrojs/react'] } }, prerender: { resolve: { noExternal: ['@astrojs/react'] } } },
		resolve: { alias: { '@utils': `${src}lib/utils.ts`, '@components': `${src}components`, '@ui': `${src}components/ui`, '@lib': `${src}lib` } },
	},
});
