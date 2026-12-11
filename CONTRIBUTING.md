# Contributing to @viteplus/versions-cli

Thanks for your interest in contributing.
Bug reports, fixes, features, and documentation improvements are all welcome.
This guide explains how to set up the project and get a change merged.

## Code of conduct

By participating you agree to follow the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Be respectful and constructive in issues, pull requests, and reviews.

## Ways to contribute

- **Report a bug**: open a [bug report](https://github.com/viteplus/versions-cli/issues/new?template=bug_report.md) with the command you ran and its output.
- **Request a feature**: open a [feature request](https://github.com/viteplus/versions-cli/issues/new?template=feature_request.md) describing the use case.
- **Send a pull request**: fix a bug, add a feature, or improve the docs.

Search [existing issues](https://github.com/viteplus/versions-cli/issues) first to avoid duplicates.
A problem with how a site builds or routes its versions belongs to [@viteplus/versions](https://github.com/viteplus/versions/issues) instead.

## Development setup

@viteplus/versions-cli uses [pnpm](https://pnpm.io) and requires Node.js 20 or later.

```bash
git clone https://github.com/viteplus/versions-cli.git
cd versions-cli
pnpm install
```

### Scripts

| Command             | Description                                              |
|---------------------|----------------------------------------------------------|
| `pnpm build`        | Build the CLI to `dist/`.                                |
| `pnpm dev`          | Build in watch mode.                                     |
| `pnpm build:clean`  | Remove `dist/` and rebuild from scratch.                 |
| `pnpm test`         | Run the test suite (xJet).                               |
| `pnpm lint`         | Run markdownlint, ESLint, and the TypeScript type check. |
| `pnpm docs:dev`     | Serve the VitePress docs locally.                        |
| `pnpm docs:build`   | Build the docs.                                          |
| `pnpm docs:preview` | Preview the built docs locally.                          |

Run `pnpm lint`, `pnpm test`, and `pnpm build` before opening a pull request. CI runs these as separate jobs.

### Running the CLI on a site

After `pnpm build`, run the built CLI against any `@viteplus/versions` site, such as the docs of this repository:

```bash
node dist/index.js list
node dist/index.js list --root ../versions/docs
```

`list` only reads. Try `archive` and `remove` on a throwaway copy of a site, or in a git repository you can reset.

## Workflow

1. Fork the repository and create a branch from `master`.

   ```bash
   git checkout -b feature/short-description
   ```

2. Make your change, with tests and documentation.
3. Verify everything passes:

   ```bash
   pnpm lint
   pnpm test
   pnpm build
   ```

4. Push your branch and open a pull request against `master`. Fill in the pull request template.

Keep pull requests small and focused; they are easier to review and merge.

## Commit messages

Follow the existing history: a lowercase area prefix, a colon, then an imperative summary.

```text
archive.component: Freeze the committed sources as an archived version
cli.component: Run the archive, list, and remove commands through yargs
docs: Add the VitePress site with the guide and release notes
```

- Use the imperative mood ("Add", not "Added" or "Adds").
- Keep the first line at or under 72 characters.
- Reference related issues in the body (for example, `Closes #123`).

## Coding standards

- Write **TypeScript** with explicit types; avoid `any`.
- Document every exported symbol with **TSDoc**, including an `@since` tag. Keep the tag order consistent with the
  rest of the codebase: description, `@param`, `@returns`, `@throws`, `@remarks`, `@example`, `@see`, `@since`.
- Keep functions small, pure, and testable. A command returns the lines it reports, and only `src/index.ts` prints.
- Never rewrite the configuration of a site. Report the settings left to change instead.
- Match the surrounding style; `pnpm lint` enforces formatting, imports, and the type check.

## Tests

Tests use **xJet**. Place a `*.spec.ts` file next to the code it covers, and assert the observable behavior of the unit.

```ts
import { listVersions } from '@components/list.component';

describe('listVersions', () => {
    test('should name both roles of a version that is current and latest', () => {
        const lines = listVersions(<any> { current: 'v2.x', latest: 'v2.x', versions: [ 'v2.x' ], labels: {}, hidden: [], folders: { 'v2.x': 'src' } });

        expect(lines).toEqual([ 'v2.x    current, latest  src' ]);
    });
});
```

A command that touches files runs against a real folder: create one with `mkdtempSync` in `beforeEach`,
and remove it in `afterEach`. A site that VitePress loads lives in a `.tmp-*` folder inside the repository,
so its config resolves `@viteplus/versions` from `node_modules`. Git ignores those folders.

Cover edge cases: a name that is no version, a folder outside the archive, and a site outside git.

## Documentation

- Update the TSDoc for any public API you change.
- Update the VitePress docs under `docs/src/` and the `README.md` when a command or an option changes.
- Run `pnpm lint:md` to keep Markdown clean, and `pnpm docs:build` to check for broken links.

## Versioning

@viteplus/versions-cli follows [Semantic Versioning](https://semver.org/):
MAJOR for incompatible changes to a command or an option, MINOR for backward-compatible features, and PATCH for backward-compatible fixes.

## License

By contributing, you agree that your contributions are licensed under the project's [Mozilla Public License 2.0](LICENSE).
