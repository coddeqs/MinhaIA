import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  architectProjectBlueprint,
  callAiProvider,
  ensureOllamaRunning,
  incorporateSolutionIntoCortex,
  inspectAndSaveSingleTarget,
  inspectOllamaRuntime,
  loadScoutState,
  runAiEvaluation,
  runAutoResearchCycle,
  runFullScoutCycle,
  runInternetWideDiscovery,
  runSingleMiningStep,
  saveScoutState,
  startBackgroundScoutScheduler,
  updateMiningConfig,
} from './scoutEngine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PROJECTS_ROOT = path.resolve(ROOT_DIR, '..');

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function detectStackHint(projectDir) {
  const pkgPath = path.join(projectDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const deps = pkg.dependencies ?? {};
      if (deps.react && deps.firebase) return 'React + Firebase + Vite';
      if (deps.react && deps.axios) return 'React + Axios + Tailwind';
      if (deps.react) return 'React + Vite + Tailwind';
      return 'Node.js / Express';
    } catch {
      return 'Node.js';
    }
  }
  if (fs.existsSync(path.join(projectDir, 'pubspec.yaml'))) return 'Flutter / Dart';
  if (fs.existsSync(path.join(projectDir, 'requirements.txt'))) return 'Python / FastAPI';
  return 'Automação / Moodle / Docs';
}

