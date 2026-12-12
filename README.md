# @viteplus/versions-cli

[![Documentation](https://img.shields.io/badge/Documentation-orange?logo=typescript&logoColor=f5f5f5)](https://viteplus.github.io/versions-cli/)
[![npm version](https://img.shields.io/npm/v/@viteplus/versions-cli.svg)](https://www.npmjs.com/package/@viteplus/versions-cli)
[![downloads](https://img.shields.io/npm/dm/@viteplus/versions-cli?label=npm%20downloads)](https://www.npmjs.com/package/@viteplus/versions-cli)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![CI](https://github.com/viteplus/versions-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/viteplus/versions-cli/actions/workflows/ci.yml)
[![Discord](https://img.shields.io/discord/1422908712116420659?logo=Discord&label=Discord)](https://discord.gg/6vgFhJTEGn)
[![Ask DeepWiki](https://img.shields.io/badge/Ask-DeepWiki-blue)](https://deepwiki.com/viteplus/versions-cli)

> [!NOTE]
> This is a community project and is not affiliated with or endorsed by `VoidZero`, `Vite`, `VitePress`, or `Vite+`.
> The `viteplus` GitHub organization and the `@viteplus` npm scope are independent and predate any knowledge of
> `Vite+`. the name only means "plugins for Vite and VitePress". See
> [#59](https://github.com/viteplus/versions/issues/59#issuecomment-6780832222).

A command line for sites built with [@viteplus/versions](https://viteplus.github.io/versions/).
It archives, lists, and removes the versions of a site, so freezing a release line becomes one command
instead of copying folders by hand.

It reads your `defineVersionedConfig` through VitePress, so it always agrees with your build about which versions
exist and where their pages live. It never rewrites your config: it does the file work and tells you which settings
are left to change.

## Key Features

- **One-command archiving**: `archive v3.2.x` freezes `docs/src` as `docs/archive/v3.2.x`.
- **Committed sources only**: the archive comes from the last git commit, so work in progress stays out of it.
- **Link check**: relative links that would leave the frozen copy and point at another version are reported.
- **Reads your real config**: versions, labels, hidden versions, and folders come from VitePress, never from guesses.
- **Safe removal**: only archive folders go, never the current or latest version, and only with `--yes`.
- **xBuild-style CLI**: a colored banner, `--help` on every command, and strict argument checking.

## Installation

```bash
npm install -D @viteplus/versions-cli
# or
pnpm add -D @viteplus/versions-cli
# or
yarn add -D @viteplus/versions-cli
```

@viteplus/versions-cli requires Node.js 20 or later and a site built with `@viteplus/versions` 3.0 or later.

## Quick start

Run it from the folder that `vitepress build docs` runs from:

```bash
npx @viteplus/versions-cli                 # the banner and the help
npx @viteplus/versions-cli list            # every version with its label, role, and folder
npx @viteplus/versions-cli archive v3.2.x  # freeze the sources as archive/v3.2.x
npx @viteplus/versions-cli remove v1.0.x   # show what would go, add --yes to delete it
```

```text
$ npx @viteplus/versions-cli list
v3.2.x              current, latest  src
v3.1.x                               archive/v3.1.x
v1.x    v1.x (LTS)                   archive/v1.x
v0.x                hidden           legacy/v0
```

## Options

| Option               | Default   | Purpose                                                        |
|----------------------|-----------|----------------------------------------------------------------|
| `--root <folder>`    | `docs`    | The documentation root that holds `.vitepress`                 |
| `--archive <folder>` | `archive` | The `versionsConfig.archive` folder of the site                |
| `--working-tree`     | off       | Archive the files on disk instead of the last committed ones   |
| `-y`, `--yes`        | off       | Let `remove` delete the folder                                 |
| `-v`, `--version`    |           | Print the version of the CLI                                   |
| `-h`, `--help`       |           | Print the help, or the help of one command                     |

## How it works

The CLI loads the site configuration through VitePress, so it sees the same versions as the build:
the versions, labels, and hidden versions come from the plugin, and the folder of each version comes from the rewrites.

- `archive` copies the sources as git last committed them, so edits that are not committed stay out of the frozen copy.
  It warns about relative links that leave the archived copy, and prints the settings left to change,
  such as `versionsConfig.current`. It never rewrites your config.
- `remove` only deletes a folder directly inside the archive, never the current or the latest version,
  and never a version with its own `path`. Without `--yes` it only reports what would go.

## Documentation

Full guides for every command live at
**[viteplus.github.io/versions-cli](https://viteplus.github.io/versions-cli/)**.

## Contributing

Contributions are welcome! Open an [issue](https://github.com/viteplus/versions-cli/issues) or a pull request on
GitHub. See the [contributing guidelines](CONTRIBUTING.md) for setup and conventions.

## Links

[Documentation](https://viteplus.github.io/versions-cli/),
[GitHub Repository](https://github.com/viteplus/versions-cli),
[Issue Tracker](https://github.com/viteplus/versions-cli/issues),
[npm Package](https://www.npmjs.com/package/@viteplus/versions-cli),
[@viteplus/versions](https://github.com/viteplus/versions)

## License

This project is licensed under the Mozilla Public License 2.0 - see the [LICENSE](LICENSE) file for details.
