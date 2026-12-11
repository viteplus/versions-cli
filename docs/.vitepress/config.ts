/**
 * Imports
 */

import { defineVersionedConfig } from '@viteplus/versions';

/**
 * Doc config
 */

export default defineVersionedConfig({
    title: 'versions-cli',
    base: '/versions-cli/',
    description: 'Archive, list, and remove the versions of a @viteplus/versions site',
    head: [[ 'link', { rel: 'icon', type: 'image/png', href: '/versions-cli/logo.png' }]],
    versionsConfig: {
        current: 'v1.0.x',
        versionSwitcher: false
    },
    themeConfig: {
        logo: '/logo.png',
        search: {
            provider: 'local'
        },

        nav: [
            { text: 'Home', link: '/' },
            { text: 'Guide', link: '/guide' }
        ],

        sidebar: [
            { text: 'Getting Started', link: '/guide' },
            { text: 'Release Notes', link: '/release' }
        ],

        socialLinks: [
            { icon: 'github', link: 'https://github.com/viteplus/versions-cli' },
            { icon: 'npm', link: 'https://www.npmjs.com/package/@viteplus/versions-cli' }
        ],

        docFooter: {
            prev: true,
            next: true
        },
        footer: {
            message: 'Released under the Mozilla Public License 2.0',
            copyright: `Copyright © ${ new Date().getFullYear() } @viteplus/versions-cli Contributors`
        }
    }
});
