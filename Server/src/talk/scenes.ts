import { CURRICULUM, type LessonWord } from "./curriculum.js";

/**
 * What tutoring and conversation share. Each topic has the words it needs and the questions Yuki asks
 * about it. Tutoring teaches the words, then has the learner hear and answer those same questions, and
 * conversation is built from the ones they've practiced. Without this, tutoring only ever had them
 * turn English into Japanese, which doesn't prepare anyone to understand a question.
 *
 * Questions use only plain polite forms. Raise SPOKEN_MATCH_VERSION after changing one, so saved
 * conversations are checked for it.
 */
export interface Scene {
  topic: string;
  /** Curriculum spellings, in teaching order: the words its questions need, then phrases to answer with. */
  words: readonly string[];
  /** More words about it, taught once those are known, so a topic never runs out of new ones. */
  more: readonly string[];
  questions: readonly SceneQuestion[];
}

export interface SceneQuestion {
  japanese: string;
  english: string;
}

const scene = (topic: string, words: string, more: string, ...questions: [string, string][]): Scene => ({
  topic,
  words: words.split(" "),
  more: more.split(" "),
  questions: questions.map(([japanese, english]) => ({ japanese, english })),
});

export const SCENES: readonly Scene[] = [
  scene(
    "Greetings and catching up",
    "おはよう こんばんは おやすみ お久しぶり 元気 大丈夫 最近 忙しい 今日 どう まあまあ あなたは もう一度お願いします ゆっくりお願いします",
    "疲れる 今朝 今夜 さっき ニュース 変わる よかった 家にいます",
    ["元気ですか?", "How are you?"],
    ["最近、忙しいですか?", "Have you been busy lately?"],
    ["今日は忙しいですか?", "Are you busy today?"],
    ["最近、どうですか?", "How have things been lately?"],
  ),
  scene(
    "Games",
    "ゲーム 好き どんな いつ よく 誰 例えば たまに 一人で",
    "勝つ 負ける 始める 止める 強い 弱い 難しすぎる 新作 オンライン 相手",
    ["ゲームが好きですか?", "Do you like games?"],
    ["どんなゲームが好きですか?", "What kind of games do you like?"],
    ["よくゲームをしますか?", "Do you play games often?"],
    ["いつゲームをしますか?", "When do you play games?"],
    ["誰とゲームをしますか?", "Who do you play games with?"],
  ),
  scene(
    "Food",
    "何 食べる 食べ物 おいしい 肉 魚 料理 昨日 一番好き 食べたことがあります 食べたい",
    "卵 野菜 果物 パン 昼ごはん 作る お腹 まずい 牛肉 鶏肉 味 足りる",
    ["何を食べますか?", "What do you eat?"],
    ["どんな食べ物が好きですか?", "What kind of food do you like?"],
    ["肉が好きですか、魚が好きですか?", "Do you like meat, or fish?"],
    ["昨日、何を食べましたか?", "What did you eat yesterday?"],
    ["おいしかったですか?", "Was it good?"],
    ["よく料理をしますか?", "Do you cook often?"],
  ),
  scene(
    "Drinks",
    "飲む お茶 水 冷たい 他に 私も あまり",
    "牛乳 ジュース ビール 温かい 熱い 氷 一杯 紅茶 喉 コップ",
    ["何を飲みますか?", "What do you drink?"],
    ["お茶が好きですか?", "Do you like tea?"],
    ["冷たいお茶が好きですか?", "Do you like cold tea?"],
    ["他に何を飲みますか?", "What else do you drink?"],
  ),
  scene(
    "Daily routine",
    "朝 夜 起きる 寝る 何時 いつも だいたい それから",
    "昼 午前 午後 シャワー 浴びる 洗う 着る 出る 始まる 終わる 急ぐ 早く",
    ["朝、何時に起きますか?", "What time do you wake up in the morning?"],
    ["夜、何時に寝ますか?", "What time do you go to bed at night?"],
    ["朝、何を食べますか?", "What do you eat in the morning?"],
    ["いつも何時に起きますか?", "What time do you usually wake up?"],
    ["夜、何をしますか?", "What do you do at night?"],
  ),
  scene(
    "The weekend",
    "週末 暇 明日 行く どこ 休む まだ分かりません 特にありません 家にいました",
    "土曜日 日曜日 金曜日 予定 買い物 ゆっくり 約束 会う 天気予報 何も",
    ["週末、何をしますか?", "What do you do on the weekend?"],
    ["週末は暇ですか?", "Are you free on the weekend?"],
    ["明日、どこに行きますか?", "Where are you going tomorrow?"],
    ["昨日、何をしましたか?", "What did you do yesterday?"],
    ["どこに行きましたか?", "Where did you go?"],
  ),
  scene(
    "Meeting someone",
    "はじめまして よろしく 名前 仕事 楽しい 家 またね こちらこそ 働いています 住んでいます",
    "出身 国 アメリカ人 住所 会社員 何歳 知り合い 英語 外国",
    ["お名前は何ですか?", "What's your name?"],
    ["お仕事は何ですか?", "What's your job?"],
    ["仕事は楽しいですか?", "Is your work fun?"],
    ["家はどこですか?", "Where is your home?"],
  ),
  scene(
    "Hobbies and music",
    "趣味 音楽 聞く 遊ぶ 最近始めました どう思いますか",
    "歌 歌う 踊る 弾く ギター ピアノ 絵 絵を描く 集める コンサート 人気",
    ["趣味は何ですか?", "What are your hobbies?"],
    ["音楽が好きですか?", "Do you like music?"],
    ["どんな音楽を聞きますか?", "What kind of music do you listen to?"],
    ["いつ音楽を聞きますか?", "When do you listen to music?"],
  ),
  scene(
    "Movies",
    "映画 見る おもしろい 一緒 見たことがあります と思います おすすめ",
    "映画館 怖い 悲しい つまらない 俳優 始まる チケット 席 話 笑う 泣く",
    ["映画が好きですか?", "Do you like movies?"],
    ["どんな映画を見ますか?", "What kind of movies do you watch?"],
    ["最近、何を見ましたか?", "What have you watched lately?"],
    ["おもしろかったですか?", "Was it interesting?"],
    ["誰と一緒に見ましたか?", "Who did you watch it with?"],
  ),
  scene(
    "Friends and family",
    "友達 家族 会う 犬 猫 仲がいい 近くに",
    "両親 妹 兄弟 彼女 彼氏 結婚 親友 親切 一人 二人 電話 手紙",
    ["友達とよく遊びますか?", "Do you hang out with friends often?"],
    ["友達と何をしますか?", "What do you do with your friends?"],
    ["いつ友達に会いますか?", "When do you see your friends?"],
    ["家族は元気ですか?", "How is your family?"],
    ["犬が好きですか、猫が好きですか?", "Do you like dogs, or cats?"],
  ),
  scene(
    "Shopping",
    "買う 店 欲しい 高い 安い いくら これにします ちょうどいい",
    "シャツ 帽子 鞄 財布 スーパー 色 赤い 青い 白い 黒い 払う 売る 大きすぎる",
    ["何を買いましたか?", "What did you buy?"],
    ["どこで買いましたか?", "Where did you buy it?"],
    ["高かったですか?", "Was it expensive?"],
    ["いくらでしたか?", "How much was it?"],
    ["何が欲しいですか?", "What do you want to get?"],
  ),
  scene(
    "Traveling to Japan",
    "旅行 日本 来年 電車 楽しみ 行ったことがあります 行ってみたい 初めて",
    "飛行機 空港 ホテル 地図 切符 荷物 パスポート 予約 地下鉄 駅前 乗る 降りる 着く",
    ["旅行が好きですか?", "Do you like traveling?"],
    ["日本に行きたいですか?", "Do you want to go to Japan?"],
    ["いつ日本に行きますか?", "When are you going to Japan?"],
    ["日本で何をしたいですか?", "What do you want to do in Japan?"],
    ["日本で何を食べたいですか?", "What do you want to eat in Japan?"],
  ),
  scene(
    "Weather and seasons",
    "天気 暑い 寒い 夏 冬 のほうが好き そうでもない",
    "春 秋 雪 風 晴れ 曇り 傘 涼しい 暖かい 台風 空",
    ["今日は暑いですか?", "Is it hot today?"],
    ["今日の天気はどうですか?", "How's the weather today?"],
    ["夏が好きですか、冬が好きですか?", "Do you like summer, or winter?"],
    ["冬は寒いですか?", "Is it cold in winter?"],
  ),
  scene(
    "Learning Japanese",
    "日本語 勉強 毎日 難しい 簡単 どうして 少しずつ 話せるようになりたい",
    "漢字 言葉 意味 発音 覚える 忘れる 書く 質問 答える 教える 文法 宿題",
    ["毎日、日本語を勉強しますか?", "Do you study Japanese every day?"],
    ["日本語は難しいですか?", "Is Japanese difficult?"],
    ["いつ勉強しますか?", "When do you study?"],
    ["どうして日本語を勉強しますか?", "Why do you study Japanese?"],
  ),
  scene(
    "School",
    "大学 授業 先生 学生 優しい",
    "試験 図書館 教室 クラス 数学 歴史 科学 専攻 卒業 受ける 始まる",
    ["学生ですか?", "Are you a student?"],
    ["授業は難しいですか?", "Are your classes hard?"],
    ["どんな授業が好きですか?", "What kind of classes do you like?"],
    ["先生は優しいですか?", "Is your teacher nice?"],
    ["大学はどこですか?", "Where is your university?"],
  ),
  scene(
    "Going out",
    "出かける パーティー どっちも好き",
    "お酒 飲み会 カラオケ 誘う 遅い 待つ 駐車場 タクシー 運転 予定 賑やか",
    ["よく出かけますか?", "Do you go out often?"],
    ["夜、どこに出かけますか?", "Where do you go out at night?"],
    ["パーティーが好きですか?", "Do you like parties?"],
    ["誰と出かけますか?", "Who do you go out with?"],
  ),
  scene(
    "Eating out",
    "レストラン 辛い 甘い コーヒー 野菜 何でも好き",
    "メニュー 注文 お会計 店員 箸 塩 砂糖 お腹いっぱい デザート 美味しそう",
    ["よくレストランに行きますか?", "Do you go to restaurants often?"],
    ["辛い食べ物が好きですか?", "Do you like spicy food?"],
    ["甘い食べ物が好きですか?", "Do you like sweet food?"],
    ["コーヒーを飲みますか?", "Do you drink coffee?"],
    ["野菜を食べますか?", "Do you eat vegetables?"],
  ),
  scene(
    "Your town",
    "町 静か きれい 海 山",
    "道 橋 川 銀行 郵便局 コンビニ 建物 便利 不便 隣 右 左 曲がる うるさい",
    ["どんな町ですか?", "What kind of town is it?"],
    ["町は静かですか?", "Is your town quiet?"],
    ["海が好きですか、山が好きですか?", "Do you like the sea, or the mountains?"],
    ["よく海に行きますか?", "Do you go to the beach often?"],
  ),
  scene(
    "Sports",
    "スポーツ サッカー 野球 運動 得意",
    "試合 チーム 選手 応援 ボール 投げる 練習 ジム 速い 水泳 バスケ",
    ["スポーツが好きですか?", "Do you like sports?"],
    ["どんなスポーツをしますか?", "What kind of sports do you play?"],
    ["よく運動しますか?", "Do you exercise often?"],
    ["野球を見ますか?", "Do you watch baseball?"],
  ),
  scene(
    "Anime and books",
    "アニメ 漫画 読む 本 見たことがありません",
    "主人公 話 小説 雑誌 新聞 作家 声 絵 続き 貸す 借りる",
    ["アニメを見ますか?", "Do you watch anime?"],
    ["どんなアニメが好きですか?", "What kind of anime do you like?"],
    ["漫画を読みますか?", "Do you read manga?"],
    ["最近、本を読みましたか?", "Have you read a book lately?"],
  ),
  scene(
    "Birthdays and holidays",
    "誕生日 プレゼント 休み クリスマス 忘れました",
    "ケーキ おめでとう あげる もらう お正月 祝う 夏休み 花火 お祭り 花 月",
    ["誕生日はいつですか?", "When is your birthday?"],
    ["プレゼントは何が欲しいですか?", "What present do you want?"],
    ["クリスマスに何をしますか?", "What do you do on Christmas?"],
    ["休みはいつですか?", "When is your day off?"],
  ),
  scene(
    "Sightseeing",
    "写真 観光 お寺 京都 東京 有名 行ったことがありません",
    "神社 お城 美術館 博物館 庭 お土産 案内 入口 出口 温泉 撮る 景色",
    ["どこを観光したいですか?", "Where do you want to go sightseeing?"],
    ["お寺を見たいですか?", "Do you want to see temples?"],
    ["東京で何をしたいですか?", "What do you want to do in Tokyo?"],
    ["京都に行ったことがありますか?", "Have you ever been to Kyoto?"],
  ),
  scene(
    "The future",
    "将来 夢 習う なりたい",
    "仕事を探す 留学 始める 決める つもり 目標 頑張る 自分 続ける 引っ越す お金持ち",
    ["将来、何をしたいですか?", "What do you want to do in the future?"],
    ["何になりたいですか?", "What do you want to become?"],
    ["夢は何ですか?", "What's your dream?"],
    ["何を習いたいですか?", "What do you want to learn?"],
  ),
  scene(
    "How you feel",
    "疲れる 嬉しい 眠い 痛い 疲れました",
    "悲しい 怒る 心配 緊張 寂しい 気分 風邪 熱 お腹 びっくりする 安心",
    ["今日は眠いですか?", "Are you sleepy today?"],
    ["昨日、よく寝ましたか?", "Did you sleep well yesterday?"],
    ["今日は疲れましたか?", "Did you get tired today?"],
    ["今日は楽しかったですか?", "Was today fun?"],
  ),
  scene(
    "Phones and videos",
    "携帯 使う 動画 便利",
    "写真 送る メッセージ アプリ 電池 壊れる 番号 撮る 見つける ダウンロード",
    ["携帯をよく使いますか?", "Do you use your phone a lot?"],
    ["動画を見ますか?", "Do you watch videos?"],
    ["どんな動画を見ますか?", "What kind of videos do you watch?"],
    ["日本語の動画を見ますか?", "Do you watch videos in Japanese?"],
  ),
];

