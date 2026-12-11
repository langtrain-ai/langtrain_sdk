import * as kleur from 'kleur/colors';

/**
 * Langtrain's colours in the terminal: the same values as langtrain.dev
 * (design/tokens.json, served at https://www.langtrain.dev/brand/tokens.json).
 * Terminals without 24-bit colour get the nearest basic colour, and NO_COLOR
 * or a pipe gets plain text (kleur decides).
 */
const HEX = { signal: '#ff8a3d', ink: '#050606', tile: '#232726', mint: '#8fe3c8', sky: '#86bdf0', amber: '#f6bd4a', rose: '#f87478' } as const;

type Paint = (text: string | number | boolean | null | undefined) => string;

const truecolor = /truecolor|24bit/i.test(process.env.COLORTERM ?? '') || /iTerm|WezTerm|vscode|ghostty/i.test(process.env.TERM_PROGRAM ?? '');
const rgb = (hex: string): string => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(';');

function paint(hex: string, fallback: (text: string) => string): Paint {
    if (!truecolor) return (text) => fallback(String(text ?? ''));
    return (text) => (kleur.$.enabled ? `\x1b[38;2;${rgb(hex)}m${text ?? ''}\x1b[39m` : String(text ?? ''));
}

export const signal = paint(HEX.signal, kleur.yellow);
export const mint = paint(HEX.mint, kleur.green);
export const sky = paint(HEX.sky, kleur.cyan);
export const amber = paint(HEX.amber, kleur.yellow);
export const rose = paint(HEX.rose, kleur.red);

/** Dark text on the signal colour. */
export const badge: Paint = (text) => {
    if (!truecolor) return kleur.bgYellow(kleur.black(String(text)));
    return kleur.$.enabled ? `\x1b[48;2;${rgb(HEX.signal)}m\x1b[38;2;${rgb(HEX.ink)}m${text}\x1b[39m\x1b[49m` : String(text);
};

/** A departure-board tile: the signal colour on a dark square. */
export const tile: Paint = (text) => {
    if (!truecolor) return kleur.bold(kleur.yellow(String(text)));
    return kleur.$.enabled ? `\x1b[48;2;${rgb(HEX.tile)}m\x1b[1;38;2;${rgb(HEX.signal)}m${text}\x1b[22;39m\x1b[49m` : String(text);
};
