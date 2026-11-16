import { describe, expect, it } from "vitest";
import { TimeStretcher } from "../../../Client/src/talk/stretch.js";

const RATE = 24000;

/** A voice-like sound: a 180 Hz tone with harmonics, fading in and out like a word. */
function voice(seconds: number, frequency = 180): Float32Array {
  return Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => {
    const t = i / RATE;
    const tone = Math.sin(2 * Math.PI * frequency * t) + 0.5 * Math.sin(2 * Math.PI * 2 * frequency * t) + 0.25 * Math.sin(2 * Math.PI * 3 * frequency * t);
    return 0.3 * tone * Math.min(1, t / 0.05, (seconds - t) / 0.05);
  });
}

/** Streams in uneven pieces, as Gemini's audio arrives, then flushes. */
function stretch(samples: Float32Array, rate: number, pieces = [1919, 4800, 337, 2400]): Float32Array {
  const stretcher = new TimeStretcher(rate);
  const out: number[] = [];
  let at = 0;
  for (let i = 0; at < samples.length; i++) {
    const size = pieces[i % pieces.length]!;
    out.push(...stretcher.push(samples.subarray(at, at + size)));
    at += size;
  }
  out.push(...stretcher.flush());
  return Float32Array.from(out);
}

/** The strongest frequency between 100 and 400 Hz, found by counting how it lines up with itself. */
function pitch(samples: Float32Array): number {
  const middle = samples.subarray(Math.floor(samples.length * 0.3), Math.floor(samples.length * 0.7));
  let bestLag = 0;
  let best = -Infinity;
  for (let lag = Math.floor(RATE / 400); lag <= RATE / 100; lag++) {
    let sum = 0;
    for (let i = 0; i + lag < middle.length; i++) sum += middle[i]! * middle[i + lag]!;
    if (sum > best) {
      best = sum;
      bestLag = lag;
    }
  }
  return RATE / bestLag;
}

/** The biggest jump between neighboring samples, which would be heard as a click. */
function biggestJump(samples: Float32Array): number {
  let jump = 0;
  for (let i = 1; i < samples.length; i++) jump = Math.max(jump, Math.abs(samples[i]! - samples[i - 1]!));
  return jump;
}

describe("changing how fast Yuki talks", () => {
  it.each([1.25, 1.1, 0.8])("plays at %fx speed, taking the right amount of time", (rate) => {
    const input = voice(2);
    const output = stretch(input, rate);
    expect(output.length / input.length).toBeGreaterThan((1 / rate) * 0.97);
    expect(output.length / input.length).toBeLessThan((1 / rate) * 1.03);
  });

  it.each([1.25, 0.8])("keeps her pitch the same at %fx", (rate) => {
    const before = pitch(voice(2));
    const after = pitch(stretch(voice(2), rate));
    expect(Math.abs(after - before) / before).toBeLessThan(0.03);
  });

  it.each([1.25, 0.8])("has no clicks at %fx", (rate) => {
    const input = voice(2);
    expect(biggestJump(stretch(input, rate))).toBeLessThan(biggestJump(input) * 1.5);
  });

  it("keeps her volume steady", () => {
    const loudness = (samples: Float32Array) => Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    const input = voice(2);
    expect(loudness(stretch(input, 1.25)) / loudness(input)).toBeGreaterThan(0.9);
    expect(loudness(stretch(input, 1.25)) / loudness(input)).toBeLessThan(1.1);
  });

  it("comes out the same however the audio is split into pieces", () => {
    const input = voice(1.5);
    const a = stretch(input, 1.2, [24000 * 2]);
    const b = stretch(input, 1.2, [1, 7, 513, 999]);
    expect(b.length).toBe(a.length);
    expect(Math.max(...a.map((value, i) => Math.abs(value - b[i]!)))).toBeLessThan(1e-6);
  });

  it("starts without fading in, and loses nothing at the end", () => {
    const input = voice(1);
    const output = stretch(input, 1.25);
    expect(output.subarray(0, 300)).toEqual(input.subarray(0, 300));
    expect(Math.abs(output.at(-1)!)).toBeLessThan(0.01);
  });

  it("copes with a line too short to stretch", () => {
    const stretcher = new TimeStretcher(1.25);
    expect(stretcher.push(new Float32Array(100).fill(0.1))).toHaveLength(0);
    expect(stretcher.flush()).toHaveLength(100);
    expect(stretcher.flush()).toHaveLength(0);
  });
});
