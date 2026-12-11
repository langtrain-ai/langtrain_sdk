import axios from 'axios';
import { fetchGpuTiers } from './gpuTiers';
import { spinner, showError, showWarning, colors, createTable } from '../ui';

const { green, red, yellow, cyan, bold, dim, magenta } = colors;

function padEnd(str: string, len: number): string {
    const visible = str.replace(/\x1b\[[0-9;]*m/g, '');
    return str + ' '.repeat(Math.max(0, len - visible.length));
}

export async function handleGpuStatus(apiKey: string, baseUrl?: string): Promise<void> {
    const base = (baseUrl || 'https://api.langtrain.dev').replace(/\/$/, '');
    const headers = { 'x-api-key': apiKey };

    const s = spinner();
    s.start('Fetching GPU tiers...');

    let gpus: any[] = [];
    let usage: any = null;

    try {
        const [availRes, usageRes] = await Promise.allSettled([
            fetchGpuTiers(base, apiKey),
            axios.get(`${base}/api/v1/usage`, { headers, timeout: 8000 })
        ]);

        if (availRes.status === 'fulfilled') {
            gpus = availRes.value;
        }
        if (usageRes.status === 'fulfilled') {
            usage = usageRes.value.data;
        }

        s.stop(green('GPU data loaded'));
    } catch {
        s.stop(yellow('Could not fetch GPU data'));
    }

    // ── GPU Availability Table ────────────────────────────────────────────
    console.log();
    if (gpus.length === 0) {
        console.log(dim('  No GPUs listed.'));
    } else {
        // The API lists tiers and prices, not live availability.
        const table = createTable(['GPU', 'Memory', 'Count', 'Per hour', 'Good for']);
        gpus.forEach((g: any) => table.push([cyan(g.name || 'Unknown'), `${g.vram_gb || '?'} GB`, `×${g.count || 1}`, `$${(g.price_per_hour || 0).toFixed(2)}`, dim(String(g.recommended_for || ''))]));
        console.log(table.toString());
    }

    // ── Usage Section ─────────────────────────────────────────────────────
    if (usage) {
        console.log('\n  ' + bold('This month'));
        if (usage.active_jobs !== undefined) {
            console.log(`  ${dim('Active Jobs:')}      ${yellow(String(usage.active_jobs))}`);
        }
        if (usage.tokens_this_month !== undefined) {
            console.log(`  ${dim('Tokens (month):')}  ${cyan(Number(usage.tokens_this_month).toLocaleString())}`);
        }
        if (usage.gpu_hours_used !== undefined) {
            console.log(`  ${dim('GPU Hours Used:')}  ${magenta(String(usage.gpu_hours_used) + 'h')}`);
        }
        if (usage.estimated_cost !== undefined) {
            console.log(`  ${dim('Est. Cost:')}       ${green('$' + Number(usage.estimated_cost).toFixed(2))}`);
        }
    } else {
        console.log(dim('\n  No usage to show.'));
    }

    console.log('');
}
