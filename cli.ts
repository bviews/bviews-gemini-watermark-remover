#!/usr/bin/env bun
import path from 'node:path';
import { stat } from 'node:fs/promises';
import { removeWatermark } from './watermark.js';

function printUsage(): void {
  const cmd = 'bun cli.ts';
  console.log(`Usage:
  ${cmd} <image.png> [image2.png ...]
  ${cmd} --output <dir> <image.png> [...]

Removes Gemini's visible watermark from PNG images using reverse alpha blending.

Options:
  --output, -o <dir>  Save processed images to this directory (default: overwrite in place)
  --help, -h          Show help

Examples:
  ${cmd} generated.png
  ${cmd} -o clean/ img1.png img2.png`);
}

type Args = {
  files: string[];
  outputDir: string | null;
  help: boolean;
};

function parseArgs(argv: string[]): Args {
  const out: Args = { files: [], outputDir: null, help: false };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '--help' || a === '-h') { out.help = true; continue; }
    if (a === '--output' || a === '-o') {
      const v = argv[++i];
      if (!v) throw new Error('Missing value for --output');
      out.outputDir = v;
      continue;
    }
    if (a.startsWith('-')) throw new Error(`Unknown option: ${a}`);
    out.files.push(a);
  }

  return out;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || args.files.length === 0) {
    printUsage();
    if (!args.help) process.exitCode = 1;
    return;
  }

  const { mkdir, copyFile } = await import('node:fs/promises');

  for (const file of args.files) {
    const resolved = path.resolve(file);

    try {
      await stat(resolved);
    } catch {
      console.error(`File not found: ${file}`);
      process.exitCode = 1;
      continue;
    }

    let target = resolved;
    if (args.outputDir) {
      const dir = path.resolve(args.outputDir);
      await mkdir(dir, { recursive: true });
      target = path.join(dir, path.basename(resolved));
      await copyFile(resolved, target);
    }

    const ok = await removeWatermark(target);
    if (ok) {
      console.log(target);
    } else {
      console.error(`Skipped (not a valid PNG or too small): ${file}`);
      process.exitCode = 1;
    }
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
