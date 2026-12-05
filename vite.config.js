import { defineConfig } from 'vite';
import papers from './vite/papers-plugin.js';
import updated from './vite/updated-plugin.js';

// This repository is published as the account-level GitHub Pages site.
export default defineConfig({
    base: '/',
    plugins: [papers(), updated()],
});
