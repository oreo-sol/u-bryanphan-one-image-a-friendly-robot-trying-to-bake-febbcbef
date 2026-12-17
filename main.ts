// One Image: A Friendly Robot Trying to Bake Bread
//
// A tiny, earnest kitchen robot dusted in flour proudly holds up a
// hilariously lopsided sourdough loaf. The picture ships in this repo as
// entry.png (1024x1024); this program validates it against the quest gate
// (whole PNG, exactly 1024x1024, at most 1 MiB) and copies it to
// /output/entry.png. The source path is resolved relative to this file,
// so the program works from any working directory.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const MAX_BYTES = 1024 * 1024; // 1 MiB gate
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
// ENTRY_OUTPUT only exists so the copy logic can be exercised locally
// where /output may not be writable; the grader run uses the default.
const destination = process.env.ENTRY_OUTPUT ?? "/output/entry.png";

function fail(message: string): never {
  throw new Error(`entry.png: ${message}`);
}

const bytes = readFileSync(source);
if (bytes.length === 0) fail("file is empty");
if (bytes.length > MAX_BYTES) {
  fail(`${bytes.length} bytes exceeds the 1 MiB gate`);
}
for (let i = 0; i < PNG_SIGNATURE.length; i++) {
  if (bytes[i] !== PNG_SIGNATURE[i]) fail("missing PNG signature");
}
// IHDR is the first chunk: width and height are big-endian uint32s at
// offsets 16 and 20, right after the signature, length and "IHDR" type.
if (bytes.toString("ascii", 12, 16) !== "IHDR") fail("missing IHDR chunk");
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(source, destination);

const written = statSync(destination).size;
if (written !== bytes.length) {
  throw new Error(`wrote ${written} bytes, expected ${bytes.length}`);
}
console.log(
  `Wrote ${destination} (${width}x${height} PNG, ${written} bytes)`,
);
