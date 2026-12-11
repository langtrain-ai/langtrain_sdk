import { text, select, confirm, password, isCancel, cancel, note } from '@clack/prompts';
import { black, gray, bold, dim, white } from 'kleur/colors';
import { amber, badge, mint, rose, signal, sky } from './brand';

// The commands ask for colours by their old names; each is a brand colour now.
const magenta = signal;
const cyan = sky;
const blue = sky;
const green = mint;
const yellow = amber;
const red = rose;
const bgMagenta = badge;

// Re-export specific prompts to keep imports clean in other files
export { text, select, confirm, password, isCancel, cancel, note };

export function showBanner(version: string) {
    console.clear();
    const banner = `
    ██╗      █████╗ ███╗   ██╗ ██████╗████████╗██████╗  █████╗ ██╗███╗   ██╗
    ██║     ██╔══██╗████╗  ██║██╔════╝╚══██╔══╝██╔══██╗██╔══██╗██║████╗  ██║
    ██║     ███████║██╔██╗ ██║██║  ███╗  ██║   ██████╔╝███████║██║██╔██╗ ██║
    ██║     ██╔══██║██║╚██╗██║██║   ██║  ██║   ██╔══██╗██╔══██║██║██║╚██╗██║
    ███████╗██║  ██║██║ ╚████║╚██████╔╝  ██║   ██║  ██║██║  ██║██║██║ ╚████║
    ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝
    `;
    console.log(signal(banner));

    console.log(`${badge(` Langtrain SDK v${version} `)}\n`);
}

export function intro(message: string) {
    console.log(magenta(`◆ ${message}`));
}

export function outro(message: string) {
    console.log(gray(`└ ${message}`));
}

export function spinner() {
    return {
        start: (msg: string) => process.stdout.write(`${magenta('●')} ${msg}\r`),
        stop: (msg?: string) => {
            if (msg) console.log(`${green('✔')} ${msg}`);
            else console.log(''); // Newline
        },
        message: (msg: string) => process.stdout.write(`${magenta('●')} ${msg}\r`)
    };
}

export function showError(message: string) {
    console.log(red(`✖ Error: ${message}`));
}

export function showSuccess(message: string) {
    console.log(green(`✔ ${message}`));
}

export function showWarning(message: string) {
    console.log(yellow(`⚠ Warning: ${message}`));
}

export function showInfo(message: string) {
    console.log(blue(`ℹ ${message}`));
}

export function showDim(message: string) {
    console.log(dim(message));
}

// Re-export for backward compatibility
export { bgMagenta, black, red, green, yellow, gray, cyan, bold, dim, blue, magenta, white };

export const colors = {
    bgMagenta, black, red, green, yellow, gray, cyan, bold, dim, blue, magenta, white
};

export * from './components/Table';

