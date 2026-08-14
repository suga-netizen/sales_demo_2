/*
 * 画面13: アンケート全体結果  URL(本番): /Company/DeliveryHistory/ContentResult/Survey
 * 本番ビュー: Areas/Company/Views/ContentResult/Survey.cshtml を写経。
 *
 * 「配信を管理する」→ 配信グループ詳細 → コンテンツ受講状況（アンケート）の
 * 「全体結果を見る」から遷移する。
 *
 * 本番の構成:
 *   見出し「アンケート全体結果」
 *   パネル（種別タグ＋コンテンツ名／右上に「全体結果をダウンロード」
 *           ＋ 配信グループ・回答期限・回答者数）
 *   大問ごとに「N. 大問文」→ その下に質問カードを段下げして並べる
 *   質問カード: 「質問 N」＋（種別ラベル）＋必須 / 「Q. 設問文」
 *               選択式 = 選択肢リスト（左）＋グラフ（右）
 *               自由記述 = 回答／回答者のテーブル
 *   戻る
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var DEFAULT_SECTION_ID = 1004;

  function formatDate(dateStr) {
    if (!dateStr) return "-";
    return dateStr.replace(/-/g, "/");
  }

  function choiceListHtml(question, listId) {
    if (!question.choiceStats.length) return emptyStateHtml();
    // 本番同様、先頭だけ --primary、それ以外は --muted で出しておく。
    // 実際の色は question-chart.js がグラフの色で上書きする。
    var itemsHtml = question.choiceStats.map(function (stat, index) {
      var itemClass = index === 0
        ? "ui-lib-question-choice-list__item ui-lib-question-choice-list__item--primary"
        : "ui-lib-question-choice-list__item ui-lib-question-choice-list__item--muted";
      return (
        '<li class="' + itemClass + '">' +
        '<span class="ui-lib-question-choice-list__swatch"></span>' +
        '<span class="ui-lib-question-choice-list__label">' + util.escapeHtml(stat.label) + "</span>" +
        '<span class="ui-lib-question-choice-list__value">' + stat.selectedCount + "名</span>" +
        "</li>"
      );
    }).join("");
    return '<ul class="ui-lib-question-choice-list" id="' + listId + '">' + itemsHtml + "</ul>";
  }

  function emptyStateHtml() {
    return (
      '<div class="ui-lib-empty-state ui-lib-empty-state--center">' +
      '<div class="ui-lib-empty-state__title">回答データがありません</div>' +
      "</div>"
    );
  }

  function chartHtml(question, listId) {
    if (!question.chartType || !question.chartValues) return "";
    return (
      '<div class="ui-lib-question-result-card__chart">' +
      '<div class="ui-lib-question-chart"' +
      ' data-question-chart' +
      ' data-chart-type="' + question.chartType + '"' +
      ' data-chart-mode="survey"' +
      ' data-chart-swatch-target="#' + listId + '"' +
      " data-chart-labels='" + JSON.stringify(question.chartLabels) + "'" +
      " data-chart-values='" + JSON.stringify(question.chartValues) + "'" +
      ' data-chart-tooltip-unit="名"' +
      (question.chartCenterLabel ? ' data-chart-center-label="' + util.escapeHtml(question.chartCenterLabel) + '"' : "") +
      (question.chartCenterValue ? ' data-chart-center-value="' + util.escapeHtml(question.chartCenterValue) + '"' : "") +
      ">" +
      '<canvas class="ui-lib-question-chart__canvas" role="img" aria-label="回答分布グラフ"></canvas>' +
      '<div class="ui-lib-question-chart__center" aria-hidden="true">' +
      '<span class="ui-lib-question-chart__center-label"></span>' +
      '<span class="ui-lib-question-chart__center-value"></span>' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function freeTextHtml(question) {
    if (!question.freeTextAnswers.length) {
      return '<div class="ui-lib-table-wrapper">' + emptyStateHtml() + "</div>";
    }
    var rowsHtml = question.freeTextAnswers.map(function (answer) {
      var mutedClass = answer.isAnonymous ? " ui-lib-table__cell--muted" : "";
      return (
        '<tr class="ui-lib-table__row">' +
        '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(answer.answerText) + "</td>" +
        '<td class="ui-lib-table__cell ui-lib-table__cell--respondent' + mutedClass + '">' +
        util.escapeHtml(answer.isAnonymous ? "（匿名）" : answer.userName) +
        "</td>" +
        "</tr>"
      );
    }).join("");

    return (
      '<div class="ui-lib-table-wrapper">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">回答</th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--respondent">回答者</th>' +
      "</tr></thead>" +
      "<tbody>" + rowsHtml + "</tbody>" +
      "</table>" +
      "</div>"
    );
  }

  function questionCardHtml(mainNo, question) {
    var listId = "survey-q" + mainNo + "-" + question.subQuestionNo + "-choices";
    var isFreeText = question.questionType === "FreeText" || question.questionType === "FreeText_AI";

    var bodyHtml = isFreeText
      ? freeTextHtml(question)
      : '<div class="ui-lib-question-result-card__choices">' + choiceListHtml(question, listId) + "</div>" +
        chartHtml(question, listId);

    return (
      '<section class="ui-lib-question-result-card" data-demo-id="survey-result-question" data-question-key="' + mainNo + "-" + question.subQuestionNo + '">' +
      '<div class="ui-lib-question-result-card__header">' +
      '<span class="ui-lib-question-result-card__index">質問 ' + question.subQuestionNo + "</span>" +
      '<div class="ui-lib-question-result-card__title">' +
      '<span class="ui-lib-question-result-card__question">（' + util.escapeHtml(question.questionTypeLabel) + "）</span>" +
      (question.isRequired ? '<span class="ui-lib-field__required">必須</span>' : "") +
      "</div>" +
      "</div>" +
      '<div class="ui-lib-question-result-card__prompt">Q. ' + util.escapeHtml(question.text) + "</div>" +
      '<div class="ui-lib-question-result-card__body">' + bodyHtml + "</div>" +
      "</section>"
    );
  }

  function mainQuestionHtml(main) {
    return (
      '<div class="ui-lib-stack ui-lib-stack--md" data-demo-id="survey-result-main-question" data-main-no="' + main.mainQuestionNo + '">' +
      '<section class="ui-lib-question-result-main">' +
      '<div class="ui-lib-question-result-main__index">' + main.mainQuestionNo + ".</div>" +
      '<div class="ui-lib-question-result-main__prompt">' + util.escapeHtml(main.mainQuestionText) + "</div>" +
      "</section>" +
      '<div class="ui-lib-question-result-children ui-lib-stack ui-lib-stack--md">' +
      main.subQuestions.map(function (q) { return questionCardHtml(main.mainQuestionNo, q); }).join("") +
      "</div>" +
      "</div>"
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var sectionId = Number(sessionStorage.getItem("gpmock_survey_section_id")) || DEFAULT_SECTION_ID;
    var result = data.getSurveyResult(sectionId) || data.getSurveyResult(DEFAULT_SECTION_ID);

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">アンケート全体結果</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg ui-lib-content-result-survey-page">' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-panel__header">' +
      '<div class="ui-lib-panel__title-row">' +
      '<span class="ui-lib-tag ui-lib-tag--contents ui-lib-tag--survey">アンケート</span>' +
      '<p class="ui-lib-course-card-accordion__title">' + util.escapeHtml(result.sectionName) + "</p>" +
      "</div>" +
      '<div class="ui-lib-panel__actions">' +
      '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="survey-result-download">' +
      '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--download" aria-hidden="true"></span>' +
      '<span class="ui-lib-button__label">全体結果をダウンロード</span>' +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--field-view-inline">' +
      '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">配信グループ</div><div class="ui-lib-field-view__value">' + util.escapeHtml(result.deliveryGroupName) + "</div></div>" +
      '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">回答期限</div><div class="ui-lib-field-view__value">' + formatDate(result.dueDate) + "</div></div>" +
      '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">回答者数</div><div class="ui-lib-field-view__value">' + result.answeredUserCount + " 名 / " + result.targetUserCount + " 名</div></div>" +
      "</div>" +
      "</div>" +

      '<div class="ui-lib-stack ui-lib-stack--lg" data-demo-id="survey-result-questions">' +
      (result.mainQuestions.length
        ? result.mainQuestions.map(mainQuestionHtml).join("")
        : emptyStateHtml()) +
      "</div>" +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-demo-id="survey-result-back">' +
      '<span class="ui-lib-button__label">戻る</span>' +
      "</button>" +
      "</div>" +
      "</div>";

    container.innerHTML = html;

    // canvasは表示サイズが確定してからでないと描けないため、次のフレームで描画する
    window.requestAnimationFrame(function () {
      window.GPMock.initQuestionCharts(container);
    });

    container.querySelector('[data-demo-id="survey-result-back"]').addEventListener("click", function () {
      sessionStorage.setItem("gpmock_content_status_section_id", String(result.sectionId));
      window.GPMock.router.go("content-status-detail");
    });
    // ダウンロードはデモのため実ファイルを出さない（押しても何も起きない）
  }

  window.GPMock.registerScreen("survey-result", {
    title: "アンケート全体結果",
    menuKey: "delivery-history",
    breadcrumb: [
      { title: "配信を管理する", route: "delivery-history-top" },
      { title: "配信グループ詳細", route: "delivery-history-detail" },
      { title: "コンテンツ受講状況", route: "content-status-detail" },
      { title: "アンケート全体結果" }
    ],
    render: render
  });
})();
