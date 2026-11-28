// News-image entry (Node 22, standard library only): the prepared image sits
// beside this file as entry.png, and the program copies it to the output
// directory the grader reads. The image is the entry; this file only moves it.
import { copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
// The gate takes at most 1 MiB; warn on stderr when the picture is past it.
const bytes = statSync(src).size;
if (bytes > 1048576) console.error(`entry.png is ${bytes} bytes, past the 1 MiB gate cap`);
copyFileSync(src, join(outDir, 'entry.png'));
