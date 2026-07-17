/*
 * GrowthPoint デモモック - 受講者向けデータ（画面1-3: 学習する/コース詳細/学習履歴）
 * ログインユーザー = 田中 美咲（DEMO_DATA.currentUser, id:1）自身の受講データ。
 * js/data/index.js の共有データ（コース・ユーザー・部門）を前提に拡張する。
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  // 田中美咲が現在受講中のコース（配信グループ9001＝情報セキュリティ基礎研修2026）
  // セクションの並びは js/data/index.js の courses[101].sections と対応させる。
  window.DEMO_DATA.myCurrentCourseProgress = {
    userCourseProgressId: 5001,
    deliveryGroupId: 9001,
    deliveryGroupName: "情報セキュリティ基礎研修2026【全社】",
    deliveryGroupDescription: "全社員を対象とした情報セキュリティの必須研修です。",
    courseId: 101,
    courseName: "情報セキュリティ基礎研修2026",
    courseCode: "CRS-2026-001",
    courseDescription: "情報資産の取り扱いとインシデント対応の基礎を学ぶ全社必須研修です。事前学習の動画・テストを終えたのち、集合研修に参加してください。",
    categoryNames: ["コンプライアンス"],
    keywordTags: [
      { keyword: "情報セキュリティ", explanation: "情報資産を脅威から守るための基本知識" },
      { keyword: "インシデント対応", explanation: "セキュリティ事故発生時の初動対応スキル" }
    ],
    enrollmentCount: 19,
    sections: [
      {
        userSectionProgressId: 6001,
        sectionType: "動画",
        sectionName: "事前課題：情報セキュリティの基礎",
        sectionCode: "SEC-V01",
        progressStatus: "completed",
        dueDate: "2026-06-10",
        startedAt: "2026-06-03 09:12",
        completedAt: "2026-06-03 09:40"
      },
      {
        userSectionProgressId: 6002,
        sectionType: "テスト",
        sectionName: "事前確認テスト",
        sectionCode: "SEC-T01",
        progressStatus: "completed",
        dueDate: "2026-06-10",
        totalScore: 88,
        totalMaxScore: 100
      },
      {
        userSectionProgressId: 6003,
        sectionType: "研修",
        sectionName: "集合研修：インシデント対応ワークショップ",
        sectionCode: "SEC-S01",
        progressStatus: "notStarted",
        dueDate: "2026-06-25",
        eventDate: "2026-06-25",
        eventStartTime: "13:00",
        eventEndTime: "17:00",
        venue: "本社9F大会議室",
        instructor: "外部講師：株式会社セキュアラボ 岡田 健"
      },
      {
        userSectionProgressId: 6004,
        sectionType: "アンケート",
        sectionName: "研修後アンケート",
        sectionCode: "SEC-Q01",
        progressStatus: "notStarted",
        dueDate: "2026-07-05"
      }
    ]
  };

  // 未読メッセージ（学習するTOP）
  window.DEMO_DATA.unreadMessages = [
    { messageId: 1, mailSentAt: "2026.06.02", title: "【必須】情報セキュリティ基礎研修2026 受講のお願い" },
    { messageId: 2, mailSentAt: "2026.06.20", title: "集合研修（インシデント対応ワークショップ）会場変更のお知らせ" }
  ];

  // 学習ハイライト（学習するTOP）
  window.DEMO_DATA.myHighlight = {
    totalStudyHours: 12.5,
    topCategoryName: "エキスパート",
    topCategoryHours: 8.0,
    completedCourseCount: 2,
    latestCompletedCourseName: "個人情報保護法対応研修",
    acquiredKeywordCount: 2,
    latestKeywords: [
      { keyword: "個人情報保護", explanation: "個人情報保護法に基づく適切な取り扱い" },
      { keyword: "ビジネスマナー", explanation: "社会人としての基本的な礼儀・所作" }
    ]
  };

  // あなたの学習履歴（画面3）
  window.DEMO_DATA.myLearningHistory = {
    totalStudyHours: 12.5,
    studyHoursGraphs: [
      { categoryName: "エキスパート", studyHoursPercent: 64, tooltipText: "8.0h", tooltipSummaryText: "全体の64%" },
      { categoryName: "コラボレーション", studyHoursPercent: 24, tooltipText: "3.0h", tooltipSummaryText: "全体の24%" },
      { categoryName: "テクノロジー", studyHoursPercent: 12, tooltipText: "1.5h", tooltipSummaryText: "全体の12%" }
    ],
    completedCourseCount: 2,
    completedCourses: [
      {
        courseName: "個人情報保護法対応研修",
        courseCode: "CRS-2025-009",
        courseImageUrl: null,
        categoryNames: ["コンプライアンス"]
      },
      {
        courseName: "新入社員ビジネスマナー研修",
        courseCode: "CRS-2025-014",
        courseImageUrl: null,
        categoryNames: ["ビジネスマナー"]
      }
    ],
    acquiredKeywordCount: 2,
    acquiredKeywords: [
      { keyword: "個人情報保護", explanation: "個人情報保護法に基づく適切な取り扱い" },
      { keyword: "ビジネスマナー", explanation: "社会人としての基本的な礼儀・所作" }
    ]
  };
})();
