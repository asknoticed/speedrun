import { readFile } from "node:fs/promises";
import { join } from "node:path";

const localFontCache = new Map<string, ArrayBuffer>();

export async function loadLocalFont(relativePath: string): Promise<ArrayBuffer> {
  const cached = localFontCache.get(relativePath);
  if (cached) return cached;

  const absolute = join(process.cwd(), "public", relativePath);
  const buffer = await readFile(absolute);
  const ab = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  ) as ArrayBuffer;
  localFontCache.set(relativePath, ab);
  return ab;
}

