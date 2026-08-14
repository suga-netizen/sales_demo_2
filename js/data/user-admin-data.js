/*
 * GrowthPoint デモモック - ユーザー管理データ（画面12: ユーザー一覧／ユーザー新規登録）
 * 本番: Areas/Company/Views/Master/User/List.cshtml, Add.cshtml
 *
 * 本番の一覧の列に合わせて項目を持たせている:
 *   ユーザー名（＋メールアドレス、無効なら状態タグ）／ユーザーコード／
 *   所属部門／責任部門／権限（マスター管理者のみタグ表示）
 *
 * Excel取込は本番では「一覧ダウンロードしたExcelを直して、アップロードし直す」運用。
 * 取込内容にエラーが1件でもあると全件取り込まれず、一覧の上にエラー行番号付きの
 * アラートが出る（ImportError）。デモでもその挙動をそのまま再現する。
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  var MAIL_DOMAIN = "forestbridge.example.co.jp";

  // 氏名 -> メールのローカル部（日本語名からの自動生成はできないため固定表で持つ）
  var MAIL_LOCAL = {
    1: "misaki.tanaka",
    2: "kenichi.sato",
    3: "yoko.suzuki",
    4: "daisuke.takahashi",
    5: "mai.ito",
    6: "takuya.watanabe",
    7: "emi.yamamoto",
    8: "shota.nakamura",
    9: "yuko.kobayashi",
    10: "makoto.kato",
    11: "sakura.yoshida",
    12: "taro.yamada",
    13: "hanako.sasaki",
    14: "kenji.matsumoto",
    15: "mao.inoue",
    16: "riku.kimura",
    17: "chihiro.hayashi",
    18: "ryo.saito",
    19: "akari.shimizu"
  };

  // マスター管理者（本番の一覧は「マスター管理者」か「-」の2択で表示する）
  var MASTER_USER_IDS = [1, 10];

  // 責任部門（部門長を務めている部門）。持たない人は空配列。
  var HEAD_DEPTS = {
    1: [1],
    4: [3],
    10: [5]
  };

  window.DEMO_DATA.userAdminList = window.DEMO_DATA.users.map(function (user, index) {
    return {
      id: user.id,
      name: user.name,
      email: (MAIL_LOCAL[user.id] || "user" + user.id) + "@" + MAIL_DOMAIN,
      userCode: "E" + String(1001 + index),
      departmentId: user.departmentId,
      departmentName: window.DEMO_DATA.findDeptName(user.departmentId),
      headDeptNames: (HEAD_DEPTS[user.id] || []).map(function (deptId) {
        return window.DEMO_DATA.findDeptName(deptId);
      }),
      isMaster: MASTER_USER_IDS.indexOf(user.id) !== -1,
      isInactive: false,
      statusName: "有効"
    };
  });

  // -----------------------------------------------------------------------
  // Excel取込のデモ用データ
  //   1回目 … エラーを含むファイル（本番同様、1件でもエラーがあると全件取り込まれない）
  //   2回目 … 修正済みファイル（12名すべて取り込まれる）
  // -----------------------------------------------------------------------
  var IMPORT_USERS = [
    { lastName: "佐野", firstName: "健太", local: "kenta.sano", deptId: 2 },
    { lastName: "西村", firstName: "あかね", local: "akane.nishimura", deptId: 3 },
    { lastName: "大西", firstName: "浩二", local: "koji.onishi", deptId: 3 },
    { lastName: "三浦", firstName: "由紀", local: "yuki.miura", deptId: 4 },
    { lastName: "岡田", firstName: "涼", local: "ryo.okada", deptId: 2 },
    { lastName: "福田", firstName: "彩香", local: "ayaka.fukuda", deptId: 5 },
    { lastName: "新井", firstName: "翔", local: "sho.arai", deptId: 3 },
    { lastName: "杉本", firstName: "美穂", local: "miho.sugimoto", deptId: 6 },
    { lastName: "原田", firstName: "拓真", local: "takuma.harada", deptId: 2 },
    { lastName: "谷口", firstName: "詩織", local: "shiori.taniguchi", deptId: 4 },
    { lastName: "石田", firstName: "隼人", local: "hayato.ishida", deptId: 3 },
    { lastName: "近藤", firstName: "琴音", local: "kotone.kondo", deptId: 1 }
  ];

  window.DEMO_DATA.userImport = {
    fileName: "ユーザー一覧_2026年度新入社員.xlsx",
    // 1回目の取込で返ってくるエラー（本番の ImportError と同じ形）
    errors: [
      { rowNumber: 5, messages: ["メールアドレスは必須です。"] },
      { rowNumber: 9, messages: ["ユーザーコードが重複しています。"] }
    ],
    // 取込に成功したときに一覧へ追加される12名
    users: IMPORT_USERS.map(function (u, index) {
      return {
        id: 900 + index,
        name: u.lastName + " " + u.firstName,
        email: u.local + "@" + MAIL_DOMAIN,
        userCode: "E" + String(2001 + index),
        departmentId: u.deptId,
        departmentName: window.DEMO_DATA.findDeptName(u.deptId),
        headDeptNames: [],
        isMaster: false,
        isInactive: false,
        statusName: "有効"
      };
    })
  };
})();
