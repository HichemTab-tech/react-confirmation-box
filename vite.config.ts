import { defineConfig } from 'vite';
import banner from 'vite-plugin-banner';
import react from '@vitejs/plugin-react';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';


const version = require('./package.json').version;
const commonjsTypesDir = 'dist/commonjs';
const bannerContent = `/*!
* react-confirmation-box v${version}
* (c) Hichem Taboukouyout
* Released under the MIT License.
* Github: github.com/HichemTab-tech/react-confirmation-box
*/
   `;

export default defineConfig({
    build: {
        lib: {
            entry: resolve(__dirname, 'src/index.ts'), // Library entry point
            name: 'ReactConfirmationBox',
            fileName: (format) => {
                if (format === 'cjs') {
                    return 'main.cjs';
                }
                return format === 'es' ? 'main.esm.js' : 'main.min.js';
            },
            formats: ['es', 'umd', 'cjs']
        },
        rollupOptions: {
            external: [
                'react',
                'react-dom',
                'react/jsx-runtime'
            ],
            output: {
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                    'react/jsx-runtime': 'jsxRuntime'
                },
                assetFileNames: 'index.css',
            },
        }
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    },
    plugins: [
        tailwindcss(),
        react(),
        banner(bannerContent),
        dts({
            entryRoot: 'src', // Base folder for type generation
            outDir: ['dist', commonjsTypesDir],
            insertTypesEntry: true, // Adds the `types` field in package.json
            exclude: ['node_modules', 'dist'], // Exclude unnecessary files
            async afterBuild() {
                // Give the CommonJS declaration tree its own module scope.
                await writeFile(resolve(__dirname, commonjsTypesDir, 'package.json'), '{"type":"commonjs"}\n');
            },
        })
    ]
});
