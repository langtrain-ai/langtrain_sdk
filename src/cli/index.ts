#!/usr/bin/env node
import { Command } from 'commander';
import { select, isCancel, outro, showError, colors, showBanner, ticket, track } from './ui';
import { ensureAuth, handleLogin, handleLogout, getSubscription, isAuthenticated } from './auth';
import { getMenu, MenuState } from './menu';
import { getConfig } from './config';
import { initSession } from './session';
import { startRepl } from './repl';

// Handlers
import { handleSubscriptionStatus } from './handlers/subscription';
import { handleTuneFinetune, handleTuneGenerate, handleTuneList } from './handlers/tune';
import { handleVisionFinetune, handleVisionGenerate } from './handlers/vision';
import { handleAgentCreate, handleAgentDelete, handleAgentList } from './handlers/agent';
import { handleInit } from './handlers/init';
import { handleDoctor } from './handlers/doctor';
import { handleDataUpload, handleDataRefine, handleDataList } from './handlers/data';
import { handleDeploy } from './handlers/deploy';
import { handleDev } from './handlers/dev';
import { handleGuardrailList, handleGuardrailCreate } from './handlers/guardrails';
import { handleEnvMenu } from './handlers/env';
import { handleLogs } from './handlers/logs';
import { handleTokens, handleTelemetry } from './handlers/telemetry';
import { handleKnowledgeEntities } from './handlers/knowledge';

// Clients
import { SubscriptionInfo, Langvision, Langtune, Langtrain, AgentClient, ModelClient, FileClient, TrainingClient, SecretClient, KnowledgeClient } from '../index';
import packageJson from '../../package.json';

function showStatus(plan: SubscriptionInfo | null) {
    if (!plan) return;
    const used = plan.usage?.tokensUsedThisMonth;
    const limit = plan.usage?.tokenLimit;
    const name = plan.plan.charAt(0).toUpperCase() + plan.plan.slice(1);
    console.log(ticket(name, used !== undefined && limit ? [
        track((used / limit) * 100),
        colors.dim(`${used.toLocaleString()} of ${limit.toLocaleString()} tokens this month`),
    ] : []));
    console.log();
}

function buildClients(apiKey: string, baseUrl?: string) {
    const ai = new Langtrain({ apiKey, baseUrl });
    return {
        vision:   ai.vision,
        tune:     ai.tune,
        agent:    ai.agents,
        model:    ai.models,
        training: ai.training,
        train:    ai.training,   // alias used by handlers
        secret:   ai.secrets,
        secrets:  ai.secrets,
        knowledge: ai.knowledge,
        file:     ai.files,
        files:    ai.files,
        agents:   ai.agents,
        models:   ai.models,
        guardrails: null,
        subscription: null,
    };
}

const MENU_TITLES: Record<MenuState, string> = {
    main: 'Where to?', agents: 'Agents', text: 'Text models', vision: 'Image models', data: 'Data',
    knowledge: 'Knowledge', guard: 'Rules', project: 'This project', settings: 'Settings',
};

