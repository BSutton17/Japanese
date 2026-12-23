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
  // Words for the later topics in scenes.ts, a set for each.
  [["大学", "university, college"], ["授業", "class, lesson"], ["先生", "teacher"], ["学生", "student"], ["優しい", "kind, nice"]],
  [["出かける", "to go out"], ["パーティー", "party"], ["どっちも好き", "like both, as in どっちも好きです", "どっちもすき"]],
  [["レストラン", "restaurant"], ["辛い", "spicy"], ["甘い", "sweet"], ["コーヒー", "coffee"], ["野菜", "vegetables"], ["何でも好き", "like anything, as in 何でも好きです", "なんでもすき"]],
  [["町", "town"], ["静か", "quiet"], ["きれい", "pretty, clean"], ["海", "sea, beach"], ["山", "mountain"]],
  [["サッカー", "soccer", "サッカー"], ["野球", "baseball", "やきゅう"], ["運動", "exercise, as in 運動する"], ["得意", "good at, as in サッカーが得意です", "とくい"]],
  [["アニメ", "anime", "アニメ"], ["漫画", "manga, comics"], ["読む", "to read"], ["本", "book"], ["見たことがありません", "I've never seen it", "みたことがありません"]],
  [["誕生日", "birthday"], ["プレゼント", "present, gift"], ["休み", "day off, vacation"], ["クリスマス", "Christmas"], ["忘れました", "I forgot", "わすれました"]],
  [["観光", "sightseeing, as in 観光する"], ["お寺", "temple", "おてら"], ["京都", "Kyoto", "きょうと"], ["東京", "Tokyo", "とうきょう"], ["有名", "famous"], ["行ったことがありません", "I've never been there", "いったことがありません"]],
  [["将来", "the future, someday"], ["夢", "dream"], ["習う", "to learn, to take lessons"], ["なりたい", "want to become, as in 先生になりたいです", "なりたい"]],
  [["眠い", "sleepy"], ["痛い", "it hurts, as in 頭が痛いです"], ["疲れました", "I'm tired", "つかれました"]],
  [["使う", "to use"], ["動画", "video", "どうが"], ["便利", "convenient, useful"]],
  // Phrases people answer with and keep a conversation going with, a set for each topic in scenes.ts.
  [["まあまあ", "so-so, as in まあまあです", "まあまあ"], ["あなたは", "and you?, to ask the same question back", "あなたは"], ["もう一度お願いします", "one more time, please", "もういちどおねがいします"], ["ゆっくりお願いします", "slowly, please", "ゆっくりおねがいします"]],
  [["例えば", "for example", "たとえば"], ["たまに", "once in a while", "たまに"], ["一人で", "by myself", "ひとりで"]],
  [["一番好き", "like the most, as in ラーメンが一番好きです", "いちばんすき"], ["食べたことがあります", "I've eaten it before", "たべたことがあります"], ["食べたい", "want to eat, as in 寿司が食べたいです", "たべたい"]],
  [["私も", "me too, as in 私もです", "わたしも"], ["あまり", "not much, as in あまり飲みません", "あまり"]],
  [["だいたい", "usually, about, as in だいたい七時です", "だいたい"], ["それから", "and then, after that", "それから"]],
  [["まだ分かりません", "I don't know yet", "まだわかりません"], ["特にありません", "nothing in particular", "とくにありません"], ["家にいました", "I stayed home", "いえにいました"]],
  [["こちらこそ", "likewise, the pleasure is mine", "こちらこそ"], ["働いています", "I work, as in 店で働いています", "はたらいています"], ["住んでいます", "I live, as in 東京に住んでいます", "すんでいます"]],
  [["最近始めました", "I started recently", "さいきんはじめました"], ["どう思いますか", "what do you think?", "どうおもいますか"]],
  [["見たことがあります", "I've seen it before", "みたことがあります"], ["と思います", "I think, as in おもしろいと思います", "とおもいます"], ["おすすめ", "a recommendation, as in おすすめは何ですか", "おすすめ"]],
  [["仲がいい", "close, get along well, as in 仲がいいです", "なかがいい"], ["近くに", "nearby, as in 近くに住んでいます", "ちかくに"]],
  [["これにします", "I'll take this one", "これにします"], ["ちょうどいい", "just right", "ちょうどいい"]],
  [["行ったことがあります", "I've been there before", "いったことがあります"], ["行ってみたい", "I'd like to try going, as in 京都に行ってみたいです", "いってみたい"], ["初めて", "for the first time", "はじめて"]],
  [["のほうが好き", "like it more, as in 夏のほうが好きです", "のほうがすき"], ["そうでもない", "not really, as in そうでもないです", "そうでもない"]],
  [["少しずつ", "little by little", "すこしずつ"], ["話せるようになりたい", "want to be able to speak, as in 日本語が話せるようになりたいです", "はなせるようになりたい"]],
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
