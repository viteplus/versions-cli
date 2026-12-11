/**
 * Imports
 */

import { listVersions } from '@components/list.component';

/**
 * Tests
 */

describe('listVersions', () => {
    test('should show the label, the role, and the folder of every version in aligned columns', () => {
        const lines = listVersions(<any> {
            current: 'next',
            latest: 'v2.x',
            versions: [ 'next', 'v2.x', 'v1.x', 'v0.x' ],
            labels: { next: 'next', 'v2.x': 'v2.x', 'v1.x': 'v1.x (LTS)', 'v0.x': 'v0.x' },
            hidden: [ 'v0.x' ],
            folders: { next: 'src', 'v2.x': 'archive/v2.x', 'v1.x': 'archive/v1.x' }
        });

        expect(lines).toEqual([
            'next              current  src',
            'v2.x              latest   archive/v2.x',
            'v1.x  v1.x (LTS)           archive/v1.x',
            'v0.x              hidden   ?'
        ]);
    });

    test('should name both roles of a version that is current and latest', () => {
        const lines = listVersions(<any> { current: 'v2.x', latest: 'v2.x', versions: [ 'v2.x' ], labels: {}, hidden: [], folders: { 'v2.x': 'src' } });

        expect(lines).toEqual([ 'v2.x    current, latest  src' ]);
    });
});
