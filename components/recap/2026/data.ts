// 2026年のRecapに載せる内容。数字は2026年12月28日時点のもの。

export const CHAPTERS = [
  { id: "opening", label: "開演" },
  { id: "numbers", label: "数字" },
  { id: "months", label: "12か月" },
  { id: "talks", label: "LT" },
  { id: "staff", label: "Go Conference" },
  { id: "products", label: "作ったもの" },
  { id: "music", label: "音楽" },
  { id: "articles", label: "記事と資格" },
  { id: "encore", label: "アンコール" },
] as const;

export const CONTRIBUTIONS = { previous: 2800, current: 3376 } as const;
export const LISTENING_MINUTES = { previous: 8857, current: 14271 } as const;

export const COUNTS = [
  { value: 28, label: "新しいリポジトリ" },
  { value: 22, label: "出席したイベント" },
  { value: 4, label: "LTで話した" },
  { value: 5, label: "書いた記事" },
] as const;

export interface Month {
  color: string;
  place?: string;
  work: string[];
  fun: string[];
}

export const MONTHS: Month[] = [
  {
    color: "#a5defa",
    place: "仙台",
    work: ["Goの標準パッケージだけで作るREST API連載を2本公開"],
    fun: ["SPYAIRの振替公演", "山本彩さんのツアー「home away from home」"],
  },
  {
    color: "#cdeffc",
    place: "仙台",
    work: ["AIハッカソンに旅行Vlogアプリを提出", "仙台でLT", "Go 1.26リリースパーティ"],
    fun: ["モンハンフェスタ"],
  },
  { color: "#ffd0de", work: ["映画館でLT", "Go Junction", "layerx.go"], fun: [] },
  {
    color: "#ff9dbb",
    work: ["技術書典", "Ebitengine ぷちConf #4"],
    fun: ["山本彩さんのビルボード公演", "マリオの映画"],
  },
  {
    color: "#b9e88a",
    work: ["AWS SA Proを取得"],
    fun: ["沖縄ファンミーティングに申し込み"],
  },
  {
    color: "#9ad8e6",
    work: ["みんなの自宅鯖LT会でLT"],
    fun: ["山本彩さんのオールナイトニッポンX"],
  },
  {
    color: "#ffe14d",
    place: "武道館",
    work: [],
    fun: ["山本彩さんの日本武道館公演", "銀テープも取れた"],
  },
  {
    color: "#ffb067",
    work: ["golang.tokyo", "Go 1.27リリースパーティ", "layerx.go"],
    fun: [],
  },
  {
    color: "#ff9a86",
    place: "大阪",
    work: ["Go Conference 2026のスタッフ", "ServerlessDays、Go Bashなど5件"],
    fun: ["Gibson Expoのトークショー"],
  },
  {
    color: "#f6bd4b",
    place: "新潟",
    work: ["TinyGo Conference", "Qiita Bash", "KomeKaigi 2026"],
    fun: [],
  },
  {
    color: "#7fdccc",
    place: "沖縄",
    work: ["「いい推しの日」にブラウザゲームを公開", "Ebitengine ぷちConf #5でLT"],
    fun: ["山本彩さんのファンミーティング", "『Narrative』のリリースイベント"],
  },
  {
    color: "#e6edf6",
    work: ["golang.tokyo", "Go Connect Day"],
    fun: ["モンハンワイルズ：アセンダンスのベータテスト"],
  },
];

export const STAFF_NOTES = [
  { title: "準備", body: "ノベルティと会場装飾の企画、グッズの発注を担当。" },
  {
    title: "9月11日、当日",
    body: "スポンサー対応チームで、問い合わせと搬入・搬出の案内。",
  },
  {
    title: "ひやり",
    body: "前日に送り主のわからない荷物が届いた。大きな影響なく解決。",
  },
  {
    title: "アフターパーティー",
    body: "Wio Terminalのデモは、電源にしたスマホの電池不足で不発。次回は登壇のプロポーザルを出すつもり。",
  },
];

/** 荷物から飛び出すノベルティ案。x/y は箱の中心からのずれ（px） */
export const NOVELTY_IDEAS = [
  { name: "アクリルキーホルダー", x: -54, y: -144, tilt: -9 },
  { name: "ステッカー", x: 95, y: -94, tilt: 8 },
  { name: "Tシャツ", x: -113, y: -76, tilt: 6 },
  { name: "ぬいぐるみ", x: 68, y: -176, tilt: -5 },
  { name: "巨大バルーン", x: -9, y: -216, tilt: 4 },
];

export const PRODUCTS = [
  {
    repo: "gopher-office",
    description: "みんなで歩き回れるバーチャルオフィス。EbitengineとAgones製",
  },
  {
    repo: "ebiten-syc-game",
    description: "山本彩さんの曲「game」にちなんだ、非公式のブラウザゲーム",
  },
  {
    repo: "yamamoto-nfc-play",
    description: "ファンクラブの会員ICカードを読み取って遊ぶアプリ",
  },
  { repo: "amuse", description: "ターミナルからApple Musicを操作するツール" },
  {
    repo: "dart2tinygo",
    description: "Dartの一部をTinyGoのコードに変換し、マイコンで動かす",
  },
  {
    repo: "guardrake",
    description: "裏で動くコーディングエージェントの管理画面。仕様整理中",
  },
  {
    repo: "genkit-agent-cloud-cost-estimate",
    label: "cloud-cost-estimate",
    description: "AWS構成を相談すると、見積もりExcelと構成図を出すエージェント",
  },
  { repo: "interview-gemini-live", description: "Gemini Live APIを使った面接練習アプリ" },
  { repo: "gourmet-mcp", description: "飲食店を探すMCPサーバー" },
  { repo: "mh-api-admin", description: "個人開発を続けるMH-APIの管理画面" },
];

export const SONGS = [
  { title: "刹夏", plays: 250 },
  { title: "ラズベリーサマー", plays: 236 },
  { title: "バタフライエフェクト", plays: 208 },
  { title: "共鳴", plays: 205 },
  { title: "ブルースター", plays: 179 },
  { title: "イチリンソウ", plays: 162 },
  { title: "Nocturnal", plays: 152 },
  { title: "あいまって。", plays: 147 },
  { title: "劣等感", plays: 147 },
  { title: "サードマン", plays: 138 },
];

export const ARTICLES = [
  {
    date: "1月3日",
    title: "Goの標準パッケージのみでREST API #02",
    url: "https://zenn.dev/o_ga/articles/24eb99c089a623",
  },
  {
    date: "1月3日",
    title: "Goの標準パッケージのみでREST API #03",
    url: "https://zenn.dev/o_ga/articles/7973f4368131cf",
  },
  {
    date: "2月15日",
    title: "Tavinikkiy Agent: 旅行の振り返り楽しく、エモくするAI",
    url: "https://zenn.dev/o_ga/articles/637a25fbdc1179",
  },
  {
    date: "2月17日",
    title: "Next.jsをCloud Runのstandaloneモードで動かそうとしてハマった件",
    url: "https://zenn.dev/o_ga/articles/9c9543e51c47c6",
  },
  {
    date: "9月11日",
    title: "Go Conference 2026 楽しかったです。",
    url: "/blog/gocon26-recap",
  },
];
