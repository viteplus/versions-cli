/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { SiteInterface } from '@components/site.component';

/**
 * Imports
 */

import { join, posix } from 'path';
import { readdirSync, rmSync } from 'fs';

/**
 * Deletes the folder of an archived version.
 *
 * @param site - The site, see {@link SiteInterface}
 * @param name - The name of the archived version
 * @param confirmed - Whether to delete the folder, or only report what would go
 * @returns The lines that report the result and the steps left to the user
 *
 * @throws Error - When the name is no version, is the current or the latest one,
 * or lives in a folder outside the archive
 *
 * @remarks
 * Only a folder directly below the archive goes, so a version with its own `path`,
 * such as a worktree of a release branch, is never deleted.
 * Without `confirmed`, nothing changes and the report names the folder that would go,
 * since a removal is only undone through git.
 *
 * @example
 * ```ts
 * removeVersion(site, 'v1.0.x', false); // [ 'Would remove archive/v1.0.x (3 pages)', 'Run again with --yes to remove it' ]
 * removeVersion(site, 'v1.0.x', true);  // [ 'Removed archive/v1.0.x (3 pages)', '', 'Next steps:', ... ]
 * ```
 *
 * @since 1.0.0
 */

export function removeVersion(site: SiteInterface, name: string, confirmed: boolean): Array<string> {
    if (!site.versions.includes(name)) throw new Error(`Version ${ name } does not exist`);
    if (name === site.current) throw new Error(`Version ${ name } is the current version, it lives in the sources`);
    if (name === site.latest) throw new Error(`Version ${ name } is the latest version, set versionsConfig.latest to another one first`);

    const folder = posix.join(site.archive, name);
    if (site.folders[name] !== folder) {
        throw new Error(`Version ${ name } lives in ${ site.folders[name] ?? 'an unknown folder' }, not in ${ folder }, so it is left alone`);
    }

    const target = join(site.root, folder);
    const pages = readdirSync(target, { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.md')).length;
    if (!confirmed) return [ `Would remove ${ folder } (${ pages } pages)`, 'Run again with --yes to remove it' ];

    rmSync(target, { recursive: true, force: true });

    return [
        `Removed ${ folder } (${ pages } pages)`,
        '',
        'Next steps:',
        `  - Remove '${ name }' from versionsConfig.versions and from nav or sidebar, if they name it`,
        `  - Run vitepress build, links that still name /${ name }/ fail as dead links`
    ];
}
