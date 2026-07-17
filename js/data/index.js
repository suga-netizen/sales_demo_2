/*
 * GrowthPoint デモモック - 共有基礎データ
 * 全画面はこのファイル（と js/data/ 配下の各データファイル）だけを参照する。
 * 画面のJS内にデータを直書きしないこと。
 *
 * ストーリー設定:
 * 「株式会社フォレストブリッジ」という架空企業。
 * ログイン中の人物 = 田中 美咲（人事部・マネージャー・マスター管理者）。
 * 彼女は人事として配信・管理も行うが、自分自身も受講者として研修を受けている。
 *
 * 配信1（配信済み・完了）: 「情報セキュリティ基礎研修2026」
 *   - 事前課題(動画) → 事前課題(テスト) → 集合研修 → アンケート の4コンテンツ
 *   - 全18名に配信済み。大半は完了、数名が受講中・期限超過。
 * 配信2（作成中）: 「ハラスメント防止研修」
 *   - STEP1〜3の配信計画ウィザードのデモ用（まだ配信していない）
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  window.DEMO_DATA.company = {
    name: "株式会社フォレストブリッジ"
  };

  window.DEMO_DATA.currentUser = {
    userMasterId: 1,
    fullName: "田中 美咲",
    email: "misaki.tanaka@forestbridge.example.co.jp",
    departmentName: "人事部",
    isMaster: true,
    avatarInitial: "田",
    hasPhoto: false
  };

  window.DEMO_DATA.departments = [
    { id: 1, name: "人事部" },
    { id: 2, name: "営業部" },
    { id: 3, name: "開発部" },
    { id: 4, name: "マーケティング部" },
    { id: 5, name: "カスタマーサクセス部" },
    { id: 6, name: "経理部" }
  ];

  // 学習カテゴリ（本番はCommonNameMasterというDBマスタで管理されており、
  // このリポジトリからは実際の値を検証できなかった。ユーザー確認済みの8種類を採用。）
  window.DEMO_DATA.categories = [
    { id: 1, name: "シンキング" },
    { id: 2, name: "クリエイティブ" },
    { id: 3, name: "コラボレーション" },
    { id: 4, name: "アウトプット" },
    { id: 5, name: "マネジメント" },
    { id: 6, name: "エキスパート" },
    { id: 7, name: "テクノロジー" },
    { id: 8, name: "その他" }
  ];

  // 学習ワード（Keyword）
  window.DEMO_DATA.keywords = [
    { id: 1, word: "情報セキュリティ", explanation: "情報資産を脅威から守るための基本知識" },
    { id: 2, word: "インシデント対応", explanation: "セキュリティ事故発生時の初動対応スキル" },
    { id: 3, word: "個人情報保護", explanation: "個人情報保護法に基づく適切な取り扱い" },
    { id: 4, word: "ハラスメント防止", explanation: "職場におけるハラスメントの予防と対応" },
    { id: 5, word: "ビジネスマナー", explanation: "社会人としての基本的な礼儀・所作" },
    { id: 6, word: "リーダーシップ", explanation: "チームを牽引するマネジメントスキル" },
    { id: 7, word: "タイムマネジメント", explanation: "業務の優先順位付けと時間管理術" },
    { id: 8, word: "Excel活用", explanation: "業務効率化のための表計算スキル" }
  ];

  // ユーザー一覧（受講者・配信対象。田中美咲(id:1)も含む全19名）
  window.DEMO_DATA.users = [
    { id: 1, name: "田中 美咲", departmentId: 1, gender: "女性", employmentStartDate: "2019-04-01" },
    { id: 2, name: "佐藤 健一", departmentId: 2, gender: "男性", employmentStartDate: "2018-04-01" },
    { id: 3, name: "鈴木 陽子", departmentId: 2, gender: "女性", employmentStartDate: "2021-10-01" },
    { id: 4, name: "高橋 大輔", departmentId: 3, gender: "男性", employmentStartDate: "2017-04-01" },
    { id: 5, name: "伊藤 麻衣", departmentId: 3, gender: "女性", employmentStartDate: "2022-04-01" },
    { id: 6, name: "渡辺 拓也", departmentId: 3, gender: "男性", employmentStartDate: "2020-04-01" },
    { id: 7, name: "山本 恵美", departmentId: 4, gender: "女性", employmentStartDate: "2019-10-01" },
    { id: 8, name: "中村 翔太", departmentId: 4, gender: "男性", employmentStartDate: "2023-04-01" },
    { id: 9, name: "小林 優子", departmentId: 5, gender: "女性", employmentStartDate: "2021-04-01" },
    { id: 10, name: "加藤 誠", departmentId: 5, gender: "男性", employmentStartDate: "2016-04-01" },
    { id: 11, name: "吉田 さくら", departmentId: 6, gender: "女性", employmentStartDate: "2020-10-01" },
    { id: 12, name: "山田 太郎", departmentId: 2, gender: "男性", employmentStartDate: "2015-04-01" },
    { id: 13, name: "佐々木 花子", departmentId: 3, gender: "女性", employmentStartDate: "2022-10-01" },
    { id: 14, name: "松本 健二", departmentId: 4, gender: "男性", employmentStartDate: "2018-10-01" },
    { id: 15, name: "井上 真央", departmentId: 5, gender: "女性", employmentStartDate: "2023-10-01" },
    { id: 16, name: "木村 陸", departmentId: 3, gender: "男性", employmentStartDate: "2021-04-01" },
    { id: 17, name: "林 千尋", departmentId: 2, gender: "女性", employmentStartDate: "2019-04-01" },
    { id: 18, name: "斎藤 亮", departmentId: 6, gender: "男性", employmentStartDate: "2017-10-01" },
    { id: 19, name: "清水 あかり", departmentId: 4, gender: "女性", employmentStartDate: "2022-04-01" }
  ];

  function findUser(id) {
    return window.DEMO_DATA.users.filter(function (u) { return u.id === id; })[0];
  }
  function findDept(id) {
    var d = window.DEMO_DATA.departments.filter(function (x) { return x.id === id; })[0];
    return d ? d.name : "";
  }
  window.DEMO_DATA.findUser = findUser;
  window.DEMO_DATA.findDeptName = findDept;

  // コースカタログ（マーケット/自社の絞込デモ用も兼ねる）
  window.DEMO_DATA.courses = [
    {
      id: 101,
      name: "情報セキュリティ基礎研修2026",
      code: "CRS-2026-001",
      categoryIds: [7],
      isMarket: false,
      description: "情報資産の取り扱いとインシデント対応の基礎を学ぶ全社必須研修です。",
      sections: [
        { id: 1001, type: "動画", name: "事前課題：情報セキュリティの基礎", code: "SEC-V01" },
        { id: 1002, type: "テスト", name: "事前確認テスト", code: "SEC-T01" },
        { id: 1003, type: "研修", name: "集合研修：インシデント対応ワークショップ", code: "SEC-S01" },
        { id: 1004, type: "アンケート", name: "研修後アンケート", code: "SEC-Q01" }
      ]
    },
    {
      id: 102,
      name: "ハラスメント防止研修",
      code: "CRS-2026-002",
      categoryIds: [3],
      isMarket: false,
      description: "職場で起こりうるハラスメントの類型と予防策を学びます。",
      sections: [
        { id: 1005, type: "動画", name: "事前課題：ハラスメントの基礎知識", code: "HAR-V01" },
        { id: 1006, type: "テスト", name: "理解度確認テスト", code: "HAR-T01" },
        { id: 1007, type: "研修", name: "集合研修：ケーススタディ演習", code: "HAR-S01" },
        { id: 1008, type: "アンケート", name: "研修後アンケート", code: "HAR-Q01" }
      ]
    },
    {
      id: 103,
      name: "新入社員ビジネスマナー研修",
      code: "CRS-2025-014",
      categoryIds: [3],
      isMarket: false,
      description: "名刺交換、電話応対、メール作成など社会人基礎マナーを習得します。"
    },
    {
      id: 104,
      name: "リーダーシップ開発講座",
      code: "MKT-3301",
      categoryIds: [5],
      isMarket: true,
      description: "次世代リーダーに必要なマインドセットと実践スキルを養成します。"
    },
    {
      id: 105,
      name: "Excel基礎マスター講座",
      code: "MKT-1102",
      categoryIds: [7],
      isMarket: true,
      description: "関数・ピボットテーブルなど業務で使うExcelスキルを体系的に学びます。"
    },
    {
      id: 106,
      name: "セールストーク実践講座",
      code: "MKT-2205",
      categoryIds: [4],
      isMarket: true,
      description: "商談で成果を出すためのヒアリング力・提案力を鍛えます。"
    },
    {
      id: 107,
      name: "個人情報保護法対応研修",
      code: "CRS-2025-009",
      categoryIds: [6],
      isMarket: false,
      description: "改正個人情報保護法のポイントと実務対応を解説します。"
    },
    {
      id: 108,
      name: "タイムマネジメント入門",
      code: "MKT-1809",
      categoryIds: [1],
      isMarket: true,
      description: "限られた時間で成果を最大化するための優先順位付け術を学びます。"
    }
  ];

  function findCourse(id) {
    return window.DEMO_DATA.courses.filter(function (c) { return c.id === id; })[0];
  }
  window.DEMO_DATA.findCourse = findCourse;

  // 配信グループ（基本情報のみ。詳細な進捗等は各データファイルで拡張）
  window.DEMO_DATA.deliveryGroups = [
    {
      id: 9001,
      name: "情報セキュリティ基礎研修2026【全社】",
      description: "全社員を対象とした情報セキュリティの必須研修です。",
      courseId: 101,
      status: "delivered", // 配信済み
      publishDate: "2026-06-01",
      targetUserIds: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
    },
    {
      id: 9002,
      name: "ハラスメント防止研修【計画中】",
      description: "",
      courseId: 102,
      status: "planning", // 作成中（STEP1〜3のデモ対象）
      publishDate: null,
      targetUserIds: []
    }
  ];
  window.DEMO_DATA.findDeliveryGroup = function (id) {
    return window.DEMO_DATA.deliveryGroups.filter(function (g) { return g.id === id; })[0];
  };
})();
