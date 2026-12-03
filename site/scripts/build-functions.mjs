/**
 * Builds the Pages Functions artefacts for a Direct Upload deployment. Writes only to
 * artefacts/functions/ (git-ignored); dist/ is never touched.
 *   artefacts/functions/_worker.bundle                 the compiled Functions (multipart body)
 *   artefacts/functions/_routes.json                   sends only /api/* to the Functions
 *   artefacts/functions/functions-filepath-routing-config.json
 * A deployment must send all three with the Pages "create deployment" call (see README, Contact form).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'artefacts', 'functions');
const WRANGLER = join(root, 'node_modules', '.bin', 'wrangler');
const COMPATIBILITY_DATE = '2026-10-15';

const ROUTES = {
  version: 1,
  description: 'Only the contact endpoint runs in the Functions Worker.',
  include: ['/api/*'],
  exclude: [],
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
execFileSync(
  WRANGLER,
  [
    'pages',
    'functions',
    'build',
    join(root, 'functions'),
    '--outfile',
    join(OUT, '_worker.bundle'),
    '--compatibility-date',
    COMPATIBILITY_DATE,
    '--minify',
    '--output-config-path',
    join(OUT, 'functions-filepath-routing-config.json'),
  ],
  { cwd: root, stdio: 'inherit', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } },
);
writeFileSync(join(OUT, '_routes.json'), `${JSON.stringify(ROUTES, null, 2)}\n`);
console.log(`Wrote the Functions artefacts to ${OUT}`);
