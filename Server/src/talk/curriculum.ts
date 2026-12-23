import { OTHER_FORMS } from "../vocab/forms.js";
import type { Word } from "../vocab/types.js";
import { WORDS } from "../vocab/words.js";

/**
 * Words for everyday conversation, in the order tutoring teaches them, three at a time. Each set
 * goes together, so its sentences connect. The frequency list alone put words like 紹介 and ぜひ
 * first, which are common in Japanese but not what a beginner talks about.
 * Each word is spelled the way it's usually written, and its meaning is the one used in conversation.
 */
// A phrase that isn't in the word list carries its reading as a third part.
const SETS: readonly (readonly [string, string, string?])[][] = [
  // Greetings and set phrases first, so everyday conversation can start with them.
  [["おはよう", "good morning"], ["こんばんは", "good evening"], ["おやすみ", "good night"]],
  [["お久しぶり", "long time no see, as in お久しぶりです", "おひさしぶり"], ["元気", "well, as in 元気ですか (how are you?)"], ["大丈夫", "OK, all right"]],
  [["はじめまして", "nice to meet you"], ["よろしく", "please treat me well, as in よろしくお願いします"], ["またね", "see you", "またね"]],
  // Questions come early, because everything she asks in conversation is built on them.
  [["何", "what, as in 何ですか or 何を"], ["どこ", "where"], ["いつ", "when"]],
  [["どんな", "what kind of, as in どんな映画"], ["誰", "who"], ["何時", "what time", "なんじ"]],
  [["ゲーム", "game"], ["食べ物", "food"], ["冷たい", "cold (to touch or drink)"]],
  [["会う", "to meet, to see someone"], ["どうして", "why"], ["どう", "how, as in どうですか (how is it?)"]],
  [["日本", "Japan", "にほん"], ["日本語", "Japanese (the language)", "にほんご"]],
  [["いってきます", "I'm off (leaving home)", "いってきます"], ["ただいま", "I'm home", "ただいま"], ["お帰り", "welcome home (おかえり)"]],
  [["いただきます", "said before eating"], ["ごちそうさま", "thanks for the meal"], ["お疲れ様", "thanks for your hard work, good work", "おつかれさま"]],
  [["そうですね", "that's right, let me see", "そうですね"], ["なるほど", "I see"], ["すごい", "amazing"]],
  [["もちろん", "of course"], ["ほんとう", "really, as in 本当ですか (really?)"], ["楽しみ", "looking forward to it"]],
  [["名前", "name"], ["仕事", "job, work"], ["趣味", "hobby"]],
  [["よく", "often"], ["最近", "recently, lately"], ["週末", "weekend", "しゅうまつ"]],
  [["暇", "free, not busy"], ["普段", "usually"], ["他に", "besides that, anything else", "ほかに"]],
  [["好き", "liked, to like"], ["行く", "to go"], ["来る", "to come"]],
  [["食べる", "to eat"], ["飲む", "to drink"], ["おいしい", "delicious"]],
  [["今日", "today"], ["明日", "tomorrow"], ["昨日", "yesterday"]],
  [["家", "home, house"], ["駅", "station"], ["店", "shop"]],
  [["友達", "friend"], ["家族", "family"], ["一緒", "together, as in 一緒に"]],
  [["映画", "movie"], ["音楽", "music"], ["見る", "to watch, to see"]],
  [["楽しい", "fun"], ["おもしろい", "interesting, funny"], ["忙しい", "busy"]],
  [["毎日", "every day"], ["朝", "morning"], ["夜", "night"]],
  [["起きる", "to wake up"], ["寝る", "to sleep, to go to bed"], ["働く", "to work"]],
  [["御飯", "meal, rice (ご飯)"], ["肉", "meat"], ["魚", "fish"]],
  [["水", "water"], ["お茶", "tea"], ["買う", "to buy"]],
  [["話す", "to talk, to speak"], ["聞く", "to listen, to ask"], ["言う", "to say"]],
  [["天気", "weather"], ["暑い", "hot"], ["寒い", "cold (weather)"]],
  [["高い", "expensive, tall"], ["安い", "cheap"], ["いくら", "how much"]],
  [["大きい", "big"], ["小さい", "small"], ["新しい", "new"]],
  [["休む", "to rest, to take a day off"], ["遊ぶ", "to hang out, to play"], ["帰る", "to go home"]],
  [["勉強", "studying, as in 勉強する"], ["練習", "practice, as in 練習する"], ["分かる", "to understand"]],
  [["嬉しい", "happy, glad"], ["疲れる", "to get tired"], ["大好き", "really like, love"]],
  [["お父さん", "father"], ["お母さん", "mother"], ["子供", "child"]],
  [["旅行", "trip, as in 旅行する"], ["電車", "train"], ["車", "car"]],
  [["今週", "this week"], ["来週", "next week"], ["先週", "last week"]],
  [["朝ごはん", "breakfast"], ["晩御飯", "dinner (晩ご飯)"], ["料理", "cooking, food"]],
  [["いつも", "always"], ["時々", "sometimes"], ["とても", "very"]],
  [["学校", "school"], ["会社", "company, office"], ["病院", "hospital"]],
  [["公園", "park"], ["歩く", "to walk"], ["散歩", "a walk, as in 散歩する"]],
  [["難しい", "difficult"], ["簡単", "easy"], ["上手", "good at"]],
  [["欲しい", "to want (a thing)"], ["住む", "to live (somewhere)"], ["知る", "to know, as in 知っています"]],
  [["犬", "dog"], ["猫", "cat"], ["写真", "photo"]],
  [["夏", "summer"], ["冬", "winter"], ["雨", "rain"]],
  [["近い", "near"], ["遠い", "far"], ["早い", "early"]],
  [["携帯", "cell phone"], ["パソコン", "computer"], ["テレビ", "TV"]],
  [["服", "clothes"], ["靴", "shoes"], ["お金", "money"]],
  [["今年", "this year"], ["去年", "last year"], ["来年", "next year"]],
  [["でも", "but"], ["だから", "so, that's why"], ["まだ", "still, not yet"]],
  [["兄", "my older brother"], ["姉", "my older sister"], ["弟", "my younger brother"]],
  [["病気", "sick, illness"], ["薬", "medicine"], ["頭", "head"]],
  [["スポーツ", "sports"], ["泳ぐ", "to swim"], ["走る", "to run"]],
  [["部屋", "room"], ["掃除", "cleaning, as in 掃除する"], ["洗濯", "laundry, as in 洗濯する"]],
];

export interface LessonWord {
  /** How it's taught and written. */
  spelling: string;
  reading: string;
  meaning: string;
  /** The word list's entry. A set phrase like ただいま isn't in it. */
  word?: Word;
}

function find(spelling: string): Word | undefined {
  return (
    WORDS.find((word) => word.word === spelling) ??
    WORDS.find((word) => (OTHER_FORMS[word.id] ?? []).includes(spelling)) ??
    WORDS.find((word) => word.reading === spelling)
  );
}

/**
 * Every curriculum word and phrase, in teaching order. A spelling with no reading that's missing from
 * the word list is a mistake, so it's left out here and caught by tests.
 */
export const CURRICULUM: readonly LessonWord[] = SETS.flat().flatMap(([spelling, meaning, reading]) => {
  if (reading) return [{ spelling, reading, meaning }];
  const word = find(spelling);
  return word ? [{ spelling, reading: word.reading, meaning, word }] : [];
});

export const CURRICULUM_SIZE = SETS.flat().length;

/** The set phrases that aren't in the word list, so whether they've been learned is tracked by spelling. */
export const CURRICULUM_PHRASES = CURRICULUM.filter((entry) => !entry.word);
