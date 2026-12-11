/**
 * Imports
 */

import { dirname, join, relative } from 'path';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { loadSite, versionFolder } from '@components/site.component';

/**
 * Tests
 */

/**
 * Writes a set of files below a folder, creating the folders on the way.
 *
 * @param root - The folder that holds the files
 * @param files - The text of each file, keyed by its path relative to the folder
 *
 * @since 1.0.0
 */

function write(root: string, files: Record<string, string>): void {
    for (const [ file, text ] of Object.entries(files)) {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text);
    }
}

const rewrites = {
    'src/index.md': 'next/index.md',
    'src/guide/setup.md': 'next/guide/setup.md',
    'src/de/guide.md': 'de/next/guide.md',
    'src/old-name.md': 'next/new-name.md',
    'archive/v2.x/index.md': 'v2.x/index.md',
    'legacy/v0/index.md': 'v0.x/index.md',
    'missing.md': undefined
};

describe('versionFolder', () => {
    test.each`
        version    | folder
        ${ 'next' } | ${ 'src' }
        ${ 'v2.x' } | ${ 'archive/v2.x' }
        ${ 'v0.x' } | ${ 'legacy/v0' }
        ${ 'v9.x' } | ${ undefined }
    `('should read $folder as the folder of $version', ({ version, folder }: any) => {
        expect(versionFolder(rewrites, version)).toBe(folder);
    });

    test('should take the folder that most pages agree on when a rewritesHook reshaped one of them', () => {
        expect(versionFolder({ 'src/a.md': 'next/a.md', 'src/b.md': 'next/b.md', 'src/x/c.md': 'next/c.md' }, 'next')).toBe('src');
    });
});

describe('loadSite', () => {
    let root: string;

    beforeEach(() => {
        root = mkdtempSync(join(process.cwd(), '.tmp-site-'));
    });

    afterEach(() => {
        rmSync(root, { recursive: true, force: true });
    });

    test('should read the versions, labels, hidden versions, and folders of the site, and restore the arguments', async () => {
        write(root, {
            'docs/.vitepress/config.ts': [
                'import { defineVersionedConfig } from \'@viteplus/versions\';',
                'export default defineVersionedConfig({ versionsConfig: { current: \'next\', latest: \'v2.x\', versions: {',
                '    \'v2.x\': { label: \'v2.x (LTS)\' }, \'v0.x\': { path: \'legacy/v0\', hidden: true }',
                '} } });'
            ].join('\n'),
            'docs/src/index.md': '# Next',
            'docs/src/guide.md': '# Guide',
            'docs/archive/v2.x/index.md': '# Two',
            'docs/legacy/v0/index.md': '# Zero'
        });
        const argv = [ ...process.argv ];

        const site = await loadSite(relative(process.cwd(), join(root, 'docs')), 'archive');

        expect(site).toEqual({
            root: join(root, 'docs'),
            archive: 'archive',
            current: 'next',
            latest: 'v2.x',
            versions: [ 'next', 'v2.x', 'v0.x' ],
            labels: { next: 'next', 'v2.x': 'v2.x (LTS)', 'v0.x': 'v0.x' },
            hidden: [ 'v0.x' ],
            folders: { next: 'src', 'v2.x': 'archive/v2.x', 'v0.x': 'legacy/v0' }
        });
        expect(process.argv).toEqual(argv);
    }, 30_000);

    test('should reject a site whose config does not call defineVersionedConfig', async () => {
        write(root, { 'docs/.vitepress/config.ts': 'export default { title: \'plain\' };', 'docs/index.md': '# Plain' });

        await expect(loadSite(relative(process.cwd(), join(root, 'docs')), 'archive')).rejects.toThrow('is no @viteplus/versions site');
    }, 30_000);
});
