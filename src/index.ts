/**
 * Imports
 */

import { hideBin } from 'yargs/helpers';
import { xterm } from '@remotex-labs/xansi';
import { runCli } from '@components/cli.component';
import { bannerUi, prefix } from '@components/banner.component';

/**
 * Prints the banner, runs the command line, and reports a failure in red with exit code 1.
 */

console.log(bannerUi());
runCli(hideBin(process.argv)).then(
    lines => lines.length && console.log(lines.join('\n')),
    (error: Error) => {
        console.error(prefix(), xterm.hex('#ed8796')(error.message));
        process.exitCode = 1;
    }
);
