/**
 * Imports
 */

import { runCli } from '@components/cli.component';
import { loadSite } from '@components/site.component';
import { listVersions } from '@components/list.component';
import { removeVersion } from '@components/remove.component';
import { archiveVersion } from '@components/archive.component';

/**
 * Tests
 */

describe('runCli', () => {
    let log: any;
    const site = { current: 'v2.x' };
    const printed = (): string => log.mock.calls.map((call: Array<unknown>) => call.join(' ')).join('\n');

    beforeEach(() => {
        xJet.restoreAllMocks();

        // the build writes __VERSION in, so the test supplies it the way the bundle would
        (<any> globalThis).__VERSION = '0.0.0-test';
        log = xJet.spyOn(console, 'log').mockImplementation(() => undefined);
        xJet.mock(loadSite).mockResolvedValue(<any> site);
        xJet.mock(listVersions).mockReturnValue([ 'listed' ]);
        xJet.mock(archiveVersion).mockReturnValue([ 'archived' ]);
        xJet.mock(removeVersion).mockReturnValue([ 'removed' ]);
    });

    afterEach(() => {
        delete (<any> globalThis).__VERSION;
    });

    test.each(
        { case: 'no arguments', args: [] },
        { case: '--help', args: [ '--help' ] },
        { case: '-h', args: [ '-h' ] }
    )('should print the help for $case without loading the site', async ({ args }: any) => {
        await expect(runCli(args)).resolves.toEqual([]);

        expect(printed()).toContain('Usage: viteplus-versions <command> [options]');
        expect(printed()).toContain('https://viteplus.github.io/versions-cli/');
        expect(loadSite).not.toHaveBeenCalled();
    });

    test('should print the version of the package', async () => {
        await runCli([ '-v' ]);

        expect(printed()).toBe('0.0.0-test');
    });

    test('should load the site from --root and --archive, then list its versions', async () => {
        await expect(runCli([ 'list', '--root', 'site', '--archive', 'old' ])).resolves.toEqual([ 'listed' ]);

        expect(loadSite).toHaveBeenCalledWith('site', 'old');
        expect(listVersions).toHaveBeenCalledWith(site);
    });

    test('should archive from the committed sources unless --working-tree is set', async () => {
        await expect(runCli([ 'archive', 'v2.x' ])).resolves.toEqual([ 'archived' ]);
        await runCli([ 'archive', 'v2.x', '--working-tree' ]);

        expect(loadSite).toHaveBeenCalledWith('docs', 'archive');
        expect(archiveVersion).toHaveBeenNthCalledWith(1, site, 'v2.x', { workingTree: false });
        expect(archiveVersion).toHaveBeenNthCalledWith(2, site, 'v2.x', { workingTree: true });
    });

    test('should remove only with --yes', async () => {
        await expect(runCli([ 'remove', 'v1.x' ])).resolves.toEqual([ 'removed' ]);
        await runCli([ 'remove', 'v1.x', '-y' ]);

        expect(removeVersion).toHaveBeenNthCalledWith(1, site, 'v1.x', false);
        expect(removeVersion).toHaveBeenNthCalledWith(2, site, 'v1.x', true);
    });

    test.each(
        { case: 'an unknown command', args: [ 'publish' ], error: 'Unknown argument: publish' },
        { case: 'an unknown option', args: [ 'list', '--force' ], error: 'Unknown argument: force' },
        { case: 'archive without a name', args: [ 'archive' ], error: 'Not enough non-option arguments' }
    )('should reject $case and point at the help', async ({ args, error }: any) => {
        await expect(runCli(args)).rejects.toThrow(error);
        await expect(runCli(args)).rejects.toThrow('Run viteplus-versions --help');
        expect(loadSite).not.toHaveBeenCalled();
    });

    test('should pass on the error of a failing command as it is', async () => {
        xJet.mock(loadSite).mockRejectedValue(new Error('docs is no @viteplus/versions site'));

        await expect(runCli([ 'list' ])).rejects.toThrow('docs is no @viteplus/versions site');
    });
});
