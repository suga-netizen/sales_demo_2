/*
 * 画面1: 学習する（トップ）  URL(本番): /Company/Learning/Top
 * 本番ビュー: Areas/Company/Views/Learning/Top.cshtml
 */
(function () {
  "use strict";

  var util = window.GPMock.util;

  function renderContentsCard(section) {
    var hasDueDate = !!section.dueDate;
    var isCompleted = section.progressStatus === "completed";
    var isTraining = section.sectionType === "研修";
    var isTest = section.sectionType === "テスト";
    var isOverdue = hasDueDate && !isCompleted && new Date(section.dueDate) < new Date("2026-07-10");
    var cardClass = "ui-lib-contents-card ui-lib-contents-card--layout-row-meta-action ui-lib-contents-card--density-md ui-lib-contents-card--meta-learning" + (isOverdue ? " ui-lib-contents-card--alert" : "");
    var tagClass = util.contentTypeTagClass(section.sectionType);

    var metaHtml = "";
    if (isTraining) {
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">実施日</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(section.eventDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">会場</div><div class="ui-lib-contents-card__meta-value">' + util.escapeHtml(section.venue || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col ' + (isOverdue ? "" : "") + '"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>';
    } else if (isTest) {
      var scorePercent = section.totalScore != null ? Math.round((section.totalScore / (section.totalMaxScore || 100)) * 100) : 0;
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">得点</div><div class="ui-lib-contents-card__meta-value ui-lib-contents-card__meta-value--stack"><div class="ui-lib-contents-card__score"><div class="ui-lib-contents-card__score-bar"><div class="ui-lib-contents-card__score-bar-fill" style="--ui-lib-contents-card-score:' + scorePercent + '%"></div></div><div class="ui-lib-contents-card__score-text">' + (section.totalScore != null ? section.totalScore : "-") + ' 点/' + (section.totalMaxScore || 100) + ' 点</div></div></div></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>';
    } else {
      metaHtml =
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>' +
        '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">期日</div><div class="ui-lib-contents-card__meta-value ' + (isOverdue ? "ui-lib-contents-card__meta-value--alert" : "") + '">' + util.escapeHtml(section.dueDate || "-") + '</div></div>' +
        '<div class="ui-lib-contents-card__meta-col ui-lib-contents-card__meta-col--empty" aria-hidden="true"></div>';
    }

    var statusHtml = isCompleted
      ? '<span class="ui-lib-tag ui-lib-tag--status ui-lib-tag--success"><span class="ui-lib-tag__icon"><span class="ui-lib-icon ui-lib-icon--check" aria-hidden="true"></span></span><span class="ui-lib-tag__label">終了</span></span>'
      : (section.progressStatus === "inProgress" ? "受講中" : "開始前");

    var actionHtml;
    if (isCompleted) {
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" data-demo-id="section-action-' + section.userSectionProgressId + '">詳細</button>';
    } else if (section.isStartable) {
      var label = isTraining ? "詳細" : "受講";
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-demo-id="section-action-' + section.userSectionProgressId + '">' + label + '</button>';
    } else {
      actionHtml = '<button type="button" class="ui-lib-button ui-lib-button--primary ui-lib-button--sm" data-ui-tooltip="前のコンテンツが未完了のため開始できません。" disabled>受講</button>';
    }

    return (
      '<div class="' + cardClass + '">' +
      '<div class="ui-lib-contents-card__left"><span class="ui-lib-tag ui-lib-tag--contents ' + tagClass + '">' + util.escapeHtml(section.sectionType) + '</span></div>' +
      '<div class="ui-lib-contents-card__main"><p class="ui-lib-contents-card__title">' + util.escapeHtml(section.sectionName) + '</p><p class="ui-lib-contents-card__sub">コンテンツコード：' + util.escapeHtml(section.sectionCode) + '</p></div>' +
      '<div class="ui-lib-contents-card__meta ui-lib-contents-card__meta--cols">' + metaHtml + '<div class="ui-lib-contents-card__meta-col"><div class="ui-lib-contents-card__meta-label">受講状況</div><div class="ui-lib-contents-card__meta-value">' + statusHtml + '</div></div></div>' +
      '<div class="ui-lib-contents-card__actions">' + actionHtml + '</div>' +
      '</div>'
    );
  }

  function render(container) {
    var data = window.DEMO_DATA;
    var highlight = data.myHighlight;
    var messages = data.unreadMessages || [];
    var progress = data.myCurrentCourseProgress;
    var sections = util.computeStartable(progress.sections);

    var messagesHtml = messages.length
      ? messages.map(function (m) {
          return '<div class="ui-lib-message-list__item"><span class="ui-lib-message-list__date">' + m.mailSentAt + '</span><a class="ui-lib-message-list__text" href="javascript:void(0)">' + util.escapeHtml(m.title) + '</a></div>';
        }).join("")
      : '<div class="ui-lib-empty-state ui-lib-empty-state--center ui-lib-empty-state--center-no-height"><div class="ui-lib-empty-state__title">未読メッセージはありません。</div></div>';

    var sectionsHtml = sections.map(renderContentsCard).join("");
    var completedTests = sections.filter(function (s) { return s.sectionType === "テスト" && s.progressStatus === "completed"; });
    var totalScore = completedTests.reduce(function (sum, s) { return sum + (s.totalScore || 0); }, 0);

    var html =
      '<h1 class="ui-lib-headline ui-lib-headline--1">学習する</h1>' +
      '<div class="ui-lib-stack ui-lib-stack--lg">' +

      '<div class="ui-lib-panel ui-lib-panel--wide-gap" data-demo-id="learning-top-unread-messages">' +
      '<div class="ui-lib-message-list">' +
      '<div class="ui-lib-message-list__header"><span class="ui-lib-message-list__icon ui-lib-icon ui-lib-icon--message" aria-hidden="true"></span><span class="ui-lib-message-list__title">未読メッセージ</span></div>' +
      '<div class="ui-lib-message-list__list">' + messagesHtml + '</div>' +
      '</div></div>' +

      '<section class="ui-lib-stack ui-lib-stack--md" data-demo-id="learning-top-highlight">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">学習ハイライト</h2>' +
      '<div class="ui-lib-learning-highlight">' +
      '<div class="ui-lib-learning-highlight__track">' +
      '<div class="ui-lib-learning-highlight__card ui-lib-learning-highlight__card--purple">' +
      '<div class="ui-lib-learning-highlight__header"><span class="ui-lib-learning-highlight__icon"><span class="ui-lib-icon ui-lib-icon--learning-highlight-time" aria-hidden="true"></span></span><span class="ui-lib-learning-highlight__title">学習時間</span></div>' +
      '<div class="ui-lib-learning-highlight__metric"><span class="ui-lib-learning-highlight__value">' + util.formatHours(highlight.totalStudyHours) + '</span><span class="ui-lib-learning-highlight__unit">時間</span></div>' +
      '<div class="ui-lib-learning-highlight__meta"><div class="ui-lib-learning-highlight__meta-title">最も学習したカテゴリ</div><div class="ui-lib-learning-highlight__meta-text">' + util.escapeHtml(highlight.topCategoryName) + '（' + util.formatHours(highlight.topCategoryHours) + '時間）</div></div>' +
      '</div>' +
      '<div class="ui-lib-learning-highlight__card ui-lib-learning-highlight__card--blue">' +
      '<div class="ui-lib-learning-highlight__header"><span class="ui-lib-learning-highlight__icon"><span class="ui-lib-icon ui-lib-icon--learning-highlight-course" aria-hidden="true"></span></span><span class="ui-lib-learning-highlight__title">終了コース</span></div>' +
      '<div class="ui-lib-learning-highlight__metric"><span class="ui-lib-learning-highlight__value">' + highlight.completedCourseCount + '</span><span class="ui-lib-learning-highlight__unit">コース</span></div>' +
      '<div class="ui-lib-learning-highlight__meta"><div class="ui-lib-learning-highlight__meta-title">最近終了したコース</div><div class="ui-lib-learning-highlight__meta-text">' + util.escapeHtml(highlight.latestCompletedCourseName) + '</div></div>' +
      '</div>' +
      '<div class="ui-lib-learning-highlight__card ui-lib-learning-highlight__card--green">' +
      '<div class="ui-lib-learning-highlight__header"><span class="ui-lib-learning-highlight__icon"><span class="ui-lib-icon ui-lib-icon--learning-highlight-keyword" aria-hidden="true"></span></span><span class="ui-lib-learning-highlight__title">獲得学習ワード</span></div>' +
      '<div class="ui-lib-learning-highlight__metric"><span class="ui-lib-learning-highlight__value">' + highlight.acquiredKeywordCount + '</span><span class="ui-lib-learning-highlight__unit">学習ワード</span></div>' +
      '<div class="ui-lib-learning-highlight__chips">' + highlight.latestKeywords.map(function (k) { return '<span class="ui-lib-learning-highlight__chip">' + util.escapeHtml(k.keyword) + '</span>'; }).join("") + '</div>' +
      '</div>' +
      '</div></div>' +
      '<div class="ui-lib-group ui-lib-group--right"><button class="ui-lib-button ui-lib-button--secondary ui-lib-button--sm" type="button" data-nav-route="learning-history" data-demo-id="learning-top-history-link"><span class="ui-lib-button__icon ui-lib-icon ui-lib-icon--arrow-forward" aria-hidden="true"></span><span class="ui-lib-button__label">あなたの学習履歴</span></button></div>' +
      '</section>' +

      '<section class="ui-lib-stack ui-lib-stack--md" data-demo-id="learning-top-course-list">' +
      '<h2 class="ui-lib-headline ui-lib-headline--2">学習中のコース</h2>' +
      '<div class="ui-lib-panel ui-lib-panel--wide-gap">' +
      '<div class="ui-lib-stack ui-lib-stack--sm">' +
      '<h3 class="ui-lib-headline ui-lib-headline--3">' + util.escapeHtml(progress.deliveryGroupName) + '</h3>' +
      '<p>' + util.escapeHtml(progress.deliveryGroupDescription) + '</p>' +
      '<details class="ui-lib-course-card-accordion" open>' +
      '<summary class="ui-lib-course-card-accordion__summary">' +
      '<div class="ui-lib-course-card-accordion__thumbnail"><img src="' + util.coursePlaceholderImage("Course") + '" alt="コースサムネイル"></div>' +
      '<div class="ui-lib-course-card-accordion__main">' +
      '<p class="ui-lib-course-card-accordion__title">' + util.escapeHtml(progress.courseName) + '</p>' +
      '<p class="ui-lib-course-card-accordion__code">コースコード：' + util.escapeHtml(progress.courseCode) + '</p>' +
      '<span class="ui-lib-course-card-accordion__category">' + progress.categoryNames.join(" / ") + '</span>' +
      '<div class="ui-lib-course-card-accordion__toggle"><span class="ui-lib-icon ui-lib-icon--keyboard-arrow-down ui-lib-course-card-accordion__toggle-icon" aria-hidden="true"></span><span class="ui-lib-course-card-accordion__toggle-label ui-lib-course-card-accordion__toggle-label--closed">コース内容を表示</span><span class="ui-lib-course-card-accordion__toggle-label ui-lib-course-card-accordion__toggle-label--open">コース内容を隠す</span></div>' +
      '</div>' +
      '</summary>' +
      '<div class="ui-lib-course-card-accordion__body">' +
      '<p class="ui-lib-course-card-accordion__description">' + util.escapeHtml(progress.courseDescription) + '</p>' +
      '<div class="ui-lib-course-card-accordion__contents">' + sectionsHtml +
      (completedTests.length ? '<div class="ui-lib-course-card-accordion__total-score"><span class="ui-lib-course-card-accordion__total-score-label">テストの合計点数</span><span class="ui-lib-course-card-accordion__total-score-value">' + totalScore + ' 点/' + (completedTests.length * 100) + '点</span></div>' : "") +
      '</div>' +
      '</div>' +
      '</details>' +
      '</div></div>' +
      '</section>' +

      '</div>';

    container.innerHTML = html;

    // クリックできるリンク（受講中コースへの遷移）を配線
    container.querySelectorAll("[data-nav-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go(el.getAttribute("data-nav-route"));
      });
    });
    // コンテンツカードの「受講/確認/詳細」ボタン → コース詳細画面へ（このデモではセクション単体の受講画面は作らないため）
    container.querySelectorAll("[data-demo-id^='section-action-']").forEach(function (el) {
      el.addEventListener("click", function () {
        window.GPMock.router.go("course-detail");
      });
    });
  }

  window.GPMock.registerScreen("learning-top", {
    title: "学習する",
    menuKey: "learning",
    breadcrumb: [],
    render: render
  });
})();
