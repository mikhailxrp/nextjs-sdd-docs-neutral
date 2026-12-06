#!/usr/bin/env node
// Разворачивает Next.js-приложение прямо в корне этого репозитория, не трогая документацию шаблона.
//
// Почему не `npx create-next-app .`: он отказывается работать в папке, где уже есть файлы
// (.docs, AGENTS.md, TASK.md …), и требует, чтобы имя папки было валидным именем npm-пакета.
// Поэтому создаём приложение во временной подпапке и переносим файлы в корень.
//
// Запуск (из корня репозитория):
//   node scripts/init-next.mjs                  версия next берётся из .docs/stack.md
//   node scripts/init-next.mjs --name my-app    имя в package.json (по умолчанию — "app")
//   node scripts/init-next.mjs --dry-run        только показать, что будет сделано
//   node scripts/init-next.mjs -- --no-cache-components   дополнительные флаги для create-next-app
//
// Скрипт на .mjs, а не .ts: он запускается до установки TypeScript.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STACK_FILE = join(ROOT, '.docs', 'stack.md');
const SCAFFOLD_DIR = join(ROOT, '.scaffold');
const APP_DIR_NAME = 'app-scaffold';
const DEFAULT_PACKAGE_NAME = 'app';

// Файлы, которые create-next-app создаёт, но у шаблона уже есть свои версии.
const KEEP_TEMPLATE_VERSION = new Set(['AGENTS.md', 'CLAUDE.md', 'README.md']);
// Не переносим никогда.
const NEVER_MOVE = new Set(['node_modules', '.git']);

const BASE_FLAGS = [
	'--ts',
	'--eslint',
	'--tailwind',
	'--app',
	'--no-src-dir',
	'--use-npm',
	'--disable-git',
	'--skip-install',
	'--yes',
];

function fail(message) {
	console.error(`\n✖ ${message}\n`);
	process.exit(1);
}

function parseArgs(argv) {
	const dashIndex = argv.indexOf('--');
	const own = dashIndex === -1 ? argv : argv.slice(0, dashIndex);
	const extra = dashIndex === -1 ? [] : argv.slice(dashIndex + 1);
	const nameIndex = own.indexOf('--name');
	return {
		dryRun: own.includes('--dry-run'),
		name: nameIndex === -1 ? DEFAULT_PACKAGE_NAME : own[nameIndex + 1],
		extraFlags: extra,
	};
}

