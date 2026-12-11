import { SubscriptionInfo } from '../index';

export interface MenuOption {
    value: string;
    label: string;
    hint?: string;
}

export type MenuState = 'main' | 'agents' | 'text' | 'vision' | 'guard' | 'data' | 'knowledge' | 'settings';

export function getMenu(state: MenuState, plan: SubscriptionInfo | null, isAuthenticated: boolean): MenuOption[] {

    // ── Unauthenticated: minimal menu ─────────────────────────
    if (!isAuthenticated) {
        return [
            { value: 'login', label: '→ Login', hint: 'Sign in with your API key' },
            { value: 'docs', label: '  Documentation', hint: 'https://www.langtrain.dev/docs' },
            { value: 'exit', label: '  Exit' }
        ];
    }

    // ── Authenticated menus ────────────────────────────────────────────────
    const planLabel = plan?.plan === 'pro' ? 'PRO' : plan?.plan === 'enterprise' ? 'ENTERPRISE' : 'FREE';

    switch (state) {
        case 'main':
            return [
                { value: 'nav-agents', label: '  Agents', hint: 'Create, run and delete agents' },
                { value: 'nav-text', label: '  Langtune', hint: 'Train and test text models' },
                { value: 'nav-vision', label: '  Langvision', hint: 'Train and test image models' },
                { value: 'nav-data', label: '  Datasets', hint: 'Upload and clean training data' },
                { value: 'nav-knowledge', label: '  Knowledge', hint: 'What your agents know' },
                { value: 'nav-guard', label: '  Guardrails', hint: 'Rules that clean your data' },
                { value: 'init', label: '  Init Project', hint: 'Set up a new project here' },
                { value: 'deploy', label: '  Deploy', hint: 'Send your project to Langtrain' },
                { value: 'dev', label: '  Dev server', hint: 'Run it here and reload on change' },
                { value: 'env', label: '  Secrets', hint: 'Keys your agents use' },
                { value: 'logs', label: '  Logs', hint: 'Follow an agent as it runs' },
                { value: 'tokens', label: '  Token Usage', hint: 'What you have used this month' },
                { value: 'telemetry', label: '  Telemetry', hint: 'Speed and errors of API calls' },
                { value: 'doctor', label: '  Doctor', hint: 'Find setup problems' },
                { value: 'nav-settings', label: '  Settings', hint: `Plan: ${planLabel}` },
                { value: 'exit', label: '  Exit' }
            ];

        case 'agents':
            return [
                { value: 'agent-list', label: 'List & Run Agents', hint: 'Chat with active agents' },
                { value: 'agent-create', label: 'Create New Agent', hint: 'Deploy a new agent' },
                { value: 'agent-delete', label: 'Delete Agent', hint: 'Remove an agent' },
                { value: 'back', label: '← Back' }
            ];

        case 'text':
            return [
                { value: 'tune-finetune', label: 'Fine-tune Text Model', hint: 'Teach a model your data' },
                { value: 'tune-list', label: 'List Jobs', hint: 'Check training status' },
                { value: 'tune-generate', label: 'Generate Text', hint: 'Test your models' },
                { value: 'back', label: '← Back' }
            ];

        case 'data':
            return [
                { value: 'data-list', label: 'List Datasets', hint: 'View uploaded files' },
                { value: 'data-upload', label: 'Upload Dataset', hint: 'Upload JSONL for training' },
                { value: 'data-refine', label: 'Refine Dataset', hint: 'Clean it with your rules' },
                { value: 'back', label: '← Back' }
            ];

        case 'knowledge':
            return [
                { value: 'knowledge-entities', label: 'Explore Entities', hint: 'People, places and topics found' },
                { value: 'back', label: '← Back' }
            ];

        case 'guard':
            return [
                { value: 'guard-list', label: 'List Guardrails', hint: 'View active rules' },
                { value: 'guard-create', label: 'Create Guardrail', hint: 'Add a rule' },
                { value: 'back', label: '← Back' }
            ];

        case 'vision':
            return [
                { value: 'vision-finetune', label: 'Fine-tune Vision Model', hint: 'Teach a model your images' },
                { value: 'vision-generate', label: 'Generate Vision Response', hint: 'Test vision models' },
                { value: 'back', label: '← Back' }
            ];

        case 'settings':
            return [
                { value: 'status', label: `Subscription (${planLabel})`, hint: 'View plan details' },
                { value: 'tokens', label: 'Token Usage', hint: 'View consumption' },
                { value: 'telemetry', label: 'Telemetry', hint: 'Session & API health' },
                { value: 'login', label: 'Update API Key', hint: 'Use a different key' },
                { value: 'logout', label: 'Logout', hint: 'Sign out on this computer' },
                { value: 'back', label: '← Back' }
            ];

        default:
            return [];
    }
}
