import { intro, showSuccess, showWarning, spinner, colors } from '../ui';
import { getConfig } from '../config';
import { getSubscription } from '../auth';
import os from 'os';

export async function handleDoctor() {
    intro('Checking your setup');

    const s = spinner();
    let issues = 0;

    // 1. Check Node Environment
    s.start('Checking Node.js environment...');
    const nodeVersion = process.version;
    const platform = os.platform();
    const arch = os.arch();

    if (parseInt(nodeVersion.replace('v', '').split('.')[0]) < 20) {
        s.stop(colors.red(`Node.js version ${nodeVersion} is too old. Langtrain needs 20.19 or newer.`));
        issues++;
    } else {
        s.stop(`Node.js ${nodeVersion} (${platform} ${arch})`);
    }

    // 2. Check Configuration
    s.start('Checking configuration...');
    const config = getConfig();
    if (!config.apiKey) {
        s.stop(colors.yellow('Not signed in. Run lt login.'));
        issues++;
    } else {
        s.stop('Signed in');

        // 3. Check API Connectivity
        s.start('Checking API connectivity...');
        try {
            const plan = await getSubscription(config.apiKey);
            // getSubscription answers null when it can't reach the server.
            if (!plan) throw new Error('no answer');
            s.stop(`Langtrain answers (${plan.plan} plan)`);
        } catch (e: any) {
            s.stop(colors.red(`Can't reach Langtrain: ${e.message}`));
            issues++;
        }
    }

    console.log(''); // Spacer

    if (issues === 0) {
        showSuccess('All good.');
    } else {
        showWarning(`${issues} to fix.`);
    }

}
