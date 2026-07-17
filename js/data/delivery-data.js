/*
 * GrowthPoint デモモック - 配信計画ウィザード用データ（画面5-7: STEP1〜STEP3）
 * js/data/index.js の共有データ（courses, deliveryGroups）を前提に拡張する。
 *
 * 配信グループ9002（ハラスメント防止研修）が「今この時点」でウィザードの
 * どこまで入力済みかを固定値のスナップショットとして表現する。
 * 次へ/戻るボタンによる状態遷移ロジックは持たない（このデモのスコープ外）。
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  // マーケットコース(id:104 リーダーシップ開発講座)のコンテンツ構成。
  // js/data/index.js の courses[104] には description しか定義されていないため、
  // STEP3のツリー表示用にここで補完する（自社コースは courses[].sections を使う）。
  window.DEMO_DATA.courseSectionsExtra = {
    104: [
      { id: 2001, type: "動画", name: "リーダーシップの基礎理論", code: "LEAD-V01" },
      { id: 2002, type: "研修", name: "オンライン集合研修：ケースディスカッション", code: "LEAD-S01" },
      { id: 2003, type: "アンケート", name: "受講後アンケート", code: "LEAD-Q01" }
    ]
  };

  // コースID -> セクション一覧の共通ヘルパー
  window.DEMO_DATA.getCourseSections = function (courseId) {
    var course = window.DEMO_DATA.findCourse(courseId);
    if (course && course.sections) return course.sections;
    return window.DEMO_DATA.courseSectionsExtra[courseId] || [];
  };

  // 配信計画ウィザード（配信グループ9002）の現在のスナップショット
  window.DEMO_DATA.deliveryWizard = {
    deliveryGroupId: 9002,

    // STEP1: 基本情報（入力済み）
    step1: {
      deliveryGroupName: "ハラスメント防止研修【計画中】",
      description: "管理職・一般社員を対象に、職場で起こりうるハラスメントの類型と予防策を学ぶ研修です。2026年9月末までの受講完了を目指します。"
    },

    // STEP2: 選択済みコース（表示順=配列順）。自社1件＋マーケット1件を選択済み。
    selectedCourseIds: [102, 104],

    // STEP3: セクションごとの入力状況（キー = sectionId）。
    // 研修セクションは実施日程・会場等も持つ。一部を意図的に未入力のままにして
    // 「入力中」の状態を再現している（HAR-Q01 / LEAD-Q01）。
    step3: {
      sectionInputs: {
        1005: { dueDate: "2026-09-10" },
        1006: { dueDate: "2026-09-10" },
        1007: {
          dueDate: "2026-09-17",
          eventDate: "2026-09-17",
          eventStartTime: "13:30",
          eventEndTime: "17:00",
          venue: "本社9階 大会議室A",
          instructor: "外部講師 山口 直子 氏（社会保険労務士）",
          enableUrl: true,
          participationUrl: "https://meet.example.com/harassment-2026-0917"
        },
        1008: { dueDate: "" },
        2001: { dueDate: "2026-09-24" },
        2002: {
          dueDate: "2026-09-30",
          eventDate: "2026-09-30",
          eventStartTime: "10:00",
          eventEndTime: "12:00",
          venue: "オンライン開催",
          instructor: "株式会社リーダーラボ 認定講師",
          enableUrl: true,
          participationUrl: "https://webinar.example.com/leadership-0930"
        },
        2003: { dueDate: "" }
      }
    }
  };
})();
