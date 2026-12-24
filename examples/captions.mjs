// Follows a WAV file with @tilawa/core, prints its score and writes the captions next to it.
//   node examples/captions.mjs recitation.wav 112 1 4 [words.json]
// words.json maps "surah:ayah:word" to the text to show. Without it, captions show those references.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadReferenceIndex } from "@tilawa/core";
import { createTilawa, readWav } from "@tilawa/core/node";
import { scoreRecitation, wordTimes, wordTimesToCsv, wordTimesToSrt, wordTimesToVtt } from "../dist/index.js";

const [file, surah, fromAyah, toAyah, wordsFile] = process.argv.slice(2);
if (!toAyah) throw new Error("usage: node examples/captions.mjs <file.wav> <surah> <from ayah> <to ayah> [words.json]");
const words = wordsFile ? JSON.parse(readFileSync(wordsFile, "utf8")) : {};
const text = (w) => words[`${w.surah}:${w.ayah}:${w.word}`] ?? `${w.surah}:${w.ayah}:${w.word}`;
const reference = loadReferenceIndex(JSON.parse(readFileSync(fileURLToPath(import.meta.resolve("@tilawa/core/assets/ref-v6-45.json")), "utf8")));

const tilawa = await createTilawa();
const session = tilawa.startMemorization({ surah: +surah, fromAyah: +fromAyah, toAyah: +toAyah });
const events = [];
session.subscribe((e) => events.push(e));
const { samples, sampleRate } = await readWav(file);
for (let i = 0; i < samples.length; i += 4800) await session.pushAudio(samples.subarray(i, i + 4800), sampleRate);
await session.end();

const { score, coverage, counts, added } = scoreRecitation(events, { reference, passage: session.passage });
console.log({ score, coverage, ...counts, added });
const times = wordTimes(events, reference);
const options = { text, endMs: (samples.length / sampleRate) * 1000 };
writeFileSync(`${file}.srt`, wordTimesToSrt(times, options));
writeFileSync(`${file}.vtt`, wordTimesToVtt(times, options));
writeFileSync(`${file}.csv`, wordTimesToCsv(times, { text }));
session.dispose();
await tilawa.dispose();
