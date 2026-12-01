import { constants, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

// Resolve actual rendered icons, including names coming from content or expressions.
// Persist package-only icons so a local Pro upgrade survives a clean CI install.
/** @param {string} name @param {string} [root] */
export function vendorIcon(name, root = projectRoot) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`Invalid icon name: "${name}"`);
  }

  const destination = join(root, 'src/icons', `${name}.svg`);
  if (existsSync(destination)) return destination;

  const source = join(root, 'node_modules/pixelarticons/svg', `${name}.svg`);
  if (!existsSync(source)) {
    throw new Error(
      `Icon "${name}" is missing from src/icons/ and the installed pixelarticons package. ` +
      'Install the icon set containing it, then run npm run build locally and commit the copied SVGs in src/icons/.',
    );
  }

  mkdirSync(join(root, 'src/icons'), { recursive: true });
  try {
    copyFileSync(source, destination, constants.COPYFILE_EXCL);
    console.info(`[icons] Copied ${name}.svg to src/icons/ — include it in your commit.`);
  } catch (error) {
    // Concurrent page rendering may already have copied this icon.
    if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) throw error;
  }
  return destination;
}
