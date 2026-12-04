/**
 * Dead-code gate: runs knip and fails only on findings that are NOT in quality-baseline.json.
 *
 * Why a baseline: some findings are known and need a lead decision (see docs/quality-report.md).
 * Failing on every finding would block unrelated work; failing on new ones stops regressions.
 * A baseline entry that no longer appears is reported as stale, so the list only shrinks.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASELINE_PATH = fileURLToPath(new URL('../quality-baseline.json', import.meta.url));

/** knip report arrays that hold one finding per entry. */
const FINDING_LISTS = [
  'files',
  'dependencies',
  'devDependencies',
  'optionalPeerDependencies',
  'unlisted',
  'unresolved',
  'binaries',
  'exports',
  'types',
  'enumMembers',
  'namespaceMembers',
  'duplicates',
  'catalog',
  'catalogReferences',
  'subpaths',
];

/** Turns a knip JSON report into stable keys: "<list>|<file>|<name>". */
export function collectKeys(report) {
  const keys = new Set();
  for (const issue of report.issues ?? []) {
    for (const list of FINDING_LISTS) {
      for (const item of issue[list] ?? []) {
        keys.add(`${list}|${issue.file}|${item.name ?? JSON.stringify(item)}`);
      }
    }
  }
  return keys;
}

function runKnip() {
  const result = spawnSync('npx', ['--no-install', 'knip', '--reporter', 'json', '--no-progress'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  // knip exits 1 when it finds anything; the JSON on stdout is the result, not the exit code.
  try {
    return JSON.parse(result.stdout);
  } catch {
    throw new Error(`knip did not print JSON (exit ${result.status}): ${result.stderr.trim()}`);
  }
}

function main() {
  const baseline = new Set(JSON.parse(readFileSync(BASELINE_PATH, 'utf8')).findings);
  const found = collectKeys(runKnip());
  const added = [...found].filter((key) => !baseline.has(key));
  const stale = [...baseline].filter((key) => !found.has(key));

  console.log(`[check-dead] ${found.size} findings, ${baseline.size} accepted in quality-baseline.json.`);
  for (const key of stale) console.log(`[check-dead] stale (fixed, remove from baseline): ${key}`);
  if (added.length === 0) {
    console.log('[check-dead] ok: no new dead code.');
    return;
  }
  for (const key of added) console.error(`[check-dead] NEW finding: ${key}`);
  console.error(`[check-dead] ${added.length} new finding(s). Remove the code, or review and add to quality-baseline.json.`);
  process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