function readStack() {
	if (!existsSync(STACK_FILE)) fail('Нет .docs/stack.md. Сначала пройди .docs/prompts/stack-check.md.');
	const text = readFileSync(STACK_FILE, 'utf8');
	const nextRow = text.split('\n').find((line) => /^\|\s*`next`\s*\|/.test(line));
	const nextVersion = nextRow?.split('|')[2]?.trim().replace(/`/g, '');
	if (!nextVersion || !/^\d+\.\d+\.\d+$/.test(nextVersion)) {
		fail('В .docs/stack.md не указана точная версия `next` (вида 16.3.1). Сначала пройди .docs/prompts/stack-check.md и подтверди таблицу.');
	}
	const nodeMatch = text.match(/\*\*Node\.js:\*\*\s*v?(\d+(?:\.\d+){0,2})/);
	return { nextVersion, nodeVersion: nodeMatch?.[1] };
}

function mergeGitignore(fromFile) {
	const target = join(ROOT, '.gitignore');
	const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
	const have = new Set(current.split(/\r?\n/).map((l) => l.trim()));
	const extra = readFileSync(fromFile, 'utf8')
		.split(/\r?\n/)
		.filter((line) => line.trim() !== '' && !have.has(line.trim()));
	// `.env*` из шаблона Next скрывает и `.env.example`, а его нужно коммитить.
	if (extra.some((line) => line.trim() === '.env*') && !have.has('!.env.example')) extra.push('!.env.example');
	if (extra.length === 0) return;
	writeFileSync(target, `${current.replace(/\s*$/, '')}\n\n# --- из create-next-app ---\n${extra.join('\n')}\n`);
}

// Своё удаление вместо fs.rmSync: в Node 24 на Windows rmSync молча не удаляет папки,
// если в пути есть не-ASCII символы (например, «Новая папка»).
function removeDir(path) {
	if (!existsSync(path)) return;
	for (const entry of readdirSync(path)) {
		const full = join(path, entry);
		if (lstatSync(full).isDirectory()) removeDir(full);
		else unlinkSync(full);
	}
	rmdirSync(path);
}

function moveEntry(from, to) {
	try {
		renameSync(from, to);
	} catch {
		cpSync(from, to, { recursive: true });
		if (lstatSync(from).isDirectory()) removeDir(from);
		else unlinkSync(from);
	}
}

function main() {
	const { dryRun, name, extraFlags } = parseArgs(process.argv.slice(2));

	if (existsSync(join(ROOT, 'package.json'))) {
		fail('В корне уже есть package.json — приложение уже создано. Ничего не делаю.');
	}
	if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) fail(`Имя "${name}" не подходит для package.json (строчные латинские буквы, цифры, - . _).`);

	const { nextVersion, nodeVersion } = readStack();
	const flags = [...BASE_FLAGS, ...extraFlags];
	const command = `npx --yes create-next-app@${nextVersion} ${APP_DIR_NAME} ${flags.join(' ')}`;

	console.log(`Next.js ${nextVersion} (из .docs/stack.md)`);
	console.log(`Команда: ${command}  (во временной папке .scaffold/)`);
	if (dryRun) {
		console.log('\n--dry-run: ничего не изменено.');
		return;
	}

	removeDir(SCAFFOLD_DIR);
	mkdirSync(SCAFFOLD_DIR);

	// shell: true — чтобы npx нашёлся и в Windows (npx.cmd), и в macOS/Linux.
	const result = spawnSync(command, { cwd: SCAFFOLD_DIR, stdio: 'inherit', shell: true });
	const appDir = join(SCAFFOLD_DIR, APP_DIR_NAME);
	if (result.status !== 0 || !existsSync(join(appDir, 'package.json'))) {
		removeDir(SCAFFOLD_DIR);
		fail('create-next-app завершился с ошибкой (вывод выше). Проверь флаги: npx create-next-app@<версия> --help');
	}

	const entries = readdirSync(appDir).filter((e) => !NEVER_MOVE.has(e) && !KEEP_TEMPLATE_VERSION.has(e));
	const conflicts = entries.filter((e) => e !== '.gitignore' && existsSync(join(ROOT, e)));
	if (conflicts.length > 0) {
		fail(`В корне уже есть: ${conflicts.join(', ')}. Временная папка .scaffold/ оставлена для ручного разбора.`);
	}

	for (const entry of entries) {
		if (entry === '.gitignore') mergeGitignore(join(appDir, entry));
		else moveEntry(join(appDir, entry), join(ROOT, entry));
	}
	removeDir(SCAFFOLD_DIR);

	const pkgPath = join(ROOT, 'package.json');
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
	pkg.name = name;
	if (nodeVersion) pkg.engines = { ...pkg.engines, node: `>=${nodeVersion.split('.')[0]}` };
	writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

	if (nodeVersion && !existsSync(join(ROOT, '.nvmrc'))) writeFileSync(join(ROOT, '.nvmrc'), `${nodeVersion}\n`);
	if (!existsSync(join(ROOT, '.npmrc'))) writeFileSync(join(ROOT, '.npmrc'), 'save-exact=true\nengine-strict=true\n');

	console.log(`\n✔ Приложение создано в корне: ${entries.join(', ')}`);
	console.log('  Документация шаблона (AGENTS.md, CLAUDE.md, README.md, .docs/) не тронута.');
	console.log('\nДальше (делает агент в этом же таске):');
	console.log('  1. Выставить в package.json точные версии из .docs/stack.md (create-next-app ставит диапазоны ^)');
	console.log('  2. npm install');
	console.log('  3. npm run build — проверить, что пустое приложение собирается');
}

main();
