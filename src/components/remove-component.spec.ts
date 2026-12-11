/**
 * Imports
 */

import { tmpdir } from 'os';
import { join } from 'path';
import { removeVersion } from '@components/remove.component';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';

/**
 * Tests
 */

describe('removeVersion', () => {
    let root: string;
    const site = (): any => ({
        root,
        archive: 'archive',
        current: 'next',
        latest: 'v2.x',
        versions: [ 'next', 'v2.x', 'v1.x', 'v0.x' ],
        labels: {},
        hidden: [],
        folders: { next: 'src', 'v2.x': 'archive/v2.x', 'v1.x': 'archive/v1.x', 'v0.x': 'legacy/v0' }
    });

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'vpv-remove-'));
        mkdirSync(join(root, 'archive/v1.x/guide'), { recursive: true });
        writeFileSync(join(root, 'archive/v1.x/index.md'), '# One');
        writeFileSync(join(root, 'archive/v1.x/guide/setup.md'), '# Setup');
    });

    afterEach(() => {
        rmSync(root, { recursive: true, force: true });
    });

    test('should only report what would go without confirmation', () => {
        expect(removeVersion(site(), 'v1.x', false)).toEqual([ 'Would remove archive/v1.x (2 pages)', 'Run again with --yes to remove it' ]);
        expect(existsSync(join(root, 'archive/v1.x'))).toBe(true);
    });

    test('should delete the folder with confirmation and name the settings left to clean', () => {
        const lines = removeVersion(site(), 'v1.x', true);

        expect(existsSync(join(root, 'archive/v1.x'))).toBe(false);
        expect(lines[0]).toBe('Removed archive/v1.x (2 pages)');
        expect(lines).toContain('  - Run vitepress build, links that still name /v1.x/ fail as dead links');
    });

    test.each(
        { case: 'an unknown version', name: 'v9.x', error: 'Version v9.x does not exist' },
        { case: 'the current version', name: 'next', error: 'is the current version' },
        { case: 'the latest version', name: 'v2.x', error: 'is the latest version' },
        { case: 'a version with its own path', name: 'v0.x', error: 'lives in legacy/v0, not in archive/v0.x' }
    )('should refuse $case', ({ name, error }: any) => {
        expect(() => removeVersion(site(), name, true)).toThrow(error);
    });
});
