/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { SiteInterface } from '@components/site.component';

/**
 * Imports
 */

import { join, posix, sep } from 'path';
import { spawnSync } from 'child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'fs';

/**
 * A relative link in a markdown file that points outside the version that holds it.
 *
 * @since 1.0.0
 */

export interface LeavingLinkInterface {
    /**
     * The file that holds the link, relative to the version folder.
     *
     * @since 1.0.0
     */

    file: string;

    /**
     * The line of the link, counted from 1.
     *
     * @since 1.0.0
     */

    line: number;

    /**
     * The target of the link as the markdown writes it.
     *
     * @since 1.0.0
     */

    link: string;
}

/**
 * The options of {@link archiveVersion}.
 *
 * @since 1.0.0
 */

export interface ArchiveOptionsInterface {
    /**
     * Whether to copy the files as they are on disk instead of as git last committed them.
     *
     * @remarks
     * Use it for a site outside git, or to archive edits that are not committed yet.
     *
     * @since 1.0.0
     */

    workingTree?: boolean;
}

/**
 * Lists every markdown file below a folder, relative to it and in POSIX form.
 *
 * @param folder - The folder to walk
 * @returns The relative paths of the markdown files
 *
 * @remarks
 * Folders that start with a dot, such as `.vitepress`, are skipped.
 * The paths come sorted, so a report lists the files in the same order on every file system.
 *
 * @since 1.0.0
 */

function markdownFiles(folder: string): Array<string> {
    return readdirSync(folder, { recursive: true, encoding: 'utf8' })
        .map(file => file.split(sep).join('/'))
        .filter(file => file.endsWith('.md') && !file.split('/').some(part => part.startsWith('.')))
        .sort();
}

/**
 * Finds the relative links that leave a version folder.
 *
 * @param folder - The version folder to check
 * @returns Every markdown link whose relative target resolves outside the folder
 *
 * @remarks
 * A page links inside its version through an absolute link, which the plugin keeps in the version,
 * or through a relative one that stays below the version folder.
 * A relative link that climbs out of the folder, such as `../../src/guide`, points at another version after archiving,
 * so the archived copy would quietly lead readers out of it.
 * Absolute links, links with a protocol, and anchors are left alone.
 *
 * @example
 * ```ts
 * leavingLinks('docs/archive/v3.2.x');
 * // [ { file: 'guide/index.md', line: 12, link: '../../src/config.md' } ]
 * ```
 *
 * @since 1.0.0
 */

