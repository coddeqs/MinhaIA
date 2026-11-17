import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createDefaultBlueprint,
  generateProjectPackage,
  slugifyProjectName,
} from '../src/services/projectFactoryService.ts';
import type { ProjectArchetype } from '../src/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_ROOT = path.resolve(__dirname, '..', '..');

function parseArgs(argv: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      result[key] = next;
      i += 1;
    } else {
      result[key] = 'true';
    }
  }
  return result;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const archetypeArg = (args.archetype ?? 'ecommerce-luxury') as ProjectArchetype;
  const validArchetypes: ProjectArchetype[] = [
    'ecommerce-luxury',
    'saas-cockpit',
    'institutional-editorial',
    'automation-custom',
  ];
  const archetype: ProjectArchetype = validArchetypes.includes(archetypeArg)
    ? archetypeArg
    : 'ecommerce-luxury';

  const defaults = createDefaultBlueprint(archetype);
  const projectName = args.name?.trim() || defaults.projectName;
  const projectSlug = slugifyProjectName(args.slug?.trim() || projectName);

  const blueprint = {
    ...defaults,
    projectName,
    projectSlug,
    clientName: args.client?.trim() || defaults.clientName,
    cityState: args.city?.trim() || defaults.cityState,
    totalValueBRL: Number(args.value) || defaults.totalValueBRL,
    deliveryDaysMin: Number(args['days-min']) || defaults.deliveryDaysMin,
    deliveryDaysMax: Number(args['days-max']) || defaults.deliveryDaysMax,
  };

  if (projectSlug.toLowerCase() === 'minhaia') {
    console.error('Erro: não é permitido gerar um projeto sobre a pasta MinhaIA.');
    process.exit(1);
  }

  const targetDir = path.resolve(PROJECTS_ROOT, projectSlug);
  const overwrite = args.overwrite === 'true';

  if (fs.existsSync(targetDir) && !overwrite) {
    console.error(
      `Erro: a pasta "${targetDir}" já existe. Passe --overwrite true para atualizar os arquivos.`
    );
    process.exit(1);
  }

  const files = generateProjectPackage(blueprint);
  fs.mkdirSync(targetDir, { recursive: true });

  for (const file of files) {
    const dest = path.resolve(targetDir, file.path);
    if (!dest.startsWith(targetDir + path.sep)) {
      throw new Error(`Caminho inválido detectado: ${file.path}`);
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, file.content, 'utf8');
  }

  console.log(`\n[MinhaIA CLI] Projeto "${projectName}" criado com sucesso!`);
  console.log(`Destino: ${targetDir}`);
  console.log(`Arquivos gerados: ${files.length} (Código + Configuração + Documentação Datechnologia)`);
  console.log(`\nPróximos passos:\n  cd "${targetDir}"\n  npm install\n  npm run dev\n`);
}

main();
