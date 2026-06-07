import { Command } from 'commander';
import { build } from '../transpiler/index.js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../package.json'), 'utf-8'));

const program = new Command();

program
  .name('rosettamc')
  .description('UnifyJS transpiler — write once, run on LSE and MC-JS')
  .version(pkg.version);

program
  .command('build')
  .description('Transpile a unified plugin to target platform')
  .argument('<entry>', 'Entry TS/JS file')
  .requiredOption('-t, --target <target>', 'Target platform: lse | mcjs')
  .option('-o, --outdir <dir>', 'Output directory', 'dist')
  .option('-n, --name <name>', 'Plugin name (for metadata)')
  .option('-v, --version <version>', 'Plugin version', '0.1.0')
  .option('--pretty', 'Pretty-print output', false)
  .action(async (entry: string, options: { target: string; outdir: string; name?: string; version: string; pretty: boolean }) => {
    try {
      const result = await build({
        entry: resolve(process.cwd(), entry),
        target: options.target as 'lse' | 'mcjs',
        outdir: resolve(process.cwd(), options.outdir),
        pluginName: options.name || 'RosettaPlugin',
        pluginVersion: options.version,
        minify: !options.pretty,
      });
      console.log(`[rosettamc] ✓ Built for ${options.target}`);
      console.log(`[rosettamc]   ${result.outputPath}`);
    } catch (e: any) {
      console.error(`[rosettamc] ✗ ${e.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
