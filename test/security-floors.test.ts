import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const floors: Record<string, { version: string; advisory: string }> = {
  '@clerk/nextjs': { version: '6.39.2', advisory: 'GHSA-vqx2-fgx2-5wq9 createRouteMatcher bypass' },
  '@clerk/shared': { version: '3.47.6', advisory: 'GHSA-w24r-5266-9c3c authorization bypass' },
  next: { version: '16.4.5', advisory: 'GHSA-w37m-7fhw-fmv9 Server Actions source exposure' },
  '@tiptap/core': { version: '3.30.5', advisory: 'GHSA-cp6q-959q-f8rh mergeAttributes __proto__' },
  'prosemirror-view': { version: '1.42.3', advisory: 'GHSA-c8x8-7fp4-3x9w paste XSS' },
  convex: { version: '1.48.0', advisory: 'GHSA-qw8j-4xj7-6f28 DNS rebinding' },
  zod: { version: '4.6.6', advisory: 'GHSA-mrhx-c7xc-m3w5 memory exhaustion' },
};

const lockfile = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));

function lockedVersion(name: string): string {
  return lockfile.packages[`node_modules/${name}`].version;
}

function atLeast(version: string, floor: string): boolean {
  const a = version.split(/[.-]/).slice(0, 3).map(Number);
  const b = floor.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
}

for (const [name, { version, advisory }] of Object.entries(floors)) {
  test(`${name} is patched for ${advisory}`, () => {
    const locked = lockedVersion(name);
    assert.ok(atLeast(locked, version), `${name} ${locked} is below ${version}`);
  });
}
