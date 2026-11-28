import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const generatedIconStylesheet = 'semantic-icons.css';

export function webComponentFiles(directory) {
  return readdirSync(directory).filter(name => name.endsWith('.css') || name.endsWith('.js'));
}

// The generator copies these components byte-for-byte. Checkout timestamps do
// not establish whether a development server can reuse them.
export function staleWebComponent(root) {
  const source = join(root, 'components');
  const output = join(root, 'dist/web/components');
  const expected = webComponentFiles(source);
  let files;
  try {
    files = new Set(webComponentFiles(output));
  } catch (error) {
    if (error.code === 'ENOENT') return 'dist/web/components';
    throw error;
  }
  if (!files.delete(generatedIconStylesheet)) return generatedIconStylesheet;
  for (const name of expected) {
    if (!files.delete(name) || !readFileSync(join(source, name)).equals(readFileSync(join(output, name)))) return name;
  }
  return files.values().next().value ?? null;
}