export async function main() {
    const program = new Command();
    const version = packageJson.version;

    program
        .name('langtrain')
        .description('Train and run your own AI from the terminal')
        .version(version);

    // ── Standalone commands (work without interactive mode) ─────────────
    program.command('init')
        .description('Set up a new project in this folder')
        .action(handleInit);

    program.command('deploy')
        .description('Send this project to Langtrain')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleDeploy(ai.agents);
        });

    program.command('dev')
        .description('Run the project here and reload on change')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleDev(ai.agents);
        });

    program.command('env')
        .description('Manage the keys your agents use')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleEnvMenu(ai.secrets);
        });

    program.command('logs [agent]')
        .description('Follow a running agent')
        .action(async (agent) => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleLogs(ai.agents, agent);
        });

    program.command('login')
        .description('Sign in with your browser')
        .action(async () => {
            await handleLogin();
        });

    program.command('logout')
        .description('Sign out on this computer')
        .action(async () => {
            await handleLogout();
        });

    program.command('tokens')
        .description('See what you have used this month')
        .action(handleTokens);

    program.command('telemetry')
        .description('Check that Langtrain answers')
        .action(handleTelemetry);

    program.command('doctor')
        .description('Check your setup and find problems')
        .action(handleDoctor);

    program.command('status')
        .description('See your plan and limits')
        .action(async () => {
            await handleSubscriptionStatus();
        });

    program.command('knowledge')
        .description('See what your agents know')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleKnowledgeEntities(ai.knowledge);
        });

    // ── Agent commands ─────────────────────────────────────────────────
    const agentCommand = program.command('agent').description('Create, list and delete agents');
    agentCommand.command('list')
        .description('List available agents')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleAgentList(ai.agents);
        });
    agentCommand.command('create')
        .description('Create a new agent')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleAgentCreate(ai.agents, ai.models);
        });
    agentCommand.command('delete')
        .description('Delete an agent')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleAgentDelete(ai.agents);
        });

    // ── Tune commands ──────────────────────────────────────────────────
    const tuneCommand = program.command('tune').description('Train and test text models (Langtune)');
    tuneCommand.command('list')
        .description('List fine-tuning jobs')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleTuneList(ai.training);
        });
    tuneCommand.command('train')
        .description('Start training a text model')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleTuneFinetune(ai.tune, ai.models);
        });
    tuneCommand.command('generate')
        .description('Ask a trained model a question')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleTuneGenerate(ai.tune);
        });

    // ── Vision commands ────────────────────────────────────────────────
    const visionCommand = program.command('vision').description('Train and test image models (Langvision)');
    visionCommand.command('train')
        .description('Start training an image model')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleVisionFinetune(ai.vision, ai.models);
        });
    visionCommand.command('generate')
        .description('Ask a model about an image')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleVisionGenerate(ai.vision);
        });

    // ── Data commands ──────────────────────────────────────────────────
    const dataCommand = program.command('data').description('Manage datasets');

    dataCommand.command('list')
        .description('List uploaded datasets')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleDataList(ai.files);
        });

    dataCommand.command('upload [file]')
        .description('Upload a dataset')
        .action(async () => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleDataUpload(ai.files);
        });

    dataCommand.command('refine [fileId]')
        .description('Clean a dataset with your rules')
        .action(async (fileId) => {
            const config = getConfig();
            const ai = new Langtrain({ apiKey: config.apiKey || '', baseUrl: config.baseUrl });
            await handleDataRefine(ai.files, fileId);
        });

    // ── Guardrail commands ─────────────────────────────────────────────
    const guardCommand = program.command('guardrails').description('Manage data guardrails');

    guardCommand.command('list')
        .description('List available guardrails')
        .action(async () => await handleGuardrailList(null));

    guardCommand.command('create')
        .description('Create a new guardrail')
        .action(async () => await handleGuardrailCreate(null));

    // ── Default action: REPL  (--menu falls back to old menu UI) ──────────
    program
        .option('--menu', 'Use the classic menu-driven interface instead of the REPL')
        .action(async (opts) => {
            // First-run check (postinstall hook)
            const isFirstRun = process.argv.includes('--first-run');
            if (isFirstRun) {
                if (process.stdin.isTTY) {
                    showBanner(version);
                                        await handleLogin();
                } else {
                    console.log('Langtrain is installed. Run "lt" to start.');
                    process.exit(0);
                }
            }

            let config  = getConfig();
            let apiKey  = config.apiKey || '';
            let authed  = isAuthenticated();
            let plan: SubscriptionInfo | null = null;

            if (authed && apiKey) {
                try { plan = await getSubscription(apiKey); } catch {}
            }

            // ── Classic menu mode ────────────────────────────────────────
            if (opts?.menu) {
                showBanner(version);
                if (authed && apiKey) {
                    showStatus(plan);
                } else {
                    console.log(colors.dim('  You are not signed in.\n'));
                }
                let clients = authed ? buildClients(apiKey, config.baseUrl) : null;
                let currentState: MenuState = 'main';
                while (true) {
                    const operation = await select({
                        message: MENU_TITLES[currentState],
                        options: getMenu(currentState, plan, authed)
                    });
                    if (isCancel(operation)) {
                        if (currentState === 'main') { outro('See you soon.'); process.exit(0); }
                        else { currentState = 'main'; continue; }
                    }
                    const op = operation as string;
                    if (op === 'exit') { outro('See you soon.'); process.exit(0); }
                    if (op === 'back') { currentState = 'main'; continue; }
                    if (op.startsWith('nav-')) { currentState = op.replace('nav-', '') as MenuState; continue; }
                    try {
                        switch (op) {
                            case 'login':
                                await handleLogin(); config = getConfig(); apiKey = config.apiKey || '';
                                authed = isAuthenticated();
                                if (authed) { try { plan = await getSubscription(apiKey); } catch {} clients = buildClients(apiKey, config.baseUrl); }
                                break;
                            case 'logout': await handleLogout(); apiKey = ''; authed = false; plan = null; clients = null; break;
                            case 'docs': console.log(colors.cyan('\n  https://www.langtrain.dev/docs\n')); break;
                            case 'status': await handleSubscriptionStatus(); break;
                            case 'tokens': await handleTokens(); break;
                            case 'telemetry': await handleTelemetry(); break;
                            case 'doctor': await handleDoctor(); break;
                            case 'init': await handleInit(); break;
                            case 'deploy': if (clients) await handleDeploy(clients.agent); break;
                            case 'dev': if (clients) await handleDev(clients.agent); break;
                            case 'env': if (clients) await handleEnvMenu(clients.secret); break;
                            case 'logs': if (clients) await handleLogs(clients.agent); break;
                            case 'tune-finetune': if (clients) await handleTuneFinetune(clients.tune, clients.model); break;
                            case 'tune-list': if (clients) await handleTuneList(clients.train); break;
                            case 'tune-generate': if (clients) await handleTuneGenerate(clients.tune); break;
                            case 'vision-finetune': if (clients) await handleVisionFinetune(clients.vision, clients.model); break;
                            case 'vision-generate': if (clients) await handleVisionGenerate(clients.vision); break;
                            case 'agent-list': if (clients) await handleAgentList(clients.agent); break;
                            case 'agent-create': if (clients) await handleAgentCreate(clients.agent, clients.model); break;
                            case 'agent-delete': if (clients) await handleAgentDelete(clients.agent); break;
                            case 'data-list': if (apiKey) await handleDataList(new Langtrain({ apiKey }).files); break;
                            case 'data-upload': if (apiKey) await handleDataUpload(new Langtrain({ apiKey }).files); break;
                            case 'data-refine': if (apiKey) await handleDataRefine(new Langtrain({ apiKey }).files); break;
                            case 'knowledge-entities': if (clients) await handleKnowledgeEntities(clients.knowledge); break;
                            case 'guard-list': await handleGuardrailList(null); break;
                            case 'guard-create': await handleGuardrailCreate(null); break;
                        }
                    } catch (error: any) {
                        showError(error.message);
                    }
                }
            }

            // ── REPL mode (default) ──────────────────────────────────────
            if (!authed || !apiKey) {
                showBanner(version);
                                await handleLogin();
                // Re-read config after login
                const newConfig = getConfig();
                if (!newConfig.apiKey) process.exit(0);
                apiKey = newConfig.apiKey;
            }

            const clients = buildClients(apiKey, config.baseUrl);

            initSession({
                apiKey,
                baseUrl: config.baseUrl,
                projectId: config.project_id,
            });

            await startRepl(clients);
        });

    program.parse(process.argv);
}

main().catch(console.error);
