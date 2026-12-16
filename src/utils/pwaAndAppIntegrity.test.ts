import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readPngDimensions(filePath: string): {width: number; height: number} {
  const buf = fs.readFileSync(filePath);
  // PNG signature bytes: 89 50 4E 47 0D 0A 1A 0A
  assert.equal(buf[0], 0x89);
  assert.equal(buf[1], 0x50);
  assert.equal(buf[2], 0x4e);
  assert.equal(buf[3], 0x47);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('PWA Icons — all required PNG and SVG icons exist with exact compliant dimensions', () => {
  const checks: Array<{file: string; w: number; h: number}> = [
    {file: 'public/pwa-192x192.png', w: 192, h: 192},
    {file: 'public/pwa-512x512.png', w: 512, h: 512},
    {file: 'public/pwa-maskable-512x512.png', w: 512, h: 512},
    {file: 'public/apple-touch-icon.png', w: 180, h: 180},
  ];

  for (const item of checks) {
    const fullPath = path.join(ROOT, item.file);
    assert.ok(fs.existsSync(fullPath), `Missing PWA icon: ${item.file}`);
    const dims = readPngDimensions(fullPath);
    assert.equal(dims.width, item.w, `${item.file} width mismatch`);
    assert.equal(dims.height, item.h, `${item.file} height mismatch`);
  }

  const svgPath = path.join(ROOT, 'public/icon.svg');
  assert.ok(fs.existsSync(svgPath), 'Missing public/icon.svg');
  const svgText = fs.readFileSync(svgPath, 'utf8');
  assert.ok(svgText.includes('<svg') && svgText.includes('</svg>'));
});

test('PWA HTML & Metadata — index.html and metadata.json declare Helios 3D branding and iOS Safari meta tags', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /<title>Helios 3D/i);
  assert.match(html, /name="theme-color" content="#060911"/i);
  assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/i);
  assert.match(html, /rel="apple-touch-icon" href="\.\/apple-touch-icon\.png"/i);
  assert.match(html, /property="og:title"/i);

  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'metadata.json'), 'utf8')) as {
    name?: string;
    description?: string;
  };
  assert.equal(meta.name, 'Helios 3D');
  assert.ok((meta.description ?? '').length > 20);
});

test('PWA & GitHub Config — vite.config.ts enables VitePWA, Workbox offline caching, and configurable VITE_BASE_PATH', () => {
  const cfg = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
  assert.match(cfg, /VitePWA\(/);
  assert.match(cfg, /VITE_BASE_PATH/);
  assert.match(cfg, /display:\s*'standalone'/);
  assert.match(cfg, /purpose:\s*'maskable'/);
  assert.match(cfg, /workbox:/);
  assert.match(cfg, /devOptions:/);
});

test('Code Quality — zero TODO/FIXME markers or explicit TypeScript any types across src/', () => {
  const srcRoot = path.join(ROOT, 'src');
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        out.push(...walk(full));
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        out.push(full);
      }
    }
    return out;
  };

  for (const file of walk(srcRoot)) {
    if (file.endsWith('.test.ts')) continue;
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!/:\s*any\b|\bas\s+any\b/.test(text), `Explicit any found in ${file}`);
    assert.ok(!/\b(TODO|FIXME)\b/.test(text), `Unfinished TODO/FIXME found in ${file}`);
  }
});

test('Cloudflare Workers Builds has no competing Bun lockfile', () => {
  for (const file of ['bun.lock', 'bun.lockb']) {
    assert.ok(!fs.existsSync(path.join(ROOT, file)), `${file} can make Workers Builds select Bun`);
  }
});

test('Wrangler is pinned locally for deployment', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
    devDependencies?: {wrangler?: string};
  };
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8')) as {
    packages: Record<string, {version?: string}>;
  };
  const version = pkg.devDependencies?.wrangler;
  assert.match(version ?? '', /^\d+\.\d+\.\d+$/, 'Declare an exact Wrangler version');
  assert.equal(lock.packages['node_modules/wrangler']?.version, version);
});

test('GitHub & Cloudflare Workers Readiness — community health files, bilingual docs, wrangler.jsonc, CI/CF workflows & valid npm lockfile', () => {
  const requiredFiles = [
    'README.md',
    'README.it.md',
    'LICENSE',
    'SECURITY.md',
    'CONTRIBUTING.md',
    'CODE_OF_CONDUCT.md',
    'CHANGELOG.md',
    '.gitignore',
    '.gitattributes',
    '.editorconfig',
    '.nvmrc',
    '.env.example',
    'package-lock.json',
    'wrangler.jsonc',
    'public/_headers',
    '.github/dependabot.yml',
    '.github/PULL_REQUEST_TEMPLATE.md',
    '.github/ISSUE_TEMPLATE/bug_report.yml',
    '.github/ISSUE_TEMPLATE/feature_request.yml',
    '.github/ISSUE_TEMPLATE/config.yml',
    '.github/workflows/ci.yml',
    '.github/workflows/deploy-cloudflare.yml',
  ];

  for (const relPath of requiredFiles) {
    const fullPath = path.join(ROOT, relPath);
    assert.ok(fs.existsSync(fullPath), `Missing readiness file: ${relPath}`);
  }

  // Bilingual README cross-links & package.json hygiene
  const readmeEn = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const readmeIt = fs.readFileSync(path.join(ROOT, 'README.it.md'), 'utf8');
  assert.match(readmeEn, /README\.it\.md/);
  assert.match(readmeIt, /README\.md/);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
    name?: string;
    license?: string;
    engines?: {node?: string};
  };
  assert.equal(pkg.name, 'helios-3d');
  assert.equal(pkg.license, 'MIT');
  assert.ok(Boolean(pkg.engines?.node), 'package.json must declare engines.node');

  // Verify Cloudflare Workers Static Assets configuration
  const wrangler = JSON.parse(fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8')) as {
    name?: string;
    build?: {command?: string};
    assets?: {directory?: string; not_found_handling?: string};
  };
  assert.equal(wrangler.name, 'helios3d');
  assert.equal(wrangler.build?.command, 'npm run build');
  assert.equal(wrangler.assets?.directory, './dist');
  assert.equal(wrangler.assets?.not_found_handling, 'single-page-application');

  // Verify package-lock.json contains genuine registry resolved URLs & integrity hashes for npm ci
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8')) as {
    lockfileVersion?: number;
    packages?: Record<
      string,
      {resolved?: string; integrity?: string; inBundle?: boolean; link?: boolean}
    >;
  };
  assert.equal(lock.lockfileVersion, 3);
  const lockEntries = Object.entries(lock.packages ?? {}).filter(([k]) => k !== '');
  assert.ok(lockEntries.length > 50, 'package-lock.json must contain resolved dependency graph');
  const missingResolved = lockEntries.filter(
    ([, meta]) => !meta.inBundle && !meta.link && (!meta.resolved || !meta.integrity),
  );
  assert.equal(
    missingResolved.length,
    0,
    `package-lock.json has ${missingResolved.length} entries missing resolved/integrity for npm ci`,
  );

  // Verify workflows enforce least-privilege permissions and npm ci
  const ciYml = fs.readFileSync(path.join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  const cfYml = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy-cloudflare.yml'), 'utf8');
  assert.match(ciYml, /contents:\s*read/);
  assert.match(ciYml, /npm ci/);
  assert.match(cfYml, /cloudflare\/wrangler-action@v4/);
  assert.match(cfYml, /npm ci/);
});

