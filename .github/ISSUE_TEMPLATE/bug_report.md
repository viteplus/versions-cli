---
name: 🐞 Bug Report
title: 🐞 Bug Report
about: Something is broken
labels: [ "bug", "needs triage" ]
---

**Describe the bug**

A clear and concise description of what is wrong.

**Reproduction**

The command you ran, and the versions config of the site it ran on.

```bash
npx viteplus-versions archive v2.0.x --root docs
```

```ts
// .vitepress/config.ts
import { defineVersionedConfig } from '@viteplus/versions';

export default defineVersionedConfig({
    versionsConfig: {
        current: 'v2.0.x'
        /* ... */
    }
});
```

**Expected behavior**

What you expected to happen.

**Actual behavior**

What actually happened. Include the full output of the command.

```text
[viteplus-versions] ...
```

**Environment**

|                                  | |
|----------------------------------|-|
| `@viteplus/versions-cli` version | |
| `@viteplus/versions` version     | |
| VitePress version                | |
| Node.js version                  | |
| git version                      | |
| OS                               | |

**Checklist**

- [ ] I have searched for existing issues, and this is not a duplicate.
- [ ] I am using the latest published version.
- [ ] I have included the command and the config above.
