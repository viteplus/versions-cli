/**
 * Imports
 */

import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { spawnSync } from 'child_process';
import { archiveVersion, leavingLinks } from '@components/archive.component';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';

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

/**
 * Runs git in a folder with a fixed identity, so a commit works on any machine.
 *
 * @param cwd - The folder to run git in
 * @param args - The arguments of git
 *
 * @since 1.0.0
 */

function git(cwd: string, ...args: Array<string>): void {
    spawnSync('git', [ '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args ], { cwd });
}

describe('leavingLinks', () => {
    let root: string;

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'vpv-links-'));
    });

    afterEach(() => {
        rmSync(root, { recursive: true, force: true });
    });

    test('should report only the relative links that climb out of the folder', () => {
        write(root, {
            'guide/index.md': [
                'See [setup](../../src/setup.md) and [here](./other.md).',
                '[abs](/guide) [web](https://a.com) [mail](mailto:a@b.c) [top](#top) [home](../index.md)'
            ].join('\n'),
            'index.md': 'Back to [the sources](../src/index.md#intro)',
            '.vitepress/notes.md': '[skipped](../../outside.md)'
        });

        expect(leavingLinks(root)).toEqual([
            { file: 'guide/index.md', line: 1, link: '../../src/setup.md' },
            { file: 'index.md', line: 1, link: '../src/index.md' }
        ]);
    });
});

describe('archiveVersion', () => {
    let root: string;
    const site = (overrides: object = {}): any => ({
        root,
        archive: 'archive',
        current: 'v2.x',
        latest: 'v2.x',
        versions: [ 'v2.x', 'v1.x' ],
        labels: {},
        hidden: [],
        folders: { 'v2.x': 'src', 'v1.x': 'archive/v1.x' },
        ...overrides
    });

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'vpv-archive-'));
        write(root, { 'src/index.md': '# Two', 'src/guide/setup.md': '# Setup', 'archive/v1.x/index.md': '# One' });
    });

    afterEach(() => {
        rmSync(root, { recursive: true, force: true });
    });

    test('should copy the sources from disk with --working-tree and ask for a new current version', () => {
        const lines = archiveVersion(site(), 'v2.x', { workingTree: true });

        expect(readFileSync(join(root, 'archive/v2.x/guide/setup.md'), 'utf8')).toBe('# Setup');
        expect(lines[0]).toBe('Archived src as archive/v2.x (2 pages)');
        expect(lines).toContain('  - Set versionsConfig.current to the next line, the build fails while two versions are named v2.x');
    });

    test('should suggest latest instead of current for a name that differs from the current version', () => {
        const lines = archiveVersion(site({ current: 'next', folders: { next: 'src' }, versions: [ 'next', 'v1.x' ] }), 'v2.x', { workingTree: true });

        expect(lines).toContain('  - Set versionsConfig.latest to \'v2.x\' if readers should land on it');
    });

    test('should list the relative links that leave the archived copy', () => {
        write(root, { 'src/guide/setup.md': 'See [config](../../config/index.md)' });

        const lines = archiveVersion(site(), 'v2.x', { workingTree: true });

        expect(lines).toContain('1 relative links leave archive/v2.x and will point at another version:');
        expect(lines).toContain('  archive/v2.x/guide/setup.md:1  ../../config/index.md');
    });

    test('should copy the committed sources and leave out an edit that is not committed', () => {
        git(root, 'init', '-q');
        git(root, 'add', '.');
        git(root, 'commit', '-q', '-m', 'docs');
        write(root, { 'src/index.md': '# Edited' });

        const lines = archiveVersion(site(), 'v2.x');

        expect(readFileSync(join(root, 'archive/v2.x/index.md'), 'utf8')).toBe('# Two');
        expect(lines[1]).toBe('Uncommitted changes in src were left out, use --working-tree to keep them');
    });

    test('should ask for --working-tree outside a git repository', () => {
        expect(() => archiveVersion(site(), 'v2.x')).toThrow('is not inside a git repository');
        expect(existsSync(join(root, 'archive/v2.x'))).toBe(false);
    });

    test.each(
        { case: 'a name with a slash', name: 'a/b', error: 'is no folder name' },
        { case: 'the name of another version', name: 'v1.x', error: 'Version v1.x already exists' }
    )('should reject $case', ({ name, error }: any) => {
        expect(() => archiveVersion(site(), name, { workingTree: true })).toThrow(error);
    });

    test('should reject a folder that already exists', () => {
        write(root, { 'archive/v3.x/index.md': '# Three' });

        expect(() => archiveVersion(site(), 'v3.x', { workingTree: true })).toThrow('archive/v3.x already exists');
    });
});
