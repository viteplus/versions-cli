/**
 * Imports
 */

import { xterm } from '@remotex-labs/xansi';

/**
 * The version of the package, which the build writes in from `package.json`.
 *
 * @since 1.0.0
 */

declare const __VERSION: string;

/**
 * The name of the CLI drawn in the Doom figlet font, the font of the xBuild banner.
 *
 * @since 1.0.0
 */

export const asciiLogo = `
                         _
                        (_)
__   __  ___  _ __  ___  _   ___   _ __   ___
\\ \\ / / / _ \\| '__|/ __|| | / _ \\ | '_ \\ / __|
 \\ V / |  __/| |   \\__ \\| || (_) || | | |\\__ \\
  \\_/   \\___||_|   |___/|_| \\___/ |_| |_||___/
`;

/**
 * Builds the banner that the CLI prints before every command.
 *
 * @returns The logo in burnt orange and the version of the package in bright pink
 *
 * @remarks
 * The layout and the colors follow the banner of xBuild,
 * so the tools of the organization greet a terminal the same way.
 *
 * @example
 * ```ts
 * console.log(bannerUi());
 * // the logo, then 'Version: 1.0.0'
 * ```
 *
 * @since 1.0.0
 */

export function bannerUi(): string {
    return `${ xterm.burntOrange(asciiLogo) }\nVersion: ${ xterm.brightPink(__VERSION) }\n`;
}

/**
 * Builds the prefix of an error line.
 *
 * @returns `[viteplus-versions]` in light coral, the color of the xBuild prefix
 *
 * @example
 * ```ts
 * console.error(prefix(), 'Version v9.x does not exist');
 * ```
 *
 * @since 1.0.0
 */

export function prefix(): string {
    return xterm.lightCoral('[viteplus-versions]');
}