export function leavingLinks(folder: string): Array<LeavingLinkInterface> {
    const found: Array<LeavingLinkInterface> = [];

    for (const file of markdownFiles(folder)) {
        readFileSync(join(folder, file), 'utf8').split('\n').forEach((text, index) => {
            for (const [ , link ] of text.matchAll(/\]\(([^)\s#?]+)/g)) {
                if (link.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(link)) continue;
                if (posix.join(posix.dirname(file), link).startsWith('..')) found.push({ file, line: index + 1, link });
            }
        });
    }

    return found;
}

/**
 * Copies a folder as git last committed it.
 *
 * @param source - The absolute path of the folder to copy
 * @param target - The absolute path of the new folder
 *
 * @throws Error - When the folder is not inside a git repository or git has no commit of it
 *
 * @remarks
 * `git archive` writes the tree of the folder at `HEAD`, and `tar` unpacks it into the target,
 * so an edit that is not committed yet never reaches the archived copy.
 * Git itself reports the path of the folder in the repository and the way up to its root,
 * so a folder reached through a symlink, such as `/var` for `/private/var` on macOS, still names the right tree.
 * The archive runs from the repository root, since `git archive` limits itself to the folder that it runs in.
 *
 * @since 1.0.0
 */

function copyCommitted(source: string, target: string): void {
    const parsed = spawnSync('git', [ 'rev-parse', '--show-cdup', '--show-prefix' ], { cwd: source, encoding: 'utf8' });
    if (parsed.status !== 0) throw new Error(`${ source } is not inside a git repository, use --working-tree to copy it as it is`);

    const [ cdup, prefix ] = parsed.stdout.split('\n');
    const path = prefix.replace(/\/$/, '');
    const tree = path ? `HEAD:${ path }` : 'HEAD^{tree}';
    const tar = spawnSync('git', [ 'archive', '--format=tar', tree ], { cwd: join(source, cdup), maxBuffer: 1024 ** 3 });
    if (tar.status !== 0) throw new Error(`git has no commit of ${ path || 'the repository root' }, commit it or use --working-tree\n${ tar.stderr }`);

    mkdirSync(target, { recursive: true });
    const unpack = spawnSync('tar', [ '-x', '-C', target ], { input: tar.stdout });
    if (unpack.status !== 0) {
        rmSync(target, { recursive: true, force: true });
        throw new Error(`tar could not unpack ${ path }\n${ unpack.stderr }`);
    }
}

/**
 * Tells whether a folder holds changes that git has not committed.
 *
 * @param folder - The absolute path of the folder
 * @returns `true` when git reports a changed or new file below the folder
 *
 * @since 1.0.0
 */

function hasUncommitted(folder: string): boolean {
    const status = spawnSync('git', [ 'status', '--porcelain', '--', '.' ], { cwd: folder, encoding: 'utf8' });

    return status.status === 0 && status.stdout.trim() !== '';
}

/**
 * Freezes the sources of the current version as an archived version.
 *
 * @param site - The site, see {@link SiteInterface}
 * @param name - The name of the archived version, which becomes its folder and its URL segment
 * @param options - See {@link ArchiveOptionsInterface}
 * @returns The lines that report the result and the steps left to the user
 *
 * @throws Error - When the name is no single folder name, already names a version, or its folder exists
 *
 * @remarks
 * The sources are copied from the last commit, so edits that are not committed yet stay out of the frozen copy,
 * unless `workingTree` is set.
 * The archived copy is then checked for relative links that leave it, see {@link leavingLinks}.
 *
 * The configuration of the site is not rewritten.
 * When the name equals `current`, the build fails until `current` names the next line,
 * since two versions would share one name, so the report says which setting to change.
 *
 * @example
 * ```ts
 * archiveVersion(site, 'v3.2.x');
 * // [ 'Archived src as archive/v3.2.x (12 pages)', '', 'Next steps:', ... ]
 * ```
 *
 * @since 1.0.0
 */

export function archiveVersion(site: SiteInterface, name: string, options: ArchiveOptionsInterface = {}): Array<string> {
    if (!/^[\w.-]+$/.test(name) || name === '.' || name === '..') throw new Error(`${ name } is no folder name, use letters, digits, dots, dashes, or underscores`);

    const sources = site.folders[site.current];
    if (!sources) throw new Error(`The folder of the current version ${ site.current } could not be read from the site`);
    if (name !== site.current && site.versions.includes(name)) throw new Error(`Version ${ name } already exists`);

    const folder = posix.join(site.archive, name);
    const target = join(site.root, folder);
    if (existsSync(target)) throw new Error(`${ folder } already exists`);

    const source = join(site.root, sources);
    if (options.workingTree) cpSync(source, target, { recursive: true });
    else copyCommitted(source, target);

    const pages = markdownFiles(target).length;
    const lines = [ `Archived ${ sources } as ${ folder } (${ pages } pages)` ];
    if (!options.workingTree && hasUncommitted(source)) lines.push(`Uncommitted changes in ${ sources } were left out, use --working-tree to keep them`);

    const links = leavingLinks(target);
    if (links.length) {
        lines.push('', `${ links.length } relative links leave ${ folder } and will point at another version:`);
        for (const { file, line, link } of links) lines.push(`  ${ folder }/${ file }:${ line }  ${ link }`);
    }

    lines.push('', 'Next steps:');
    if (name === site.current) lines.push(`  - Set versionsConfig.current to the next line, the build fails while two versions are named ${ name }`);
    else lines.push(`  - Set versionsConfig.latest to '${ name }' if readers should land on it`);
    lines.push(
        `  - If nav or sidebar is keyed by version, add a '${ name }' key with the tree of the archived line`,
        `  - Run vitepress build to check for dead links, then commit ${ folder }`
    );

    return lines;
}
