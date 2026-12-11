import axios from 'axios';
import { green, dim, yellow, spinner, showInfo, ticket, track } from '../ui';
import { getConfig } from '../config';
import { getSubscription } from '../auth';

/** What you have used this month, as Langtrain counts it. */
export async function handleTokens() {
    const { apiKey } = getConfig();
    console.log();
    if (!apiKey) return showInfo('Sign in first: lt login');

    const s = spinner();
    s.start('Getting your usage…');
    const usage = (await getSubscription(apiKey))?.usage;
    if (!usage?.tokenLimit) {
        s.stop(yellow('No usage to show.'));
        return;
    }
    s.stop();
    const { tokensUsedThisMonth: used = 0, tokenLimit: limit } = usage;
    console.log(ticket('This month', [
        track((used / limit) * 100),
        dim(`${used.toLocaleString()} of ${limit.toLocaleString()} tokens`),
    ]));
    console.log();
}

/** Can we reach Langtrain, and how quickly. */
export async function handleTelemetry() {
    const base = (getConfig().baseUrl || 'https://api.langtrain.dev').replace(/\/(api\/v1\/?)?$/, '');
    const s = spinner();
    s.start('Calling Langtrain…');
    const began = Date.now();
    try {
        await axios.get(`${base}/health`, { timeout: 5000 });
        s.stop(green(`Langtrain answered in ${Date.now() - began} ms`));
    } catch {
        s.stop(yellow('Langtrain did not answer.'));
    }
    console.log(dim(`  Node ${process.version} · ${process.platform} ${process.arch}`));
    console.log();
}
