/*
 * 画面9c: コンテンツ受講状況  URL(本番): /Company/ContentStatus/Detail
 * 本番ビュー: Areas/Company/Views/ContentStatus/Detail.cshtml
 * 受講状況サマリードーナツ（終了/受講中/開始前）＋「遅延者のみを表示する」フィルタ付きユーザーテーブル。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var DEFAULT_GROUP_ID = 9001;
  var DEFAULT_SECTION_ID = 1002; // 事前確認テスト（得点列のデモ表示のため既定値に採用）

  var STATUS_LABEL = { completed: "終了", inProgress: "受講中", notStarted: "開始前" };

  function formatDate(dateStr) {
    if (!dateStr) return "-";
    return dateStr.replace(/-/g, "/");
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var groupId = Number(sessionStorage.getItem("gpmock_delivery_group_id")) || DEFAULT_GROUP_ID;
    var sectionId = Number(sessionStorage.getItem("gpmock_content_status_section_id")) || DEFAULT_SECTION_ID;
    var group = data.findDeliveryGroup(groupId) || data.findDeliveryGroup(DEFAULT_GROUP_ID);
    groupId = group.id;
    var meta = data.deliveryGroupSectionMeta[sectionId] || data.deliveryGroupSectionMeta[DEFAULT_SECTION_ID];
    if (!data.deliveryGroupSectionMeta[sectionId]) sectionId = DEFAULT_SECTION_ID;

    var isTest = meta.type === "テスト";
    var isTraining = meta.type === "研修";
    // アンケートは、受講状況とは別に「回答結果」画面を持つ
    var hasSurvey = meta.type === "アンケート" && data.hasSurveyResult(sectionId);
    var summary = data.getContentStatusSummary(groupId, sectionId);
    var allUsers = data.getContentStatusUsers(groupId, sectionId);

    var testScores = allUsers.filter(function (u) { return u.status === "completed" && u.totalScore != null; }).map(function (u) { return u.totalScore; });
    var averageScore = testScores.length ? Math.round((testScores.reduce(function (s, v) { return s + v; }, 0) / testScores.length) * 10) / 10 : null;

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">コンテンツ受講状況</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-panel__header">' +
      '<div class="ui-lib-panel__title-row">' +
      '<span class="ui-lib-tag ui-lib-tag--contents ' + util.contentTypeTagClass(meta.type) + '">' + util.escapeHtml(meta.type) + '</span>' +
      '<p class="ui-lib-course-card-accordion__title">' + util.escapeHtml(meta.name) + '</p>' +
      '</div>' +
      // アンケート／テストは、この位置に「全体結果を見る」が出る（本番ビューと同じ）
      (hasSurvey
        ? '<div class="ui-lib-panel__actions">' +
          '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="content-status-detail-survey-result">' +
          '<span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span>' +
          '<span class="ui-lib-button__label">全体結果を見る</span>' +
          '</button>' +
          '</div>'
        : "") +
      '</div>' +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--field-view-inline">' +
      '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">配信グループ</div><div class="ui-lib-field-view__value">' + util.escapeHtml(group.name) + '</div></div>' +
      (isTraining
        ? '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">日時</div><div class="ui-lib-field-view__value">' + formatDate(meta.eventDate) + ' ' + meta.eventStartTime + '～' + meta.eventEndTime + '</div></div>' +
          '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">会場</div><div class="ui-lib-field-view__value">' + util.escapeHtml(meta.venue) + '</div></div>' +
          '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">講師</div><div class="ui-lib-field-view__value">' + util.escapeHtml(meta.instructor) + '</div></div>'
        : '<div class="ui-lib-field-view"><div class="ui-lib-field-view__label">受講期日</div><div class="ui-lib-field-view__value">' + formatDate(meta.dueDate) + '</div></div>') +
      '</div>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--equal">' +
      '<section class="ui-lib-learning-status-summary" data-demo-id="content-status-detail-summary">' +
      '<h2 class="ui-lib-learning-status-summary__title">受講状況サマリー</h2>' +
      '<div class="ui-lib-learning-status-summary__body">' +
      '<div class="ui-lib-learning-status-summary__chart">' +
      '<div class="ui-lib-learning-status-summary__ring" data-demo-id="content-status-detail-ring"></div>' +
      '<div class="ui-lib-learning-status-summary__center">' +
      '<div class="ui-lib-learning-status-summary__center-label">受講人数</div>' +
      '<div class="ui-lib-learning-status-summary__center-value">' + summary.totalCount + '</div>' +
      '<div class="ui-lib-learning-status-summary__center-unit">名</div>' +
      '</div>' +
      '</div>' +
      '<div class="ui-lib-learning-status-summary__legend">' +
      '<div class="ui-lib-learning-status-summary__legend-item"><span class="ui-lib-learning-status-summary__legend-swatch ui-lib-learning-status-summary__legend-swatch--primary"></span><span class="ui-lib-learning-status-summary__legend-label">終了</span><span class="ui-lib-learning-status-summary__legend-value">' + summary.completedRate + '%（' + summary.completedCount + '）名</span></div>' +
      '<div class="ui-lib-learning-status-summary__legend-item"><span class="ui-lib-learning-status-summary__legend-swatch ui-lib-learning-status-summary__legend-swatch--middle"></span><span class="ui-lib-learning-status-summary__legend-label">受講中</span><span class="ui-lib-learning-status-summary__legend-value">' + summary.inProgressRate + '%（' + summary.inProgressCount + '）名</span></div>' +
      '<div class="ui-lib-learning-status-summary__legend-item"><span class="ui-lib-learning-status-summary__legend-swatch ui-lib-learning-status-summary__legend-swatch--disable"></span><span class="ui-lib-learning-status-summary__legend-label">開始前</span><span class="ui-lib-learning-status-summary__legend-value">' + summary.notStartedRate + '%（' + summary.notStartedCount + '）名</span></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      (isTest
        ? '<div class="ui-lib-panel"><div class="ui-lib-stack ui-lib-stack--sm">' +
          '<p class="ui-lib-learning-status-summary__title">テスト平均点</p>' +
          '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--gap-sm ui-lib-group--align-baseline">' +
          '<span class="ui-lib-learning-status-summary__center-value">' + (averageScore != null ? averageScore : "-") + '</span>' +
          '<span class="ui-lib-learning-status-summary__center-unit">/100点</span>' +
          '</div>' +
          '</div></div>'
        : "") +
      '</div>' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap" data-demo-id="content-status-detail-users-panel">' +
      '<div class="ui-lib-panel__header">' +
      '<p class="ui-lib-learning-status-summary__title">受講対象のユーザー</p>' +
      '<div class="ui-lib-panel__actions">' +
      // data-demo-id はラベル側に付ける。チェックボックスの<input>は
      // opacity:0 / pointer-events:none で見えないため、そこをハイライトすると
      // 何もない場所に枠が出てしまう（ストーリーレイヤーの対象は見える要素にする）。
      '<label class="ui-lib-checkbox" data-demo-id="content-status-detail-only-delayed"><input type="checkbox" class="ui-lib-checkbox__input" data-demo-id="content-status-detail-only-delayed-input"><span class="ui-lib-checkbox__box"></span><span class="ui-lib-checkbox__label">遅延者のみを表示する</span></label>' +
      '</div>' +
      '</div>' +
      '<div class="ui-lib-table-wrapper">' +
      '<table class="ui-lib-table">' +
      '<thead><tr class="ui-lib-table__head-row">' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">ユーザー名</th>' +
      '<th class="ui-lib-table__head-cell ui-lib-table__head-cell--left">部門</th>' +
      (isTest ? '<th class="ui-lib-table__head-cell">得点</th>' : "") +
      '<th class="ui-lib-table__head-cell">終了日</th>' +
      '<th class="ui-lib-table__head-cell">受講状況</th>' +
      '</tr></thead>' +
      '<tbody data-demo-id="content-status-detail-users-body"></tbody>' +
      '</table>' +
      '</div>' +
      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button class="ui-lib-button ui-lib-button--text ui-lib-button--lg" type="button" data-demo-id="content-status-detail-back">戻る</button>' +
      '</div>' +
      '</div>';

    container.innerHTML = html;

    var ringEl = container.querySelector('[data-demo-id="content-status-detail-ring"]');
    util.applyLearningStatusSummary(ringEl, [summary.completedRate, summary.inProgressRate, summary.notStartedRate, 0, 0]);

    var usersBody = container.querySelector('[data-demo-id="content-status-detail-users-body"]');
    var onlyDelayedInput = container.querySelector('[data-demo-id="content-status-detail-only-delayed-input"]');

    function renderUsers() {
      var onlyDelayed = onlyDelayedInput.checked;
      var rows = onlyDelayed ? allUsers.filter(function (u) { return u.delayed; }) : allUsers;

      if (rows.length === 0) {
        usersBody.innerHTML = '<tr class="ui-lib-table__row"><td class="ui-lib-table__cell" colspan="' + (isTest ? 5 : 4) + '">該当するユーザーがいません。</td></tr>';
        return;
      }

      usersBody.innerHTML = rows.map(function (u) {
        var scoreCell = isTest ? '<td class="ui-lib-table__cell">' + (u.totalScore != null ? u.totalScore + ' 点/' + u.totalMaxScore + ' 点' : "-") + '</td>' : "";
        var rowClass = "ui-lib-table__row" + (u.delayed ? " ui-lib-table__row--alert" : "");
        return (
          '<tr class="' + rowClass + '">' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(u.userName) + '</td>' +
          '<td class="ui-lib-table__cell ui-lib-table__cell--left">' + util.escapeHtml(u.departmentName) + '</td>' +
          scoreCell +
          '<td class="ui-lib-table__cell">' + formatDate(u.completedAt) + '</td>' +
          '<td class="ui-lib-table__cell' + (u.delayed ? " ui-lib-table__cell--alert" : "") + '">' + STATUS_LABEL[u.status] + (u.delayed ? "（遅延）" : "") + '</td>' +
          '</tr>'
        );
      }).join("");
    }

    onlyDelayedInput.addEventListener("change", renderUsers);
    var surveyBtn = container.querySelector('[data-demo-id="content-status-detail-survey-result"]');
    if (surveyBtn) {
      surveyBtn.addEventListener("click", function () {
        sessionStorage.setItem("gpmock_survey_section_id", String(sectionId));
        window.GPMock.router.go("survey-result");
      });
    }
    container.querySelector('[data-demo-id="content-status-detail-back"]').addEventListener("click", function () {
      window.GPMock.router.go("delivery-history-detail");
    });

    renderUsers();
  }

  window.GPMock.registerScreen("content-status-detail", {
    title: "コンテンツ受講状況",
    menuKey: "delivery-history",
    breadcrumb: [
      { title: "配信を管理する", route: "delivery-history-top" },
      { title: "配信グループ詳細", route: "delivery-history-detail" },
      { title: "コンテンツ受講状況" }
    ],
    render: render
  });
})();
