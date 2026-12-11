import { SubscriptionInfo } from '../index';

export interface MenuOption {
    value: string;
    label: string;
    hint?: string;
}

export type MenuState = 'main' | 'agents' | 'text' | 'vision' | 'guard' | 'data' | 'knowledge' | 'project' | 'settings';

export function getMenu(state: MenuState, plan: SubscriptionInfo | null, isAuthenticated: boolean): MenuOption[] {

    // ── Unauthenticated: minimal menu ─────────────────────────
    if (!isAuthenticated) {
        return [
            { value: 'login', label: 'Sign in' },
            { value: 'docs', label: 'Read the docs' },
            { value: 'exit', label: 'Leave' }
        ];
    }

    // ── Authenticated menus ────────────────────────────────────────────────
    const planLabel = plan?.plan === 'pro' ? 'Pro' : plan?.plan === 'enterprise' ? 'Enterprise' : 'Starter';

    switch (state) {
        case 'main':
            return [
                { value: 'nav-data', label: 'Data', hint: 'Add and clean your examples' },
                { value: 'nav-text', label: 'Text models', hint: 'Train and try' },
                { value: 'nav-vision', label: 'Image models', hint: 'Train and try' },
                { value: 'nav-agents', label: 'Agents', hint: 'Make and run' },
                { value: 'nav-project', label: 'This project', hint: 'Set up, run and deploy' },
                { value: 'nav-settings', label: 'Settings', hint: planLabel },
                { value: 'exit', label: 'Leave' }
            ];

        case 'project':
            return [
                { value: 'init', label: 'Set up', hint: 'Start a project in this folder' },
                { value: 'dev', label: 'Run here', hint: 'Reloads as you edit' },
                { value: 'deploy', label: 'Deploy', hint: 'Send it to Langtrain' },
                { value: 'logs', label: 'Logs', hint: 'Follow an agent as it runs' },
                { value: 'env', label: 'Secrets', hint: 'Keys your agents use' },
                { value: 'back', label: '← Back' }
            ];

        case 'agents':
            return [
                { value: 'agent-list', label: 'Run an agent', hint: 'Chat with one' },
                { value: 'agent-create', label: 'New agent' },
                { value: 'agent-delete', label: 'Delete an agent' },
                { value: 'back', label: '← Back' }
            ];

        case 'text':
            return [
                { value: 'tune-finetune', label: 'Train', hint: 'Teach a model your data' },
                { value: 'tune-list', label: 'Training runs', hint: 'See how they are going' },
                { value: 'tune-generate', label: 'Try a model' },
                { value: 'back', label: '← Back' }
            ];

        case 'data':
            return [
                { value: 'data-list', label: 'Your data' },
                { value: 'data-upload', label: 'Add data', hint: 'A JSONL file' },
                { value: 'nav-guard', label: 'Rules', hint: 'What to clean out' },
                { value: 'nav-knowledge', label: 'Knowledge', hint: 'What your agents know' },
                { value: 'data-refine', label: 'Clean data', hint: 'With your rules' },
                { value: 'back', label: '← Back' }
            ];

        case 'knowledge':
            return [
                { value: 'knowledge-entities', label: 'People, places and topics', hint: 'Found in your data' },
                { value: 'back', label: '← Back' }
            ];

        case 'guard':
            return [
                { value: 'guard-list', label: 'Your rules' },
                { value: 'guard-create', label: 'Add a rule' },
                { value: 'back', label: '← Back' }
            ];

        case 'vision':
            return [
                { value: 'vision-finetune', label: 'Train', hint: 'Teach a model your images' },
                { value: 'vision-generate', label: 'Try a model' },
                { value: 'back', label: '← Back' }
            ];

        case 'settings':
            return [
                { value: 'status', label: 'Plan', hint: planLabel },
                { value: 'tokens', label: 'Usage', hint: 'This month' },
                { value: 'telemetry', label: 'Connection', hint: 'Is Langtrain reachable' },
                { value: 'doctor', label: 'Check setup', hint: 'Find problems' },
                { value: 'login', label: 'Sign in again', hint: 'Use another account' },
                { value: 'logout', label: 'Sign out' },
                { value: 'back', label: '← Back' }
            ];

        default:
            return [];
    }
}
