import { rolldown } from 'rolldown';
import { resolve, dirname, basename, extname } from 'path';
import { existsSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export interface BuildOptions {
  entry: string;
  target: 'lse' | 'mcjs';
  outdir: string;
  pluginName: string;
  pluginVersion: string;
  minify: boolean;
}

export interface BuildResult {
  outputPath: string;
  target: string;
}

export async function build(options: BuildOptions): Promise<BuildResult> {
  const { entry, target, outdir, pluginName, pluginVersion, minify } = options;

  if (!existsSync(entry)) {
    throw new Error(`Entry file not found: ${entry}`);
  }

  if (target !== 'lse' && target !== 'mcjs') {
    throw new Error(`Invalid target "${target}". Use "lse" or "mcjs".`);
  }

  // Shims sit at <root>/shims/ from both src/ and dist/ layouts
  const shimsDir = resolve(__dirname, '../shims');
  const adapterFile = ['.ts', '.js']
    .map(ext => resolve(shimsDir, `${target}-adapter${ext}`))
    .find(f => existsSync(f));

  if (!adapterFile) {
    throw new Error(`Adapter not found for target "${target}"`);
  }

  const entryBasename = basename(entry, extname(entry));
  const outFile = `${entryBasename}.${target}.js`;
  mkdirSync(outdir, { recursive: true });

  const footer = target === 'mcjs'
    ? [
        `pluginInfo = {`,
        `  name: ${JSON.stringify(pluginName)},`,
        `  version: ${JSON.stringify(pluginVersion)},`,
        `  author: 'RosettaMC',`,
        `  description: 'Transpiled via RosettaMC',`,
        `};`,
        `function onEnable() {`,
        `  if (typeof __ros_hooks !== 'undefined' && __ros_hooks.onEnable) {`,
        `    __ros_hooks.onEnable.forEach(function(f) { f(); });`,
        `  }`,
        `}`,
        `function onDisable() {`,
        `  if (typeof __ros_hooks !== 'undefined' && __ros_hooks.onDisable) {`,
        `    __ros_hooks.onDisable.forEach(function(f) { f(); });`,
        `  }`,
        `}`,
        `this.onEnable = onEnable;`,
        `this.onDisable = onDisable;`,
        `this.pluginInfo = pluginInfo;`,
      ].join('\n')
    : [
        `if (typeof __ros_hooks !== 'undefined' && __ros_hooks.onEnable) {`,
        `  __ros_hooks.onEnable.forEach(function(f) { f(); });`,
        `}`,
      ].join('\n');

  const bundle = await rolldown({
    input: entry,
    plugins: [
      {
        name: 'rosettamc-resolve',
        resolveId(id: string, importer: string | undefined) {
          if (id === 'rosettamc') {
            return adapterFile;
          }
          return null;
        },
      },
      {
        name: 'rosettamc-footer',
        renderChunk(code: string): string {
          return code + '\n' + footer;
        },
      },
    ],
  });

  // Generate output
  const result = await bundle.generate({
    format: 'iife',
    minify,
    sourcemap: false,
  });

  // Write output
  const outPath = resolve(outdir, outFile);
  const chunk = result.output[0];
  if (chunk && chunk.type === 'chunk' && chunk.code) {
    writeFileSync(outPath, chunk.code, 'utf-8');
  }

  await bundle.close();

  return { outputPath: outPath, target };
}
