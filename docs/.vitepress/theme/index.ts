/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { VNode } from 'vue';
import type { Theme } from 'vitepress';

/**
 * Imports
 */

import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import VersionBanner from '@viteplus/versions/components/version-banner.component.vue';
import VersionSwitcher from '@viteplus/versions/components/version-switcher.component.vue';

export default {
    extends: DefaultTheme,
    Layout: (): VNode => h(DefaultTheme.Layout, null, {
        'layout-top': () => h(VersionBanner)
    }),
    enhanceApp({ app }): void {
        app.component('VersionSwitcher', VersionSwitcher);
    }
} satisfies Theme;
