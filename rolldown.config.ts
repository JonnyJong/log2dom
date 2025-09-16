import { defineConfig } from 'rolldown';
import { dts } from 'rolldown-plugin-dts';

export default defineConfig([
	{
		input: './src/index.ts',
		output: {
			dir: './dist',
		},
		plugins: [dts()],
	},
	{
		input: './src/index.ts',
		output: [
			{
				file: './dist/index.js',
				format: 'cjs',
			},
			{
				file: './dist/index.esm.js',
				format: 'commonjs',
			},
		],
	},
]);