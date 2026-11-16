// Changes how fast Yuki talks without changing her pitch. Simply playing audio faster raises the
// pitch, so this repeats or skips tiny slices instead, choosing each one where its waveform lines up
// with the last (the WSOLA method), so the joins can't be heard.

const FRAME = 720; // 30 ms at Gemini's 24 kHz.
const HOP = FRAME / 2;
// How far each slice may move to line up with the last: about one cycle of a low voice.
const SEARCH = 144;
// The lining up only needs a rough match, so it compares every third sample to save time.
const MATCH_STRIDE = 3;

// A Hann window, which overlaps with itself at half its length to add up to exactly one.
const WINDOW = Float32Array.from({ length: FRAME }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FRAME));

/** Streams audio through at `rate` times its normal speed. 1.25 is a quarter faster, 0.8 is slower. */
export class TimeStretcher {
  private input = new Float32Array(0);
  /** The position in the whole stream of input[0], since used input is dropped as it goes. */
  private base = 0;
  private frames = 0;
  private lastStart = 0;
  private overlap = new Float32Array(HOP);

  constructor(readonly rate: number) {}

  /** Adds audio, and returns whatever is ready to play. A little is held back until more arrives. */
  push(samples: Float32Array): Float32Array {
    const joined = new Float32Array(this.input.length + samples.length);
    joined.set(this.input);
    joined.set(samples, this.input.length);
    this.input = joined;

    const ready: Float32Array[] = [];
    for (;;) {
      const slice = this.nextSlice();
      if (!slice) break;
      ready.push(slice);
    }
    this.dropUsedInput();
    return concat(ready);
  }

  /** Returns everything still held back, for the end of a line. The stretcher is then empty. */
  flush(): Float32Array {
    const end = this.base + this.input.length;
    if (this.frames === 0) {
      const all = this.input;
      this.reset();
      return all;
    }
    // Fades from the last slice into the rest of the audio exactly as it carries on, so nothing is lost.
    // Every slice needs a full frame of input, so at least HOP samples always remain here.
    const from = this.lastStart + HOP;
    const rest = new Float32Array(end - from);
    for (let i = 0; i < rest.length; i++) {
      const sample = this.at(from + i);
      rest[i] = i < HOP ? this.overlap[i]! + sample * WINDOW[i]! : sample;
    }
    this.reset();
    return rest;
  }

  private reset(): void {
    this.input = new Float32Array(0);
    this.base = 0;
    this.frames = 0;
    this.lastStart = 0;
    this.overlap = new Float32Array(HOP);
  }

  private at(position: number): number {
    return this.input[position - this.base] ?? 0;
  }

  /** The next HOP samples of output, or nothing if more input is needed first. */
  private nextSlice(): Float32Array | undefined {
    const end = this.base + this.input.length;
    if (this.frames === 0) {
      if (end < FRAME) return undefined;
      // The first slice plays as it is, so a line never starts with a fade.
      const out = new Float32Array(HOP);
      for (let i = 0; i < HOP; i++) {
        out[i] = this.at(i);
        this.overlap[i] = this.at(HOP + i) * WINDOW[HOP + i]!;
      }
      this.lastStart = 0;
      this.frames = 1;
      return out;
    }

    const target = Math.round(this.frames * HOP * this.rate);
    const natural = this.lastStart + HOP;
    if (Math.max(target + SEARCH, natural) + FRAME > end) return undefined;

    const start = this.bestStart(target, natural);
    const out = new Float32Array(HOP);
    for (let i = 0; i < HOP; i++) {
      out[i] = this.overlap[i]! + this.at(start + i) * WINDOW[i]!;
      this.overlap[i] = this.at(start + HOP + i) * WINDOW[HOP + i]!;
    }
    this.lastStart = start;
    this.frames += 1;
    return out;
  }

  /** Near `target`, the slice whose waveform best continues the audio that would naturally come next. */
  private bestStart(target: number, natural: number): number {
    let best = Math.max(target, 0);
    let bestScore = -Infinity;
    for (let candidate = Math.max(target - SEARCH, 0); candidate <= target + SEARCH; candidate++) {
      let match = 0;
      let energy = 1e-9;
      for (let i = 0; i < FRAME; i += MATCH_STRIDE) {
        const sample = this.at(candidate + i);
        match += sample * this.at(natural + i);
        energy += sample * sample;
      }
      const score = match / Math.sqrt(energy);
      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  }

  private dropUsedInput(): void {
    const target = Math.round(this.frames * HOP * this.rate);
    const keepFrom = Math.min(target - SEARCH, this.lastStart + HOP);
    const drop = keepFrom - this.base;
    if (drop <= 0) return;
    this.input = this.input.slice(drop);
    this.base += drop;
  }
}

function concat(parts: Float32Array[]): Float32Array {
  if (parts.length === 1) return parts[0]!;
  const out = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