const BY_SPELLING = new Map(CURRICULUM.map((entry) => [entry.spelling, entry]));

function lookUp(spellings: readonly string[]): LessonWord[] {
  return spellings.map((spelling) => BY_SPELLING.get(spelling)).filter((entry): entry is LessonWord => Boolean(entry));
}

export function sceneWords({ words }: Scene): LessonWord[] {
  return lookUp(words);
}

export function moreSceneWords({ more }: Scene): LessonWord[] {
  return lookUp(more);
}

// Not all of them, so one question that keeps being misheard can't hold lessons on the same topic.
const SHARE_TO_FINISH = 0.6;

/** Topics where they don't yet understand and answer most of the questions, in order. */
export function openScenes(understood: ReadonlySet<string>): Scene[] {
  return SCENES.filter(({ questions }) => questions.filter(({ japanese }) => understood.has(japanese)).length < questions.length * SHARE_TO_FINISH);
}

/**
 * What to talk about in one conversation: the topics lessons are on now, then whichever haven't come up
 * for longest. Topics already covered today go last, so talking again brings up something else.
 */
export function conversationTopics(
  understood: ReadonlySet<string>,
  covered: ReadonlyMap<string, string>,
  today: string,
  fromLessons: number,
  count: number,
): Scene[] {
  const lastCovered = ({ questions }: Scene) => questions.map(({ japanese }) => covered.get(japanese) ?? "").sort().at(-1)!;
  const current = openScenes(understood).filter((scene) => lastCovered(scene) < today).slice(0, fromLessons);
  const longestAgo = SCENES.filter((scene) => !current.includes(scene)).sort((a, b) => lastCovered(a).localeCompare(lastCovered(b)));
  return [...current, ...longestAgo].slice(0, count);
}

/** Without punctuation, spaces, or は, which she adds and drops freely, as in 朝は何時に起きますか. */
function plain(text: string): string {
  return text.replace(/[\s、。,.?？!！「」は]/g, "");
}

const PLAIN_QUESTIONS = SCENES.flatMap(({ questions }) => questions.map(({ japanese }) => ({ japanese, text: plain(japanese) })));

/** The practiced questions her line ends with. Only the longest counts, since 何を食べますか is inside 朝、何を食べますか. */
export function questionAsked(line: string): string | undefined {
  const text = plain(line);
  return PLAIN_QUESTIONS.filter((question) => text.endsWith(question.text)).sort((a, b) => b.text.length - a.text.length)[0]?.japanese;
}

export function repeatsQuestion(reply: string, question: string): boolean {
  return plain(reply).includes(plain(question));
}
