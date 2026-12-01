import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { vendorIcon } from './vendor-icon.mjs';

test('copies package-only icons and keeps them available after a clean install', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'vendor-icon-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const installed = join(root, 'node_modules/pixelarticons/svg');
  mkdirSync(installed, { recursive: true });
  const svg = '<svg viewBox="0 0 24 24"><path fill="currentColor" /></svg>';
  writeFileSync(join(installed, 'calendar-right.svg'), svg);

  const destination = vendorIcon('calendar-right', root);
  assert.equal(destination, join(root, 'src/icons/calendar-right.svg'));
  assert.equal(readFileSync(destination, 'utf8'), svg);

  // An installed update must not overwrite the committed version.
  writeFileSync(join(installed, 'calendar-right.svg'), '<svg />');
  vendorIcon('calendar-right', root);
  assert.equal(readFileSync(destination, 'utf8'), svg);

  rmSync(join(root, 'node_modules'), { recursive: true });
  assert.equal(vendorIcon('calendar-right', root), destination);
});

test('reports missing icons and rejects paths outside the icon directory', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'vendor-icon-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.throws(() => vendorIcon('unknown-icon', root), /Icon "unknown-icon" is missing/);
  assert.throws(() => vendorIcon('../outside', root), /Invalid icon name/);
});
