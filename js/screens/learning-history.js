/*
 * 画面3: あなたの学習履歴  URL(本番): /Company/Learning/History
 * 本番ビュー: Areas/Company/Views/Learning/History.cshtml
 *
 * 注記: 本番は「獲得バッジ」パネルもあるが実装コメントアウト中（後日実装）のため、
 * このデモでも学習時間・終了コース・獲得学習ワードの3パネルのみ実装する。
 * 「学習コース一覧」導線（本番の LearnerCourseList）はこのデモに画面が無いため、
 * ボタンは表示のみで遷移させない（サイドナビの未実装メニューと同じ扱い）。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  function render(container) {
    var currentUser = window.DEMO_DATA.currentUser;
    var history = window.DEMO_DATA.myLearningHistory;

    var barGraphHtml = (history.studyHoursGraphs || []).map(function (g) {
      return (
        '<li class="ui-lib-horizontal-bar-graph__item">' +
        '<span class="ui-lib-horizontal-bar-graph__label">' + util.escapeHtml(g.categoryName) + '</span>' +
        '<span class="ui-lib-horizontal-bar-graph__track" data-ui-tooltip="' + util.escapeHtml(g.tooltipText || "") + '" data-ui-tooltip-line2="' + util.escapeHtml(g.tooltipSummaryText || "") + '" data-ui-tooltip-type="white" data-ui-tooltip-multiline="true" data-ui-tooltip-width="xwide">' +
        '<span class="ui-lib-horizontal-bar-graph__fill" data-bar-value="' + g.studyHoursPercent + '"></span>' +
        '</span>' +
        '</li>'
      );
    }).join("");

    var completedCoursesHtml = (history.completedCourses || []).map(function (c) {
      var categoriesHtml = (c.categoryNames || []).map(function (name) {
        return '<span class="ui-lib-course-card-simple__category">' + util.escapeHtml(name) + '</span>';
      }).join("");
      return (
        '<article class="ui-lib-course-card-simple">' +
        '<img src="' + (c.courseImageUrl || util.coursePlaceholderImage("Course")) + '" alt="終了コースサムネイル" class="ui-lib-course-card-simple__thumb">' +
        '<div class="ui-lib-course-card-simple__main">' +
        '<p class="ui-lib-course-card-simple__title">' + util.escapeHtml(c.courseName) + '</p>' +
        '<p class="ui-lib-course-card-simple__code">コースコード：' + util.escapeHtml(c.courseCode) + '</p>' +
        '<div class="ui-lib-course-card-simple__category-list">' + categoriesHtml + '</div>' +
        '</div>' +
        '</article>'
      );
    }).join("");

    var keywordsHtml = (history.acquiredKeywords || []).map(function (k) {
      return '<span class="ui-lib-tag ui-lib-tag--keyword ui-lib-tag--keyword-active" data-ui-tooltip="' + util.escapeHtml(k.explanation || "") + '" data-ui-tooltip-type="white">' + util.escapeHtml(k.keyword) + '</span>';
    }).join("");

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">' + util.escapeHtml(currentUser.fullName) + 'さんの学習履歴</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--md">' +

      // 学習時間
      '<section class="ui-lib-panel" data-demo-id="learning-history-study-hours">' +
      '<div class="ui-lib-section-split">' +
      '<div class="ui-lib-section-split__aside">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--primary-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-time" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title">学習時間</h2>' +
      '</div>' +
      '<p class="ui-lib-section-split__aside-data-row"><span class="ui-lib-section-split__aside-data-label">総学習時間</span><span class="ui-lib-section-split__aside-data-value">' + util.formatHours(history.totalStudyHours) + '</span><span class="ui-lib-section-split__aside-data-unit">h</span></p>' +
      '</div>' +
      '<div class="ui-lib-section-split__main">' +
      '<p class="ui-lib-section-split__main-title">あなたの学習傾向</p>' +
      '<ul class="ui-lib-horizontal-bar-graph" aria-label="カテゴリ別学習時間">' + barGraphHtml + '</ul>' +
      '</div>' +
      '</div>' +
      '</section>' +

      // 終了コース
      '<section class="ui-lib-panel" data-demo-id="learning-history-completed-courses">' +
      '<div class="ui-lib-section-split">' +
      '<div class="ui-lib-section-split__aside">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--sat-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-course" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title ui-lib-section-split__aside-title--sat">終了コース</h2>' +
      '</div>' +
      '<p class="ui-lib-section-split__aside-data-row"><span class="ui-lib-section-split__aside-data-label">総終了コース</span><span class="ui-lib-section-split__aside-data-value">' + history.completedCourseCount + '</span><span class="ui-lib-section-split__aside-data-unit">コース</span></p>' +
      '</div>' +
      '<div class="ui-lib-section-split__main">' +
      '<p class="ui-lib-section-split__main-title">直近の終了コース</p>' +
      '<div class="ui-lib-section-split__main-with-action">' +
      '<div class="ui-lib-section-split__main-content ui-lib-stack ui-lib-stack--md ui-lib-stack__item">' + completedCoursesHtml + '</div>' +
      '<div class="ui-lib-section-split__main-action">' +
      '<button class="ui-lib-button ui-lib-button--text-primary ui-lib-button--mini" type="button" data-demo-id="learning-history-course-list-link"><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span><span class="ui-lib-button__label">学習コース一覧</span></button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      // 獲得学習ワード
      '<section class="ui-lib-panel" data-demo-id="learning-history-keywords">' +
      '<div class="ui-lib-section-split">' +
      '<div class="ui-lib-section-split__aside">' +
      '<div class="ui-lib-section-split__aside-title-row">' +
      '<span class="ui-lib-section-split__aside-icon ui-lib-icon--success-frame ui-lib-icon--lg"><span class="ui-lib-icon ui-lib-icon--learning-highlight-keyword" aria-hidden="true"></span></span>' +
      '<h2 class="ui-lib-section-split__aside-title ui-lib-section-split__aside-title--success">獲得学習ワード</h2>' +
      '</div>' +
      '<p class="ui-lib-section-split__aside-data-row"><span class="ui-lib-section-split__aside-data-label">総獲得数</span><span class="ui-lib-section-split__aside-data-value">' + history.acquiredKeywordCount + '</span><span class="ui-lib-section-split__aside-data-unit">学習ワード</span></p>' +
      '</div>' +
      '<div class="ui-lib-section-split__main">' +
      '<p class="ui-lib-section-split__main-title">学習で獲得した学習ワード</p>' +
      '<div class="ui-lib-section-split__main-with-action">' +
      '<div class="ui-lib-group ui-lib-group--horizontal ui-lib-group--gap-sm">' + keywordsHtml + '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '</div>' +

      '<div class="ui-lib-group ui-lib-group--horizontal">' +
      '<button type="button" class="ui-lib-button ui-lib-button--text ui-lib-button--lg" data-nav-route="learning-top" data-demo-id="learning-history-back-button"><span class="ui-lib-button__label">戻る</span></button>' +
      '</div>';

    container.innerHTML = html;

    // 横棒グラフ: data-bar-value(%) を実際のCSS widthへ反映
    container.querySelectorAll(".ui-lib-horizontal-bar-graph__fill").forEach(function (el) {
      var value = parseFloat(el.getAttribute("data-bar-value")) || 0;
      el.style.width = value + "%";
    });

    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
    // 「学習コース一覧」導線はこのデモに画面が無いため未実装（クリックしても何も起きない）
  }

  window.GPMock.registerScreen("learning-history", {
    title: "あなたの学習履歴",
    menuKey: "learning",
    breadcrumb: [
      { title: "あなたの学習履歴" }
    ],
    render: render
  });
})();
