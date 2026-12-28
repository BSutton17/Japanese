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
  // More words for each topic in scenes.ts, so there are always new ones to teach about it.
  [["今朝", "this morning"], ["今夜", "tonight"], ["さっき", "a little while ago"], ["ニュース", "news"], ["変わる", "to change"], ["よかった", "I'm glad, that's good", "よかった"], ["家にいます", "I'm staying home, I'm at home", "いえにいます"]],
  [["勝つ", "to win"], ["負ける", "to lose"], ["始める", "to start"], ["止める", "to stop (something)"], ["強い", "strong"], ["弱い", "weak"], ["難しすぎる", "too hard", "むずかしすぎる"], ["新作", "new release", "しんさく"], ["オンライン", "online"], ["相手", "opponent, partner"]],
  [["卵", "egg"], ["果物", "fruit"], ["パン", "bread"], ["昼ごはん", "lunch", "ひるごはん"], ["作る", "to make"], ["お腹", "stomach, as in お腹がすきました"], ["まずい", "tastes bad"], ["牛肉", "beef"], ["鶏肉", "chicken", "とりにく"], ["味", "taste, flavor"], ["足りる", "to be enough"]],
  [["牛乳", "milk"], ["ジュース", "juice"], ["ビール", "beer"], ["温かい", "warm (food or drink)", "あたたかい"], ["熱い", "hot (to touch or drink)"], ["氷", "ice"], ["一杯", "one cup, one glass", "いっぱい"], ["紅茶", "black tea"], ["喉", "throat, as in 喉が渇きました"], ["コップ", "cup, glass"]],
  [["昼", "daytime, noon"], ["午前", "morning, a.m."], ["午後", "afternoon, p.m."], ["シャワー", "shower"], ["浴びる", "to take (a shower)"], ["洗う", "to wash"], ["着る", "to put on, to wear"], ["出る", "to leave, to go out"], ["始まる", "to begin"], ["終わる", "to end"], ["急ぐ", "to hurry"], ["早く", "early, quickly", "はやく"]],
  [["土曜日", "Saturday"], ["日曜日", "Sunday"], ["金曜日", "Friday"], ["予定", "plans"], ["買い物", "shopping"], ["ゆっくり", "slowly, taking it easy"], ["約束", "promise, plans with someone"], ["天気予報", "weather forecast"], ["何も", "nothing, as in 何もしません"]],
  [["出身", "where someone is from"], ["国", "country"], ["アメリカ人", "American (person)", "アメリカじん"], ["住所", "address"], ["会社員", "company employee", "かいしゃいん"], ["何歳", "how old", "なんさい"], ["知り合い", "acquaintance"], ["英語", "English"], ["外国", "foreign country"]],
  [["歌", "song"], ["歌う", "to sing"], ["踊る", "to dance"], ["弾く", "to play (guitar, piano)"], ["ギター", "guitar"], ["ピアノ", "piano"], ["絵", "picture, drawing"], ["絵を描く", "to draw a picture", "えをかく"], ["集める", "to collect"], ["コンサート", "concert"], ["人気", "popular, as in 人気があります"]],
  [["映画館", "movie theater"], ["怖い", "scary"], ["悲しい", "sad"], ["つまらない", "boring"], ["俳優", "actor"], ["チケット", "ticket", "チケット"], ["席", "seat"], ["話", "story"], ["笑う", "to laugh"], ["泣く", "to cry"]],
  [["両親", "parents"], ["妹", "my younger sister"], ["兄弟", "siblings"], ["彼女", "girlfriend, she"], ["彼氏", "boyfriend", "かれし"], ["結婚", "marriage, as in 結婚する"], ["親友", "best friend"], ["親切", "kind, helpful"], ["一人", "one person, alone"], ["二人", "two people"], ["電話", "phone call"], ["手紙", "letter"]],
  [["シャツ", "shirt"], ["帽子", "hat"], ["鞄", "bag", "かばん"], ["財布", "wallet"], ["スーパー", "supermarket", "スーパー"], ["色", "color"], ["赤い", "red"], ["青い", "blue"], ["白い", "white"], ["黒い", "black"], ["払う", "to pay"], ["売る", "to sell"], ["大きすぎる", "too big", "おおきすぎる"]],
  [["飛行機", "airplane"], ["空港", "airport"], ["ホテル", "hotel"], ["地図", "map"], ["切符", "ticket (train)"], ["荷物", "luggage"], ["パスポート", "passport"], ["予約", "reservation"], ["地下鉄", "subway"], ["駅前", "in front of the station", "えきまえ"], ["乗る", "to ride, to get on"], ["降りる", "to get off"], ["着く", "to arrive"]],
  [["春", "spring"], ["秋", "fall, autumn"], ["雪", "snow"], ["風", "wind"], ["晴れ", "sunny"], ["曇り", "cloudy"], ["傘", "umbrella"], ["涼しい", "cool"], ["暖かい", "warm (weather)"], ["台風", "typhoon"], ["空", "sky"]],
  [["漢字", "kanji"], ["言葉", "word, language"], ["意味", "meaning"], ["発音", "pronunciation"], ["覚える", "to memorize, to remember"], ["忘れる", "to forget"], ["書く", "to write"], ["質問", "question"], ["答える", "to answer"], ["教える", "to teach, to tell"], ["文法", "grammar"], ["宿題", "homework"]],
  [["試験", "exam"], ["図書館", "library"], ["教室", "classroom"], ["クラス", "class"], ["数学", "math"], ["歴史", "history"], ["科学", "science"], ["専攻", "major, as in 専攻は何ですか"], ["卒業", "graduation, as in 卒業する"], ["受ける", "to take (an exam)"]],
  [["お酒", "alcohol"], ["飲み会", "drinking party", "のみかい"], ["カラオケ", "karaoke", "カラオケ"], ["誘う", "to invite"], ["遅い", "late, slow"], ["待つ", "to wait"], ["駐車場", "parking lot"], ["タクシー", "taxi"], ["運転", "driving, as in 運転する"], ["賑やか", "lively"]],
  [["メニュー", "menu"], ["注文", "order, as in 注文する"], ["お会計", "the check, please, as in お会計お願いします", "おかいけい"], ["店員", "store clerk, server"], ["箸", "chopsticks"], ["塩", "salt"], ["砂糖", "sugar"], ["お腹いっぱい", "full, as in お腹いっぱいです", "おなかいっぱい"], ["デザート", "dessert"], ["美味しそう", "looks delicious", "おいしそう"]],
  [["道", "road, way"], ["橋", "bridge"], ["川", "river"], ["銀行", "bank"], ["郵便局", "post office"], ["コンビニ", "convenience store", "コンビニ"], ["建物", "building"], ["不便", "inconvenient"], ["隣", "next to, next door"], ["右", "right"], ["左", "left"], ["曲がる", "to turn"], ["うるさい", "noisy"]],
  [["試合", "game, match"], ["チーム", "team"], ["選手", "player, athlete"], ["応援", "cheering for, as in 応援する"], ["ボール", "ball"], ["投げる", "to throw"], ["ジム", "gym", "ジム"], ["速い", "fast"], ["水泳", "swimming"], ["バスケ", "basketball", "バスケ"]],
  [["主人公", "main character"], ["小説", "novel"], ["雑誌", "magazine"], ["新聞", "newspaper"], ["作家", "author"], ["声", "voice"], ["続き", "the next part, what happens next"], ["貸す", "to lend"], ["借りる", "to borrow"]],
  [["ケーキ", "cake"], ["おめでとう", "congratulations, as in 誕生日おめでとう"], ["あげる", "to give"], ["もらう", "to receive"], ["お正月", "New Year's", "おしょうがつ"], ["祝う", "to celebrate"], ["夏休み", "summer vacation"], ["花火", "fireworks"], ["お祭り", "festival"], ["花", "flower"], ["月", "month, moon"]],
  [["神社", "shrine"], ["お城", "castle", "おしろ"], ["美術館", "art museum"], ["博物館", "museum"], ["庭", "garden"], ["お土産", "souvenir"], ["案内", "guiding, as in 案内する"], ["入口", "entrance"], ["出口", "exit"], ["温泉", "hot spring"], ["撮る", "to take (a photo)"], ["景色", "scenery, view"]],
  [["仕事を探す", "to look for a job", "しごとをさがす"], ["留学", "studying abroad, as in 留学する"], ["決める", "to decide"], ["つもり", "intend to, as in 行くつもりです"], ["目標", "goal"], ["頑張る", "to do your best", "がんばる"], ["自分", "oneself"], ["続ける", "to continue"], ["引っ越す", "to move (house)"], ["お金持ち", "rich"]],
  [["怒る", "to get angry"], ["心配", "worry, as in 心配です"], ["緊張", "being nervous, as in 緊張する"], ["寂しい", "lonely"], ["気分", "mood, how you feel"], ["風邪", "a cold, as in 風邪をひきました"], ["熱", "fever"], ["びっくりする", "to be surprised"], ["安心", "relief, as in 安心する"]],
  [["送る", "to send"], ["メッセージ", "message"], ["アプリ", "app", "アプリ"], ["電池", "battery"], ["壊れる", "to break"], ["番号", "number"], ["見つける", "to find"], ["ダウンロード", "download", "ダウンロード"]],
  // Phrases and small words that make someone sound fluent, whatever they're talking about.
  [["そうなんですか", "oh really?, I see, when you hear something new", "そうなんですか"], ["いいですね", "that's nice, sounds good", "いいですね"]],
  [["確かに", "true, good point", "たしかに"], ["私もです", "me too", "わたしもです"], ["ちょっと", "a little, a bit"]],
  [["えっと", "um, while you think", "えっと"], ["英語で何ですか", "what is it in English?", "えいごでなんですか"], ["何て言いますか", "how do you say it?", "なんていいますか"]],
  [["もう", "already"], ["実は", "actually, to tell the truth"], ["たぶん", "probably, maybe"]],
  [["やっぱり", "as I thought, after all"], ["特に", "especially"], ["けど", "but, though, as in 好きですけど", "けど"]],
  [["なので", "so, that's why", "なので"], ["そして", "and then"], ["違います", "no, that's not right", "ちがいます"]],
  [["同じ", "the same"], ["分かりました", "got it, understood", "わかりました"], ["知りません", "I don't know (it)", "しりません"]],
  [["かもしれません", "might, as in 行くかもしれません (I might go)", "かもしれません"], ["つもりです", "plan to, as in 行くつもりです (I plan to go)", "つもりです"], ["てもいいですか", "may I, as in 食べてもいいですか (may I eat it?)", "てもいいですか"]],
  [["なければなりません", "have to, as in 行かなければなりません (I have to go)", "なければなりません"], ["楽しかったです", "it was fun", "たのしかったです"], ["大変ですね", "that sounds tough", "たいへんですね"]],
  [["残念ですね", "that's too bad", "ざんねんですね"], ["気をつけて", "take care, be careful", "きをつけて"], ["どうしたんですか", "what's wrong?, what happened?", "どうしたんですか"]],
  [["すぐ", "right away, soon"], ["全然", "not at all, as in 全然分かりません"], ["まあ", "well, I guess"]],
  [["大体", "mostly, roughly"], ["普通", "normal, usually"], ["最初", "the first, at first"]],
  [["最後", "the last, at the end"], ["思い出す", "to remember, to recall"], ["ところで", "by the way"]],
  [["ちなみに", "by the way, just so you know", "ちなみに"], ["意外と", "surprisingly", "いがいと"], ["後で", "later", "あとで"]],
  [["冗談です", "I'm joking", "じょうだんです"], ["助かります", "that helps a lot, thank you", "たすかります"]],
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

