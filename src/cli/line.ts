import { bold, dim } from 'kleur/colors';
import { mint, signal, tile } from './brand';

/**
 * Langtrain's look in the terminal, the same one as langtrain.dev: an orange
 * train line with stops for steps, a departure board for names, and tickets
 * with a cut for things you own or pick.
 */

/** Colour codes take no room on screen. */
export const visible = (text: string): number => text.replace(/\x1b\[[0-9;]*m/g, '').length;
export const pad = (text: string, width: number): string => text + ' '.repeat(Math.max(0, width - visible(text)));

const screen = (): number => process.stdout.columns || 80;

/** A word on a departure board. */
export const board = (word: string): string => [...word.toUpperCase()].map((c) => tile(` ${c} `)).join(' ');

/** The line, one stop a step. Steps before `at` are done, `at` is where you are. */
export function stops(names: readonly string[], at = names.length): string {
    const gap = Math.max(12, ...names.map((n) => n.length + 4));
    const last = names.length - 1;
    const rail = names.map((_, i) => {
        const here = i <= at ? signal : dim;
        const stop = i < at ? signal('●') : i === at ? signal('◉') : dim('○');
        const track = (i < at ? signal : dim)('━'.repeat(i === last ? 3 : gap - 1));
        return (i === 0 ? here('━━') : '') + stop + track;
    }).join('');
    const labels = names.map((n, i) => pad(i === at ? bold(n) : dim(n), gap)).join('').trimEnd();
    return `  ${rail}\n    ${labels}`;
}

/** How far along something is. */
export function track(percent: number, width = 28): string {
    const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
    const done = Math.round((p / 100) * width);
    const end = p >= 100 ? mint('◉') : signal('◉');
    return `${signal('━'.repeat(done))}${end}${dim('─'.repeat(width - done))} ${Math.round(p)}%`;
}

/** A ticket: what it is, the cut, then the details. */
export function ticket(title: string, lines: readonly string[]): string {
    const inner = Math.max(30, Math.min(screen() - 6, Math.max(visible(title), ...lines.map(visible)) + 4));
    const row = (text: string): string => `  ${signal('│')}  ${pad(text, inner - 2)}${signal('│')}`;
    const edge = (l: string, r: string): string => `  ${signal(l + '─'.repeat(inner) + r)}`;
    return [
        edge('╭', '╮'),
        row(bold(title)),
        ...(lines.length ? [`  ${signal(')')}${dim(' ╌'.repeat(Math.floor(inner / 2)).padEnd(inner))}${signal('(')}`, ...lines.map(row)] : []),
        edge('╰', '╯'),
    ].join('\n');
}
