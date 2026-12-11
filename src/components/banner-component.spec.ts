/**
 * Imports
 */

import { asciiLogo, bannerUi, prefix } from '@components/banner.component';

/**
 * Tests
 */

describe('bannerUi', () => {
    afterEach(() => {
        delete (<any> globalThis).__VERSION;
    });

    test('should show the logo in burnt orange and the version in bright pink, as xBuild does', () => {
        (<any> globalThis).__VERSION = '1.2.3';

        const banner = bannerUi();

        expect(banner).toContain(`\x1b[38;5;208m${ asciiLogo }\x1b[39m`);
        expect(banner).toContain('Version: \x1b[38;5;197m1.2.3\x1b[39m');
    });
});

describe('prefix', () => {
    test('should name the CLI in light coral', () => {
        expect(prefix()).toBe('\x1b[38;5;203m[viteplus-versions]\x1b[39m');
    });
});
