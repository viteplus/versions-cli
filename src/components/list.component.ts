/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { SiteInterface } from '@components/site.component';

/**
 * Describes every version of a site, one line each, newest first.
 *
 * @param site - The site, see {@link SiteInterface}
 * @returns One line per version with its name, its label, its role, and its folder
 *
 * @remarks
 * The label shows only when it differs from the name.
 * The role names the `current` version, the `latest` one, and the `hidden` ones.
 * The columns are padded to the longest entry, so the list reads as a table.
 *
 * @example
 * ```ts
 * listVersions(site);
 * // [ 'v3.2.x                current, latest  src',
 * //   'v1.x    v1.x (LTS)                     archive/v1.x' ]
 * ```
 *
 * @since 1.0.0
 */

export function listVersions(site: SiteInterface): Array<string> {
    const rows = site.versions.map(version => {
        const label = site.labels[version] && site.labels[version] !== version ? site.labels[version] : '';
        const roles = [
            version === site.current && 'current',
            version === site.latest && 'latest',
            site.hidden.includes(version) && 'hidden'
        ].filter(Boolean).join(', ');

        return [ version, label, roles, site.folders[version] ?? '?' ];
    });

    const widths = [ 0, 1, 2 ].map(column => Math.max(...rows.map(row => row[column].length)));

    return rows.map(row => row.map((cell, column) => cell.padEnd(widths[column] ?? 0)).join('  ').trimEnd());
}
