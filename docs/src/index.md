---
layout: home
title: 'versions-cli'
titleTemplate: 'Archive, list, and remove documentation versions'
hero:
    name: 'versions-cli'
    text: 'Release a docs line in one command'
    tagline: Freeze, list, and clean up the versions of a @viteplus/versions site.
    actions:
        - theme: brand
          text: Get Started
          link: /guide
        - theme: alt
          text: View on GitHub
          link: https://github.com/viteplus/versions-cli
    image:
        src: /logo.png
        alt: 'versions-cli logo'
features:
    - icon: 🧊
      title: Archive from the last commit
      details: Uncommitted edits stay out of the frozen copy, and links that would leave it are reported.
    - icon: 📋
      title: Reads your real config
      details: The versions, labels, and folders come from VitePress, so the CLI agrees with your build.
    - icon: 🛡️
      title: Safe removal
      details: Only archive folders go, never the current or latest version, and only with --yes.
---
