// ==========================================================================
// Instagram（@macha_mama_zaitaku）のデータ
// ----------------------------------------------------------------------
// ・MARKETING ページの「Own media」で横に流す投稿画像
// ・横に流す画像は images/sns/ に入れて SNS_WALL に1投稿1行で足す（横400pxくらいのJPGで十分）
// ==========================================================================
// 横に流す画像
// ・1行＝1投稿。[表紙, 2枚目, 3枚目…] の順に書く
// ・上から順に1段で左から並ぶ（最後まで行ったら先頭に戻ってループ）
// 数字（Own media）
const IG_STATS = {
  startDate: '2026-09-29',   // 運用を始めた日（ここから「運用◯日目」を自動で数える）
  asOf: '2026-10-22',        // 下の数字を数えた日
  postsPerWeek: 7,           // 1週間の投稿数
  pagesPerPost: '5〜8',      // 1投稿の枚数
  posted: 26,                // 投稿済みの本数
  totalImages: 170,          // これまでに作った投稿画像の枚数（だいたい）
};

// 流れる順：24時間スケジュール→CTA→おさらい→Q&A→おさらい→Q&A…
const SNS_WALL = [
  ['images/sns/re01.jpg', 'images/sns/re02.jpg', 'images/sns/cta.jpg'],
  ['images/sns/os01.jpg', 'images/sns/os_02.jpg'],
  ['images/sns/qa02-01.jpg', 'images/sns/qa02-02.jpg', 'images/sns/qa02-03.jpg'],
  ['images/sns/os01_01.jpg', 'images/sns/os01_02.jpg'],
  ['images/sns/qa03-01.jpg', 'images/sns/qa03-02.jpg', 'images/sns/qa03-03.jpg'],
  ['images/sns/os_03.jpg', 'images/sns/os_04.jpg'],
  ['images/sns/qa08-01.jpg', 'images/sns/qa08-02.jpg', 'images/sns/qa08-03.jpg'],
  ['images/sns/os_05.jpg', 'images/sns/os_06.jpg'],
  ['images/sns/qa14-01.jpg', 'images/sns/qa14-02.jpg', 'images/sns/qa14-03.jpg'],
];
