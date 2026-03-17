---
name: gemini-watermark-remover
description: Removes the visible SynthID watermark (sparkle logo) that Google Gemini adds to AI-generated PNG images using reverse alpha blending. Use this skill whenever the user mentions removing watermarks from Gemini images, cleaning up Gemini-generated photos, "Gemini watermark", "Gemini 水印", "SynthID", "remove AI watermark", "去水印", or has PNG images with a sparkle/star logo in the bottom-right corner. Also trigger when the user generates images with Gemini and wants them cleaned up, or when processing batches of AI-generated images that may have Gemini watermarks. Even casual mentions like "这图右下角有个水印" or "clean up this Gemini image" should activate this skill.
---

# Gemini Watermark Remover

Removes the visible SynthID watermark (sparkle logo) from Google Gemini AI-generated PNG images by reversing the alpha compositing operation.

## Background

Google Gemini overlays a semi-transparent white sparkle logo in the bottom-right corner of every generated image. This tool reconstructs the original pixels underneath the watermark using pre-computed alpha maps extracted from the watermark pattern.

Two watermark sizes are detected automatically based on image dimensions:

| Image size | Logo size | Margin from edges |
|------------|-----------|-------------------|
| ≤ 1024×1024 | 48×48 px | 32 px |
| > 1024×1024 | 96×96 px | 64 px |

## Prerequisites

**Bun** runtime is required. Check with `which bun`. If not installed:

```bash
curl -fsSL https://bun.sh/install | bash
```

## Setup (once per environment)

Install dependencies before first use:

```bash
cd <skill-dir> && bun install
```

`<skill-dir>` is the directory containing this SKILL.md file.

## Usage

```bash
# Single image — modifies in-place
bun <skill-dir>/cli.ts image.png

# Preserve original — save to output directory
bun <skill-dir>/cli.ts --output clean/ image.png

# Batch processing
bun <skill-dir>/cli.ts image1.png image2.png image3.png

# Batch with output directory
bun <skill-dir>/cli.ts -o cleaned/ *.png
```

**Output behavior:**
- Success → prints the output file path to stdout (one per line)
- Failure → prints error to stderr, sets exit code 1
- Skipped files (not PNG or too small) are reported but don't stop batch processing

## Recommended Workflow

1. Identify the user's PNG files that need watermark removal
2. Check if bun is available; install if missing
3. Run `bun install` in the skill directory if dependencies aren't installed yet
4. **Default to `--output`** to preserve originals — only modify in-place if the user explicitly asks
5. Run the CLI on the target files
6. Report which files were processed successfully

## Limitations

- **PNG only** — JPEG, WebP, and other formats are not supported. If the user has non-PNG images, suggest converting to PNG first (though this may not perfectly preserve the watermark pattern for removal).
- Images too small to contain the watermark region are skipped automatically.
- Only handles the standard Gemini SynthID **visible** watermark (bottom-right sparkle logo). Does **not** remove invisible/steganographic watermarks.
- The watermark position is fixed at the bottom-right corner — if Gemini changes the position in the future, the alpha maps and position calculation will need updating.
