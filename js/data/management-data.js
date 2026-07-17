/*
 * GrowthPoint デモモック - 管理者向けデータ（画面8-10: 配信対象ユーザーを設定/配信を管理する/組織の学習履歴）
 * ログインユーザー = 田中 美咲（DEMO_DATA.currentUser, id:1）は人事として配信・管理も行う。
 * js/data/index.js の共有データ（コース・ユーザー・部門・配信グループ）を前提に拡張する。
 *
 * 配信グループ9001「情報セキュリティ基礎研修2026」（全19名対象・配信済み）のメンバー別進捗:
 *   courses[101].sections = [1001:動画, 1002:テスト, 1003:研修, 1004:アンケート]
 *   本日(デモ基準日) = 2026-07-10
 *   完了13名 / 受講中4名（うち1名=田中美咲は研修・アンケートが期日超過） / 未着手2名（うち1名=山田太郎は全コンテンツ期日超過）
 *   ※ 田中美咲(id:1)の進捗は js/data/learner-data.js の myCurrentCourseProgress と整合させている。
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  var SECTION_IDS = [1001, 1002, 1003, 1004];
  var SECTION_META = {
    1001: { type: "動画", name: "事前課題：情報セキュリティの基礎", code: "SEC-V01", dueDate: "2026-06-10" },
    1002: { type: "テスト", name: "事前確認テスト", code: "SEC-T01", dueDate: "2026-06-10" },
    1003: { type: "研修", name: "集合研修：インシデント対応ワークショップ", code: "SEC-S01", dueDate: "2026-06-25", eventDate: "2026-06-25", eventStartTime: "13:00", eventEndTime: "17:00", venue: "本社9F大会議室", instructor: "外部講師：株式会社セキュアラボ 岡田 健" },
    1004: { type: "アンケート", name: "研修後アンケート", code: "SEC-Q01", dueDate: "2026-07-05" }
  };
  window.DEMO_DATA.deliveryGroupSectionMeta = SECTION_META;
  window.DEMO_DATA.deliveryGroupSectionIds = SECTION_IDS;

  // completed: 全4コンテンツ完了。 inProgress: 一部完了/一部未着手。 notStarted: 全コンテンツ未着手。
  // sec: [動画, テスト, 研修, アンケート] のステータス（"completed"|"inProgress"|"notStarted"）
  // score: テストの得点（完了時のみ）。 delayed: 期日超過として明示フラグを立てるセクションindex配列（0始まり）。
  var MEMBER_PLAN = [
    { userId: 1, sec: ["completed", "completed", "notStarted", "notStarted"], score: 88, delayed: [2, 3] }, // 田中美咲（本人の受講状況と整合）
    { userId: 2, sec: ["completed", "completed", "completed", "completed"], score: 92, delayed: [] },
    { userId: 3, sec: ["completed", "completed", "completed", "completed"], score: 84, delayed: [] },
    { userId: 4, sec: ["completed", "completed", "completed", "completed"], score: 76, delayed: [] },
    { userId: 5, sec: ["completed", "completed", "completed", "completed"], score: 95, delayed: [] },
    { userId: 6, sec: ["completed", "completed", "completed", "notStarted"], score: 75, delayed: [] }, // 受講中（アンケートのみ残）
    { userId: 7, sec: ["completed", "completed", "completed", "completed"], score: 81, delayed: [] },
    { userId: 8, sec: ["completed", "inProgress", "notStarted", "notStarted"], score: null, delayed: [] }, // 受講中（テスト取組中）
    { userId: 9, sec: ["completed", "completed", "completed", "completed"], score: 89, delayed: [] },
    { userId: 10, sec: ["completed", "completed", "completed", "completed"], score: 70, delayed: [] },
    { userId: 11, sec: ["completed", "completed", "completed", "completed"], score: 100, delayed: [] },
    { userId: 12, sec: ["notStarted", "notStarted", "notStarted", "notStarted"], score: null, delayed: [0, 1, 2, 3] }, // 山田太郎（全未着手・要督促）
    { userId: 13, sec: ["completed", "completed", "completed", "completed"], score: 78, delayed: [] },
    { userId: 14, sec: ["completed", "completed", "completed", "completed"], score: 83, delayed: [] },
    { userId: 15, sec: ["completed", "completed", "notStarted", "notStarted"], score: 65, delayed: [] }, // 受講中
    { userId: 16, sec: ["completed", "completed", "completed", "completed"], score: 91, delayed: [] },
    { userId: 17, sec: ["completed", "completed", "completed", "completed"], score: 87, delayed: [] },
    { userId: 18, sec: ["notStarted", "notStarted", "notStarted", "notStarted"], score: null, delayed: [] }, // 未着手（配信対象に追加されたばかり）
    { userId: 19, sec: ["completed", "completed", "completed", "completed"], score: 96, delayed: [] }
  ];

  // 完了日のバリエーション（配信日 2026-06-01 以降、各コンテンツ期日以前に完了したという想定）
  var COMPLETED_DATES = {
    1001: ["2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05", "2026-06-06", "2026-06-08"],
    1002: ["2026-06-03", "2026-06-04", "2026-06-05", "2026-06-06", "2026-06-08", "2026-06-09"],
    1003: ["2026-06-25", "2026-06-25"],
    1004: ["2026-06-26", "2026-06-28", "2026-06-30", "2026-07-02", "2026-07-03", "2026-07-05"]
  };

  function pickDate(sectionId, index) {
    var list = COMPLETED_DATES[sectionId];
    return list[index % list.length];
  }

  function buildMemberRecord(plan, index) {
    var user = window.DEMO_DATA.findUser(plan.userId);
    var sections = {};
    var completedCount = 0;
    var lastCompletedAt = null;

    SECTION_IDS.forEach(function (sectionId, i) {
      var status = plan.sec[i];
      var meta = SECTION_META[sectionId];
      var record = { sectionId: sectionId, status: status, delayed: plan.delayed.indexOf(i) !== -1 };

      if (status === "completed") {
        record.completedAt = pickDate(sectionId, index + i);
        lastCompletedAt = record.completedAt;
        completedCount++;
        if (meta.type === "テスト") {
          record.totalScore = plan.score;
          record.totalMaxScore = 100;
        }
      } else {
        record.completedAt = null;
      }
      sections[sectionId] = record;
    });

    var overallStatus = completedCount === SECTION_IDS.length ? "completed" : (completedCount === 0 ? "notStarted" : "inProgress");

    return {
      userId: plan.userId,
      userName: user ? user.name : "",
      departmentId: user ? user.departmentId : null,
      departmentName: window.DEMO_DATA.findDeptName(user ? user.departmentId : null),
      overallStatus: overallStatus,
      completedAt: overallStatus === "completed" ? lastCompletedAt : null,
      isDelayed: plan.delayed.length > 0,
      sections: sections
    };
  }

  window.DEMO_DATA.deliveryGroupMembers = {
    9001: MEMBER_PLAN.map(buildMemberRecord)
  };

  // 配信グループ全体の進捗サマリー（配信を管理するTOP・配信グループ詳細で使用）
  function getDeliveryGroupProgressSummary(groupId) {
    var members = window.DEMO_DATA.deliveryGroupMembers[groupId] || [];
    var total = members.length;
    var completed = members.filter(function (m) { return m.overallStatus === "completed"; }).length;
    var rate = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;
    return { totalCount: total, completedCount: completed, progressRate: rate };
  }
  window.DEMO_DATA.getDeliveryGroupProgressSummary = getDeliveryGroupProgressSummary;

  // 特定コンテンツ(sectionId)の受講状況サマリー（終了/受講中/開始前）
  function getContentStatusSummary(groupId, sectionId) {
    var members = window.DEMO_DATA.deliveryGroupMembers[groupId] || [];
    var counts = { completed: 0, inProgress: 0, notStarted: 0 };
    members.forEach(function (m) {
      var s = m.sections[sectionId];
      if (!s) return;
      counts[s.status]++;
    });
    var total = members.length;
    function rate(n) { return total > 0 ? Math.round((n / total) * 1000) / 10 : 0; }
    return {
      totalCount: total,
      completedCount: counts.completed,
      inProgressCount: counts.inProgress,
      notStartedCount: counts.notStarted,
      completedRate: rate(counts.completed),
      inProgressRate: rate(counts.inProgress),
      notStartedRate: rate(counts.notStarted)
    };
  }
  window.DEMO_DATA.getContentStatusSummary = getContentStatusSummary;

  // 特定コンテンツ(sectionId)を受講中の全ユーザー一覧（コンテンツ受講状況画面のテーブル用）
  function getContentStatusUsers(groupId, sectionId) {
    var members = window.DEMO_DATA.deliveryGroupMembers[groupId] || [];
    return members.map(function (m) {
      var s = m.sections[sectionId] || {};
      return {
        userId: m.userId,
        userName: m.userName,
        departmentName: m.departmentName,
        status: s.status,
        completedAt: s.completedAt,
        totalScore: s.totalScore != null ? s.totalScore : null,
        totalMaxScore: s.totalMaxScore != null ? s.totalMaxScore : null,
        delayed: !!s.delayed
      };
    });
  }
  window.DEMO_DATA.getContentStatusUsers = getContentStatusUsers;

  // 遅延者一覧（氏名・部門・遅延コンテンツ名の配列）
  function getDelayedMembers(groupId) {
    var members = window.DEMO_DATA.deliveryGroupMembers[groupId] || [];
    return members.filter(function (m) { return m.isDelayed; }).map(function (m) {
      var delayedContents = SECTION_IDS.filter(function (sectionId) {
        return m.sections[sectionId] && m.sections[sectionId].delayed;
      }).map(function (sectionId) { return SECTION_META[sectionId].name; });
      return { userId: m.userId, userName: m.userName, departmentName: m.departmentName, delayedContents: delayedContents };
    });
  }
  window.DEMO_DATA.getDelayedMembers = getDelayedMembers;

  // -----------------------------------------------------------------------
  // 組織の学習履歴（画面10）: 全19名分の総学習時間・カテゴリ別内訳
  // categoryIds（js/data/index.js参照）: 1=シンキング, 2=クリエイティブ, 3=コラボレーション,
  //   4=アウトプット, 5=マネジメント, 6=エキスパート, 7=テクノロジー, 8=その他
  // 「研修を1本実施し終えた企業」という設定のため、実際に受けた研修に紐づく
  // コラボレーション/マネジメント/アウトプット/エキスパート/テクノロジーの5カテゴリのみ値が入る。
  // 田中美咲(id:1)は js/data/learner-data.js の myLearningHistory と一致させている（合計12.5h）。
  // -----------------------------------------------------------------------
  var ORG_LEARNING_PLAN = [
    { userId: 1, hours: { 6: 8.0, 3: 3.0, 7: 1.5 } },
    { userId: 2, hours: { 6: 6.0, 3: 4.5, 4: 5.5 } },
    { userId: 3, hours: { 6: 3.5, 3: 2.0, 4: 3.0 } },
    { userId: 4, hours: { 6: 5.0, 7: 12.5, 5: 5.0 } },
    { userId: 5, hours: { 6: 2.0, 7: 3.5 } },
    { userId: 6, hours: { 6: 4.0, 7: 6.0, 5: 2.0 } },
    { userId: 7, hours: { 6: 5.5, 3: 6.0, 5: 6.0 } },
    { userId: 8, hours: { 6: 2.5, 7: 2.0 } },
    { userId: 9, hours: { 6: 3.0, 3: 3.0, 4: 3.5 } },
    { userId: 10, hours: { 6: 6.0, 3: 4.0, 4: 9.0 } },
    { userId: 11, hours: { 6: 4.5, 3: 3.5, 5: 1.5 } },
    { userId: 12, hours: { 6: 1.0 } },
    { userId: 13, hours: { 6: 3.0, 7: 4.0, 5: 2.0 } },
    { userId: 14, hours: { 6: 4.0, 3: 5.0, 4: 4.5 } },
    { userId: 15, hours: { 6: 2.0, 3: 1.5 } },
    { userId: 16, hours: { 6: 5.0, 7: 5.5, 5: 3.0 } },
    { userId: 17, hours: { 6: 4.0, 3: 4.0, 4: 3.0 } },
    { userId: 18, hours: { 6: 0.5 } },
    { userId: 19, hours: { 6: 3.0, 3: 2.5, 7: 3.0 } }
  ];

  function buildOrgLearningUser(plan) {
    var user = window.DEMO_DATA.findUser(plan.userId);
    var categoryHours = window.DEMO_DATA.categories.map(function (cat) {
      return { categoryId: cat.id, categoryName: cat.name, hours: plan.hours[cat.id] || 0 };
    });
    var total = categoryHours.reduce(function (sum, c) { return sum + c.hours; }, 0);
    return {
      userId: plan.userId,
      userName: user ? user.name : "",
      departmentId: user ? user.departmentId : null,
      departmentName: window.DEMO_DATA.findDeptName(user ? user.departmentId : null),
      employmentStartDate: user ? user.employmentStartDate : null,
      totalLearningHours: Math.round(total * 10) / 10,
      categoryHours: categoryHours
    };
  }

  window.DEMO_DATA.orgLearningStats = {
    users: ORG_LEARNING_PLAN.map(buildOrgLearningUser)
  };

  // 部門フィルタ・並び替え込みでユーザー学習集計を取得する
  function getOrgLearningUsers(departmentId) {
    var users = window.DEMO_DATA.orgLearningStats.users;
    if (departmentId) {
      users = users.filter(function (u) { return u.departmentId === departmentId; });
    }
    return users;
  }
  window.DEMO_DATA.getOrgLearningUsers = getOrgLearningUsers;

  // ランキング・カテゴリ別集計・学習ワードをまとめて返す（画面10のサマリーカード用）
  function getOrgLearningSummary(departmentId) {
    var users = getOrgLearningUsers(departmentId);
    var sorted = users.slice().sort(function (a, b) { return b.totalLearningHours - a.totalLearningHours; });
    var topLearners = sorted.slice(0, 5).map(function (u, i) {
      return { rank: i + 1, userId: u.userId, userName: u.userName, totalLearningHours: u.totalLearningHours };
    });

    var categoryTotals = window.DEMO_DATA.categories.map(function (cat) {
      var sum = users.reduce(function (s, u) {
        var found = u.categoryHours.filter(function (c) { return c.categoryId === cat.id; })[0];
        return s + (found ? found.hours : 0);
      }, 0);
      return { categoryId: cat.id, categoryName: cat.name, hours: Math.round(sum * 10) / 10 };
    }).filter(function (c) { return c.hours > 0; });

    var totalLearningHours = Math.round(categoryTotals.reduce(function (s, c) { return s + c.hours; }, 0) * 10) / 10;

    return {
      topLearners: topLearners,
      categoryHours: categoryTotals,
      totalLearningHours: totalLearningHours
    };
  }
  window.DEMO_DATA.getOrgLearningSummary = getOrgLearningSummary;

  // 獲得学習ワード一覧（組織全体での獲得人数付き。 js/data/index.js の keywords を拡張）
  window.DEMO_DATA.orgAcquiredKeywords = [
    { keywordId: 1, keyword: "情報セキュリティ", explanation: "情報資産を脅威から守るための基本知識", acquiredUserCount: 17 },
    { keywordId: 2, keyword: "インシデント対応", explanation: "セキュリティ事故発生時の初動対応スキル", acquiredUserCount: 14 },
    { keywordId: 3, keyword: "個人情報保護", explanation: "個人情報保護法に基づく適切な取り扱い", acquiredUserCount: 9 },
    { keywordId: 4, keyword: "ハラスメント防止", explanation: "職場におけるハラスメントの予防と対応", acquiredUserCount: 6 },
    { keywordId: 5, keyword: "ビジネスマナー", explanation: "社会人としての基本的な礼儀・所作", acquiredUserCount: 12 },
    { keywordId: 6, keyword: "リーダーシップ", explanation: "チームを牽引するマネジメントスキル", acquiredUserCount: 5 },
    { keywordId: 7, keyword: "タイムマネジメント", explanation: "業務の優先順位付けと時間管理術", acquiredUserCount: 4 },
    { keywordId: 8, keyword: "Excel活用", explanation: "業務効率化のための表計算スキル", acquiredUserCount: 8 }
  ];

  // -----------------------------------------------------------------------
  // 配信対象ユーザーを設定（画面8）: 配信グループ9002「ハラスメント防止研修【計画中】」の初期選択状態
  // -----------------------------------------------------------------------
  window.DEMO_DATA.memberSettingInitialSelection = {
    9002: [1, 2, 4, 7, 12]
  };

  // 配信を管理する（画面9a-9c）: 配信グループの配信者名（田中美咲が人事として配信している想定）
  window.DEMO_DATA.deliveryGroupOwners = {
    9001: "田中 美咲",
    9002: "田中 美咲"
  };
})();