export function scanWorkspaceProjects() {
  const entries = fs.readdirSync(PROJECTS_ROOT, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dirPath = path.join(PROJECTS_ROOT, entry.name);
    const stat = fs.statSync(dirPath);

    results.push({
      name: entry.name,
      path: dirPath,
      updatedAt: stat.mtime.toISOString(),
      stackHint: detectStackHint(dirPath),
      hasPackageJson: fs.existsSync(path.join(dirPath, 'package.json')),
      hasAgentsMd: fs.existsSync(path.join(dirPath, 'AGENTS.md')),
      hasArquiteturaMd: fs.existsSync(path.join(dirPath, 'ARQUITETURA.md')),
      hasGuiaEstiloMd: fs.existsSync(path.join(dirPath, 'GUIA_ESTILO_LUXO.md')),
      hasOrcamentoMd: fs.existsSync(path.join(dirPath, 'ORCAMENTO_COMERCIAL.md')),
      hasTermoResguardoMd: fs.existsSync(path.join(dirPath, 'TERMO_DE_RESGUARDO_E_PRAZOS.md')),
      hasPendenciasMd: fs.existsSync(path.join(dirPath, 'PENDENCIAS.md')),
      hasSrc: fs.existsSync(path.join(dirPath, 'src')),
    });
  }

  return results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function handleApiRequest(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health' && req.method === 'GET') {
    const state = loadScoutState();
    sendJson(res, 200, {
      ok: true,
      service: 'minha-ia',
      googleAccount: state.aiConfig?.googleAccount,
      scheduler: state.scheduler,
    });
    return true;
  }

  if (urlPath === '/api/projects-scan' && req.method === 'GET') {
    try {
      const projects = scanWorkspaceProjects();
      sendJson(res, 200, {
        projectsRoot: PROJECTS_ROOT,
        scannedAt: new Date().toISOString(),
        projects,
      });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao escanear projetos.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scaffold-project' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const rawSlug = typeof body.projectSlug === 'string' ? body.projectSlug.trim() : '';
      const overwrite = Boolean(body.overwrite);
      const files = Array.isArray(body.files) ? body.files : [];

      if (!/^[a-z0-9][a-z0-9-_]{1,60}$/.test(rawSlug)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Slug inválido. Use apenas letras minúsculas, números, hífen ou underscore.',
        });
        return true;
      }

      if (rawSlug.toLowerCase() === 'minhaia') {
        sendJson(res, 400, {
          ok: false,
          error: 'Não é permitido sobrescrever o próprio diretório MinhaIA.',
        });
        return true;
      }

      const targetDir = path.resolve(PROJECTS_ROOT, rawSlug);
      if (!targetDir.startsWith(PROJECTS_ROOT + path.sep)) {
        sendJson(res, 400, { ok: false, error: 'Caminho de destino fora da raiz de projetos.' });
        return true;
      }

      if (fs.existsSync(targetDir) && !overwrite) {
        sendJson(res, 409, {
          ok: false,
          error: `A pasta "${rawSlug}" já existe em ${PROJECTS_ROOT}. Marque "Permitir sobrescrever" se quiser atualizar os arquivos.`,
        });
        return true;
      }

      fs.mkdirSync(targetDir, { recursive: true });
      let filesWritten = 0;

      for (const item of files) {
        if (!item || typeof item !== 'object') continue;
        const relPath = item.path;
        const content = item.content;
        if (typeof relPath !== 'string' || typeof content !== 'string') continue;

        const destFile = path.resolve(targetDir, relPath);
        if (!destFile.startsWith(targetDir + path.sep)) {
          sendJson(res, 400, { ok: false, error: `Caminho de arquivo inválido: ${relPath}` });
          return true;
        }

        fs.mkdirSync(path.dirname(destFile), { recursive: true });
        fs.writeFileSync(destFile, content, 'utf8');
        filesWritten += 1;
      }

      sendJson(res, 200, {
        ok: true,
        targetDir,
        filesWritten,
      });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro interno ao gravar projeto.',
      });
    }
    return true;
  }

  // === ROTAS DO AGENTE DE AVERIGUAÇÃO & HUB MULTI-IA ===

  if (urlPath === '/api/scout/state' && req.method === 'GET') {
    const state = loadScoutState();
    sendJson(res, 200, { ok: true, state });
    return true;
  }

  if (urlPath === '/api/scout/run' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const providerId =
        typeof body.providerId === 'string' && body.providerId.trim()
          ? body.providerId.trim()
          : null;
      if (body.targetId && typeof body.targetId === 'string') {
        const { report, state } = await inspectAndSaveSingleTarget(body.targetId, providerId);
        sendJson(res, 200, { ok: true, report, state });
      } else {
        const state = await runFullScoutCycle('execucao-sob-demanda', providerId);
        sendJson(res, 200, { ok: true, state });
      }
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Falha na averiguação.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scout/auto-research' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const topic = typeof body.topic === 'string' && body.topic.trim() ? body.topic.trim() : null;
      const providerId =
        typeof body.providerId === 'string' && body.providerId.trim()
          ? body.providerId.trim()
          : null;
      const { solutions, state } = await runAutoResearchCycle(topic, providerId);
      sendJson(res, 200, { ok: true, solutions, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Falha na pesquisa de auto-evolução.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scout/global-scan' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const providerId =
        typeof body.providerId === 'string' && body.providerId.trim()
          ? body.providerId.trim()
          : null;
      const model =
        typeof body.model === 'string' && body.model.trim() ? body.model.trim() : null;
      if (body.includeSites !== false) {
        await runFullScoutCycle('varredura-global-lojas-sistemas', providerId, {
          skipAiPerTarget: true,
        });
      }
      const { solutions, state } = await runInternetWideDiscovery(providerId, model);
      sendJson(res, 200, { ok: true, solutions, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Falha na varredura global pela internet.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scout/incorporate-solution' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (!body.solutionId || typeof body.solutionId !== 'string') {
        sendJson(res, 400, { ok: false, error: 'solutionId é obrigatório.' });
        return true;
      }
      const { sol, state } = await incorporateSolutionIntoCortex(body.solutionId);
      sendJson(res, 200, { ok: true, solution: sol, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Falha ao incorporar solução.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scout/targets' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const state = loadScoutState();

      if (body.action === 'remove' && typeof body.targetId === 'string') {
        state.targets = state.targets.filter((t) => t.id !== body.targetId);
        state.reports = (state.reports || []).filter((r) => r.targetId !== body.targetId);
        state.discoveredNeurons = (state.discoveredNeurons || []).filter(
          (n) => n.id !== `scout-node-${body.targetId}`
        );
        saveScoutState(state);
        sendJson(res, 200, { ok: true, state });
        return true;
      }

      const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
      const rawName = typeof body.name === 'string' ? body.name.trim() : '';
      if (!rawUrl || !rawName) {
        sendJson(res, 400, { ok: false, error: 'Informe o nome e a URL do negócio/sistema.' });
        return true;
      }

      const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
      const newTarget = {
        id: `target-${Date.now()}`,
        name: rawName,
        url: normalizedUrl,
        segment:
          typeof body.segment === 'string' && body.segment.trim()
            ? body.segment.trim()
            : 'Negócios & Sistemas Auditados',
        role: body.role === 'own_system' ? 'own_system' : 'benchmark',
        notes: typeof body.notes === 'string' ? body.notes.trim() : '',
      };

      state.targets.unshift(newTarget);
      saveScoutState(state);

      if (body.scanImmediately !== false) {
        const { state: updatedState } = await inspectAndSaveSingleTarget(newTarget.id);
        sendJson(res, 200, { ok: true, state: updatedState, target: newTarget });
      } else {
        sendJson(res, 200, { ok: true, state, target: newTarget });
      }
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao gerenciar alvo.',
      });
    }
    return true;
  }

  if (urlPath === '/api/scout/scheduler' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const state = loadScoutState();

      if (typeof body.enabled === 'boolean') {
        state.scheduler.enabled = body.enabled;
      }
      if (typeof body.intervalMinutes === 'number' && body.intervalMinutes >= 5) {
        state.scheduler.intervalMinutes = body.intervalMinutes;
      }
      state.scheduler.nextRunAt = new Date(
        Date.now() + state.scheduler.intervalMinutes * 60 * 1000
      ).toISOString();

      state.agentLogs = [
        {
          id: `log-sched-${Date.now()}`,
          timestamp: new Date().toISOString(),
          level: 'info',
          message: `Agendador atualizado: ${
            state.scheduler.enabled ? 'ATIVO' : 'PAUSADO'
          } (intervalo: a cada ${state.scheduler.intervalMinutes} min).`,
        },
        ...(state.agentLogs || []),
      ].slice(0, 80);

      saveScoutState(state);
      sendJson(res, 200, { ok: true, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao atualizar agendador.',
      });
    }
    return true;
  }

  if (urlPath === '/api/ai/config' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const state = loadScoutState();

      if (typeof body.activeProviderId === 'string') {
        state.aiConfig.activeProviderId = body.activeProviderId;
      }
      if (Array.isArray(body.providers)) {
        state.aiConfig.providers = body.providers.map((incoming) => {
          const hasKey = Boolean(incoming.apiKey && String(incoming.apiKey).trim());
          let status = incoming.status || 'unconfigured';
          if (incoming.id === 'gemini') {
            status = hasKey ? 'ready' : 'account_linked';
          } else if (incoming.id === 'ollama') {
            status = 'local_ready';
          } else {
            status = hasKey ? 'ready' : 'unconfigured';
          }
          return {
            ...incoming,
            enabled: hasKey || incoming.id === 'gemini' || incoming.id === 'ollama',
            status,
          };
        });
      }

      saveScoutState(state);
      sendJson(res, 200, { ok: true, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao salvar configuração de IA.',
      });
    }
    return true;
  }

  if (urlPath === '/api/ai/test' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const state = loadScoutState();
      const targetProviderId =
        typeof body.providerId === 'string'
          ? body.providerId
          : state.aiConfig.activeProviderId;

      const tempConfig = {
        ...state.aiConfig,
        activeProviderId: targetProviderId,
      };

      const started = Date.now();
      const resAi = await callAiProvider(
        tempConfig,
        'Responda em uma única frase curta em português confirmando que o motor de inteligência está conectado à MinhaIA Datechnologia.'
      );
      const latencyMs = Date.now() - started;

      sendJson(res, 200, {
        ok: true,
        usedAi: resAi.usedAi,
        providerName: resAi.providerName,
        latencyMs,
        responseText:
          resAi.text ||
          `Conta Google vinculada (${state.aiConfig.googleAccount?.email}) ativa com Motor Heurístico Local pronto. Para inferência em nuvem via Gemini API, insira sua chave do Google AI Studio ou utilize o provedor selecionado.`,
        error: resAi.error || null,
      });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao testar provedor de IA.',
      });
    }
    return true;
  }

  if (urlPath === '/api/ollama/status' && req.method === 'GET') {
    const runtime = await inspectOllamaRuntime();
    sendJson(res, 200, { ok: true, runtime });
    return true;
  }

  if (urlPath === '/api/ollama/start' && req.method === 'POST') {
    const runtime = await ensureOllamaRunning();
    sendJson(res, 200, { ok: true, runtime });
    return true;
  }

  if (urlPath === '/api/mining/config' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const state = await updateMiningConfig(body || {});
      sendJson(res, 200, { ok: true, state });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao atualizar mineração contínua.',
      });
    }
    return true;
  }

  if (urlPath === '/api/mining/step' && req.method === 'POST') {
    try {
      const result = await runSingleMiningStep('execucao-manual');
      sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao executar ciclo de mineração.',
      });
    }
    return true;
  }

  if (urlPath === '/api/ai/evaluate' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = await runAiEvaluation(body || {});
      sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao executar auditoria/avaliação IA.',
      });
    }
    return true;
  }

  if (urlPath === '/api/factory/architect' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = await architectProjectBlueprint(body || {});
      sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao arquitetar esqueleto do projeto.',
      });
    }
    return true;
  }

  return false;
}

export { startBackgroundScoutScheduler };
