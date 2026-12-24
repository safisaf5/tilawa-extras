# tilawa-extras

Two small things to do with the events of a [`@tilawa/core`](https://github.com/yazinsai/tilawa) session once a recitation is over:

- **a score**: which words were right, missed or wrong, and how far the reader got;
- **word times**: when each word was heard, and captions in SRT, WebVTT or CSV.

They are pure functions. They read events, and never touch the audio, the model or the network. They started as pull requests to Tilawa ([#137](https://github.com/yazinsai/tilawa/pull/137), [#138](https://github.com/yazinsai/tilawa/pull/138)), whose author preferred to keep the SDK small. This package is independent of that project.

It is not on npm yet. Install it from GitHub:

```sh
npm install github:safisaf5/tilawa-extras @tilawa/core
```

## Use

```js
import { scoreRecitation, wordTimes, wordTimesToVtt } from "tilawa-extras";

const events = [];
session.subscribe((e) => events.push(e));
// ...the recitation, then: await session.end()

const { score, coverage, counts, words } = scoreRecitation(events, { reference, passage: session.passage });

const times = wordTimes(events, reference);
const vtt = wordTimesToVtt(times, { text: (w) => myWords(w), endMs: session.now() });
```

`reference` is what `loadReferenceIndex` from `@tilawa/core` returns for `ref-v6-45.json`. `text` gives the word to show: the package contains no Quran text.

[`examples/captions.mjs`](examples/captions.mjs) does all of it on a WAV file, in Node (it also needs `onnxruntime-node`).

## The score

| Field | Meaning |
|---|---|
| `score` | `correct / (correct + mistake + missed + added)`, from 0 to 100, rounded down |
| `coverage` | how far into the passage the reader got, from 0 to 100 |
| `counts` | words that are `correct`, `mistake`, `missed`, `uncertain` or `unreached` |
| `added` | confirmed added words |
| `words` | every word of the passage with its result |

Stopping early lowers `coverage`, never `score`. A mistake the reader corrected costs nothing. Pronunciation mistakes count when confirmed: filter the events to leave them out.

## Word times

`wordTimes` returns one entry for each word heard, in the order recited, restarts included.

- `heardMs`: when the engine first placed the reader on the word.
- `untilMs`: how long the word stayed the current one, pauses included. It is **not** the end of the word: don't cut audio with it.
- `grouped`: no event named this word alone, so its time is an upper bound.
- `unsure`: the last word before a jump, maybe a wrong guess. SRT and WebVTT leave it out.

## What I measured

With `@tilawa/core` 3.0.0 in Node, declared passages, professional reciters: 58 takes without a mistake, and 156 edited to contain one change. All come from recordings of whole surahs.

| Take | Number | Result |
|---|---:|---|
| No mistake | 58 | all score 100 |
| An ayah repeated | 26 | all score 100 |
| One word left out | 26 | marked `missed` in 24, score 100 in the other 2 |
| One ayah left out | 26 | all its words marked `missed` in 25 |
| One word added | 26 | **score still 100 in 19** |
| An ayah from elsewhere added | 26 | **score still 100 in 22** |
| Two ayahs swapped | 26 | **score still 100 in 20** |

The score is only as good as the events it reads, and the engine rarely confirms an addition or a change of order. When a word or an ayah was left out, another word was also marked in 9 of the 52 takes.

On the takes without a mistake, the first word of an ayah is timed 0.27 s (median) after the ayah starts in a public timing set, and 0.47 s or less in 90% of cases. The first word of a take comes later, 1.04 s, because the engine has to find its place. No caption overlaps another.

Not measured: learners, phone recordings and free recitation.

## Licence

MIT. See [`NOTICE.md`](NOTICE.md) for the projects this code is adapted from.
