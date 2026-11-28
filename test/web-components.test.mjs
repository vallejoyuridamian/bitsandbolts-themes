import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { generatedIconStylesheet, staleWebComponent } from '../lib/web-components.mjs';

test('component reuse requires the same inventory and exact source bytes', async t => {
  const root = await mkdtemp(join(tmpdir(), 'theme-components-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = join(root, 'components');
  const output = join(root, 'dist/web/components');
  await mkdir(source);
  await writeFile(join(source, 'button.css'), 'new');
  assert.equal(staleWebComponent(root), 'dist/web/components');
  await mkdir(output, { recursive: true });
  await writeFile(join(output, generatedIconStylesheet), 'generated');
  assert.equal(staleWebComponent(root), 'button.css');
  await writeFile(join(output, 'button.css'), 'old');
  assert.equal(staleWebComponent(root), 'button.css');
  await writeFile(join(output, 'button.css'), 'new');
  assert.equal(staleWebComponent(root), null);
  await rm(join(source, 'button.css'));
  assert.equal(staleWebComponent(root), 'button.css');
});