/**
 * What makes someone sound fluent in any conversation: reactions, connecting words, and ways to say what
 * they think, plan, or want. Most useful first.
 */
const FLUENCY =
  "そうですね そうなんですか ほんとう いいですね なるほど 確かに 私もです でも だから ちょっと えっと 英語で何ですか 何て言いますか もう まだ 実は たぶん やっぱり 特に 例えば それから けど なので そして 違います 同じ と思います どう思いますか 一番好き 分かりました もちろん いつも あまり 時々 知りません かもしれません つもりです 行ってみたい のほうが好き まだ分かりません てもいいですか なければなりません 楽しかったです 大変ですね 残念ですね 気をつけて どうしたんですか すぐ 全然 まあ 大体 普通 最初 最後 思い出す ところで ちなみに 意外と 後で 冗談です 助かります".split(" ");

const BY_SPELLING = new Map(CURRICULUM.map((entry) => [entry.spelling, entry]));
export const FLUENCY_PHRASES: readonly LessonWord[] = FLUENCY.flatMap((spelling) => BY_SPELLING.get(spelling) ?? []);
export const FLUENCY_SIZE = FLUENCY.length;

/** The set phrases that aren't in the word list, so whether they've been learned is tracked by spelling. */
export const CURRICULUM_PHRASES = CURRICULUM.filter((entry) => !entry.word);
