/*
 * GrowthPoint デモモック - 共通ユーティリティ
 * 各画面の render() から呼び出す小さなヘルパー集。
 */
(function () {
  "use strict";

  window.GPMock = window.GPMock || {};

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // コンテンツ種別 -> タグclass / アイコン色クラス
  var CONTENT_TYPE_TAG_CLASS = {
    "動画": "ui-lib-tag--video",
    "テキスト": "ui-lib-tag--reading",
    "テスト": "ui-lib-tag--test",
    "アンケート": "ui-lib-tag--survey",
    "研修": "ui-lib-tag--training",
    "ファイルDL": "ui-lib-tag--download",
    "ファイルUL": "ui-lib-tag--upload"
  };
  function contentTypeTagClass(typeName) {
    return CONTENT_TYPE_TAG_CLASS[typeName] || "ui-lib-tag--reading";
  }

  // 本番 org-learning-summary.js と同じアルゴリズムの conic-gradient 生成
  var DEFAULT_DONUT_COLORS = [
    "var(--ui-lib-color-primary)",
    "var(--ui-lib-color-success)",
    "var(--ui-lib-color-orange)",
    "var(--ui-lib-color-date-sat)",
    "var(--ui-lib-color-yellow)"
  ];
  function buildConicGradient(values, colors) {
    var palette = colors && colors.length ? colors : DEFAULT_DONUT_COLORS;
    var total = values.reduce(function (sum, v) { return sum + v; }, 0);
    if (total <= 0) return null;
    var start = 0;
    var segments = values.map(function (value, index) {
      var ratio = (value / total) * 100;
      var end = start + ratio;
      var color = palette[index % palette.length];
      var segment = color + " " + start.toFixed(2) + "% " + end.toFixed(2) + "%";
      start = end;
      return segment;
    });
    return "conic-gradient(" + segments.join(",") + ")";
  }

  // learning-status-summary（固定5区分ドーナツ）用: %のCSS変数をセット
  function applyLearningStatusSummary(el, percents, colors) {
    // percents: [p1, p2, p3, p4, p5]（%の数値、累積ではなく個別割合）累積に変換してセット
    var cum = 0;
    var cumPercents = percents.map(function (p) {
      cum += p;
      return cum;
    });
    for (var i = 0; i < 5; i++) {
      el.style.setProperty("--ui-lib-lss-p" + (i + 1), (cumPercents[i] || cum) + "%");
      if (colors && colors[i]) {
        el.style.setProperty("--ui-lib-lss-c" + (i + 1), colors[i]);
      }
    }
  }

  // 数値を「0.#」形式(小数第1位まで、末尾0は省略)に整形
  function formatHours(value) {
    if (value === null || value === undefined) return "-";
    var rounded = Math.round(value * 10) / 10;
    return String(rounded);
  }

  // ユーザーのアバターイニシャル（姓の頭文字）
  function avatarInitial(fullName) {
    if (!fullName) return "?";
    return fullName.charAt(0);
  }

  // コースサムネイルのプレースホルダー画像（data URI。外部サービス不使用でオフラインでも表示される）
  function coursePlaceholderImage(label) {
    var text = escapeHtml(label || "Course");
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="157" viewBox="0 0 280 157">' +
      '<rect width="280" height="157" fill="#EFEFFF"/>' +
      '<text x="50%" y="50%" font-family="sans-serif" font-size="22" font-weight="700" fill="#5D3CFF" text-anchor="middle" dominant-baseline="middle">' + text + '</text>' +
      '</svg>';
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  // 「前が未完了なら次はdisabled」の判定（画面1・2共通のロジック）
  // sections: [{progressStatus: 'completed'|'inProgress'|'notStarted', ...}]
  // 戻り値: 各要素に isStartable を付与した配列（研修は常にtrue扱いにする呼び出し側判断に委ねる）
  function computeStartable(sections) {
    var firstIncompleteFound = false;
    return sections.map(function (s) {
      var isCompleted = s.progressStatus === "completed";
      var isStartable;
      if (isCompleted) {
        isStartable = true; // 完了済みは「確認する」等で常に開ける
      } else if (!firstIncompleteFound) {
        isStartable = true;
        firstIncompleteFound = true;
      } else {
        isStartable = false;
      }
      return Object.assign({}, s, { isStartable: isStartable });
    });
  }

  window.GPMock.util = {
    escapeHtml: escapeHtml,
    contentTypeTagClass: contentTypeTagClass,
    buildConicGradient: buildConicGradient,
    applyLearningStatusSummary: applyLearningStatusSummary,
    formatHours: formatHours,
    avatarInitial: avatarInitial,
    computeStartable: computeStartable,
    coursePlaceholderImage: coursePlaceholderImage
  };
})();
