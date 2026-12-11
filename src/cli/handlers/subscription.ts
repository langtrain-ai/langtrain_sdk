import { spinner, intro, red, green, gray, ticket } from '../ui';
import { getConfig } from '../config';
import { SubscriptionClient } from '../../index';

export async function handleSubscriptionStatus() {
    const config = getConfig();
    if (!config.apiKey) {
        intro(red('Not logged in. Run "login" first.'));
        return;
    }
    const client = new SubscriptionClient({ apiKey: config.apiKey });
    const s = spinner();
    s.start('Fetching subscription status...');
    try {
        const info = await client.getStatus();
        s.stop();
        console.log(ticket(info.plan.charAt(0).toUpperCase() + info.plan.slice(1), [
            info.is_active ? green('Active') : red('Not active'),
            ...(info.expires_at ? [`${gray('Until')}   ${new Date(info.expires_at).toLocaleDateString()}`] : []),
            `${gray('Models')}  ${info.limits.max_models === -1 ? 'Unlimited' : info.limits.max_models}`,
            `${gray('Runs')}    ${info.limits.max_training_jobs === -1 ? 'Unlimited' : info.limits.max_training_jobs}`,
        ]));

    } catch (e: any) {
        s.stop(red('Failed to fetch status.'));
        console.error(e.message);
    }
}
