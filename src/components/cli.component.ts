/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Argv } from 'yargs';

/**
 * Imports
 */

import yargs from 'yargs';
import { loadSite } from '@components/site.component';
import { listVersions } from '@components/list.component';
import { removeVersion } from '@components/remove.component';
import { archiveVersion } from '@components/archive.component';

/**
 * The version of the package, which the build writes in from `package.json`.
 *
 * @since 1.0.0
 */

declare const __VERSION: string;

/**
 * The options that every command reads, see {@link runCli}.
 *
 * @since 1.0.0
 */

export interface SiteOptionsInterface {
    /**
     * The documentation root that holds `.vitepress`.
     *
     * @since 1.0.0
     */

    root: string;

    /**
     * The `versionsConfig.archive` folder of the site.
     *
     * @since 1.0.0
     */

    archive: string;
}

/**
 * Builds the yargs parser of the CLI.
 *
 * @param args - The command line arguments after the executable
 * @param output - Receives the lines that a command reports
 * @returns The parser, ready for `parseAsync`
 *
 * @remarks
 * The parser follows the one of xBuild: a usage line, one entry per command, the shared options,
 * an epilogue with the documentation link, `--help` with `-h`, and `--version` with `-v`.
 * It never exits the process, and a failure becomes an `Error` instead of a printed message,
 * so {@link runCli} decides how to report it.
 *
 * @since 1.0.0
 */

export function createParser(args: Array<string>, output: (lines: Array<string>) => void): Argv<SiteOptionsInterface> {
    return yargs(args)
        .scriptName('viteplus-versions')
        .locale('en')
        .usage('Usage: viteplus-versions <command> [options]')
        .options({
            root: { describe: 'The documentation root that holds .vitepress', type: 'string', default: 'docs' },
            archive: { describe: 'The versionsConfig.archive folder of the site', type: 'string', default: 'archive' }
        })
        .command('archive <name>', 'Freeze the sources of the current version as archive/<name>', command => command
            .positional('name', { describe: 'The name of the archived version, such as v3.2.x', type: 'string', demandOption: true })
            .option('working-tree', { describe: 'Archive the files on disk instead of the last committed ones', type: 'boolean', default: false })
            .example('$0 archive v3.2.x', 'Freeze docs/src as docs/archive/v3.2.x'),
        async ({ root, archive, name, workingTree }) => output(archiveVersion(await loadSite(root, archive), name, { workingTree }))
        )
        .command('list', 'List every version with its label, role, and folder', command => command
            .example('$0 list --root site', 'List the versions of the site in site/'),
        async ({ root, archive }) => output(listVersions(await loadSite(root, archive)))
        )
        .command('remove <name>', 'Delete the folder of an archived version', command => command
            .positional('name', { describe: 'The name of the archived version', type: 'string', demandOption: true })
            .option('yes', { alias: 'y', describe: 'Delete the folder instead of only reporting it', type: 'boolean', default: false })
            .example('$0 remove v1.0.x --yes', 'Delete docs/archive/v1.0.x'),
        async ({ root, archive, name, yes }) => output(removeVersion(await loadSite(root, archive), name, yes))
        )
        .demandCommand(1, 'Name a command, such as list')
        .epilogue('For more information, check the documentation https://viteplus.github.io/versions-cli/')
        .help()
        .alias('help', 'h')
        .version(__VERSION)
        .alias('version', 'v')
        .strict()
        .exitProcess(false)
        .fail((message, error) => {
            throw error ?? new Error(`${ message }\n\nRun viteplus-versions --help for the commands and options`);
        });
}

/**
 * Runs one command of the CLI.
 *
 * @param args - The command line arguments after the executable, such as `[ 'archive', 'v3.2.x' ]`
 * @returns The lines that the command reports, empty after `--help` and `--version`, which yargs prints itself
 *
 * @throws Error - When the arguments name no command, miss the version name, or the command fails
 *
 * @remarks
 * `list`, `archive`, and `remove` load the site first, see {@link loadSite},
 * so every command agrees with the build about the versions of the site.
 * A call without arguments prints the help, so the bare command shows what it can do.
 *
 * @example
 * ```ts
 * await runCli([ 'list', '--root', 'docs' ]);
 * // [ 'v3.2.x  current, latest  src', 'v3.1.x                   archive/v3.1.x' ]
 * ```
 *
 * @see createParser
 * @since 1.0.0
 */

export async function runCli(args: Array<string>): Promise<Array<string>> {
    let lines: Array<string> = [];
    await createParser(args.length ? args : [ '--help' ], result => (lines = result)).parseAsync();

    return lines;
}
