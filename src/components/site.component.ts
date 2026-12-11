/**
 * Imports
 */

import { relative, resolve } from 'path';
import { resolveConfig } from 'vitepress';

/**
 * The versions of a `@viteplus/versions` site, as the CLI reads them from its configuration.
 *
 * @remarks
 * Every field comes from the configuration that VitePress resolves,
 * so the CLI agrees with the build about which versions exist and where their pages live.
 *
 * @example
 * ```ts
 * const site = await loadSite('docs', 'archive');
 * site.versions; // [ 'v3.2.x', 'v3.1.x' ]
 * site.folders;  // { 'v3.2.x': 'src', 'v3.1.x': 'archive/v3.1.x' }
 * ```
 *
 * @since 1.0.0
 */

export interface SiteInterface {
    /**
     * The absolute path of the documentation root, the folder that holds `.vitepress`.
     *
     * @example
     * ```ts
     * site.root; // '/repo/docs'
     * ```
     *
     * @since 1.0.0
     */

    root: string;

    /**
     * The folder whose subfolders are the archived versions, relative to {@link SiteInterface.root}.
     *
     * @example
     * ```ts
     * site.archive; // 'archive'
     * ```
     *
     * @since 1.0.0
     */

    archive: string;

    /**
     * The name of the version that the sources hold.
     *
     * @remarks
     * The plugin always lists it first, so it is the first of {@link SiteInterface.versions}.
     *
     * @example
     * ```ts
     * site.current; // 'v3.2.x'
     * ```
     *
     * @since 1.0.0
     */

    current: string;

    /**
     * The name of the version that readers open at the root of the site.
     *
     * @example
     * ```ts
     * site.latest; // 'v3.2.x'
     * ```
     *
     * @since 1.0.0
     */

    latest: string;

    /**
     * The names of every published version, newest first.
     *
     * @example
     * ```ts
     * site.versions; // [ 'v3.2.x', 'v3.1.x' ]
     * ```
     *
     * @since 1.0.0
     */

    versions: Array<string>;

    /**
     * The text that the switchers show for each version.
     *
     * @example
     * ```ts
     * site.labels; // { 'v3.2.x': 'v3.2.x', 'v1.x': 'v1.x (LTS)' }
     * ```
     *
     * @since 1.0.0
     */

    labels: Record<string, string>;

    /**
     * The names of the versions that the switchers leave out.
     *
     * @example
     * ```ts
     * site.hidden; // [ 'v0.x' ]
     * ```
     *
     * @since 1.0.0
     */

    hidden: Array<string>;

    /**
     * The folder of each version, relative to {@link SiteInterface.root}.
     *
     * @remarks
     * A version whose folder the rewrites do not reveal, such as one without a single page, has no entry.
     *
     * @example
     * ```ts
     * site.folders; // { 'v3.2.x': 'src', 'v3.1.x': 'archive/v3.1.x', 'v0.x': 'legacy/v0' }
     * ```
     *
     * @see versionFolder
     * @since 1.0.0
     */

    folders: Record<string, string>;
}

/**
 * Reads the folder of a version from the rewrites of the site.
 *
 * @param rewrites - The map of the site from each source file to its published route
 * @param version - The name of the version
 * @returns The folder relative to the documentation root, or `undefined` when no page reveals it
 *
 * @remarks
 * The plugin publishes `<folder>/<page>` of a version at `<version>/<page>`,
 * so the part of the source in front of the page is the folder.
 * Only the pages of the root locale qualify, since a locale prefix sits in front of the version.
 * A `rewritesHook` may reshape some pages, so the folder that most pages agree on wins.
 *
 * @example
 * ```ts
 * versionFolder({ 'src/guide.md': 'v3.2.x/guide.md', 'archive/v3.1.x/index.md': 'v3.1.x/index.md' }, 'v3.1.x');
 * // 'archive/v3.1.x'
 * ```
 *
 * @since 1.0.0
 */

export function versionFolder(rewrites: Record<string, string | undefined>, version: string): string | undefined {
    const counts = new Map<string, number>();

    for (const [ source, route ] of Object.entries(rewrites)) {
        if (!route?.startsWith(`${ version }/`)) continue;

        const page = route.slice(version.length + 1);
        if (!source.endsWith(`/${ page }`)) continue;

        const folder = source.slice(0, -page.length - 1);
        counts.set(folder, (counts.get(folder) ?? 0) + 1);
    }

    return [ ...counts ].sort(([ , a ], [ , b ]) => b - a)[0]?.[0];
}

/**
 * Loads the configuration of a site through VitePress and reads its versions.
 *
 * @param root - The documentation root, the folder that holds `.vitepress`, as `vitepress build` takes it
 * @param archive - The `versionsConfig.archive` folder of the site
 * @returns The versions of the site
 *
 * @throws Error - When the site does not use `@viteplus/versions`
 *
 * @remarks
 * The plugin reads the documentation root from the third command line argument, where `vitepress build docs` puts it,
 * so the arguments read `build <root>` while VitePress loads the configuration and go back afterward.
 * The array changes in place, since some hosts, such as a test runner, do not let `process.argv` be replaced.
 * The archive folder does not reach the resolved configuration, so it comes from the caller.
 *
 * @example
 * ```ts
 * const site = await loadSite('docs', 'archive');
 * site.current; // 'v3.2.x'
 * ```
 *
 * @see versionFolder
 * @since 1.0.0
 */

export async function loadSite(root: string, archive: string): Promise<SiteInterface> {
    const folder = relative(process.cwd(), resolve(root)) || '.';
    const rest = process.argv.splice(2, Infinity, 'build', folder);

    try {
        const config = await resolveConfig(folder, 'build', 'production');
        const versioning = config.site.themeConfig?.versioning;
        if (!versioning?.versions?.length) throw new Error(`${ folder } is no @viteplus/versions site, its config does not call defineVersionedConfig`);

        const versions: Array<string> = versioning.versions;
        const folders: Record<string, string> = {};
        for (const version of versions) {
            const found = versionFolder(config.rewrites.map, version);
            if (found) folders[version] = found;
        }

        return {
            root: config.srcDir,
            archive,
            current: versions[0],
            latest: versioning.latestVersion,
            versions,
            labels: versioning.labels ?? {},
            hidden: versioning.hidden ?? [],
            folders
        };
    } finally {
        process.argv.splice(2, Infinity, ...rest);
    }
}
