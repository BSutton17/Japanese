import { KANA_ROWS } from "../kana/data.js";

const ROMAJI = new Map(KANA_ROWS.hiragana.flatMap(({ items }) => items.map(({ kana, romaji }) => [kana, romaji] as const)));

/** Long vowels are written many ways (kyou, kyo, kyō), so all of them come out as a single vowel. */
export function simplifyRomaji(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ou/g, "o")
    .replace(/([aeiou])\1+/g, "$1");
}

/** A kana reading in simplified romaji, for recognizing a word the transcript spelled in Latin letters. */
export function toRomaji(reading: string): string {
  const kana = reading.replace(/[ァ-ヶ]/g, (char) => String.fromCodePoint(char.codePointAt(0)! - 0x60));
  let result = "";
  let doubled = false;
  for (let index = 0; index < kana.length; index++) {
    if (kana[index] === "っ") {
      doubled = true;
      continue;
    }
    const pair = ROMAJI.get(kana.slice(index, index + 2));
    const romaji = pair ?? ROMAJI.get(kana[index]!) ?? "";
    if (pair) index++;
    result += doubled ? romaji.slice(0, 1) + romaji : romaji;
    doubled = false;
  }
  return simplifyRomaji(result);
}
