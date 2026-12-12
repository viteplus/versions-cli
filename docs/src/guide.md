# Getting Started

`@viteplus/versions-cli` manages the versions of a site built with
[@viteplus/versions](https://viteplus.github.io/versions/): it freezes a release line, lists every version,
and removes an archived one.

## Installation

::: code-group

```bash [pnpm]
pnpm add -D @viteplus/versions-cli
```

```bash [npm]
npm install -D @viteplus/versions-cli
```

:::

The CLI needs Node.js 20 or later, and a site built with `@viteplus/versions` 3.0 or later.
Run it from the folder that `vitepress build docs` runs from, or pass `--root`.
Every run starts with the banner, and `npx @viteplus/versions-cli` alone, or with `--help`, prints the commands and options.
`npx @viteplus/versions-cli archive --help` shows the options and an example of one command.

## `list`

Lists every version, newest first, with its label, its role, and its folder:

```text
$ npx @viteplus/versions-cli list
v3.2.x              current, latest  src
v3.1.x                               archive/v3.1.x
v1.x    v1.x (LTS)                   archive/v1.x
v0.x                hidden           legacy/v0
```

The label shows only when it differs from the name.

## `archive`

Freezes the sources of the current version as a new archived version:

```text
$ npx @viteplus/versions-cli archive v3.2.x
Archived src as archive/v3.2.x (24 pages)

Next steps:
  - Set versionsConfig.current to the next line, the build fails while two versions are named v3.2.x
  - If nav or sidebar is keyed by version, add a 'v3.2.x' key with the tree of the archived line
  - Run vitepress build to check for dead links, then commit archive/v3.2.x
```

- The sources are copied as git last committed them, so an edit that is not committed stays out of the frozen copy.
  The report says when it left one out. Pass `--working-tree` to copy the files as they are on disk,
  for a site outside git or to keep those edits.
- A relative link that climbs out of the archived copy, such as `../../src/config`, would point at another version,
  so the report lists each one with its file and line.
- The config is never rewritten. The report names the settings left to change instead.

::: tip 🗄️ Release branching
When `current` is a name such as `next`, archive the stable line under its own name,
and the report suggests pointing [`latest`](https://viteplus.github.io/versions/guide/config/configuration#latest) at it.
:::

## `remove`

Deletes the folder of an archived version:

```text
$ npx @viteplus/versions-cli remove v1.0.x
Would remove archive/v1.0.x (3 pages)
Run again with --yes to remove it
```

Only a folder directly inside the archive goes. The current version, the latest one, and a version with its own
[`path`](https://viteplus.github.io/versions/guide/config/configuration#path), such as a worktree, are refused.

## Options

| Option               | Default   | Purpose                                                        |
|----------------------|-----------|----------------------------------------------------------------|
| `--root <folder>`    | `docs`    | The documentation root that holds `.vitepress`                 |
| `--archive <folder>` | `archive` | The `versionsConfig.archive` folder of the site                |
| `--working-tree`     | off       | Archive the files on disk instead of the last committed ones   |
| `-y`, `--yes`        | off       | Let `remove` delete the folder                                 |
| `-v`, `--version`    |           | Print the version of the CLI                                   |
| `-h`, `--help`       |           | Print the help                                                 |

## How it works

The CLI loads the site configuration through VitePress, so it sees the same versions as the build.
The versions, labels, and hidden versions come from the data the plugin publishes,
and the folder of each version comes from the rewrites, which map every source page to its published route.
`--archive` stays an option, since that folder name does not reach the resolved configuration.

## See also

- [@viteplus/versions](https://viteplus.github.io/versions/)
- [Release Notes](/release)
