import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		})
	],
	resolve: {
		alias: [
			{
				find: /^svelte\/internal$/,
				replacement: path.resolve(__dirname, 'src/lib/svelte-internal-shim.js')
			},
			{
				find: /^svelte\/internal\/disclose-version$/,
				replacement: path.resolve(__dirname, 'src/lib/svelte-internal-shim.js')
			}
		]
	}
});
