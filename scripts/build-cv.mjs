import { execFile } from 'node:child_process';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { preview } from 'vite';

const run = promisify(execFile);
const output = resolve('dist/cv.pdf');
const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : 'google-chrome');

await access('dist/index.html');
const temp = await mkdtemp(join(tmpdir(), 'public-cv-'));

try {
    const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
    try {
        const { port } = server.httpServer.address();
        const pdf = join(temp, 'cv.pdf');
        await run(chrome, [
            '--headless',
            '--no-pdf-header-footer',
            '--force-prefers-reduced-motion',
            `--user-data-dir=${join(temp, 'chrome')}`,
            `--print-to-pdf=${pdf}`,
            `http://127.0.0.1:${port}/`,
        ], { timeout: 60_000 });

        const file = await readFile(pdf);
        if (!file.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
            throw new Error('Chrome did not produce a PDF.');
        }
        await writeFile(output, file);
        console.log('Built dist/cv.pdf');
    } finally {
        await new Promise((resolve, reject) => {
            server.httpServer.close(error => error ? reject(error) : resolve());
        });
    }
} finally {
    await rm(temp, { recursive: true, force: true });
}
